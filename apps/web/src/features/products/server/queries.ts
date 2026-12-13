import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { categories, db, productLots, products } from "@/shared/lib/db";
import { byPosition } from "@/features/colors/utils";
import { sanitizeRichText } from "@/shared/lib/rich-text";
import { assertAdmin } from "@/features/auth/server/session";
import { PRODUCTS_CACHE_TAG } from "../constants";
import { toAdminProduct, toProductSummary, toShopProduct, toVariantSummary } from "./mappers";
import type { ProductLinkOption, ProductVariantSummary } from "../types";

const CACHE_OPTIONS = { revalidate: 120, tags: [PRODUCTS_CACHE_TAG] };
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const siteOrder = () => [asc(sql`nullif(${products.sortOrder}, 0)`), desc(products.createdAt)];

const stockLast = () => asc(sql`case when ${products.stock} <= 0 then 1 else 0 end`);

const shopOrder = () => [stockLast(), ...siteOrder()];

const summaryRelations = () => ({
  category: true as const,
  color: true as const,
  lots: {
    where: eq(productLots.isAvailable, true),
    orderBy: [asc(productLots.sortOrder)],
  },
});

export const getShopProducts = unstable_cache(
  async () => {
    const rows = await db.query.products.findMany({
      where: eq(products.isActive, true),
      with: summaryRelations(),
      orderBy: shopOrder(),
    });
    return rows.map(toShopProduct);
  },
  ["shop-products"],
  CACHE_OPTIONS
);

export const getLatestProducts = unstable_cache(
  async (limit: number) => {
    const rows = await db.query.products.findMany({
      where: eq(products.isActive, true),
      with: summaryRelations(),
      orderBy: [stockLast(), desc(products.createdAt)],
      limit,
    });
    return rows.map(toProductSummary);
  },
  ["latest-products"],
  CACHE_OPTIONS
);

export const getFeaturedProducts = unstable_cache(
  async (limit: number) => {
    const rows = await db.query.products.findMany({
      where: and(eq(products.isActive, true), eq(products.isFeatured, true)),
      with: summaryRelations(),
      orderBy: shopOrder(),
      limit,
    });
    return rows.map(toProductSummary);
  },
  ["featured-products"],
  CACHE_OPTIONS
);

export const getProductsByCategorySlugs = unstable_cache(
  async (slugs: string[], limit: number) => {
    if (slugs.length === 0) return [];
    const rows = await db.query.products.findMany({
      where: and(
        eq(products.isActive, true),
        inArray(
          products.categoryId,
          db.select({ id: categories.id }).from(categories).where(inArray(categories.slug, slugs))
        )
      ),
      with: summaryRelations(),
      orderBy: shopOrder(),
      limit,
    });
    return rows.map(toProductSummary);
  },
  ["products-by-categories"],
  CACHE_OPTIONS
);

export const getBestsellers = unstable_cache(
  async (limit: number) => {
    const rows = await db.query.products.findMany({
      where: and(eq(products.isActive, true), eq(products.isBestseller, true)),
      with: summaryRelations(),
      orderBy: [stockLast(), desc(products.viewsCount), asc(products.sortOrder)],
      limit,
    });
    return rows.map(toProductSummary);
  },
  ["bestsellers"],
  CACHE_OPTIONS
);

export const getProductDetail = cache(async (idOrSlug: string) => {
  const identifier = UUID_PATTERN.test(idOrSlug) ? eq(products.id, idOrSlug) : eq(products.slug, idOrSlug);
  const product = await db.query.products.findFirst({
    where: and(identifier, eq(products.isActive, true)),
    with: summaryRelations(),
  });
  return product ? { ...product, description: sanitizeRichText(product.description) } : null;
});

export async function getRelatedProducts(productId: string, categoryId: string | null, limit = 4) {
  if (!categoryId) return [];
  const rows = await db.query.products.findMany({
    where: and(eq(products.isActive, true), eq(products.categoryId, categoryId), ne(products.id, productId)),
    with: summaryRelations(),
    orderBy: [stockLast(), desc(products.viewsCount)],
    limit,
  });
  return rows.map(toProductSummary);
}

export async function getColorVariants(product: {
  id: string;
  colorGroupId: string | null;
}): Promise<ProductVariantSummary[]> {
  if (!product.colorGroupId) return [];
  const rows = await db.query.products.findMany({
    where: and(eq(products.colorGroupId, product.colorGroupId), eq(products.isActive, true)),
    columns: { id: true, name: true, slug: true, images: true },
    with: { color: true },
  });
  return rows
    .sort((a, b) =>
      a.color && b.color
        ? byPosition(a.color, b.color)
        : a.color
          ? -1
          : b.color
            ? 1
            : a.name.localeCompare(b.name, "fr")
    )
    .map(toVariantSummary);
}

export async function getProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await db.query.products.findMany({
    where: and(inArray(products.id, ids), eq(products.isActive, true)),
    with: summaryRelations(),
  });
  const byId = new Map(rows.map((row) => [row.id, toProductSummary(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

export async function getActiveProductSlugs() {
  return db.select({ slug: products.slug }).from(products).where(eq(products.isActive, true));
}

export async function getAdminProducts() {
  await assertAdmin();
  const rows = await db.query.products.findMany({
    with: { category: true, color: true },
    orderBy: siteOrder(),
  });
  return rows.map(toAdminProduct);
}

export async function getAdminProductOptions(): Promise<ProductLinkOption[]> {
  await assertAdmin();
  const rows = await db.query.products.findMany({
    columns: { id: true, name: true },
    with: { color: { columns: { name: true } } },
    orderBy: [asc(products.name)],
  });
  return rows.map((row) => ({ id: row.id, name: row.name, color: row.color?.name ?? null }));
}

export async function getAdminProduct(id: string) {
  await assertAdmin();
  if (!UUID_PATTERN.test(id)) return null;
  const row = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: { category: true, color: true },
  });
  if (!row) return null;
  const siblings = row.colorGroupId
    ? await db.query.products.findMany({
        where: and(eq(products.colorGroupId, row.colorGroupId), ne(products.id, row.id)),
        columns: { id: true, name: true, slug: true, images: true },
        with: { color: true },
        orderBy: [asc(products.name)],
      })
    : [];
  return { ...toAdminProduct(row), variants: siblings.map(toVariantSummary) };
}
