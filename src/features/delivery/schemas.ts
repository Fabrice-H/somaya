import { z } from "zod";
import { DELIVERY_ESTIMATE_MAX_LENGTH, DELIVERY_FEE_MAX, DELIVERY_ZONE_NAME_MAX_LENGTH } from "./constants";

export const deliveryZoneSchema = z.object({
  name: z.string().trim().min(1, "Le nom de la commune est requis").max(DELIVERY_ZONE_NAME_MAX_LENGTH, "Nom trop long"),
  fee: z
    .number()
    .int("Les frais doivent être un montant entier")
    .min(0, "Les frais doivent être positifs")
    .max(DELIVERY_FEE_MAX, "Montant trop élevé"),
  estimated_days: z.string().trim().max(DELIVERY_ESTIMATE_MAX_LENGTH, "Délai trop long").optional().default(""),
  is_active: z.boolean().default(true),
});

export const deliveryZoneIdSchema = z.uuid("Zone invalide");
