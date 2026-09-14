import { describe, it, expect } from "vitest";
import { encodeOAuthState, decodeOAuthState } from "@/lib/google-auth";

describe("google-auth", () => {
  it("encodeOAuthState produces a state.next format", () => {
    const state = "e3b0c442-98fc-1c14";
    const encoded = encodeOAuthState(state, "/dashboard");
    expect(encoded).toMatch(/^e3b0c442-98fc-1c14\..+$/);
    expect(decodeOAuthState(encoded)).toEqual({ state, next: "/dashboard" });
  });

  it("decodeOAuthState rejects empty string", () => {
    expect(decodeOAuthState("")).toBeNull();
    expect(decodeOAuthState("onlystate")).toBeNull();
  });

  it("normalizes invalid next paths to /dashboard", () => {
    const encoded = encodeOAuthState("abc", "//evil.example.com");
    expect(decodeOAuthState(encoded)?.next).toBe("/dashboard");
  });

  it("preserves nested paths", () => {
    const encoded = encodeOAuthState("abc", "/assessment/epps/session");
    expect(decodeOAuthState(encoded)?.next).toBe("/assessment/epps/session");
  });
});