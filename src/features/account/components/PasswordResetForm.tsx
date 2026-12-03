"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { CheckoutField } from "@/features/checkout/components/CheckoutField";
import { whatsappHref } from "@/shared/lib/phone";
import { ACCOUNT_LOGIN_PATH, PASSWORD_MIN_LENGTH, RESET_CODE_LENGTH } from "../constants";
import { requestPasswordResetAction, resetPasswordAction } from "../server/actions";
import type { AccountFormState } from "../types";
import { buildResetHelpMessage } from "../utils";
import { AuthCard, FormMessage } from "./AuthCard";
import { PasswordInput } from "./PasswordInput";

type Step = "request" | "code";

const LINK_CLASS = "cursor-pointer underline underline-offset-4 hover:text-[var(--som-primary)]";

export function PasswordResetForm({ whatsapp, initialStep = "request" }: { whatsapp: string; initialStep?: Step }) {
  const [requestState, requestAction, isRequesting] = useActionState<AccountFormState, FormData>(
    requestPasswordResetAction,
    {}
  );
  const [resetState, resetAction, isResetting] = useActionState<AccountFormState, FormData>(resetPasswordAction, {});
  const [override, setOverride] = useState<Step | null>(initialStep === "code" ? "code" : null);

  const step: Step =
    override ?? (requestState.values?.step === "code" || resetState.values?.step === "code" ? "code" : "request");
  const identifier = resetState.values?.identifier ?? requestState.values?.identifier ?? "";
  const delivered = requestState.values?.delivered !== "0";
  const requestErrors = requestState.fieldErrors ?? {};
  const resetErrors = resetState.fieldErrors ?? {};

  const identifierField = (errors: Record<string, string[]>, defaultValue: string) => (
    <CheckoutField id="identifier" label="Numéro de téléphone (WhatsApp) ou e-mail" required error={errors.identifier}>
      {(props) => (
        <input
          {...props}
          name="identifier"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="07 00 00 00 00 ou vous@exemple.com"
          defaultValue={defaultValue}
          className="input-som"
        />
      )}
    </CheckoutField>
  );

  return (
    <AuthCard
      eyebrow="Espace client"
      title="Mot de passe oublié"
      text={
        step === "request"
          ? "Indiquez votre numéro WhatsApp ou votre e-mail : vous recevez un code à 6 chiffres pour créer un nouveau mot de passe."
          : "Saisissez le code reçu sur WhatsApp et choisissez votre nouveau mot de passe."
      }
      footer={
        <>
          Vous vous en souvenez ?{" "}
          <Link href={ACCOUNT_LOGIN_PATH} className={LINK_CLASS}>
            Me connecter
          </Link>
        </>
      }
    >
      {step === "request" ? (
        <form
          action={(formData) => {
            setOverride(null);
            requestAction(formData);
          }}
          noValidate
          className="space-y-5"
        >
          <FormMessage error={requestState.error} />
          {identifierField(requestErrors, identifier)}
          <button type="submit" disabled={isRequesting} className="btn-primary w-full disabled:opacity-60">
            {isRequesting ? "Envoi…" : "Recevoir un code"}
          </button>
          <p className="m-0 text-center text-[12px] font-light text-[var(--som-gray)]">
            <button type="button" onClick={() => setOverride("code")} className={LINK_CLASS}>
              J&apos;ai déjà un code
            </button>
          </p>
        </form>
      ) : (
        <form action={resetAction} noValidate className="space-y-5">
          <FormMessage error={resetState.error} success={resetState.success ?? requestState.success} />
          {!delivered && (
            <a
              href={whatsappHref(whatsapp, buildResetHelpMessage(identifier))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full"
            >
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden />
              Demander mon code sur WhatsApp
            </a>
          )}
          {identifierField(resetErrors, identifier)}
          <CheckoutField
            id="code"
            label="Code reçu"
            required
            error={resetErrors.code}
            hint={`${RESET_CODE_LENGTH} chiffres, valable 15 minutes.`}
          >
            {(props) => (
              <input
                {...props}
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={RESET_CODE_LENGTH + 1}
                placeholder="000 000"
                defaultValue={resetState.values?.code}
                className="input-som text-center text-[20px] tracking-[0.3em] tabular-nums"
              />
            )}
          </CheckoutField>
          <CheckoutField
            id="newPassword"
            label="Nouveau mot de passe"
            required
            error={resetErrors.newPassword}
            hint={`Au moins ${PASSWORD_MIN_LENGTH} caractères.`}
          >
            {(props) => <PasswordInput {...props} name="newPassword" autoComplete="new-password" />}
          </CheckoutField>
          <CheckoutField
            id="confirmPassword"
            label="Confirmer le mot de passe"
            required
            error={resetErrors.confirmPassword}
          >
            {(props) => <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" />}
          </CheckoutField>
          <button type="submit" disabled={isResetting} className="btn-primary w-full disabled:opacity-60">
            {isResetting ? "Enregistrement…" : "Changer mon mot de passe"}
          </button>
          <p className="m-0 text-center text-[12px] font-light text-[var(--som-gray)]">
            Pas reçu de code ?{" "}
            <button type="button" onClick={() => setOverride("request")} className={LINK_CLASS}>
              Renvoyer un code
            </button>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
