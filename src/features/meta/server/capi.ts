import "server-only";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, orders, storeSettings } from "@/shared/lib/db";
import { META_GRAPH_BASE, META_GRAPH_VERSION, META_REQUEST_TIMEOUT_MS } from "../constants";
import type { MetaClientContext } from "../types";
import { normalizeEmail, normalizePhoneDigits, purchaseParams } from "../utils";
import { getMetaAccessToken } from "./config";
import { getMetaPixelConfig } from "./queries";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

async function recordResult(error: string | null) {
  const row = await db.query.storeSettings.findFirst({ columns: { id: true } });
  if (!row) return;
  await db
    .update(storeSettings)
    .set({ metaLastEventAt: new Date(), metaLastEventError: error })
    .where(eq(storeSettings.id, row.id));
}

export async function sendMetaPurchase(orderId: string, client: MetaClientContext): Promise<void> {
  const [config, token] = [await getMetaPixelConfig(), getMetaAccessToken()];
  if (!config || !token) return;

  try {
    const order = await db.query.orders.findFirst({ where: eq(orders.id, orderId), with: { items: true } });
    if (!order) return;

    const params = purchaseParams({
      orderNumber: order.orderNumber,
      total: Number(order.total),
      lines: order.items.map((item) => ({
        productId: item.productId,
        lotId: item.lotId,
        priceLotId: item.priceLotId,
        itemId: item.itemId,
        name: item.productName,
        variant: item.lotName,
        color: item.color,
        size: item.size,
        image: item.productImage,
        unitPrice: Number(item.productPrice),
        quantity: item.quantity,
        lineTotal: Number(item.lineTotal),
      })),
    });
    const email = normalizeEmail(order.customerEmail);
    const phone = normalizePhoneDigits(order.customerPhone);
    const body = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(order.createdAt.getTime() / 1000),
          event_id: order.id,
          action_source: "website",
          ...(client.sourceUrl ? { event_source_url: client.sourceUrl } : {}),
          user_data: {
            ...(email ? { em: [sha256(email)] } : {}),
            ...(phone ? { ph: [sha256(phone)] } : {}),
            ...(order.customerId ? { external_id: [sha256(order.customerId)] } : {}),
            ...(client.ip ? { client_ip_address: client.ip } : {}),
            ...(client.userAgent ? { client_user_agent: client.userAgent } : {}),
            ...(client.fbp ? { fbp: client.fbp } : {}),
            ...(client.fbc ? { fbc: client.fbc } : {}),
          },
          custom_data: params,
        },
      ],
      ...(config.testEventCode ? { test_event_code: config.testEventCode } : {}),
    };

    const response = await fetch(`${META_GRAPH_BASE}/${META_GRAPH_VERSION}/${config.pixelId}/events`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(META_REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      const text = await response.text();
      const message = (() => {
        try {
          return (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? text;
        } catch {
          return text;
        }
      })();
      throw new Error(`Meta ${response.status} : ${message.slice(0, 300)}`);
    }
    await recordResult(null);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Envoi impossible";
    console.error("sendMetaPurchase failed", message);
    await recordResult(message).catch(() => undefined);
  }
}
