"use client";

import { useState, useTransition } from "react";
import { KeyRound, MessageCircle } from "lucide-react";
import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Badge } from "@/shared/components/admin/ui/Badge";
import { formatDateTime } from "@/shared/lib/format";
import { whatsappHref } from "@/shared/lib/phone";
import { RESET_ADMIN_CODE_TTL_MS, RESET_MAX_ATTEMPTS } from "@/features/account/constants";
import { formatResetCode } from "@/features/account/utils";
import { generateCustomerResetCode } from "../../../server/actions";
import type { CustomerDetail, ResetCodeResult } from "../../../types";

type Props = { customer: Pick<CustomerDetail, "id" | "phone" | "password"> };

export function CustomerPasswordCard({ customer }: Props) {
  const [result, setResult] = useState<ResetCodeResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const { has_account, reset_requested_at: pending, auto_delivery } = customer.password;

  const generate = () => {
    startTransition(async () => {
      setResult(await generateCustomerResetCode(customer.id));
    });
  };

  return (
    <AdminCard title="Mot de passe" description="Aidez la cliente à retrouver l'accès à son compte.">
      {!has_account ? (
        <p className="m-0 text-[13px] font-light text-[var(--som-gray)]">
          Pas de mot de passe : cette cliente utilise l&apos;espace invité et pourra en créer un depuis son compte.
        </p>
      ) : (
        <div className="space-y-4">
          {pending && (
            <div className="space-y-2">
              <Badge tone="warning">Code demandé</Badge>
              <p className="m-0 text-[13px] text-[var(--som-ink)]">
                Demande reçue le {formatDateTime(pending)}.
                {auto_delivery
                  ? " Le code a été envoyé automatiquement sur WhatsApp."
                  : " L'envoi automatique n'est pas configuré : générez un code et transmettez-le sur WhatsApp."}
              </p>
            </div>
          )}
          {result?.ok ? (
            <div className="space-y-3 border border-[var(--som-border)] bg-[var(--som-surface-alt)] p-4">
              <p className="m-0 text-[11px] uppercase tracking-[0.16em] text-[var(--som-gray)]">Code à transmettre</p>
              <p className="m-0 text-[28px] font-semibold tracking-[0.2em] tabular-nums text-[var(--som-ink)]">
                {formatResetCode(result.code)}
              </p>
              <p className="m-0 text-[12px] font-light text-[var(--som-gray)]">
                Valable jusqu&apos;à {formatDateTime(result.expiresAt)}, {RESET_MAX_ATTEMPTS} essais maximum. Un nouveau
                code annule le précédent.
              </p>
              <a
                href={whatsappHref(customer.phone, result.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary btn-sm"
              >
                <MessageCircle size={15} strokeWidth={1.5} aria-hidden />
                Envoyer sur WhatsApp
              </a>
            </div>
          ) : (
            <p className="m-0 text-[13px] font-light text-[var(--som-gray)]">
              Génère un code à 6 chiffres valable {RESET_ADMIN_CODE_TTL_MS / 60_000} minutes, que la cliente saisit sur
              la page « Mot de passe oublié » du site.
            </p>
          )}
          {result && !result.ok && (
            <p role="alert" className="m-0 text-[12px] text-[var(--som-error)]">
              {result.error}
            </p>
          )}
          <button
            type="button"
            onClick={generate}
            disabled={isPending}
            className="btn-secondary btn-sm disabled:opacity-50"
          >
            <KeyRound size={15} strokeWidth={1.5} aria-hidden />
            {isPending ? "Génération…" : result?.ok ? "Générer un nouveau code" : "Générer un code"}
          </button>
        </div>
      )}
    </AdminCard>
  );
}
