import type { Metadata } from "next";
import { getCategories } from "@/features/categories/server/queries";
import { getProductColors } from "@/features/colors/server/queries";
import { ProductForm } from "@/features/products/components/admin/form/ProductForm";
import { getAdminProductOptions } from "@/features/products/server/queries";

export const metadata: Metadata = {
  title: "Nouveau produit | Admin SO'MAYA",
};

export default async function NewProductPage() {
  const [categories, colors, linkOptions] = await Promise.all([
    getCategories(),
    getProductColors(),
    getAdminProductOptions(),
  ]);
  return <ProductForm categories={categories} colors={colors} linkOptions={linkOptions} />;
}
