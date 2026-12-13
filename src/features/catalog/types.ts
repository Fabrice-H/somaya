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

export type CatalogueQuery = {
  categorySlugs: string[] | null;
  priceMin?: number;
  priceMax?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  query?: string;
  sort: SortOption;
  page?: number;
  pageSize?: number;
};

export type CatalogueResult = {
  products: import("@/features/products/types").ShopProduct[];
  total: number;
  page: number;
  pageSize: number;
};
