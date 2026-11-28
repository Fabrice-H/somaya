"use client";

import { useEffect, useState, useTransition } from "react";
import { DEFAULT_COLOR_HEX, FEEDBACK_DURATION_MS } from "../constants";
import { createColor, deleteColor, updateColor } from "../server/actions";
import { colorSlug } from "../utils";
import type { ColorFormValues, ColorsFeedback, ProductColor } from "../types";

const EMPTY_FORM: ColorFormValues = { name: "", hex: DEFAULT_COLOR_HEX };

export function useColorsManager(initialData: ProductColor[]) {
  const [colors, setColors] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<ColorFormValues>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<ColorsFeedback | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  const isFormOpen = isAdding || editingId !== null;

  const updateForm = (updates: Partial<ColorFormValues>) => setForm((prev) => ({ ...prev, ...updates }));

  const closeForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setIsAdding(false);
  };

  const startAdd = () => {
    closeForm();
    setIsAdding(true);
  };

  const startEdit = (color: ProductColor) => {
    setForm({ name: color.name, hex: color.hex });
    setEditingId(color.id);
    setIsAdding(false);
  };

  const fail = (error?: string) => setFeedback({ type: "error", text: error || "Erreur" });

  const save = () => {
    const payload = { name: form.name.trim(), hex: form.hex.trim().toUpperCase() };
    startTransition(async () => {
      if (editingId) {
        const result = await updateColor(editingId, payload);
        if (!result.success) return fail(result.error);
        setColors((prev) =>
          prev.map((color) =>
            color.id === editingId ? { ...color, ...payload, slug: colorSlug(payload.name) } : color
          )
        );
        setFeedback({ type: "success", text: "Couleur mise à jour" });
      } else {
        const result = await createColor(payload);
        if (!result.success) return fail(result.error);
        if (!result.id) return fail();
        const id = result.id;
        setColors((prev) => [...prev, { id, ...payload, slug: colorSlug(payload.name), position: prev.length }]);
        setFeedback({ type: "success", text: "Couleur ajoutée" });
      }
      closeForm();
    });
  };

  const remove = (color: ProductColor) => {
    if (!confirm(`Supprimer la couleur « ${color.name} » ? Les produits concernés n'auront plus de couleur.`)) return;
    startTransition(async () => {
      const result = await deleteColor(color.id);
      if (!result.success) return fail(result.error);
      setColors((prev) => prev.filter((item) => item.id !== color.id));
      if (editingId === color.id) closeForm();
      setFeedback({ type: "success", text: "Couleur supprimée" });
    });
  };

  return {
    colors,
    form,
    feedback,
    isPending,
    isEditing: editingId !== null,
    isFormOpen,
    updateForm,
    closeForm,
    startAdd,
    startEdit,
    save,
    remove,
  };
}
