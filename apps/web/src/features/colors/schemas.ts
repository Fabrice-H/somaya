import { z } from "zod";
import { COLOR_NAME_MAX_LENGTH } from "./constants";

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#?[0-9a-fA-F]{6}$/, "Code couleur invalide (ex. #C19A6B)")
  .transform((value) => `#${value.replace("#", "").toUpperCase()}`);

export const colorSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis").max(COLOR_NAME_MAX_LENGTH, "Nom trop long"),
  hex: hexColorSchema,
});

export const colorIdSchema = z.uuid("Couleur invalide");
