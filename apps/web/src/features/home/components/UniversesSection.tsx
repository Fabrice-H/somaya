import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/shared/lib/db/schema";
import { HOME_UNIVERSES } from "../constants";

interface UniversesSectionProps {
  categories: Category[];
}

function universeImage(categories: Category[], slugs: readonly string[], fallback: string): string {
  for (const slug of slugs) {
    const match = categories.find((category) => category.slug === slug && category.imageUrl);
    if (match?.imageUrl) return match.imageUrl;
  }
  return fallback;
}

export function UniversesSection({ categories }: UniversesSectionProps) {
  return (
    <section id="collections" className="bg-white px-4 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-10 text-center md:mb-12">
          <h2
            className="m-0 text-[26px] font-semibold tracking-[0.06em] text-[var(--som-ink)] md:text-[36px]"
            style={{ lineHeight: 1.2 }}
          >
            SO&apos;MAYA
          </h2>
          <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.3em] text-[var(--som-gray)] md:text-[15px]">
            La qualité, notre référence
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
          {HOME_UNIVERSES.map((universe, index) => (
            <Link
              key={universe.key}
              href={universe.href}
              aria-label={`Découvrir l'univers ${universe.title}`}
              className="group relative block aspect-[4/3] overflow-hidden bg-[var(--som-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--som-ink)] md:aspect-[3/4]"
            >
              <Image
                src={universeImage(categories, universe.categorySlugs, universe.fallbackImage)}
                alt=""
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                style={{ objectPosition: "center 22%" }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }}
              />
              <div className="absolute bottom-5 left-5 right-5 md:bottom-7 md:left-6 md:right-6">
                <p className="m-0 text-[10px] font-medium uppercase tracking-[0.3em] text-white/80 md:text-[11px]">
                  {universe.eyebrow}
                </p>
                <h3
                  className="m-0 mt-1.5 text-[24px] font-semibold uppercase tracking-[0.08em] text-white md:text-[30px]"
                  style={{ lineHeight: 1.15 }}
                >
                  {universe.title}
                </h3>
                <span className="mt-3 inline-block border-b border-white/80 pb-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition-colors group-hover:border-white md:text-[11px]">
                  Découvrir
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className="m-0 mt-8 text-center">
          <Link
            href="/catalogue"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--som-ink)] underline-offset-[6px] transition-colors hover:text-[var(--som-primary)] hover:underline"
          >
            Toute la boutique
          </Link>
        </p>
      </div>
    </section>
  );
}
