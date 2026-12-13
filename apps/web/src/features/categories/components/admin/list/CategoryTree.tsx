import Link from "next/link";
import Image from "next/image";
import { CornerDownRight, FolderOpen, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/shared/components/admin/ui/Badge";
import { ADMIN_CATEGORIES_PATH } from "@/features/categories/constants";
import { buildCategoryTree, flattenCategoryTree } from "@/features/categories/utils";
import type { Category } from "@/features/categories/types";

type CategoryTreeProps = {
  categories: Category[];
  onDelete: (category: Category) => void;
};

export function CategoryTree({ categories, onDelete }: CategoryTreeProps) {
  const nodes = flattenCategoryTree(buildCategoryTree(categories));
  const childCount = categories.reduce<Record<string, number>>((counts, category) => {
    if (category.parent_id) counts[category.parent_id] = (counts[category.parent_id] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <ul className="m-0 list-none divide-y divide-[var(--som-border)] border border-[var(--som-border)] bg-white p-0">
      {nodes.map((node) => {
        const href = `${ADMIN_CATEGORIES_PATH}/${node.id}`;
        const children = childCount[node.id] ?? 0;
        return (
          <li key={node.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
            <span style={{ width: node.depth * 22 }} aria-hidden className="shrink-0" />
            {node.depth > 0 && (
              <CornerDownRight size={15} strokeWidth={1.5} aria-hidden className="shrink-0 text-[var(--som-gray)]" />
            )}

            <Link
              href={href}
              tabIndex={-1}
              aria-hidden
              className="relative block h-11 w-11 shrink-0 overflow-hidden bg-[var(--som-primary-50)]"
            >
              {node.image_url ? (
                <Image
                  src={node.image_url}
                  alt=""
                  fill
                  className={`object-cover ${node.is_active ? "" : "opacity-50 grayscale"}`}
                  sizes="44px"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[var(--som-primary)]">
                  <FolderOpen size={18} strokeWidth={1.3} />
                </span>
              )}
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={href}
                className={`block truncate text-[14px] transition-colors hover:text-[var(--som-primary)] ${
                  node.depth === 0 ? "font-medium text-[var(--som-ink)]" : "text-[var(--som-ink)]"
                }`}
              >
                {node.name}
              </Link>
              <p className="m-0 truncate text-[11px] text-[var(--som-gray)]">
                /{node.slug}
                {children > 0 && ` · ${children} sous-catégorie${children > 1 ? "s" : ""}`}
              </p>
            </div>

            <Badge tone={node.is_active ? "success" : "neutral"}>{node.is_active ? "En ligne" : "Masquée"}</Badge>

            <div className="flex shrink-0 items-center">
              <Link
                href={href}
                aria-label={`Modifier ${node.name}`}
                title="Modifier"
                className="flex h-10 w-10 items-center justify-center text-[var(--som-gray)] transition-colors hover:text-[var(--som-primary)]"
              >
                <Pencil size={15} strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={() => onDelete(node)}
                aria-label={`Supprimer ${node.name}`}
                title="Supprimer"
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--som-gray)] transition-colors hover:text-[var(--som-error)]"
              >
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
