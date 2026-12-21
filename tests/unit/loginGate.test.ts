import { describe, expect, it } from "vitest";
import { isLoginOnlyPath } from "@/lib/loginGate";

describe("isLoginOnlyPath", () => {
  it("covers sign-in, the auth callback and every dashboard", () => {
    for (const p of ["/login", "/auth/callback", "/portal", "/portal/onboarding", "/staff", "/staff/checkin", "/judge"]) {
      expect(isLoginOnlyPath(p), p).toBe(true);
    }
  });

  it("leaves the public site alone, including look-alike paths", () => {
    for (const p of ["/", "/about", "/team", "/faq", "/api/faq", "/portalx", "/staffing", "/loginhelp"]) {
      expect(isLoginOnlyPath(p), p).toBe(false);
    }
  });
});
