import Image from "next/image";
import Link from "next/link";
import type { ProductVariantSummary } from "../../types";

type ColorVariantsProps = {
  currentId: string;
  currentColor: { name: string; hex: string } | null;
  variants: ProductVariantSummary[];
};

function SwatchFace({ variant }: { variant: ProductVariantSummary }) {
  if (variant.color) {
    return (
      <span
        className="block h-full w-full rounded-full"
        style={{ backgroundColor: variant.color.hex, boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.12)" }}
      />
    );
  }
  if (variant.image) {
    return (
      <span className="relative block h-full w-full overflow-hidden rounded-full">
        <Image src={variant.image} alt="" fill sizes="40px" className="object-cover" />
      </span>
    );
  }
  return (
    <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--som-primary-50)] text-[11px] text-[var(--som-ink)]">
      {variant.name.charAt(0)}
    </span>
  );
}

export function ColorVariants({ currentId, currentColor, variants }: ColorVariantsProps) {
  if (variants.length === 0 && !currentColor) return null;
  const count = variants.length > 1 ? variants.length : null;

  return (
    <div>
      <p className="m-0 mb-3 text-[12px] uppercase tracking-[0.18em] text-[var(--som-ink)]">
        Couleur
        {currentColor && <span className="text-[var(--som-gray)]"> : {currentColor.name}</span>}
        {count && <span className="text-[var(--som-gray)]"> · {count} coloris</span>}
      </p>
      {variants.length > 1 ? (
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {variants.map((variant) => {
            const label = variant.color?.name ?? variant.name;
            const active = variant.id === currentId;
            const frame = "block h-10 w-10 rounded-full p-[3px] transition-shadow";
            return (
              <li key={variant.id}>
                {active ? (
                  <span aria-current="true" title={label} className={`${frame} shadow-[0_0_0_1.5px_var(--som-ink)]`}>
                    <SwatchFace variant={variant} />
                  </span>
                ) : (
                  <Link
                    href={`/produit/${variant.slug}`}
                    title={label}
                    aria-label={`Voir en ${label}`}
                    className={`${frame} shadow-[0_0_0_1px_var(--som-border-strong)] hover:shadow-[0_0_0_1.5px_var(--som-ink)]`}
                  >
                    <SwatchFace variant={variant} />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        currentColor && (
          <span
            aria-hidden
            className="block h-10 w-10 rounded-full p-[3px] shadow-[0_0_0_1.5px_var(--som-ink)]"
            title={currentColor.name}
          >
            <span
              className="block h-full w-full rounded-full"
              style={{ backgroundColor: currentColor.hex, boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.12)" }}
            />
          </span>
        )
      )}
    </div>
  );
}
