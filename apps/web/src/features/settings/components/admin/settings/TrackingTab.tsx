import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Badge } from "@/shared/components/admin/ui/Badge";
import { Field } from "@/shared/components/admin/ui/Field";
import { formatDateTime } from "@/shared/lib/format";
import type { MetaStatus } from "@/features/meta/types";
import type { SettingsFieldUpdater, SettingsInput } from "../../../types";

type TrackingTabProps = {
  form: SettingsInput;
  onChange: SettingsFieldUpdater;
  status: MetaStatus;
};

export function TrackingTab({ form, onChange, status }: TrackingTabProps) {
  return (
    <div className="space-y-6">
      <AdminCard
        title="Pixel Meta"
        description="Mesure les visites, ajouts au panier et achats pour le gestionnaire de publicités Facebook et Instagram."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <Field
            id="meta_pixel_id"
            label="Identifiant du pixel"
            hint="Gestionnaire d'événements → Sources de données. Uniquement des chiffres."
          >
            <input
              id="meta_pixel_id"
              type="text"
              inputMode="numeric"
              value={form.meta_pixel_id}
              onChange={(event) => onChange("meta_pixel_id", event.target.value.replace(/\D/g, ""))}
              placeholder="969385302475851"
              maxLength={32}
              className="input-som tabular-nums"
            />
          </Field>
          <Field
            id="meta_test_event_code"
            label="Code d'événement de test"
            hint="Optionnel. Laissez vide en production : les événements serveur partiraient en mode test."
          >
            <input
              id="meta_test_event_code"
              type="text"
              value={form.meta_test_event_code}
              onChange={(event) => onChange("meta_test_event_code", event.target.value.trim())}
              placeholder="TEST12345"
              maxLength={50}
              className="input-som font-mono uppercase"
            />
          </Field>
          <label className="flex cursor-pointer items-center gap-3 text-[14px] text-[var(--som-ink)] md:col-span-2">
            <input
              type="checkbox"
              checked={form.meta_tracking_enabled}
              onChange={(event) => onChange("meta_tracking_enabled", event.target.checked)}
              className="h-4 w-4 cursor-pointer accent-[var(--som-primary)]"
            />
            Activer le suivi sur la boutique
          </label>
        </div>
      </AdminCard>

      <AdminCard
        title="API Conversions"
        description="Chaque commande est aussi envoyée à Meta depuis le serveur, pour des mesures fiables malgré les bloqueurs."
      >
        <dl className="m-0 grid gap-4 text-[14px] md:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--som-gray)]">Jeton d&apos;accès</dt>
            <dd className="m-0 mt-2">
              {status.tokenConfigured ? (
                <Badge tone="success">Configuré</Badge>
              ) : (
                <span className="space-y-1">
                  <Badge tone="warning">Manquant</Badge>
                  <span className="block text-[12px] font-light text-[var(--som-gray)]">
                    Ajoutez la variable META_CAPI_ACCESS_TOKEN sur l&apos;hébergeur. Le pixel navigateur fonctionne
                    sans.
                  </span>
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--som-gray)]">Dernier envoi serveur</dt>
            <dd className="m-0 mt-2">
              {status.lastEventAt ? (
                <span className="space-y-1">
                  <span className="block">{formatDateTime(status.lastEventAt)}</span>
                  {status.lastEventError ? (
                    <Badge tone="danger">Échec · {status.lastEventError}</Badge>
                  ) : (
                    <Badge tone="success">Reçu par Meta</Badge>
                  )}
                </span>
              ) : (
                <span className="font-light text-[var(--som-gray)]">Aucune commande envoyée pour le moment.</span>
              )}
            </dd>
          </div>
        </dl>
      </AdminCard>
    </div>
  );
}
