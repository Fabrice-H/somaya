import type { Metadata } from "next";
import { PasswordResetForm } from "@/features/account/components/PasswordResetForm";
import { getStoreContact } from "@/features/settings/server/queries";

export const metadata: Metadata = {
  title: "Mot de passe oublié | SO'MAYA",
  robots: { index: false },
};

export default async function PasswordResetPage({ searchParams }: { searchParams: Promise<{ etape?: string }> }) {
  const [{ etape }, contact] = await Promise.all([searchParams, getStoreContact()]);
  return <PasswordResetForm whatsapp={contact.whatsapp} initialStep={etape === "code" ? "code" : "request"} />;
}
