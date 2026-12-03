"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { customers, db } from "@/shared/lib/db";
import { SITE } from "@/shared/config/site";
import { requireAdmin } from "@/features/auth/server/session";
import { RESET_ADMIN_CODE_TTL_MS } from "@/features/account/constants";
import { issueResetCode } from "@/features/account/server/password-reset";
import { buildAdminResetMessage } from "@/features/account/utils";
import { CUSTOMERS_PATH } from "../constants";
import { customerIdSchema, updateCustomerNotesSchema } from "../schemas";
import type { CustomerActionResult, ResetCodeResult } from "../types";

const siteUrl = () => (process.env.SITE_URL ?? process.env.AUTH_URL ?? SITE.url).replace(/\/$/, "");

export async function updateCustomerNotes(input: unknown): Promise<CustomerActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Non autorisé" };

  const parsed = updateCustomerNotesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Note invalide" };

  try {
    const updated = await db
      .update(customers)
      .set({ notes: parsed.data.notes || null, updatedAt: new Date() })
      .where(eq(customers.id, parsed.data.id))
      .returning({ id: customers.id });
    if (updated.length === 0) return { ok: false, error: "Client introuvable" };
  } catch (error) {
    console.error("updateCustomerNotes failed", error);
    return { ok: false, error: "Erreur lors de l'enregistrement" };
  }

  revalidatePath(`${CUSTOMERS_PATH}/${parsed.data.id}`);
  return { ok: true };
}

export async function generateCustomerResetCode(id: string): Promise<ResetCodeResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "Non autorisé" };

  const parsed = customerIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Client introuvable" };

  try {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, parsed.data),
      columns: { id: true, firstName: true, passwordHash: true },
    });
    if (!customer) return { ok: false, error: "Client introuvable" };
    if (!customer.passwordHash) return { ok: false, error: "Cette cliente n'a pas encore de mot de passe" };

    const { code, expiresAt } = await issueResetCode(customer.id, RESET_ADMIN_CODE_TTL_MS);
    revalidatePath(`${CUSTOMERS_PATH}/${customer.id}`);
    return {
      ok: true,
      code,
      expiresAt: expiresAt.toISOString(),
      message: buildAdminResetMessage(customer.firstName, code, RESET_ADMIN_CODE_TTL_MS / 60_000, siteUrl()),
    };
  } catch (error) {
    console.error("generateCustomerResetCode failed", error);
    return { ok: false, error: "Erreur lors de la génération du code" };
  }
}
