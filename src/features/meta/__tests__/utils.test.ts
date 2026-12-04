import { describe, expect, it } from "vitest";
import { normalizeEmail, normalizePhoneDigits, purchaseParams, viewContentParams } from "../utils";

describe("purchaseParams", () => {
  it("décrit la commande avec ses articles et son numéro", () => {
    const params = purchaseParams({
      orderNumber: "SM-20261204-AB12",
      total: 25500,
      lines: [
        { productId: "p1", unitPrice: 12000, quantity: 2 },
        { productId: null, unitPrice: 1500, quantity: 1 },
      ] as never,
    });
    expect(params).toMatchObject({
      currency: "XOF",
      value: 25500,
      content_ids: ["p1"],
      contents: [{ id: "p1", quantity: 2, item_price: 12000 }],
      num_items: 3,
      order_id: "SM-20261204-AB12",
    });
  });
});

describe("viewContentParams", () => {
  it("convertit le prix en nombre", () => {
    expect(viewContentParams({ id: "p1", name: "Sac", price: "15000.00", category: { name: "Sacs" } })).toMatchObject({
      value: 15000,
      content_name: "Sac",
      content_category: "Sacs",
    });
  });
});

describe("normalisation des données clientes", () => {
  it("prépare l'e-mail et le téléphone pour le hachage", () => {
    expect(normalizeEmail("  Awa@Exemple.CI ")).toBe("awa@exemple.ci");
    expect(normalizeEmail("")).toBeNull();
    expect(normalizePhoneDigits("+225 07 78 67 17 17")).toBe("2250778671717");
    expect(normalizePhoneDigits("12")).toBeNull();
  });
});
