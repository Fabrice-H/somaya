import type { PRICE_RANGES } from "./constants";

export type SortOption = "newest" | "price-asc" | "price-desc" | "name";

export type PriceRangeKey = (typeof PRICE_RANGES)[number]["key"];

export type CatalogueCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  parentId?: string | null;
};

export type CatalogueCategoryNode = CatalogueCategory & {
  depth: number;
  children: CatalogueCategoryNode[];
};

export type CatalogueFilters = {
  query: string;
  category: string | null;
  priceRange: PriceRangeKey | null;
  inStockOnly: boolean;
  onSaleOnly: boolean;
};
