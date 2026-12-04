import type { CartItem } from "@/features/cart/store";
import type { PlacedOrder } from "@/features/checkout/types";
import { lineTotal } from "@/features/cart/utils";
import { META_CURRENCY } from "./constants";
import type { MetaEventParams } from "./types";

type ProductLike = {
  id: string;
  name: string;
  price: string | number;
  category?: { name: string } | null;
};

export function viewContentParams(product: ProductLike): MetaEventParams {
  return {
    currency: META_CURRENCY,
    value: Number(product.price),
    content_type: "product",
    content_ids: [product.id],
    content_name: product.name,
    content_category: product.category?.name || undefined,
  };
}

export function addToCartParams(product: ProductLike, lotPrice: number | null, quantity: number): MetaEventParams {
  const unitPrice = lotPrice ?? Number(product.price);
  return {
    currency: META_CURRENCY,
    value: unitPrice * quantity,
    content_type: "product",
    content_ids: [product.id],
    content_name: product.name,
    contents: [{ id: product.id, quantity, item_price: unitPrice }],
    num_items: quantity,
  };
}

export function initiateCheckoutParams(items: CartItem[]): MetaEventParams {
  return {
    currency: META_CURRENCY,
    value: items.reduce((sum, item) => sum + lineTotal(item), 0),
    content_type: "product",
    content_ids: items.map((item) => item.productId),
    contents: items.map((item) => ({
      id: item.productId,
      quantity: item.quantity,
      item_price: item.lotPrice ?? item.price,
    })),
    num_items: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export function purchaseParams(order: Pick<PlacedOrder, "orderNumber" | "lines" | "total">): MetaEventParams {
  const lines = order.lines.filter((line) => line.productId);
  return {
    currency: META_CURRENCY,
    value: order.total,
    content_type: "product",
    content_ids: lines.map((line) => line.productId as string),
    contents: lines.map((line) => ({
      id: line.productId as string,
      quantity: line.quantity,
      item_price: line.unitPrice,
    })),
    num_items: order.lines.reduce((sum, line) => sum + line.quantity, 0),
    order_id: order.orderNumber,
  };
}

export function normalizeEmail(value: string | null | undefined): string | null {
  const email = value?.trim().toLowerCase();
  return email ? email : null;
}

export function normalizePhoneDigits(value: string | null | undefined): string | null {
  const digits = value?.replace(/\D/g, "") ?? "";
  return digits.length >= 8 ? digits : null;
}
