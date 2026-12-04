import type { META_EVENTS } from "./constants";

export type MetaEventName = (typeof META_EVENTS)[number];

export type MetaContent = { id: string; quantity: number; item_price: number };

export type MetaEventParams = {
  currency?: string;
  value?: number;
  content_type?: "product";
  content_ids?: string[];
  content_name?: string;
  content_category?: string;
  contents?: MetaContent[];
  num_items?: number;
  order_id?: string;
};

export type MetaPixelConfig = { pixelId: string; testEventCode: string | null } | null;

export type MetaStatus = {
  tokenConfigured: boolean;
  lastEventAt: string | null;
  lastEventError: string | null;
};

export type MetaClientContext = {
  ip: string | null;
  userAgent: string | null;
  fbp: string | null;
  fbc: string | null;
  sourceUrl: string | null;
};
