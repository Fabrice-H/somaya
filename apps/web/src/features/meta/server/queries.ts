import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/shared/lib/db";
import { assertAdmin } from "@/features/auth/server/session";
import { SETTINGS_CACHE_TAG } from "@/features/settings/constants";
import type { MetaPixelConfig, MetaStatus } from "../types";
import { getMetaAccessToken } from "./config";

const loadPixelConfig = unstable_cache(
  async (): Promise<MetaPixelConfig> => {
    const settings = await db.query.storeSettings.findFirst({
      columns: { metaPixelId: true, metaTrackingEnabled: true, metaTestEventCode: true },
    });
    if (!settings?.metaTrackingEnabled || !settings.metaPixelId) return null;
    return { pixelId: settings.metaPixelId, testEventCode: settings.metaTestEventCode };
  },
  ["meta-pixel-config"],
  { revalidate: 300, tags: [SETTINGS_CACHE_TAG] }
);

export async function getMetaPixelConfig(): Promise<MetaPixelConfig> {
  try {
    return await loadPixelConfig();
  } catch (error) {
    console.error("Configuration Meta indisponible", error);
    return null;
  }
}

export async function getMetaStatus(): Promise<MetaStatus> {
  await assertAdmin();
  const settings = await db.query.storeSettings.findFirst({
    columns: { metaLastEventAt: true, metaLastEventError: true },
  });
  return {
    tokenConfigured: getMetaAccessToken() !== null,
    lastEventAt: settings?.metaLastEventAt?.toISOString() ?? null,
    lastEventError: settings?.metaLastEventError ?? null,
  };
}
