import type { Metadata } from "next";
import { ColorsManager } from "@/features/colors/components/admin/ColorsManager";
import { getAdminProductColors } from "@/features/colors/server/queries";
import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { AdminPage } from "@/shared/components/admin/ui/AdminPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Couleurs | Admin SO'MAYA",
};

export default async function ColorsPage() {
  const colors = await getAdminProductColors();
  return (
    <AdminPage
      eyebrow="Catalogue"
      title="Couleurs"
      description="Créez vos coloris, puis attribuez-en un à chaque produit et liez les déclinaisons entre elles depuis la fiche produit."
    >
      <AdminCard padded={false}>
        <ColorsManager initialData={colors} />
      </AdminCard>
    </AdminPage>
  );
}
