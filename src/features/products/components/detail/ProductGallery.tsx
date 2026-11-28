"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type ProductGalleryProps = {
  images: string[];
  alt: string;
  soldOut?: boolean;
};

const ARROW =
  "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[var(--som-ink)] opacity-0 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition-opacity hover:bg-[var(--som-primary)] hover:text-white focus-visible:opacity-100 group-hover:opacity-100 md:flex";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ProductGallery({ images, alt, soldOut = false }: ProductGalleryProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const count = images.length;
  const current = Math.min(index, Math.max(count - 1, 0));

  const select = useCallback(
    (next: number, instant = false) => {
      const target = (next + count) % count;
      setIndex(target);
      const track = trackRef.current;
      if (!track) return;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: instant || prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [count]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (track.clientWidth === 0) return;
        setIndex(Math.round(track.scrollLeft / track.clientWidth));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, [count]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(false);
      if (e.key === "ArrowRight") select(current + 1, true);
      if (e.key === "ArrowLeft") select(current - 1, true);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [zoomed, current, select]);

  if (count === 0) return <div className="aspect-[4/5] w-full min-w-0 bg-[var(--som-primary-50)]" />;

  return (
    <div className="min-w-0">
      <div className="group relative">
        <ul
          ref={trackRef}
          aria-roledescription="carrousel"
          aria-label={`Photos de ${alt}`}
          className="m-0 flex list-none snap-x snap-mandatory overflow-x-auto p-0 [-ms-overflow-style:none] [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, i) => (
            <li
              key={image}
              aria-roledescription="diapositive"
              aria-label={`Photo ${i + 1} sur ${count}`}
              className="w-full shrink-0 snap-start"
            >
              <button
                type="button"
                onClick={() => setZoomed(true)}
                aria-label="Agrandir la photo"
                className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-[var(--som-primary-50)]"
              >
                <Image
                  src={image}
                  alt={i === 0 ? alt : ""}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className={`object-cover ${soldOut ? "opacity-55" : ""}`}
                  style={{ objectPosition: "center 20%" }}
                />
              </button>
            </li>
          ))}
        </ul>
        {soldOut && (
          <span className="pointer-events-none absolute left-4 top-4 bg-white px-2.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--som-gray)]">
            Épuisé
          </span>
        )}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => select(current - 1)}
              aria-label="Photo précédente"
              className={`${ARROW} left-3`}
            >
              <ChevronLeft size={20} strokeWidth={1.5} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => select(current + 1)}
              aria-label="Photo suivante"
              className={`${ARROW} right-3`}
            >
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <>
          <div className="mt-4 flex justify-center gap-1.5" role="tablist" aria-label="Choisir la photo">
            {images.map((image, i) => (
              <button
                key={image}
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-label={`Photo ${i + 1}`}
                onClick={() => select(i)}
                className="flex h-6 cursor-pointer items-center px-0.5"
              >
                <span
                  className={`block h-[2px] w-8 transition-colors ${i === current ? "bg-[var(--som-ink)]" : "bg-[var(--som-border)]"}`}
                />
              </button>
            ))}
          </div>
          <ul className="m-0 mt-3 flex list-none justify-center gap-2 overflow-x-auto p-0">
            {images.map((image, i) => (
              <li key={image} className="shrink-0">
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === current}
                  className={`relative block h-24 w-20 cursor-pointer overflow-hidden bg-[var(--som-primary-50)] transition-shadow ${
                    i === current ? "shadow-[0_0_0_1.5px_var(--som-ink)]" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {zoomed && (
        <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[120] bg-white">
          <Image src={images[current]} alt={alt} fill sizes="100vw" className="object-contain" />
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Fermer"
            className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center bg-white text-[var(--som-ink)]"
          >
            <X size={22} strokeWidth={1.4} />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => select(current - 1, true)}
                aria-label="Photo précédente"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center bg-white/90 text-[var(--som-ink)]"
              >
                <ChevronLeft size={22} strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => select(current + 1, true)}
                aria-label="Photo suivante"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center bg-white/90 text-[var(--som-ink)]"
              >
                <ChevronRight size={22} strokeWidth={1.4} />
              </button>
              <p className="absolute bottom-5 left-1/2 m-0 -translate-x-1/2 text-[12px] tracking-[0.2em] text-[var(--som-gray)] tabular-nums">
                {current + 1} / {count}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
