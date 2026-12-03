import type { DeliveryZone as DeliveryZoneRow } from "@/shared/lib/db/schema";
import type { DeliveryZone, DeliveryZoneOption } from "../types";

export const toDeliveryZone = (row: DeliveryZoneRow): DeliveryZone => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  fee: Number(row.fee),
  estimated_days: row.estimatedDays,
  position: row.sortOrder,
  is_active: row.isActive,
});

export const toDeliveryZoneOption = (row: DeliveryZoneRow): DeliveryZoneOption => ({
  name: row.name,
  fee: Number(row.fee),
  estimated_days: row.estimatedDays,
});
