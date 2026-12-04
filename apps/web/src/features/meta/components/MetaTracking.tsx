import { getMetaPixelConfig } from "../server/queries";
import { CookieNotice } from "./CookieNotice";
import { MetaPixel } from "./MetaPixel";

export async function MetaTracking() {
  const config = await getMetaPixelConfig();
  if (!config) return null;
  return (
    <>
      <MetaPixel pixelId={config.pixelId} />
      <CookieNotice />
    </>
  );
}
