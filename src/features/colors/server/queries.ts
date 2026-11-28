import "server-only";
import { unstable_cache } from "next/cache";
import { asc } from "drizzle-orm";
import { db, productColors } from "@/shared/lib/db";
import type { ProductColor as ProductColorRow } from "@/shared/lib/db/schema";
import { assertAdmin } from "@/features/auth/server/session";
import { COLORS_CACHE_TAG } from "../constants";
import type { ProductColor } from "../types";

export const toProductColor = (row: ProductColorRow): ProductColor => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  hex: row.hex,
  position: row.position,
});

const loadColors = () =>
  db.query.productColors.findMany({ orderBy: [asc(productColors.position), asc(productColors.name)] });

export const getProductColors = unstable_cache(
  async (): Promise<ProductColor[]> => (await loadColors()).map(toProductColor),
  ["product-colors"],
  { revalidate: 300, tags: [COLORS_CACHE_TAG] }
);

export async function getAdminProductColors(): Promise<ProductColor[]> {
  await assertAdmin();
  return (await loadColors()).map(toProductColor);
}
