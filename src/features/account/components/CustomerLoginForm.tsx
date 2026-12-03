"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckoutField } from "@/features/checkout/components/CheckoutField";
import { ACCOUNT_REGISTER_PATH, ACCOUNT_RESET_PATH } from "../constants";
import { customerLoginAction } from "../server/actions";
import type { AccountFormState } from "../types";
import { AuthCard, FormMessage } from "./AuthCard";
import { PasswordInput } from "./PasswordInput";

export function CustomerLoginForm({ next = "" }: { next?: string }) {
  const [state, formAction, isPending] = useActionState<AccountFormState, FormData>(customerLoginAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <AuthCard
      eyebrow="Espace client"
      title="Connexion"
      text="Retrouvez vos commandes, votre suivi et vos points fidélité."
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link
            href={next ? `${ACCOUNT_REGISTER_PATH}?next=${encodeURIComponent(next)}` : ACCOUNT_REGISTER_PATH}
            className="underline underline-offset-4 hover:text-[var(--som-primary)]"
          >
            Créer mon compte
          </Link>
        </>
      }
    >
      <form action={formAction} noValidate className="space-y-5">
        <input type="hidden" name="next" value={next} />
        <FormMessage error={state.error} />
        <CheckoutField
          id="identifier"
          label="Numéro de téléphone (WhatsApp) ou e-mail"
          required
          error={errors.identifier}
          hint="Le numéro WhatsApp de votre compte, ou l'e-mail renseigné dans vos informations."
        >
          {(props) => (
            <input
              {...props}
              name="identifier"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="07 00 00 00 00 ou vous@exemple.com"
              defaultValue={state.values?.identifier}
              className="input-som"
            />
          )}
        </CheckoutField>
        <CheckoutField id="password" label="Mot de passe" required error={errors.password}>
          {(props) => <PasswordInput {...props} name="password" autoComplete="current-password" />}
        </CheckoutField>
        <button type="submit" disabled={isPending} className="btn-primary w-full disabled:opacity-60">
          {isPending ? "Connexion…" : "Me connecter"}
        </button>
        <p className="m-0 text-center text-[13px] font-light text-[var(--som-gray)]">
          <Link href={ACCOUNT_RESET_PATH} className="underline underline-offset-4 hover:text-[var(--som-primary)]">
            Mot de passe oublié ?
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
