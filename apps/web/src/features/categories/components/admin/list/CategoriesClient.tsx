"use client";

import { useDeleteCategory } from "@/features/categories/hooks/useDeleteCategory";
import { getCategoryStats } from "@/features/categories/utils";
import { CategoriesEmptyState } from "./CategoriesEmptyState";
import { CategoryStats } from "./CategoryStats";
import { CategoryTree } from "./CategoryTree";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";
import type { Category } from "@/features/categories/types";

type CategoriesClientProps = {
  categories: Category[];
};

export function CategoriesClient({ categories }: CategoriesClientProps) {
  const deletion = useDeleteCategory();

  return (
    <div className="space-y-8">
      <CategoryStats {...getCategoryStats(categories)} />

      {categories.length === 0 ? (
        <CategoriesEmptyState />
      ) : (
        <CategoryTree categories={categories} onDelete={deletion.open} />
      )}

      {deletion.target && (
        <DeleteCategoryDialog
          name={deletion.target.name}
          loading={deletion.loading}
          onCancel={deletion.close}
          onConfirm={deletion.confirm}
        />
      )}
    </div>
  );
}
