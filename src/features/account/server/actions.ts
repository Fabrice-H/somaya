"use server";

import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, gte, isNull } from "drizzle-orm";
import { customers, db, orders } from "@/shared/lib/db";
import { normalizePhone } from "@/shared/lib/phone";
import { consumeRateLimit, getClientIp, resetRateLimit } from "@/shared/lib/rate-limit";
import { LOGIN_RATE_LIMIT } from "@/features/auth/constants";
import { signIn, signOut } from "@/features/auth/server/auth";
import { findCustomerByIdentifier, isEmailTaken } from "@/features/auth/server/customer-lookup";
import { hashPassword, verifyPassword } from "@/features/auth/server/password";
import { emitEvent } from "@/features/events/server/events";
import {
  ACCOUNT_PATH,
  ACCOUNT_PROFILE_PATH,
  CLAIM_MAX_AGE_MS,
  CLAIM_RATE_LIMIT,
  REGISTER_RATE_LIMIT,
  RESET_REQUEST_RATE_LIMIT,
  RESET_VERIFY_RATE_LIMIT,
} from "../constants";
import {
  changePasswordSchema,
  claimOrderSchema,
  guestSchema,
  loginFormSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
  resetRequestSchema,
  setPasswordSchema,
} from "../schemas";
import type { AccountActionResult, AccountFormState, GuestActionResult } from "../types";
import { maskPhone } from "../utils";
import { createGuestToken } from "./guest-token";
import {
  canDeliverResetCode,
  completePasswordReset,
  deliverResetCode,
  issueResetCode,
  verifyResetCode,
} from "./password-reset";
import { getCustomerSession } from "./session";

const TOO_MANY_ATTEMPTS = "Trop de tentatives. Réessayez dans quelques minutes.";
const EMAIL_TAKEN = "Cet e-mail est déjà utilisé par un autre compte.";

const fieldErrorsOf = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.reduce<Record<string, string[]>>((acc, issue) => {
    const key = String(issue.path[0] ?? "form");
    acc[key] = [...(acc[key] ?? []), issue.message];
    return acc;
  }, {});

const safeNext = (value: string) => (value.startsWith("/") && !value.startsWith("//") ? value : ACCOUNT_PATH);

const SECRET_FIELDS = new Set(["password", "currentPassword", "newPassword", "confirmPassword"]);

const formValues = (formData: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((key) => [key, String(formData.get(key) ?? "")]));

const keep = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).filter(([key]) => !SECRET_FIELDS.has(key)));

export async function registerAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = formValues(formData, [
    "firstName",
    "lastName",
    "phone",
    "email",
    "password",
    "confirmPassword",
    "orderNumber",
    "next",
  ]);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues), values: keep(values) };

  const ip = await getClientIp();
  if (!consumeRateLimit(`register:${ip}`, REGISTER_RATE_LIMIT))
    return { error: TOO_MANY_ATTEMPTS, values: keep(values) };

  const phone = normalizePhone(parsed.data.phone)!;
  const email = parsed.data.email;
  const existing = await db.query.customers.findFirst({ where: eq(customers.phone, phone) });
  if (existing?.passwordHash) {
    return { fieldErrors: { phone: ["Un compte existe déjà avec ce numéro. Connectez-vous."] }, values: keep(values) };
  }
  if (await isEmailTaken(email, existing?.id)) {
    return { fieldErrors: { email: [EMAIL_TAKEN] }, values: keep(values) };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const now = new Date();
  let customerId: string;
  let created = false;

  if (existing) {
    await db
      .update(customers)
      .set({
        passwordHash,
        isGuest: false,
        accountCreatedAt: existing.accountCreatedAt ?? now,
        email,
        firstName: existing.firstName || parsed.data.firstName,
        lastName: existing.lastName || parsed.data.lastName,
        updatedAt: now,
      })
      .where(eq(customers.id, existing.id));
    customerId = existing.id;
  } else {
    const [row] = await db
      .insert(customers)
      .values({
        phone,
        email,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        passwordHash,
        accountCreatedAt: now,
      })
      .returning({ id: customers.id });
    customerId = row.id;
    created = true;
  }

  if (parsed.data.orderNumber) {
    await db
      .update(orders)
      .set({ claimedAt: now })
      .where(
        and(
          eq(orders.orderNumber, parsed.data.orderNumber),
          eq(orders.customerId, customerId),
          isNull(orders.claimedAt),
          gte(orders.createdAt, new Date(now.getTime() - CLAIM_MAX_AGE_MS))
        )
      );
  }

  if (created) await emitEvent({ type: "customer.created", customerId });

  try {
    await signIn("customer", { identifier: phone, password: parsed.data.password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Compte créé, mais la connexion a échoué. Connectez-vous.", values: keep(values) };
    }
    throw error;
  }

  redirect(safeNext(parsed.data.next));
}

export async function customerLoginAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = formValues(formData, ["identifier", "password", "next"]);
  const parsed = loginFormSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues), values: keep(values) };

  const identifier = parsed.data.identifier;
  const ip = await getClientIp();
  const keys = [`customer-login:ip:${ip}`, `customer-login:id:${identifier.toLowerCase()}`];
  if (!keys.every((key) => consumeRateLimit(key, LOGIN_RATE_LIMIT))) {
    return { error: TOO_MANY_ATTEMPTS, values: keep(values) };
  }

  const lookup = await findCustomerByIdentifier(identifier);
  if (lookup.kind === "ambiguous") {
    return {
      error: "Plusieurs comptes utilisent cet e-mail. Connectez-vous avec votre numéro de téléphone.",
      values: keep(values),
    };
  }
  if (lookup.kind === "found" && lookup.customer.isGuest && !lookup.customer.passwordHash) {
    return {
      error: "Ce numéro a un espace invité sans mot de passe. Continuez sans compte, puis créez votre mot de passe.",
      values: keep(values),
    };
  }

  try {
    await signIn("customer", { identifier, password: parsed.data.password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Identifiant ou mot de passe incorrect", values: keep(values) };
    throw error;
  }

  keys.forEach(resetRateLimit);
  redirect(safeNext(parsed.data.next));
}

export async function requestPasswordResetAction(
  _previous: AccountFormState,
  formData: FormData
): Promise<AccountFormState> {
  const values = formValues(formData, ["identifier"]);
  const parsed = resetRequestSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues), values };

  const identifier = parsed.data.identifier;
  const ip = await getClientIp();
  const keys = [`reset-request:ip:${ip}`, `reset-request:id:${identifier.toLowerCase()}`];
  if (!keys.every((key) => consumeRateLimit(key, RESET_REQUEST_RATE_LIMIT))) {
    return { error: TOO_MANY_ATTEMPTS, values };
  }

  const auto = canDeliverResetCode();
  const lookup = await findCustomerByIdentifier(identifier);
  let phone = "";
  if (lookup.kind === "found" && lookup.customer.passwordHash) {
    const { code } = await issueResetCode(lookup.customer.id);
    if (auto) await deliverResetCode(lookup.customer.phone, code);
    phone = maskPhone(lookup.customer.phone);
  }

  return {
    success: auto
      ? `Si un compte correspond à cet identifiant, un code à 6 chiffres vient d'être envoyé sur WhatsApp${phone ? ` au ${phone}` : ""}.`
      : `Demande enregistrée. Notre équipe vous envoie votre code à 6 chiffres sur WhatsApp${phone ? ` au ${phone}` : ""} dès que possible.`,
    values: { identifier, step: "code", delivered: auto ? "1" : "0" },
  };
}

export async function resetPasswordAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = formValues(formData, ["identifier", "code", "newPassword", "confirmPassword"]);
  const parsed = resetPasswordSchema.safeParse(values);
  const kept = { ...keep(values), step: "code" };
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues), values: kept };

  const identifier = parsed.data.identifier;
  const ip = await getClientIp();
  const keys = [`reset-verify:ip:${ip}`, `reset-verify:id:${identifier.toLowerCase()}`];
  if (!keys.every((key) => consumeRateLimit(key, RESET_VERIFY_RATE_LIMIT))) {
    return { error: TOO_MANY_ATTEMPTS, values: kept };
  }

  const lookup = await findCustomerByIdentifier(identifier);
  const customer = lookup.kind === "found" && lookup.customer.passwordHash ? lookup.customer : null;
  if (!customer || !(await verifyResetCode(customer, parsed.data.code))) {
    return { fieldErrors: { code: ["Code incorrect ou expiré. Demandez un nouveau code."] }, values: kept };
  }

  await completePasswordReset(customer.id, parsed.data.newPassword);
  keys.forEach(resetRateLimit);

  try {
    await signIn("customer", { identifier: customer.phone, password: parsed.data.newPassword, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe." };
    }
    throw error;
  }

  redirect(ACCOUNT_PATH);
}

export async function customerLogoutAction(): Promise<void> {
  await signOut({ redirect: false });
  redirect("/");
}

export async function updateProfileAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const customer = await getCustomerSession();
  if (!customer) return { error: "Session expirée. Reconnectez-vous." };

  const values = formValues(formData, ["firstName", "lastName", "email", "address", "commune"]);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues), values };
  if (parsed.data.email && (await isEmailTaken(parsed.data.email, customer.id))) {
    return { fieldErrors: { email: [EMAIL_TAKEN] }, values };
  }

  await db
    .update(customers)
    .set({
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      commune: parsed.data.commune || null,
      updatedAt: new Date(),
    })
    .where(eq(customers.id, customer.id));

  revalidatePath(ACCOUNT_PATH, "layout");
  return { success: "Informations enregistrées" };
}

export async function changePasswordAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const customer = await getCustomerSession();
  if (!customer?.passwordHash) return { error: "Session expirée. Reconnectez-vous." };

  const parsed = changePasswordSchema.safeParse(
    formValues(formData, ["currentPassword", "newPassword", "confirmPassword"])
  );
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues) };

  if (!(await verifyPassword(parsed.data.currentPassword, customer.passwordHash))) {
    return { fieldErrors: { currentPassword: ["Mot de passe actuel incorrect"] } };
  }

  await db
    .update(customers)
    .set({ passwordHash: await hashPassword(parsed.data.newPassword), updatedAt: new Date() })
    .where(eq(customers.id, customer.id));

  revalidatePath(ACCOUNT_PROFILE_PATH);
  return { success: "Mot de passe modifié" };
}

export async function claimOrderAction(input: unknown): Promise<AccountActionResult> {
  const customer = await getCustomerSession();
  if (!customer) return { ok: false, error: "Session expirée. Reconnectez-vous." };

  const parsed = claimOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides" };

  const ip = await getClientIp();
  if (
    !consumeRateLimit(`claim:${customer.id}`, CLAIM_RATE_LIMIT) ||
    !consumeRateLimit(`claim:ip:${ip}`, CLAIM_RATE_LIMIT)
  ) {
    return { ok: false, error: TOO_MANY_ATTEMPTS };
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.orderNumber, parsed.data.orderNumber),
    columns: { id: true, customerId: true, total: true, claimedAt: true },
  });
  const matches = order && order.customerId === customer.id && Math.round(Number(order.total)) === parsed.data.total;
  if (!matches) return { ok: false, error: "Aucune commande ne correspond à ce numéro et à ce montant." };
  if (order.claimedAt) return { ok: true, message: "Cette commande est déjà dans votre espace." };

  await db.update(orders).set({ claimedAt: new Date() }).where(eq(orders.id, order.id));
  revalidatePath(ACCOUNT_PATH, "layout");
  return { ok: true, message: "Commande retrouvée et ajoutée à votre espace." };
}

export async function continueAsGuestAction(input: unknown): Promise<GuestActionResult> {
  const parsed = guestSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Numéro invalide", reason: "invalid" };

  const ip = await getClientIp();
  if (!consumeRateLimit(`guest:${ip}`, REGISTER_RATE_LIMIT))
    return { ok: false, error: TOO_MANY_ATTEMPTS, reason: "rate" };

  const phone = normalizePhone(parsed.data.phone)!;
  const now = new Date();
  const existing = await db.query.customers.findFirst({ where: eq(customers.phone, phone) });
  if (existing?.passwordHash) {
    return { ok: false, error: "Un compte existe déjà avec ce numéro.", reason: "has_account" };
  }

  let customerId: string;
  if (existing) {
    await db
      .update(customers)
      .set({ isGuest: true, accountCreatedAt: existing.accountCreatedAt ?? now, updatedAt: now })
      .where(eq(customers.id, existing.id));
    customerId = existing.id;
  } else {
    const [row] = await db
      .insert(customers)
      .values({ phone, firstName: "", lastName: "", isGuest: true, accountCreatedAt: now })
      .returning({ id: customers.id });
    customerId = row.id;
    await emitEvent({ type: "customer.created", customerId });
  }

  try {
    await signIn("guest", { phone, token: await createGuestToken(phone), redirect: false });
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, error: "Connexion impossible. Réessayez.", reason: "invalid" };
    throw error;
  }
  return { ok: true };
}

export async function setPasswordAction(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const customer = await getCustomerSession();
  if (!customer) return { error: "Session expirée. Reconnectez-vous." };
  if (customer.passwordHash) return { error: "Un mot de passe existe déjà. Utilisez le formulaire de modification." };

  const parsed = setPasswordSchema.safeParse(formValues(formData, ["newPassword", "confirmPassword"]));
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error.issues) };

  await db
    .update(customers)
    .set({ passwordHash: await hashPassword(parsed.data.newPassword), isGuest: false, updatedAt: new Date() })
    .where(eq(customers.id, customer.id));

  try {
    await signIn("customer", { identifier: customer.phone, password: parsed.data.newPassword, redirect: false });
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
  }

  revalidatePath(ACCOUNT_PATH, "layout");
  return { success: "Mot de passe créé : votre compte est sécurisé." };
}
