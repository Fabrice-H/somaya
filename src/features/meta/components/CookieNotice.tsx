"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { META_CONSENT_STORAGE_KEY } from "../constants";

const listeners = new Set<() => void>();

function readDismissed(): boolean {
  try {
    return localStorage.getItem(META_CONSENT_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function dismiss() {
  try {
    localStorage.setItem(META_CONSENT_STORAGE_KEY, "1");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function CookieNotice() {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Information sur les cookies"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-[640px] flex-wrap items-center justify-between gap-3 border border-[var(--som-border)] bg-white px-5 py-4 text-[13px] font-light leading-relaxed text-[#4a4a4a] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.3)]"
    >
      <p className="m-0 min-w-0 flex-1">
        Nous utilisons des cookies pour mesurer nos campagnes et améliorer la boutique.{" "}
        <Link
          href="/politique-confidentialite"
          className="underline underline-offset-4 hover:text-[var(--som-primary)]"
        >
          En savoir plus
        </Link>
      </p>
      <button type="button" onClick={dismiss} className="btn-primary btn-sm">
        D&apos;accord
      </button>
    </div>
  );
}
