import type { Metadata } from "next";
import { CatalogueView } from "@/features/catalog/components/CatalogueView";
import { CATALOGUE_PAGE_SIZE } from "@/features/catalog/constants";
import { getCataloguePage, getCatalogueFacets } from "@/features/catalog/server/queries";
import { parseCatalogueParams, priceBounds } from "@/features/catalog/utils";
import { getActiveCategories } from "@/features/categories/server/queries";
import { getLatestProducts } from "@/features/products/server/queries";

export const metadata: Metadata = {
  title: "Catalogue | SO'MAYA - Mode & Accessoires",
  description:
    "Découvrez notre collection complète de bijoux, sacs, vêtements, montres et accessoires. Livraison à Abidjan.",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CataloguePage({ searchParams }: Props) {
  const params = parseCatalogueParams(await searchParams);
  const { min, max } = priceBounds(params.price);

  const [categories, facets, result] = await Promise.all([
    getActiveCategories(),
    getCatalogueFacets(),
    getCataloguePage({
      categorySlugs: null,
      priceMin: min,
      priceMax: max,
      inStockOnly: params.inStock,
      onSaleOnly: params.onSale,
      query: params.query || undefined,
      sort: params.sort,
      page: params.page,
      pageSize: CATALOGUE_PAGE_SIZE,
    }),
  ]);
  const recommendations = result.products.length === 0 ? await getLatestProducts(3) : [];

  return (
    <CatalogueView
      categories={categories}
      categoryCounts={facets.categoryCounts}
      totalActive={facets.totalActive}
      products={result.products}
      total={result.total}
      page={result.page}
      pageSize={result.pageSize}
      params={params}
      activeCategory={null}
      title="La boutique"
      recommendations={recommendations}
    />
  );
}
