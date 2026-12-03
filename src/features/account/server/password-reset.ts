import "server-only";
import { randomInt } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { customers, db } from "@/shared/lib/db";
import { hashPassword, verifyPassword } from "@/features/auth/server/password";
import { sendText } from "@/features/whatsapp/server/client";
import { getWhatsappConfig } from "@/features/whatsapp/server/config";
import { RESET_CODE_LENGTH, RESET_CODE_TTL_MS, RESET_MAX_ATTEMPTS } from "../constants";
import { buildResetCodeMessage } from "../utils";

type Customer = typeof customers.$inferSelect;

export type IssuedResetCode = { code: string; expiresAt: Date };

export function generateResetCode(): string {
  return randomInt(0, 10 ** RESET_CODE_LENGTH)
    .toString()
    .padStart(RESET_CODE_LENGTH, "0");
}

export async function issueResetCode(customerId: string, ttlMs = RESET_CODE_TTL_MS): Promise<IssuedResetCode> {
  const code = generateResetCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMs);
  await db
    .update(customers)
    .set({
      passwordResetHash: await hashPassword(code),
      passwordResetExpiresAt: expiresAt,
      passwordResetAttempts: 0,
      passwordResetRequestedAt: now,
      updatedAt: now,
    })
    .where(eq(customers.id, customerId));
  return { code, expiresAt };
}

export function canDeliverResetCode(): boolean {
  return getWhatsappConfig() !== null;
}

export async function deliverResetCode(phone: string, code: string): Promise<boolean> {
  if (!canDeliverResetCode()) return false;
  const result = await sendText(phone.replace(/\D/g, ""), buildResetCodeMessage(code, RESET_CODE_TTL_MS / 60_000));
  if (!result.ok) console.error("deliverResetCode failed", result.error);
  return result.ok;
}

export async function verifyResetCode(customer: Customer, code: string): Promise<boolean> {
  const { passwordResetHash, passwordResetExpiresAt, passwordResetAttempts } = customer;
  if (!passwordResetHash || !passwordResetExpiresAt) return false;
  if (passwordResetExpiresAt.getTime() < Date.now() || passwordResetAttempts >= RESET_MAX_ATTEMPTS) return false;

  const valid = await verifyPassword(code, passwordResetHash);
  if (!valid) {
    await db
      .update(customers)
      .set({ passwordResetAttempts: sql`${customers.passwordResetAttempts} + 1` })
      .where(eq(customers.id, customer.id));
  }
  return valid;
}

export async function completePasswordReset(customerId: string, newPassword: string): Promise<void> {
  const now = new Date();
  await db
    .update(customers)
    .set({
      passwordHash: await hashPassword(newPassword),
      isGuest: false,
      passwordResetHash: null,
      passwordResetExpiresAt: null,
      passwordResetAttempts: 0,
      passwordResetRequestedAt: null,
      updatedAt: now,
    })
    .where(eq(customers.id, customerId));
}
