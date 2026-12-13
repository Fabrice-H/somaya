import type { NavCategory, NavCategoryNode } from "./types";

export function buildNavTree(categories: NavCategory[]): NavCategoryNode[] {
  const ids = new Set(categories.map((category) => category.id));
  const byParent = new Map<string | null, NavCategory[]>();

  for (const category of categories) {
    const parent = category.parentId && ids.has(category.parentId) ? category.parentId : null;
    const bucket = byParent.get(parent);
    if (bucket) bucket.push(category);
    else byParent.set(parent, [category]);
  }

  const build = (parentId: string | null, depth: number): NavCategoryNode[] =>
    (byParent.get(parentId) ?? []).map((category) => ({
      ...category,
      depth,
      children: build(category.id, depth + 1),
    }));

  return build(null, 0);
}
