import { describe, expect, it } from "vitest";
import { identifierSchema, resolveIdentifier } from "../schemas";

describe("identifierSchema", () => {
  it("accepte un numéro local ou international", () => {
    expect(identifierSchema.safeParse("07 78 67 17 17").success).toBe(true);
    expect(identifierSchema.safeParse("+225 0778671717").success).toBe(true);
  });

  it("accepte un e-mail quelle que soit la casse", () => {
    expect(identifierSchema.safeParse("  Awa@Exemple.CI ").success).toBe(true);
  });

  it("refuse une valeur qui n'est ni numéro ni e-mail", () => {
    expect(identifierSchema.safeParse("awa").success).toBe(false);
    expect(identifierSchema.safeParse("").success).toBe(false);
  });
});

describe("resolveIdentifier", () => {
  it("normalise le numéro au format international", () => {
    expect(resolveIdentifier("0778671717")).toEqual({ phone: "+2250778671717" });
  });

  it("normalise l'e-mail en minuscules", () => {
    expect(resolveIdentifier(" Awa@Exemple.CI ")).toEqual({ email: "awa@exemple.ci" });
  });

  it("retourne null sinon", () => {
    expect(resolveIdentifier("awa")).toBeNull();
  });
});
