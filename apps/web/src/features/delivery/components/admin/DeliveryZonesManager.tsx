"use client";

import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Badge } from "@/shared/components/admin/ui/Badge";
import { Field } from "@/shared/components/admin/ui/Field";
import { formatPrice } from "@/shared/lib/format";
import { useDeliveryZonesManager } from "../../hooks/useDeliveryZonesManager";
import type { DeliveryZone, DeliveryZoneFormValues, DeliveryZonesFeedback } from "../../types";

type DeliveryZonesManagerProps = {
  initialData: DeliveryZone[];
};

type ZoneFormProps = {
  values: DeliveryZoneFormValues;
  isEditing: boolean;
  isPending: boolean;
  isValid: boolean;
  onChange: (updates: Partial<DeliveryZoneFormValues>) => void;
  onSave: () => void;
  onClose: () => void;
};

function ZoneForm({ values, isEditing, isPending, isValid, onChange, onSave, onClose }: ZoneFormProps) {
  return (
    <AdminCard
      title={isEditing ? "Modifier la commune" : "Nouvelle commune"}
      description="Le montant s'applique aux livraisons à domicile dans cette commune."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="flex flex-col gap-5"
      >
        <Field id="zone-name" label="Commune" required>
          <input
            id="zone-name"
            type="text"
            value={values.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Ex : Cocody"
            maxLength={100}
            autoFocus
            className="input-som"
          />
        </Field>
        <Field id="zone-fee" label="Frais de livraison (FCFA)" required hint="0 pour une livraison offerte.">
          <input
            id="zone-fee"
            type="number"
            inputMode="numeric"
            min={0}
            step={100}
            value={values.fee}
            onChange={(event) => onChange({ fee: event.target.value })}
            placeholder="1500"
            className="input-som tabular-nums"
          />
        </Field>
        <Field
          id="zone-estimate"
          label="Délai indicatif"
          hint="Affiché à la cliente, par exemple « 24h » ou « 48 à 72h »."
        >
          <input
            id="zone-estimate"
            type="text"
            value={values.estimated_days}
            onChange={(event) => onChange({ estimated_days: event.target.value })}
            placeholder="24h"
            maxLength={50}
            className="input-som"
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 text-[14px] text-[var(--som-ink)]">
          <input
            type="checkbox"
            checked={values.is_active}
            onChange={(event) => onChange({ is_active: event.target.checked })}
            className="h-4 w-4 cursor-pointer accent-[var(--som-primary)]"
          />
          Proposée à la commande
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={isPending || !isValid} className="btn-primary btn-sm disabled:opacity-60">
            {isPending ? "Enregistrement…" : isEditing ? "Enregistrer" : "Ajouter la commune"}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary btn-sm">
            Annuler
          </button>
        </div>
      </form>
    </AdminCard>
  );
}

function Feedback({ feedback }: { feedback: DeliveryZonesFeedback | null }) {
  if (!feedback) return null;
  return (
    <span
      role="status"
      className={`text-[12px] ${feedback.type === "success" ? "text-[var(--som-success)]" : "text-[var(--som-error)]"}`}
    >
      {feedback.text}
    </span>
  );
}

export function DeliveryZonesManager({ initialData }: DeliveryZonesManagerProps) {
  const manager = useDeliveryZonesManager(initialData);

  return (
    <AdminCard
      title="Frais par commune"
      description="Montant facturé selon la commune choisie à la commande. Les communes masquées ne sont plus proposées."
      action={
        <div className="flex flex-wrap items-center gap-3">
          <Feedback feedback={manager.feedback} />
          <button type="button" onClick={manager.startAdd} className="btn-primary btn-sm">
            <Plus size={16} strokeWidth={1.5} aria-hidden />
            Ajouter
          </button>
        </div>
      }
      padded={false}
    >
      <div className={`grid items-start gap-6 p-4 ${manager.isFormOpen ? "lg:grid-cols-[minmax(0,360px)_1fr]" : ""}`}>
        {manager.isFormOpen && (
          <ZoneForm
            values={manager.form}
            isEditing={manager.isEditing}
            isPending={manager.isPending}
            isValid={manager.isFormValid}
            onChange={manager.updateForm}
            onSave={manager.save}
            onClose={manager.closeForm}
          />
        )}

        {manager.zones.length === 0 ? (
          <p className="m-0 p-6 text-center text-[14px] font-light text-[var(--som-gray)]">
            Aucune commune configurée : la livraison à domicile ne peut pas être choisie à la commande.
          </p>
        ) : (
          <ul className="m-0 list-none border border-[var(--som-border)] bg-white p-0">
            {manager.zones.map((zone) => (
              <ZoneRow
                key={zone.id}
                zone={zone}
                disabled={manager.isPending}
                onEdit={() => manager.startEdit(zone)}
                onToggle={() => manager.toggleActive(zone)}
                onRemove={() => manager.remove(zone)}
              />
            ))}
          </ul>
        )}
      </div>
    </AdminCard>
  );
}

function ZoneRow({
  zone,
  disabled,
  onEdit,
  onToggle,
  onRemove,
}: {
  zone: DeliveryZone;
  disabled: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-[var(--som-border)] px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p
          className={`m-0 truncate text-[14px] font-medium ${zone.is_active ? "text-[var(--som-ink)]" : "text-[var(--som-gray)]"}`}
        >
          {zone.name}
        </p>
        <p className="m-0 mt-0.5 text-[12px] tabular-nums text-[var(--som-gray)]">
          {zone.fee > 0 ? formatPrice(zone.fee) : "Livraison offerte"}
          {zone.estimated_days ? ` · ${zone.estimated_days}` : ""}
        </p>
      </div>
      {!zone.is_active && <Badge>Masquée</Badge>}
      <button type="button" onClick={onEdit} disabled={disabled} className="btn-secondary btn-sm whitespace-nowrap">
        <Pencil size={14} strokeWidth={1.5} aria-hidden />
        Modifier
      </button>
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={zone.is_active ? `Masquer ${zone.name}` : `Proposer ${zone.name}`}
        title={zone.is_active ? "Masquer à la commande" : "Proposer à la commande"}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--som-gray)] transition-colors hover:bg-[var(--som-surface-alt)] hover:text-[var(--som-ink)] disabled:opacity-50"
      >
        {zone.is_active ? (
          <EyeOff size={15} strokeWidth={1.5} aria-hidden />
        ) : (
          <Eye size={15} strokeWidth={1.5} aria-hidden />
        )}
      </button>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Supprimer ${zone.name}`}
        title="Supprimer"
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--som-gray)] transition-colors hover:bg-[var(--som-surface-alt)] hover:text-[var(--som-error)] disabled:opacity-50"
      >
        <Trash2 size={15} strokeWidth={1.5} aria-hidden />
      </button>
    </li>
  );
}
