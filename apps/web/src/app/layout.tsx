import { META_DOMAIN_VERIFICATION } from "@/features/meta/constants";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Providers } from "@/shared/providers/Providers";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  other: { "facebook-domain-verification": META_DOMAIN_VERIFICATION },
  title: "SO'MAYA | La Qualité, Notre Référence",
  description:
    "Découvrez SO'MAYA, votre destination mode à Abidjan. Bijoux, sacs, montres, tuniques et boubous sélectionnés avec soin. L'élégance africaine moderne.",
  keywords: [
    "mode africaine",
    "bijoux Abidjan",
    "sacs femme Côte d'Ivoire",
    "boubou moderne",
    "tuniques africaines",
    "montres femme Abidjan",
    "accessoires mode Abidjan",
    "SO'MAYA",
  ],
  openGraph: {
    title: "SO'MAYA | La Qualité, Notre Référence",
    description: "L'élégance africaine moderne. Bijoux, sacs, montres et vêtements de qualité premium.",
    locale: "fr_CI",
    type: "website",
    siteName: "SO'MAYA",
  },
  twitter: {
    card: "summary_large_image",
    title: "SO'MAYA | La Qualité, Notre Référence",
    description: "L'élégance africaine moderne.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${poppins.variable}`}>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
