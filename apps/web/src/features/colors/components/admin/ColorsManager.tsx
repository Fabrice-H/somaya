"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Field } from "@/shared/components/admin/ui/Field";
import { useColorsManager } from "../../hooks/useColorsManager";
import type { ColorFormValues, ColorsFeedback, ProductColor } from "../../types";
import { ColorSwatch } from "../ColorSwatch";

type ColorsManagerProps = {
  initialData: ProductColor[];
};

type ColorFormProps = {
  values: ColorFormValues;
  isEditing: boolean;
  isPending: boolean;
  onChange: (updates: Partial<ColorFormValues>) => void;
  onSave: () => void;
  onClose: () => void;
};

function ColorForm({ values, isEditing, isPending, onChange, onSave, onClose }: ColorFormProps) {
  const hexValid = /^#[0-9a-fA-F]{6}$/.test(values.hex);
  return (
    <AdminCard
      title={isEditing ? "Modifier la couleur" : "Nouvelle couleur"}
      description="Le nom s'affiche sur la fiche produit, la pastille reprend le code couleur."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="flex flex-col gap-5"
      >
        <Field id="color-name" label="Nom" required>
          <input
            id="color-name"
            type="text"
            value={values.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Ex : Terracotta"
            maxLength={100}
            autoFocus
            className="input-som"
          />
        </Field>
        <Field
          id="color-hex"
          label="Code couleur"
          required
          hint="Choisissez une teinte ou saisissez un code hexadécimal."
        >
          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Choisir la teinte"
              value={hexValid ? values.hex : "#000000"}
              onChange={(event) => onChange({ hex: event.target.value.toUpperCase() })}
              className="h-11 w-14 shrink-0 cursor-pointer border border-[var(--som-border)] bg-white p-1"
            />
            <input
              id="color-hex"
              type="text"
              value={values.hex}
              onChange={(event) => onChange({ hex: event.target.value })}
              placeholder="#C19A6B"
              maxLength={7}
              spellCheck={false}
              className="input-som font-mono uppercase"
            />
            <ColorSwatch hex={hexValid ? values.hex : "#FFFFFF"} size={28} />
          </div>
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isPending || !values.name.trim() || !hexValid}
            className="btn-primary btn-sm disabled:opacity-60"
          >
            {isPending ? "Enregistrement…" : isEditing ? "Enregistrer" : "Ajouter la couleur"}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary btn-sm">
            Annuler
          </button>
        </div>
      </form>
    </AdminCard>
  );
}

function Feedback({ feedback }: { feedback: ColorsFeedback | null }) {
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

export function ColorsManager({ initialData }: ColorsManagerProps) {
  const manager = useColorsManager(initialData);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--som-border)] p-4">
        <div className="min-w-0">
          <h2 className="m-0 text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--som-ink)]">
            Couleurs des produits
          </h2>
          <p className="m-0 mt-1 text-[13px] font-light text-[var(--som-gray)]">
            Liste proposée dans la fiche produit. Un produit a une seule couleur, ses autres coloris sont des produits
            liés.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Feedback feedback={manager.feedback} />
          <button type="button" onClick={manager.startAdd} className="btn-primary btn-sm">
            <Plus size={16} strokeWidth={1.5} aria-hidden />
            Ajouter
          </button>
        </div>
      </div>

      <div className={`grid items-start gap-6 p-4 ${manager.isFormOpen ? "lg:grid-cols-[minmax(0,380px)_1fr]" : ""}`}>
        {manager.isFormOpen && (
          <ColorForm
            values={manager.form}
            isEditing={manager.isEditing}
            isPending={manager.isPending}
            onChange={manager.updateForm}
            onSave={manager.save}
            onClose={manager.closeForm}
          />
        )}

        {manager.colors.length === 0 ? (
          <p className="m-0 p-6 text-center text-[14px] font-light text-[var(--som-gray)]">
            Aucune couleur pour le moment. Ajoutez vos coloris pour les proposer dans les fiches produit.
          </p>
        ) : (
          <ul className="m-0 list-none border border-[var(--som-border)] bg-white p-0">
            {manager.colors.map((color) => (
              <li
                key={color.id}
                className="flex items-center gap-4 border-b border-[var(--som-border)] px-4 py-3 last:border-b-0"
              >
                <ColorSwatch hex={color.hex} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-[14px] font-medium text-[var(--som-ink)]">{color.name}</p>
                  <p className="m-0 mt-0.5 font-mono text-[12px] text-[var(--som-gray)]">{color.hex}</p>
                </div>
                <button
                  type="button"
                  onClick={() => manager.startEdit(color)}
                  className="btn-secondary btn-sm cursor-pointer whitespace-nowrap"
                >
                  <Pencil size={14} strokeWidth={1.5} aria-hidden />
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => manager.remove(color)}
                  aria-label={`Supprimer ${color.name}`}
                  title="Supprimer"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[var(--som-gray)] transition-colors hover:bg-[var(--som-surface-alt)] hover:text-[var(--som-error)]"
                >
                  <Trash2 size={15} strokeWidth={1.5} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
