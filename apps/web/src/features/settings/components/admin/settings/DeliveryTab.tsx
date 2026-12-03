import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Field } from "@/shared/components/admin/ui/Field";
import { DeliveryZonesManager } from "@/features/delivery/components/admin/DeliveryZonesManager";
import type { DeliveryZone } from "@/features/delivery/types";
import type { SettingsFieldUpdater, SettingsInput } from "../../../types";

type DeliveryTabProps = {
  form: SettingsInput;
  onChange: SettingsFieldUpdater;
  deliveryZones: DeliveryZone[];
};

export function DeliveryTab({ form, onChange, deliveryZones }: DeliveryTabProps) {
  return (
    <div className="space-y-6">
      <DeliveryZonesManager initialData={deliveryZones} />
      <AdminCard title="Livraison" description="Créneaux communiqués à vos clientes et frais de référence.">
        <div className="grid gap-6 md:grid-cols-2">
          <Field
            id="delivery_fee"
            label="Frais de référence (FCFA)"
            hint="Montant proposé par défaut pour une nouvelle commune. Les frais facturés sont ceux de la commune."
          >
            <input
              id="delivery_fee"
              type="number"
              inputMode="numeric"
              value={form.delivery_fee || ""}
              onChange={(event) => onChange("delivery_fee", parseInt(event.target.value, 10) || 0)}
              min={0}
              placeholder="0"
              className="input-som tabular-nums"
            />
          </Field>
          <Field id="delivery_hours" label="Horaires de livraison" hint="Affichés dans le pied de page.">
            <input
              id="delivery_hours"
              type="text"
              value={form.delivery_hours}
              onChange={(event) => onChange("delivery_hours", event.target.value)}
              placeholder="Lun-Sam : 14h-20h"
              className="input-som"
            />
          </Field>
        </div>
      </AdminCard>
    </div>
  );
}
