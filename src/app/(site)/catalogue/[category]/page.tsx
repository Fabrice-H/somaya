import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogueView } from "@/features/catalog/components/CatalogueView";
import { CATALOGUE_PAGE_SIZE } from "@/features/catalog/constants";
import { getCataloguePage, getCatalogueFacets } from "@/features/catalog/server/queries";
import { collectDescendantSlugs, parseCatalogueParams, priceBounds } from "@/features/catalog/utils";
import { getActiveCategories, getCategoryBySlug } from "@/features/categories/server/queries";
import { getLatestProducts } from "@/features/products/server/queries";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Catégorie introuvable | SO'MAYA" };
  return {
    title: `${category.name} | SO'MAYA - Mode & Accessoires`,
    description: category.description ?? `Découvrez notre collection ${category.name}`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const filterParams = parseCatalogueParams(await searchParams);
  const { min, max } = priceBounds(filterParams.price);

  const [category, categories, facets] = await Promise.all([
    getCategoryBySlug(slug),
    getActiveCategories(),
    getCatalogueFacets(),
  ]);
  if (!category) notFound();

  const result = await getCataloguePage({
    categorySlugs: [...collectDescendantSlugs(categories, slug)],
    priceMin: min,
    priceMax: max,
    inStockOnly: filterParams.inStock,
    onSaleOnly: filterParams.onSale,
    query: filterParams.query || undefined,
    sort: filterParams.sort,
    page: filterParams.page,
    pageSize: CATALOGUE_PAGE_SIZE,
  });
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
      params={filterParams}
      activeCategory={category.slug}
      title={category.name}
      recommendations={recommendations}
    />
  );
}
