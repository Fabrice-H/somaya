import type { z } from "zod";
import type { deliveryZoneSchema } from "./schemas";

export type DeliveryZone = {
  id: string;
  name: string;
  slug: string;
  fee: number;
  estimated_days: string | null;
  position: number;
  is_active: boolean;
};

export type DeliveryZoneOption = { name: string; fee: number; estimated_days: string | null };

export type DeliveryZoneInput = z.input<typeof deliveryZoneSchema>;

export type DeliveryZoneFormValues = { name: string; fee: string; estimated_days: string; is_active: boolean };

export type DeliveryZoneActionResult =
  { success: true; id?: string; slug?: string } | { success: false; error: string };

export type DeliveryZonesFeedback = { type: "success" | "error"; text: string };
