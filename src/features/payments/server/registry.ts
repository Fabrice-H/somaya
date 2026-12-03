import "server-only";
import { ONLINE_PAYMENT_ENABLED } from "../constants";
import type { PaymentProvider, PaymentProviderId } from "../types";
import { getConfiguredProviderId, getJekoConfig, getPublicSiteUrl } from "./config";
import { FakeProvider } from "./providers/fake";
import { JekoProvider } from "./providers/jeko";

export function isOnlinePaymentEnabled(): boolean {
  return ONLINE_PAYMENT_ENABLED && getConfiguredProviderId() !== null;
}

export function getPaymentProvider(id?: PaymentProviderId | string | null): PaymentProvider | null {
  const target = id ?? getConfiguredProviderId();
  if (target === "jeko") {
    const config = getJekoConfig();
    return config ? new JekoProvider(config) : null;
  }
  if (target === "fake") return getConfiguredProviderId() === "fake" ? new FakeProvider(getPublicSiteUrl()) : null;
  return null;
}
