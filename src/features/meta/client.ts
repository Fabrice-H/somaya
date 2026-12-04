import type { MetaEventName, MetaEventParams } from "./types";

type FbqArgs = ["track", MetaEventName, MetaEventParams?, { eventID: string }?];
type Fbq = (...args: FbqArgs) => void;

declare global {
  interface Window {
    fbq?: Fbq;
    __metaQueue?: FbqArgs[];
  }
}

export function trackMetaEvent(name: MetaEventName, params: MetaEventParams, eventId?: string): void {
  if (typeof window === "undefined") return;
  const args: FbqArgs = eventId ? ["track", name, params, { eventID: eventId }] : ["track", name, params];
  if (typeof window.fbq === "function") {
    window.fbq(...args);
    return;
  }
  (window.__metaQueue ??= []).push(args);
}
