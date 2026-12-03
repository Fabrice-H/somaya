"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/features/products/components/ProductCard";
import type { ProductSummary } from "@/features/products/types";
import { NEW_ARRIVALS_AUTOPLAY_MS } from "../constants";

type ProductCarouselProps = {
  products: ProductSummary[];
  label: string;
  rows?: 1 | 2;
  autoplay?: boolean;
};

const ARROW =
  "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[var(--som-ink)] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition-opacity hover:bg-[var(--som-primary)] hover:text-white disabled:cursor-default disabled:opacity-0 md:flex";

export function ProductCarousel({ products, label, rows = 1, autoplay = false }: ProductCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const pausedRef = useRef(false);

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setAtStart(track.scrollLeft <= 4);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
  }, []);

  const step = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    return first.offsetWidth + gap;
  }, []);

  const scrollByCards = useCallback(
    (direction: 1 | -1) => {
      trackRef.current?.scrollBy({ left: direction * step(), behavior: "smooth" });
    },
    [step]
  );

  useEffect(() => {
    updateEdges();
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => updateEdges();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateEdges, products.length]);

  useEffect(() => {
    if (!autoplay || products.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = setInterval(() => {
      const track = trackRef.current;
      if (!track || pausedRef.current || document.hidden) return;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (end) track.scrollTo({ left: 0, behavior: "smooth" });
      else track.scrollBy({ left: step(), behavior: "smooth" });
    }, NEW_ARRIVALS_AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [autoplay, products.length, step]);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  return (
    <div
      className="relative"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
    >
      <button
        type="button"
        onClick={() => scrollByCards(-1)}
        disabled={atStart}
        aria-label={`${label} : précédents`}
        className={`${ARROW} -left-5 lg:-left-6`}
      >
        <ChevronLeft size={20} strokeWidth={1.5} aria-hidden />
      </button>
      <ul
        ref={trackRef}
        className={`m-0 grid list-none snap-x snap-mandatory grid-flow-col ${rows === 2 ? "grid-rows-2" : "grid-rows-1"} auto-cols-[72%] gap-x-3 gap-y-8 overflow-x-auto scroll-smooth p-0 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:auto-cols-[46%] md:auto-cols-[31.5%] md:gap-x-6 md:gap-y-10 lg:auto-cols-[calc(25%-18px)] [&::-webkit-scrollbar]:hidden`}
      >
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0 snap-start">
            <ProductCard product={product} priority={index < rows * 2} />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => scrollByCards(1)}
        disabled={atEnd}
        aria-label={`${label} : suivants`}
        className={`${ARROW} -right-5 lg:-right-6`}
      >
        <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
      </button>
    </div>
  );
}
