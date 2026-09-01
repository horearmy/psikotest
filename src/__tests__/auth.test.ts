import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import { signToken, verifyToken } from "@/lib/auth";

describe("auth", () => {
  it("hash dan verify password", async () => {
    const hash = await bcrypt.hash("test12345", 12);
    expect(await bcrypt.compare("test12345", hash)).toBe(true);
    expect(await bcrypt.compare("wrong", hash)).toBe(false);
  });

  it("sign dan verify JWT deterministik", async () => {
    const payload = { id: "u1", name: "Test", username: "test", role: "PARTICIPANT", tenantId: "t1" };
    const token = await signToken(payload);
    expect(token.split(".").length).toBe(3);
    const verified = await verifyToken(token);
    expect(verified?.id).toBe(payload.id);
    expect(verified?.tenantId).toBe("t1");
  });

  it("token invalid returns null", async () => {
    const bad = await verifyToken("invalid.token.here");
    expect(bad).toBeNull();
  });
});
