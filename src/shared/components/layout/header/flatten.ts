import type { NavCategoryNode } from "./types";

export function flattenNavTree(nodes: NavCategoryNode[]): NavCategoryNode[] {
  return nodes.flatMap((node) => [node, ...flattenNavTree(node.children)]);
}
