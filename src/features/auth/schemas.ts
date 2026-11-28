import { z } from "zod";
import { normalizePhone } from "@/shared/lib/phone";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(255).email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis").max(200),
});

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .refine((value) => normalizePhone(value) !== null, "Numéro de téléphone invalide (10 chiffres attendus)");

export const emailSchema = z.string().trim().toLowerCase().max(255).pipe(z.email("Email invalide"));

export const identifierSchema = z
  .string()
  .trim()
  .max(255)
  .refine(
    (value) => normalizePhone(value) !== null || emailSchema.safeParse(value).success,
    "Entrez votre numéro de téléphone ou votre e-mail"
  );

export const resolveIdentifier = (value: string): { phone: string } | { email: string } | null => {
  const phone = normalizePhone(value);
  if (phone) return { phone };
  const email = emailSchema.safeParse(value);
  return email.success ? { email: email.data } : null;
};

export const customerLoginSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, "Mot de passe requis").max(200),
});

export const guestLoginSchema = z.object({
  phone: phoneSchema,
  token: z.string().min(10).max(200),
});
