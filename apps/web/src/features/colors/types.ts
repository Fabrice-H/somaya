import type { z } from "zod";
import type { colorSchema } from "./schemas";

export type ProductColor = {
  id: string;
  name: string;
  slug: string;
  hex: string;
  position: number;
};

export type ColorInput = z.infer<typeof colorSchema>;

export type ColorFormValues = { name: string; hex: string };

export type ColorActionResult = { success: true; id?: string } | { success: false; error: string };

export type ColorsFeedback = { type: "success" | "error"; text: string };
