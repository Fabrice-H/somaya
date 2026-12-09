import { describe, expect, it } from "vitest";
import { isRecentlyAdded } from "../utils";

describe("isRecentlyAdded", () => {
  const now = new Date("2026-12-09T12:00:00Z");

  it("vrai pendant les 7 premiers jours", () => {
    expect(isRecentlyAdded(new Date("2026-12-09T08:00:00Z"), now)).toBe(true);
    expect(isRecentlyAdded(new Date("2026-12-02T13:00:00Z"), now)).toBe(true);
  });

  it("faux au-delà de 7 jours", () => {
    expect(isRecentlyAdded(new Date("2026-12-01T12:00:00Z"), now)).toBe(false);
    expect(isRecentlyAdded("2026-11-20T00:00:00Z", now)).toBe(false);
  });
});
