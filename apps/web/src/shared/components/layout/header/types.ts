export type NavCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  parentId?: string | null;
};

export type NavCategoryNode = NavCategory & {
  depth: number;
  children: NavCategoryNode[];
};

export type HeaderPanel = "shop" | "search" | "mobile" | null;
