import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { categories, db, productLots, products } from "@/shared/lib/db";
import { PRODUCTS_CACHE_TAG } from "@/features/products/constants";
import { toShopProduct } from "@/features/products/server/mappers";
import { CATALOGUE_PAGE_SIZE } from "../constants";
import type { CatalogueQuery, CatalogueResult, SortOption } from "../types";

const summaryRelations = {
  category: true as const,
  color: true as const,
  lots: {
    where: eq(productLots.isAvailable, true),
    orderBy: [asc(productLots.sortOrder)],
  },
};

const availableLotCount = sql<number>`(
  select count(*) from product_lots pl
  where pl.product_id = ${products.id} and pl.is_available = true and pl.price > 0
)`;
const hasAnyLot = sql<boolean>`exists (select 1 from product_lots pl where pl.product_id = ${products.id})`;
const effectivePrice = sql<number>`coalesce((
  select min(pl.price) from product_lots pl
  where pl.product_id = ${products.id} and pl.is_available = true and pl.price > 0
), ${products.price})`;
const isOutOfStock = sql<boolean>`(case when ${hasAnyLot} then ${availableLotCount} = 0 else ${products.stock} <= 0 end)`;

function buildConditions(input: CatalogueQuery) {
  const conditions = [eq(products.isActive, true)];

  if (input.categorySlugs && input.categorySlugs.length > 0) {
    conditions.push(
      inArray(
        products.categoryId,
        db.select({ id: categories.id }).from(categories).where(inArray(categories.slug, input.categorySlugs))
      )
    );
  }

  if (input.priceMin !== undefined) {
    conditions.push(sql`${effectivePrice} >= ${input.priceMin}`);
  }
  if (input.priceMax !== undefined && Number.isFinite(input.priceMax)) {
    conditions.push(sql`${effectivePrice} <= ${input.priceMax}`);
  }
  if (input.inStockOnly) {
    conditions.push(sql`${isOutOfStock} = false`);
  }
  if (input.onSaleOnly) {
    conditions.push(
      sql`${availableLotCount} <= 1 and ${products.oldPrice} is not null and ${products.oldPrice} > ${effectivePrice}`
    );
  }
  if (input.query) {
    const pattern = `%${input.query}%`;
    conditions.push(
      or(
        ilike(products.name, pattern),
        ilike(products.description, pattern),
        inArray(
          products.categoryId,
          db.select({ id: categories.id }).from(categories).where(ilike(categories.name, pattern))
        )
      )!
    );
  }

  return and(...conditions);
}

function buildOrder(sort: SortOption) {
  const stockLast = asc(isOutOfStock);
  switch (sort) {
    case "price-asc":
      return [stockLast, asc(effectivePrice)];
    case "price-desc":
      return [stockLast, desc(effectivePrice)];
    case "name":
      return [stockLast, asc(products.name)];
    default:
      return [stockLast, asc(sql`nullif(${products.sortOrder}, 0)`), desc(products.createdAt)];
  }
}

async function loadCataloguePage(input: CatalogueQuery): Promise<CatalogueResult> {
  const where = buildConditions(input);
  const pageSize = input.pageSize ?? CATALOGUE_PAGE_SIZE;
  const page = Math.max(1, input.page ?? 1);

  const [rows, totalRows] = await Promise.all([
    db.query.products.findMany({
      where,
      with: summaryRelations,
      orderBy: buildOrder(input.sort),
      limit: pageSize,
      offset: (page - 1) * pageSize,
    }),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(where),
  ]);

  return {
    products: rows.map(toShopProduct),
    total: totalRows[0]?.count ?? 0,
    page,
    pageSize,
  };
}

export async function getCataloguePage(input: CatalogueQuery): Promise<CatalogueResult> {
  const cached = unstable_cache(() => loadCataloguePage(input), ["catalogue-page", JSON.stringify(input)], {
    revalidate: 120,
    tags: [PRODUCTS_CACHE_TAG],
  });
  return cached();
}

export const getCatalogueFacets = unstable_cache(
  async () => {
    const [counts, total] = await Promise.all([
      db
        .select({ slug: categories.slug, count: sql<number>`count(${products.id})::int` })
        .from(categories)
        .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.isActive, true)))
        .groupBy(categories.slug),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(eq(products.isActive, true)),
    ]);

    const categoryCounts: Record<string, number> = {};
    for (const row of counts) categoryCounts[row.slug] = row.count;
    return { categoryCounts, totalActive: total[0]?.count ?? 0 };
  },
  ["catalogue-facets"],
  { revalidate: 120, tags: [PRODUCTS_CACHE_TAG] }
);
