import { z } from "zod";
import { emailSchema, identifierSchema, phoneSchema } from "@/features/auth/schemas";
import { PASSWORD_MIN_LENGTH, RESET_CODE_LENGTH } from "./constants";

const name = (label: string) => z.string().trim().min(1, `${label} est requis`).max(100, `${label} est trop long`);

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Au moins ${PASSWORD_MIN_LENGTH} caractères`)
  .max(200, "Mot de passe trop long");

export const optionalEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(255)
  .optional()
  .default("")
  .refine((value) => value === "" || emailSchema.safeParse(value).success, "Email invalide");

export const requiredEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "L'e-mail est requis")
  .max(255)
  .pipe(z.email("Email invalide"));

export const registerSchema = z
  .object({
    firstName: name("Le prénom"),
    lastName: name("Le nom"),
    phone: phoneSchema,
    email: requiredEmailSchema,
    password: passwordSchema,
    confirmPassword: z.string().max(200),
    orderNumber: z.string().trim().max(50).optional().default(""),
    next: z.string().trim().max(200).optional().default(""),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne correspondent pas",
  });

export const loginFormSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, "Mot de passe requis").max(200),
  next: z.string().trim().max(200).optional().default(""),
});

export const resetRequestSchema = z.object({ identifier: identifierSchema });

export const resetPasswordSchema = z
  .object({
    identifier: identifierSchema,
    code: z
      .string()
      .trim()
      .transform((value) => value.replace(/\s+/g, ""))
      .pipe(
        z.string().regex(new RegExp(`^\\d{${RESET_CODE_LENGTH}}$`), `Le code comporte ${RESET_CODE_LENGTH} chiffres`)
      ),
    newPassword: passwordSchema,
    confirmPassword: z.string().max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne correspondent pas",
  });

export const profileSchema = z.object({
  firstName: name("Le prénom"),
  lastName: name("Le nom"),
  email: optionalEmailSchema,
  address: z.string().trim().max(300).optional().default(""),
  commune: z.string().trim().max(100).optional().default(""),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis").max(200),
    newPassword: passwordSchema,
    confirmPassword: z.string().max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne correspondent pas",
  });

export const setPasswordSchema = z
  .object({ newPassword: passwordSchema, confirmPassword: z.string().max(200) })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les deux mots de passe ne correspondent pas",
  });

export const guestSchema = z.object({ phone: phoneSchema });

export const claimOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SM-\d{8}-[A-Z0-9]{4}$/, "Numéro de commande invalide (ex. SM-20260922-AB12)"),
  total: z.coerce.number().int().min(0).max(100_000_000),
});

export const orderIdSchema = z.uuid();
