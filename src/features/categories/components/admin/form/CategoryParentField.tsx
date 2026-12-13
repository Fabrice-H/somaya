"use client";

import { useMemo } from "react";
import { buildCategoryTree, collectDescendantIds, flattenCategoryTree } from "@/features/categories/utils";
import type { Category } from "@/features/categories/types";

type CategoryParentFieldProps = {
  categories: Category[];
  currentId?: string;
  value: string | null | undefined;
  onChange: (parentId: string | null) => void;
};

export function CategoryParentField({ categories, currentId, value, onChange }: CategoryParentFieldProps) {
  const options = useMemo(() => {
    const excluded = currentId
      ? new Set<string>([currentId, ...collectDescendantIds(categories, currentId)])
      : new Set<string>();
    return flattenCategoryTree(buildCategoryTree(categories)).filter((node) => !excluded.has(node.id));
  }, [categories, currentId]);

  return (
    <div>
      <label htmlFor="parent-category" className="mb-2 block text-[13px] font-medium text-[var(--som-ink)]">
        Catégorie parente
      </label>
      <select
        id="parent-category"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || null)}
        className="input-som cursor-pointer"
      >
        <option value="">Aucune (catégorie principale)</option>
        {options.map((node) => (
          <option key={node.id} value={node.id}>
            {`${"    ".repeat(node.depth)}${node.depth > 0 ? "└ " : ""}${node.name}`}
          </option>
        ))}
      </select>
      <p className="mt-1.5 text-[12px] text-[var(--som-gray)]">
        Rangez cette catégorie sous une autre pour créer une sous-catégorie. Plusieurs niveaux sont possibles.
      </p>
    </div>
  );
}
