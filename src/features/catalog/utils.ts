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
