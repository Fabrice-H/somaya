import { describe, expect, it } from "vitest";
import { colorSchema, hexColorSchema } from "../schemas";
import { byPosition, isLightColor } from "../utils";

describe("hexColorSchema", () => {
  it("normalise le code en majuscules avec le dièse", () => {
    expect(hexColorSchema.parse(" c19a6b ")).toBe("#C19A6B");
    expect(hexColorSchema.parse("#e07b39")).toBe("#E07B39");
  });

  it("refuse les codes incomplets ou invalides", () => {
    expect(hexColorSchema.safeParse("#FFF").success).toBe(false);
    expect(hexColorSchema.safeParse("rouge").success).toBe(false);
  });
});

describe("colorSchema", () => {
  it("exige un nom", () => {
    const result = colorSchema.safeParse({ name: "  ", hex: "#111111" });
    expect(result.success).toBe(false);
  });

  it("accepte une couleur complète", () => {
    expect(colorSchema.parse({ name: " Terracotta ", hex: "e07b39" })).toEqual({ name: "Terracotta", hex: "#E07B39" });
  });
});

describe("utils", () => {
  it("détecte les teintes claires", () => {
    expect(isLightColor("#FFFFFF")).toBe(true);
    expect(isLightColor("#F3E9D2")).toBe(true);
    expect(isLightColor("#111111")).toBe(false);
  });

  it("trie par position puis par nom", () => {
    const sorted = [
      { position: 1, name: "Rouge" },
      { position: 0, name: "Vert" },
      { position: 0, name: "Bleu" },
    ].sort(byPosition);
    expect(sorted.map((color) => color.name)).toEqual(["Bleu", "Vert", "Rouge"]);
  });
});
