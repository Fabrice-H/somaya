import { effectivePrice, isOnSale, isOutOfStock } from "@/features/products/utils";
import type { ShopProduct } from "@/features/products/types";
import { PRICE_RANGES } from "./constants";
import type { CatalogueCategory, CatalogueCategoryNode, CatalogueFilters, PriceRangeKey, SortOption } from "./types";

function inRange(product: ShopProduct, key: PriceRangeKey): boolean {
  const range = PRICE_RANGES.find((r) => r.key === key)!;
  const price = effectivePrice(product);
  return price >= range.min && price <= range.max;
}

export function matchesFilters(
  product: ShopProduct,
  filters: CatalogueFilters,
  categorySlugs?: Set<string> | null
): boolean {
  if (filters.query) {
    const haystack = `${product.name} ${product.description ?? ""} ${product.category?.name ?? ""}`.toLowerCase();
    if (!haystack.includes(filters.query)) return false;
  }
  if (filters.category) {
    const slug = product.category?.slug;
    if (!slug) return false;
    if (categorySlugs ? !categorySlugs.has(slug) : slug !== filters.category) return false;
  }
  if (filters.priceRange && !inRange(product, filters.priceRange)) return false;
  if (filters.inStockOnly && isOutOfStock(product)) return false;
  if (filters.onSaleOnly && !isOnSale(product)) return false;
  return true;
}

function sitePosition(product: ShopProduct): number {
  return product.sortOrder > 0 ? product.sortOrder : Number.MAX_SAFE_INTEGER;
}

export function compareProducts(sortBy: SortOption) {
  return (a: ShopProduct, b: ShopProduct) => {
    const stockOrder = Number(isOutOfStock(a)) - Number(isOutOfStock(b));
    if (stockOrder !== 0) return stockOrder;
    switch (sortBy) {
      case "price-asc":
        return effectivePrice(a) - effectivePrice(b);
      case "price-desc":
        return effectivePrice(b) - effectivePrice(a);
      case "name":
        return a.name.localeCompare(b.name, "fr");
      default:
        return sitePosition(a) - sitePosition(b) || (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    }
  };
}

export function countByCategory(products: ShopProduct[]): Record<string, number> {
  return products.reduce<Record<string, number>>((counts, product) => {
    const slug = product.category?.slug;
    if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    return counts;
  }, {});
}

export function buildCategoryTree(categories: CatalogueCategory[]): CatalogueCategoryNode[] {
  const ids = new Set(categories.map((category) => category.id));
  const byParent = new Map<string | null, CatalogueCategory[]>();

  for (const category of categories) {
    const parent = category.parentId && ids.has(category.parentId) ? category.parentId : null;
    const bucket = byParent.get(parent);
    if (bucket) bucket.push(category);
    else byParent.set(parent, [category]);
  }

  const build = (parentId: string | null, depth: number): CatalogueCategoryNode[] =>
    (byParent.get(parentId) ?? []).map((category) => ({
      ...category,
      depth,
      children: build(category.id, depth + 1),
    }));

  return build(null, 0);
}

export function collectDescendantSlugs(categories: CatalogueCategory[], rootSlug: string): Set<string> {
  const root = categories.find((category) => category.slug === rootSlug);
  const slugs = new Set<string>([rootSlug]);
  if (!root) return slugs;

  const childrenOf = new Map<string, CatalogueCategory[]>();
  for (const category of categories) {
    if (!category.parentId) continue;
    const bucket = childrenOf.get(category.parentId);
    if (bucket) bucket.push(category);
    else childrenOf.set(category.parentId, [category]);
  }

  const stack = [root.id];
  while (stack.length) {
    const current = stack.pop()!;
    for (const child of childrenOf.get(current) ?? []) {
      slugs.add(child.slug);
      stack.push(child.id);
    }
  }
  return slugs;
}

export function categoryTrail(categories: CatalogueCategory[], slug: string): CatalogueCategory[] {
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const byId = new Map(categories.map((category) => [category.id, category]));
  const trail: CatalogueCategory[] = [];
  const seen = new Set<string>();

  let current = bySlug.get(slug);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    trail.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

export function subtreeCounts(
  nodes: CatalogueCategoryNode[],
  ownCounts: Record<string, number>
): Record<string, number> {
  const totals: Record<string, number> = {};
  const visit = (node: CatalogueCategoryNode): number => {
    let total = ownCounts[node.slug] ?? 0;
    for (const child of node.children) total += visit(child);
    totals[node.slug] = total;
    return total;
  };
  nodes.forEach(visit);
  return totals;
}

export function pruneEmpty(nodes: CatalogueCategoryNode[], totals: Record<string, number>): CatalogueCategoryNode[] {
  return nodes
    .filter((node) => (totals[node.slug] ?? 0) > 0)
    .map((node) => ({ ...node, children: pruneEmpty(node.children, totals) }));
}

const SORTS = new Set<SortOption>(["newest", "price-asc", "price-desc", "name"]);

export type CatalogueParams = {
  page: number;
  sort: SortOption;
  price: PriceRangeKey | null;
  inStock: boolean;
  onSale: boolean;
  query: string;
};

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function parseCatalogueParams(searchParams: Record<string, string | string[] | undefined>): CatalogueParams {
  const sortRaw = firstValue(searchParams.tri || searchParams.sort) as SortOption;
  const priceRaw = firstValue(searchParams.prix || searchParams.price) as PriceRangeKey;
  const pageRaw = parseInt(firstValue(searchParams.page), 10);

  return {
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
    sort: SORTS.has(sortRaw) ? sortRaw : "newest",
    price: PRICE_RANGES.some((range) => range.key === priceRaw) ? priceRaw : null,
    inStock: firstValue(searchParams.stock) === "1",
    onSale: firstValue(searchParams.promo) === "1",
    query: firstValue(searchParams.q).trim(),
  };
}

export function priceBounds(key: PriceRangeKey | null): { min?: number; max?: number } {
  if (!key) return {};
  const range = PRICE_RANGES.find((r) => r.key === key);
  if (!range) return {};
  return { min: range.min, max: Number.isFinite(range.max) ? range.max : undefined };
}

export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function paginationRange(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "ellipsis")[] = [];
  let prev = 0;
  for (const page of sorted) {
    if (page - prev > 1) result.push("ellipsis");
    result.push(page);
    prev = page;
  }
  return result;
}
