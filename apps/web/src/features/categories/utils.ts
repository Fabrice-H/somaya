import { EMPTY_RICH_TEXT } from "./constants";
import type { Category, CategoryInput, CategoryTreeNode } from "./types";

export function toCategoryFormValues(category?: Category): CategoryInput {
  return {
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    description: category?.description ?? "",
    image_url: category?.image_url ?? null,
    parent_id: category?.parent_id ?? null,
    position: category?.position ?? 0,
    is_active: category?.is_active ?? true,
  };
}

export function normalizeRichText(value: string): string | null {
  return value && value !== EMPTY_RICH_TEXT ? value : null;
}

export function parsePositionInput(value: string): number {
  return value === "" ? 0 : parseInt(value, 10) || 0;
}

export function getCategoryStats(categories: Category[]) {
  return {
    total: categories.length,
    withImage: categories.filter((category) => category.image_url).length,
    active: categories.filter((category) => category.is_active).length,
  };
}

const byDisplayOrder = (a: Category, b: Category) => a.position - b.position || a.name.localeCompare(b.name, "fr");

export function buildCategoryTree<T extends Category>(categories: T[]): (T & CategoryTreeNode)[] {
  const byParent = new Map<string | null, T[]>();
  const ids = new Set(categories.map((category) => category.id));

  for (const category of categories) {
    const parent = category.parent_id && ids.has(category.parent_id) ? category.parent_id : null;
    const bucket = byParent.get(parent);
    if (bucket) bucket.push(category);
    else byParent.set(parent, [category]);
  }

  const build = (parentId: string | null, depth: number): (T & CategoryTreeNode)[] =>
    (byParent.get(parentId) ?? [])
      .slice()
      .sort(byDisplayOrder)
      .map((category) => ({ ...category, depth, children: build(category.id, depth + 1) }));

  return build(null, 0);
}

export function flattenCategoryTree<T extends Category>(nodes: (T & CategoryTreeNode)[]): (T & CategoryTreeNode)[] {
  return nodes.flatMap((node) => [node, ...flattenCategoryTree(node.children as (T & CategoryTreeNode)[])]);
}

type CategoryRef = Pick<Category, "id" | "parent_id">;

export function collectDescendantIds(categories: CategoryRef[], rootId: string): Set<string> {
  const childrenOf = new Map<string, string[]>();
  for (const category of categories) {
    if (!category.parent_id) continue;
    const bucket = childrenOf.get(category.parent_id);
    if (bucket) bucket.push(category.id);
    else childrenOf.set(category.parent_id, [category.id]);
  }

  const result = new Set<string>();
  const stack = [rootId];
  while (stack.length) {
    const current = stack.pop()!;
    for (const child of childrenOf.get(current) ?? []) {
      if (!result.has(child)) {
        result.add(child);
        stack.push(child);
      }
    }
  }
  return result;
}

export function collectDescendantSlugs(categories: Category[], rootSlug: string): Set<string> {
  const root = categories.find((category) => category.slug === rootSlug);
  const slugs = new Set<string>([rootSlug]);
  if (!root) return slugs;
  const descendantIds = collectDescendantIds(categories, root.id);
  for (const category of categories) {
    if (descendantIds.has(category.id)) slugs.add(category.slug);
  }
  return slugs;
}
