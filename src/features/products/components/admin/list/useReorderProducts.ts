"use client";

import { useState, useTransition } from "react";
import { reorderProducts } from "@/features/products/server/actions";
import { reorderVisible } from "@/features/products/utils";
import type { Product } from "@/features/products/types";

export function useReorderProducts(products: Product[]) {
  const [source, setSource] = useState(products);
  const [ordered, setOrdered] = useState(products);
  const [committed, setCommitted] = useState(products);
  const [isSaving, startSaving] = useTransition();

  if (source !== products) {
    setSource(products);
    setOrdered(products);
    setCommitted(products);
  }

  const save = (next: Product[], previous: Product[]) => {
    setCommitted(next);
    startSaving(async () => {
      try {
        const result = await reorderProducts(next.map((product) => product.id));
        if (result.success) return;
        alert(result.error);
      } catch {
        alert("Une erreur est survenue");
      }
      setOrdered(previous);
      setCommitted(previous);
    });
  };

  const move = (visible: Product[], from: number, to: number) => {
    if (from === to) return;
    setOrdered((current) => reorderVisible(current, visible, from, to));
  };

  const commit = () => {
    if (ordered !== committed) save(ordered, committed);
  };

  const moveAndCommit = (visible: Product[], from: number, to: number) => {
    if (from === to || to < 0 || to >= visible.length) return;
    const next = reorderVisible(ordered, visible, from, to);
    setOrdered(next);
    save(next, committed);
  };

  return { ordered, isSaving, move, commit, moveAndCommit };
}
