import type { Metadata } from "next";
import { AccountShell } from "@/features/account/components/AccountShell";
import { PasswordForm, ProfileForm } from "@/features/account/components/ProfileForms";
import { toAccountCustomer } from "@/features/account/server/mappers";
import { requireCustomer } from "@/features/account/server/session";
import { getDeliveryZones } from "@/features/delivery/server/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mes informations | SO'MAYA",
  robots: { index: false },
};

export default async function AccountProfilePage() {
  const [customer, zones] = await Promise.all([requireCustomer("/compte/informations"), getDeliveryZones()]);
  const communes = zones.map((zone) => zone.name);
  if (customer.commune && !communes.includes(customer.commune)) communes.push(customer.commune);
  return (
    <AccountShell firstName={customer.firstName} guest={customer.isGuest && !customer.passwordHash}>
      <div className="space-y-8">
        <ProfileForm customer={toAccountCustomer(customer)} communes={communes} />
        <PasswordForm guest={customer.isGuest && !customer.passwordHash} />
      </div>
    </AccountShell>
  );
}
