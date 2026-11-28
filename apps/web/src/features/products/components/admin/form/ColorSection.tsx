"use client";

import Link from "next/link";
import { Field } from "@/shared/components/admin/ui/Field";
import { ColorSwatch } from "@/features/colors/components/ColorSwatch";
import { ADMIN_SETTINGS_PATH } from "@/features/colors/constants";
import type { ProductColor } from "@/features/colors/types";
import { ADMIN_PRODUCTS_PATH } from "@/features/products/constants";
import { useProductFormStore } from "@/features/products/stores/product-form-store";
import type { ProductLinkOption, ProductVariantSummary } from "@/features/products/types";
import { FormSection } from "./FormSection";

type ColorSectionProps = {
  colors: ProductColor[];
  linkOptions: ProductLinkOption[];
  currentId?: string;
  variants: ProductVariantSummary[];
};

export function ColorSection({ colors, linkOptions, currentId, variants }: ColorSectionProps) {
  const colorId = useProductFormStore((s) => s.form.color_id);
  const variantOf = useProductFormStore((s) => s.form.variant_of);
  const setField = useProductFormStore((s) => s.setField);
  const selected = colors.find((color) => color.id === colorId) ?? null;
  const options = linkOptions.filter((option) => option.id !== currentId);

  return (
    <FormSection step={5} title="Couleur & déclinaisons">
      <div className="grid gap-5 md:grid-cols-2">
        <Field
          id="product-color"
          label="Couleur du produit"
          hint={
            colors.length === 0
              ? "Aucune couleur définie : ajoutez-en dans Réglages → Couleurs."
              : "Un produit = une couleur. Les autres coloris sont des produits liés."
          }
        >
          <div className="flex items-center gap-3">
            <select
              id="product-color"
              value={colorId ?? ""}
              onChange={(e) => setField("color_id", e.target.value || null)}
              className="input-som"
            >
              <option value="">Aucune</option>
              {colors.map((color) => (
                <option key={color.id} value={color.id}>
                  {color.name}
                </option>
              ))}
            </select>
            {selected && <ColorSwatch hex={selected.hex} size={28} title={selected.name} />}
          </div>
          {colors.length === 0 && (
            <Link href={ADMIN_SETTINGS_PATH} className="help-som underline underline-offset-2">
              Ouvrir les réglages
            </Link>
          )}
        </Field>
        <Field
          id="product-variant-of"
          label="Déclinaison de"
          hint="Le même modèle dans une autre couleur. Les fiches liées affichent les pastilles de chaque coloris."
        >
          <select
            id="product-variant-of"
            value={variantOf ?? ""}
            onChange={(e) => setField("variant_of", e.target.value || null)}
            className="input-som"
          >
            <option value="">Aucun produit lié</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
                {option.color ? ` · ${option.color}` : ""}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {variants.length > 0 && (
        <div className="mt-5">
          <p className="label-som">Coloris liés</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {variants.map((variant) => (
              <li key={variant.id}>
                <Link
                  href={`${ADMIN_PRODUCTS_PATH}/${variant.id}`}
                  className="inline-flex h-9 items-center gap-2 border border-[var(--som-border)] bg-white px-3 text-[13px] text-[var(--som-ink)] transition-colors hover:border-[var(--som-ink)]"
                >
                  {variant.color && <ColorSwatch hex={variant.color.hex} size={14} />}
                  {variant.color?.name ?? variant.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="help-som m-0">Choisissez « Aucun produit lié » pour détacher ce produit du groupe.</p>
        </div>
      )}
    </FormSection>
  );
}
