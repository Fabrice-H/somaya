import { Suspense } from "react";
import { getAutomationsOverview } from "@/features/automations/server/queries";
import { getAdminProductColors } from "@/features/colors/server/queries";
import { getAdminDeliveryZones } from "@/features/delivery/server/queries";
import { getMetaStatus } from "@/features/meta/server/queries";
import { getSettings } from "@/features/settings/server/queries";
import { getTestimonials } from "@/features/testimonials/server/queries";
import { getHeroBanner } from "@/features/home/server/queries";
import { SettingsClient } from "@/features/settings/components/admin/SettingsClient";
import { SettingsSkeleton } from "@/features/settings/components/admin/settings/SettingsSkeleton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Réglages | Admin SO'MAYA",
};

async function SettingsContent() {
  const [settings, testimonials, heroBanner, automations, colors, deliveryZones, metaStatus] = await Promise.all([
    getSettings(),
    getTestimonials(),
    getHeroBanner(),
    getAutomationsOverview(),
    getAdminProductColors(),
    getAdminDeliveryZones(),
    getMetaStatus(),
  ]);
  return (
    <SettingsClient
      settings={settings}
      testimonials={testimonials}
      heroBanner={heroBanner}
      automations={automations}
      colors={colors}
      deliveryZones={deliveryZones}
      metaStatus={metaStatus}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
