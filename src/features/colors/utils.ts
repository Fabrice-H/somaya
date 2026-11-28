import { generateSlug } from "@/shared/lib/utils";
import type { ProductColor } from "./types";

export const colorSlug = (name: string) => generateSlug(name);

export function isLightColor(hex: string): boolean {
  const value = hex.replace("#", "");
  if (value.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.82;
}

export const byPosition = (a: Pick<ProductColor, "position" | "name">, b: Pick<ProductColor, "position" | "name">) =>
  a.position - b.position || a.name.localeCompare(b.name, "fr");
