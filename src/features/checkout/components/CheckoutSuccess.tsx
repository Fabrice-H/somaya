import Link from "next/link";
import { Check, MessageCircle, PackageCheck, PhoneCall, Truck } from "lucide-react";
import { formatPrice } from "@/shared/lib/format";
import { formatPhone, whatsappHref } from "@/shared/lib/phone";
import { ACCOUNT_PATH, ACCOUNT_REGISTER_PATH } from "@/features/account/constants";
import { MetaEvent } from "@/features/meta/components/MetaEvent";
import { purchaseParams } from "@/features/meta/utils";
import { TRACKING_PATH } from "@/features/tracking/constants";
import type { PlacedOrder } from "../types";
import { buildOrderWhatsAppMessage } from "../utils";

type CheckoutSuccessProps = {
  order: PlacedOrder;
  whatsapp: string;
  hasAccount: boolean;
};

export function CheckoutSuccess({ order, whatsapp, hasAccount }: CheckoutSuccessProps) {
  const isPickup = order.deliveryMethod === "pickup";
  const isOnline = order.paymentMethod === "online";
  const registerHref = `${ACCOUNT_REGISTER_PATH}?order=${order.orderNumber}&firstName=${encodeURIComponent(order.customer.firstName)}&lastName=${encodeURIComponent(order.customer.lastName)}&phone=${encodeURIComponent(order.customer.phone)}&email=${encodeURIComponent(order.customer.email ?? "")}`;
  const steps = [
    {
      icon: PhoneCall,
      title: "Une assistante vous contacte",
      text: `Sur WhatsApp au ${formatPhone(order.customer.phone)}, pour confirmer votre commande${isPickup ? " et votre passage en boutique" : " et votre adresse"}.`,
    },
    {
      icon: PackageCheck,
      title: "Nous préparons vos articles",
      text: "Chaque pièce est vérifiée et emballée avec soin.",
    },
    {
      icon: Truck,
      title: isPickup ? "Retrait en boutique" : "Livraison",
      text: isOnline
        ? "Votre paiement mobile money est pris en compte, il ne reste qu'à recevoir votre commande."
        : `Vous réglez ${isPickup ? "au retrait" : "à la réception"}, en espèces ou par mobile money.`,
    },
  ];

  return (
    <section className="mx-auto flex max-w-[560px] flex-col items-center px-4 py-20 text-center md:py-28">
      <MetaEvent name="Purchase" eventId={order.eventId} params={purchaseParams(order)} />
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--som-primary)] text-white">
        <Check size={28} strokeWidth={1.6} aria-hidden />
      </span>
      <p className="m-0 mt-8 text-[11px] uppercase tracking-[0.3em] text-[var(--som-primary)]">Commande validée</p>
      <h1 className="m-0 mt-3 text-[26px] font-semibold uppercase tracking-[0.06em] text-[var(--som-ink)] md:text-[32px]">
        Merci {order.customer.firstName}
      </h1>
      {order.paymentError && (
        <p role="alert" className="m-0 mt-6 bg-[var(--som-error-tint)] px-4 py-3 text-[13px] text-[var(--som-error)]">
          {order.paymentError}
        </p>
      )}
      <p className="m-0 mt-4 text-[15px] font-light leading-relaxed text-[#4a4a4a]">
        Votre commande <span className="font-normal text-[var(--som-ink)]"> {order.orderNumber} </span> d&apos;un
        montant de <span className="font-normal text-[var(--som-ink)] tabular-nums"> {formatPrice(order.total)} </span>{" "}
        est bien enregistrée. Vous n&apos;avez rien d&apos;autre à faire : une assistante SO&apos;MAYA vous appelle très
        vite pour la confirmer.
      </p>

      <ol className="m-0 mt-10 w-full list-none p-0 text-left">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="flex gap-4 border-t border-[var(--som-border)] py-5 last:border-b">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--som-primary-50)] text-[var(--som-primary)]">
              <Icon size={18} strokeWidth={1.4} aria-hidden />
            </span>
            <div>
              <p className="m-0 text-[11px] uppercase tracking-[0.2em] text-[var(--som-gray)]">Étape {index + 1}</p>
              <p className="m-0 mt-1 text-[15px] font-medium text-[var(--som-ink)]">{title}</p>
              <p className="m-0 mt-1 text-[14px] font-light leading-relaxed text-[#4a4a4a]">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <Link href={`${TRACKING_PATH}?commande=${order.orderNumber}`} className="btn-primary mt-10">
        Suivre ma commande
      </Link>
      <p className="m-0 mt-6 text-[13px] font-light text-[var(--som-gray)]">
        Une question avant notre appel ?{" "}
        <a
          href={whatsappHref(whatsapp, buildOrderWhatsAppMessage(order))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[var(--som-ink)] underline underline-offset-4 hover:text-[var(--som-primary)]"
        >
          <MessageCircle size={14} strokeWidth={1.5} aria-hidden />
          Écrivez-nous sur WhatsApp
        </a>
      </p>

      <div className="mt-12 w-full border border-[var(--som-border)] p-6 text-left">
        {hasAccount ? (
          <>
            <p className="m-0 text-[11px] uppercase tracking-[0.24em] text-[var(--som-gray)]">Votre espace client</p>
            <p className="m-0 mt-2 text-[14px] font-light leading-relaxed text-[#4a4a4a]">
              Cette commande est enregistrée dans votre compte. Vous y suivrez son avancement et vos points fidélité.
            </p>
            <Link href={ACCOUNT_PATH} className="btn-secondary mt-5">
              Voir mon compte
            </Link>
          </>
        ) : (
          <>
            <p className="m-0 text-[11px] uppercase tracking-[0.24em] text-[var(--som-gray)]">Créer mon compte</p>
            <p className="m-0 mt-2 text-[14px] font-light leading-relaxed text-[#4a4a4a]">
              En quelques secondes : vos informations sont déjà prêtes, il ne manque qu&apos;un mot de passe. Vous
              suivrez vos commandes et cumulerez vos points fidélité.
            </p>
            <Link href={registerHref} className="btn-secondary mt-5">
              Créer mon compte
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
