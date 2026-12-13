import { getCategories } from "@/features/categories/server/queries";
import { CategoryForm } from "@/features/categories/components/admin/form/CategoryForm";

export const metadata = {
  title: "Nouvelle catégorie | Admin SO'MAYA",
};

export default async function NewCategoryPage() {
  const categories = await getCategories();
  return <CategoryForm categories={categories} />;
}
