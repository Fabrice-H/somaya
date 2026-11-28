"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db, productColors } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/server/session";
import { PRODUCTS_CACHE_TAG } from "@/features/products/constants";
import { ADMIN_COLORS_PATH, ADMIN_SETTINGS_PATH, COLORS_CACHE_TAG } from "../constants";
import { colorIdSchema, colorSchema } from "../schemas";
import { colorSlug } from "../utils";
import type { ColorActionResult, ColorInput } from "../types";

const UNAUTHORIZED: ColorActionResult = { success: false, error: "Non autorisé" };
const DUPLICATE = "Une couleur porte déjà ce nom";

function revalidateColors() {
  revalidatePath(ADMIN_SETTINGS_PATH);
  revalidatePath(ADMIN_COLORS_PATH);
  updateTag(COLORS_CACHE_TAG);
  updateTag(PRODUCTS_CACHE_TAG);
}

async function slugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const existing = await db.query.productColors.findFirst({
    where: exceptId ? and(eq(productColors.slug, slug), ne(productColors.id, exceptId)) : eq(productColors.slug, slug),
    columns: { id: true },
  });
  return Boolean(existing);
}

export async function createColor(input: ColorInput): Promise<ColorActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsed = colorSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const slug = colorSlug(parsed.data.name);
  if (!slug) return { success: false, error: "Le nom est invalide" };

  try {
    if (await slugTaken(slug)) return { success: false, error: DUPLICATE };
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(productColors);
    const [row] = await db
      .insert(productColors)
      .values({ ...parsed.data, slug, position: count })
      .returning({ id: productColors.id });
    revalidateColors();
    return { success: true, id: row.id };
  } catch (error) {
    console.error("createColor failed:", error);
    return { success: false, error: "Erreur lors de la création" };
  }
}

export async function updateColor(id: string, input: ColorInput): Promise<ColorActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsedId = colorIdSchema.safeParse(id);
  if (!parsedId.success) return { success: false, error: "Couleur introuvable" };
  const parsed = colorSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const slug = colorSlug(parsed.data.name);
  if (!slug) return { success: false, error: "Le nom est invalide" };

  try {
    if (await slugTaken(slug, parsedId.data)) return { success: false, error: DUPLICATE };
    await db
      .update(productColors)
      .set({ ...parsed.data, slug, updatedAt: new Date() })
      .where(eq(productColors.id, parsedId.data));
    revalidateColors();
    return { success: true };
  } catch (error) {
    console.error("updateColor failed:", error);
    return { success: false, error: "Erreur lors de la mise à jour" };
  }
}

export async function deleteColor(id: string): Promise<ColorActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsedId = colorIdSchema.safeParse(id);
  if (!parsedId.success) return { success: false, error: "Couleur introuvable" };

  try {
    await db.delete(productColors).where(eq(productColors.id, parsedId.data));
    revalidateColors();
    return { success: true };
  } catch (error) {
    console.error("deleteColor failed:", error);
    return { success: false, error: "Erreur lors de la suppression" };
  }
}
