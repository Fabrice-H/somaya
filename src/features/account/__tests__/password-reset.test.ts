import { describe, expect, it } from "vitest";
import { resetPasswordSchema } from "../schemas";
import { buildAdminResetMessage, formatResetCode, maskPhone } from "../utils";

describe("maskPhone", () => {
  it("ne laisse voir que le début et la fin du numéro", () => {
    expect(maskPhone("+2250778671717")).toBe("07 •• •• •• 17");
  });
});

describe("formatResetCode", () => {
  it("groupe le code par trois chiffres", () => {
    expect(formatResetCode("123456")).toBe("123 456");
  });
});

describe("resetPasswordSchema", () => {
  it("accepte un code saisi avec une espace", () => {
    const parsed = resetPasswordSchema.safeParse({
      identifier: "07 78 67 17 17",
      code: "123 456",
      newPassword: "motdepasse1",
      confirmPassword: "motdepasse1",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.code).toBe("123456");
  });

  it("refuse un code incomplet", () => {
    const parsed = resetPasswordSchema.safeParse({
      identifier: "07 78 67 17 17",
      code: "1234",
      newPassword: "motdepasse1",
      confirmPassword: "motdepasse1",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("buildAdminResetMessage", () => {
  it("contient le code, la durée et le lien", () => {
    const message = buildAdminResetMessage("Awa", "123456", 30, "https://maison-somaya.com");
    expect(message).toContain("Bonjour Awa");
    expect(message).toContain("123456");
    expect(message).toContain("30 minutes");
    expect(message).toContain("https://maison-somaya.com/compte/mot-de-passe-oublie?etape=code");
  });
});
