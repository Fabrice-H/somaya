import Link from "next/link";
import type { ProductSummary } from "@/features/products/types";
import { ProductCarousel } from "./ProductCarousel";

interface UniverseSectionProps {
  universe: {
    key: string;
    title: string;
    eyebrow: string;
    href: string;
    products: ProductSummary[];
  };
  tone?: "white" | "tint";
}

export function UniverseSection({ universe, tone = "white" }: UniverseSectionProps) {
  if (universe.products.length === 0) {
    return null;
  }

  const id = `univers-${universe.key}`;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`px-4 py-14 md:px-8 md:py-20 ${tone === "tint" ? "bg-[var(--som-primary-50)]" : "bg-white"}`}
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="m-0 text-[12px] font-medium uppercase tracking-[0.3em] text-[var(--som-gray)] md:text-[13px]">
              {universe.eyebrow}
            </p>
            <h2
              id={`${id}-title`}
              className="m-0 mt-2 text-[26px] font-semibold uppercase tracking-[0.06em] text-[var(--som-ink)] md:text-[36px]"
              style={{ lineHeight: 1.2 }}
            >
              {universe.title}
            </h2>
          </div>
          <Link
            href={universe.href}
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--som-ink)] underline-offset-[6px] transition-colors hover:text-[var(--som-primary)] hover:underline"
          >
            Tout voir
          </Link>
        </div>
        <ProductCarousel products={universe.products} label={universe.title} />
      </div>
    </section>
  );
}
