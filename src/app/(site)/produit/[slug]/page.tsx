import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MetaEvent } from "@/features/meta/components/MetaEvent";
import { viewContentParams } from "@/features/meta/utils";
import { ProductDetail } from "@/features/products/components/detail/ProductDetail";
import { isRecentlyAdded } from "@/features/products/utils";
import { RelatedProducts } from "@/features/products/components/RelatedProducts";
import { buildProductJsonLd, buildProductMetadata } from "@/features/products/seo";
import { getActiveCategories } from "@/features/categories/server/queries";
import { categoryTrail } from "@/features/catalog/utils";
import {
  getActiveProductSlugs,
  getColorVariants,
  getProductDetail,
  getRelatedProducts,
} from "@/features/products/server/queries";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  try {
    return await getActiveProductSlugs();
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  return product ? buildProductMetadata(product) : { title: "Produit introuvable | SO'MAYA" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (!product) notFound();

  const [relatedProducts, variants, activeCategories] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId),
    getColorVariants(product),
    getActiveCategories(),
  ]);

  const trail = product.category
    ? categoryTrail(activeCategories, product.category.slug).map((node) => ({ name: node.name, slug: node.slug }))
    : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductJsonLd(product)).replace(/</g, "\\u003c") }}
      />
      <ProductDetail
        product={product}
        variants={variants}
        categoryTrail={trail}
        isNew={product.isNew && isRecentlyAdded(product.createdAt)}
      />
      <MetaEvent name="ViewContent" params={viewContentParams(product)} />
      <RelatedProducts products={relatedProducts} />
    </>
  );
}
