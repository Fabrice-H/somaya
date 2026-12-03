"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db, deliveryZones } from "@/shared/lib/db";
import { generateSlug } from "@/shared/lib/utils";
import { requireAdmin } from "@/features/auth/server/session";
import { ADMIN_SETTINGS_PATH, DELIVERY_ZONES_CACHE_TAG } from "../constants";
import { deliveryZoneIdSchema, deliveryZoneSchema } from "../schemas";
import type { DeliveryZoneActionResult, DeliveryZoneInput } from "../types";

const UNAUTHORIZED: DeliveryZoneActionResult = { success: false, error: "Non autorisé" };
const NOT_FOUND: DeliveryZoneActionResult = { success: false, error: "Zone introuvable" };
const DUPLICATE = "Cette commune existe déjà";
const INVALID_NAME = "Le nom est invalide";

type ZoneValues = { name: string; fee: number; estimated_days: string; is_active: boolean };

function revalidateZones() {
  revalidatePath(ADMIN_SETTINGS_PATH);
  revalidatePath("/commande");
  updateTag(DELIVERY_ZONES_CACHE_TAG);
}

async function slugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const existing = await db.query.deliveryZones.findFirst({
    where: exceptId ? and(eq(deliveryZones.slug, slug), ne(deliveryZones.id, exceptId)) : eq(deliveryZones.slug, slug),
    columns: { id: true },
  });
  return Boolean(existing);
}

const toColumns = (data: ZoneValues) => ({
  name: data.name,
  fee: String(data.fee),
  estimatedDays: data.estimated_days || null,
  isActive: data.is_active,
});

export async function createDeliveryZone(input: DeliveryZoneInput): Promise<DeliveryZoneActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsed = deliveryZoneSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const slug = generateSlug(parsed.data.name);
  if (!slug) return { success: false, error: INVALID_NAME };

  try {
    if (await slugTaken(slug)) return { success: false, error: DUPLICATE };
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(deliveryZones);
    const [row] = await db
      .insert(deliveryZones)
      .values({ ...toColumns(parsed.data), slug, sortOrder: count })
      .returning({ id: deliveryZones.id });
    revalidateZones();
    return { success: true, id: row.id, slug };
  } catch (error) {
    console.error("createDeliveryZone failed:", error);
    return { success: false, error: "Erreur lors de la création" };
  }
}

export async function updateDeliveryZone(id: string, input: DeliveryZoneInput): Promise<DeliveryZoneActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsedId = deliveryZoneIdSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;
  const parsed = deliveryZoneSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const slug = generateSlug(parsed.data.name);
  if (!slug) return { success: false, error: INVALID_NAME };

  try {
    if (await slugTaken(slug, parsedId.data)) return { success: false, error: DUPLICATE };
    const updated = await db
      .update(deliveryZones)
      .set({ ...toColumns(parsed.data), slug, updatedAt: new Date() })
      .where(eq(deliveryZones.id, parsedId.data))
      .returning({ id: deliveryZones.id });
    if (updated.length === 0) return NOT_FOUND;
    revalidateZones();
    return { success: true, slug };
  } catch (error) {
    console.error("updateDeliveryZone failed:", error);
    return { success: false, error: "Erreur lors de la mise à jour" };
  }
}

export async function deleteDeliveryZone(id: string): Promise<DeliveryZoneActionResult> {
  if (!(await requireAdmin())) return UNAUTHORIZED;

  const parsedId = deliveryZoneIdSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;

  try {
    await db.delete(deliveryZones).where(eq(deliveryZones.id, parsedId.data));
    revalidateZones();
    return { success: true };
  } catch (error) {
    console.error("deleteDeliveryZone failed:", error);
    return { success: false, error: "Erreur lors de la suppression" };
  }
}
