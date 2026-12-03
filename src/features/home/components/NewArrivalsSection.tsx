import Link from "next/link";
import type { ProductSummary } from "@/features/products/types";
import { ProductCarousel } from "./ProductCarousel";

interface NewArrivalsSectionProps {
  products: ProductSummary[];
}

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section
      id="nouveautes"
      aria-labelledby="nouveautes-title"
      className="bg-[var(--som-primary-50)] px-4 py-14 md:px-8 md:py-20"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="m-0 text-[12px] font-medium uppercase tracking-[0.3em] text-[var(--som-gray)] md:text-[13px]">
              Fraîchement arrivées
            </p>
            <h2
              id="nouveautes-title"
              className="m-0 mt-2 text-[26px] font-semibold uppercase tracking-[0.06em] text-[var(--som-ink)] md:text-[36px]"
              style={{ lineHeight: 1.2 }}
            >
              Nouvelles arrivées
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--som-ink)] underline-offset-[6px] transition-colors hover:text-[var(--som-primary)] hover:underline"
          >
            Tout voir
          </Link>
        </div>
        <ProductCarousel products={products} label="Nouveautés" rows={2} autoplay />
      </div>
    </section>
  );
}
