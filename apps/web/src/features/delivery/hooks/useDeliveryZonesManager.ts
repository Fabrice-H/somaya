"use client";

import { useEffect, useState, useTransition } from "react";
import { FEEDBACK_DURATION_MS } from "../constants";
import { createDeliveryZone, deleteDeliveryZone, updateDeliveryZone } from "../server/actions";
import type { DeliveryZone, DeliveryZoneFormValues, DeliveryZonesFeedback } from "../types";

const EMPTY_FORM: DeliveryZoneFormValues = { name: "", fee: "", estimated_days: "", is_active: true };

export function useDeliveryZonesManager(initialData: DeliveryZone[]) {
  const [zones, setZones] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<DeliveryZoneFormValues>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<DeliveryZonesFeedback | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  const isFormOpen = isAdding || editingId !== null;
  const fee = Number.parseInt(form.fee, 10);
  const isFormValid = form.name.trim().length > 0 && Number.isInteger(fee) && fee >= 0;

  const updateForm = (updates: Partial<DeliveryZoneFormValues>) => setForm((prev) => ({ ...prev, ...updates }));

  const closeForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setIsAdding(false);
  };

  const startAdd = () => {
    closeForm();
    setIsAdding(true);
  };

  const startEdit = (zone: DeliveryZone) => {
    setForm({
      name: zone.name,
      fee: String(zone.fee),
      estimated_days: zone.estimated_days ?? "",
      is_active: zone.is_active,
    });
    setEditingId(zone.id);
    setIsAdding(false);
  };

  const fail = (error?: string) => setFeedback({ type: "error", text: error || "Erreur" });

  const save = () => {
    if (!isFormValid) return;
    const payload = {
      name: form.name.trim(),
      fee,
      estimated_days: form.estimated_days.trim(),
      is_active: form.is_active,
    };
    const stored = { ...payload, estimated_days: payload.estimated_days || null };
    startTransition(async () => {
      if (editingId) {
        const result = await updateDeliveryZone(editingId, payload);
        if (!result.success) return fail(result.error);
        const slug = result.slug;
        setZones((prev) =>
          prev.map((zone) => (zone.id === editingId ? { ...zone, ...stored, slug: slug ?? zone.slug } : zone))
        );
        setFeedback({ type: "success", text: "Commune mise à jour" });
      } else {
        const result = await createDeliveryZone(payload);
        if (!result.success) return fail(result.error);
        if (!result.id || !result.slug) return fail();
        const { id, slug } = result;
        setZones((prev) => [...prev, { id, slug, ...stored, position: prev.length }]);
        setFeedback({ type: "success", text: "Commune ajoutée" });
      }
      closeForm();
    });
  };

  const toggleActive = (zone: DeliveryZone) => {
    const payload = {
      name: zone.name,
      fee: zone.fee,
      estimated_days: zone.estimated_days ?? "",
      is_active: !zone.is_active,
    };
    startTransition(async () => {
      const result = await updateDeliveryZone(zone.id, payload);
      if (!result.success) return fail(result.error);
      setZones((prev) => prev.map((item) => (item.id === zone.id ? { ...item, is_active: payload.is_active } : item)));
      setFeedback({ type: "success", text: payload.is_active ? "Commune proposée à la commande" : "Commune masquée" });
    });
  };

  const remove = (zone: DeliveryZone) => {
    if (!confirm(`Supprimer « ${zone.name} » ? Les clientes ne pourront plus choisir cette commune.`)) return;
    startTransition(async () => {
      const result = await deleteDeliveryZone(zone.id);
      if (!result.success) return fail(result.error);
      setZones((prev) => prev.filter((item) => item.id !== zone.id));
      if (editingId === zone.id) closeForm();
      setFeedback({ type: "success", text: "Commune supprimée" });
    });
  };

  return {
    zones,
    form,
    feedback,
    isPending,
    isFormValid,
    isEditing: editingId !== null,
    isFormOpen,
    updateForm,
    closeForm,
    startAdd,
    startEdit,
    save,
    toggleActive,
    remove,
  };
}
