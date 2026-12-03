import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, eq, sql } from "drizzle-orm";
import { db, deliveryZones } from "@/shared/lib/db";
import { assertAdmin } from "@/features/auth/server/session";
import { DELIVERY_ZONES_CACHE_TAG } from "../constants";
import type { DeliveryZone, DeliveryZoneOption } from "../types";
import { toDeliveryZone, toDeliveryZoneOption } from "./mappers";

const byPosition = () => [asc(deliveryZones.sortOrder), asc(deliveryZones.name)];

export const getDeliveryZones = unstable_cache(
  async (): Promise<DeliveryZoneOption[]> => {
    const rows = await db.query.deliveryZones.findMany({
      where: eq(deliveryZones.isActive, true),
      orderBy: byPosition(),
    });
    return rows.map(toDeliveryZoneOption);
  },
  ["delivery-zones"],
  { revalidate: 300, tags: [DELIVERY_ZONES_CACHE_TAG] }
);

export async function getDeliveryZoneByName(name: string): Promise<{ id: string; name: string; fee: number } | null> {
  const row = await db.query.deliveryZones.findFirst({
    where: and(eq(deliveryZones.isActive, true), sql`lower(${deliveryZones.name}) = lower(${name.trim()})`),
    columns: { id: true, name: true, fee: true },
  });
  return row ? { id: row.id, name: row.name, fee: Number(row.fee) } : null;
}

export async function getAdminDeliveryZones(): Promise<DeliveryZone[]> {
  await assertAdmin();
  const rows = await db.query.deliveryZones.findMany({ orderBy: byPosition() });
  return rows.map(toDeliveryZone);
}
