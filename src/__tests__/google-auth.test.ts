import { describe, it, expect, afterEach } from "vitest";
import { encodeOAuthState, decodeOAuthState, getGoogleConfig, resolveBaseUrl } from "@/lib/google-auth";

afterEach(() => {
  delete process.env.BASE_URL;
  delete process.env.GOOGLE_REDIRECT_URI;
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_SECRET;
});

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

  describe("resolveBaseUrl", () => {
    it("falls back to request origin when BASE_URL unset", () => {
      expect(resolveBaseUrl("http://localhost:3000")).toBe("http://localhost:3000");
    });

    it("uses BASE_URL and strips trailing slash", () => {
      process.env.BASE_URL = "https://psikotest.id/";
      expect(resolveBaseUrl("http://localhost:3000")).toBe("https://psikotest.id");
    });

    it("ignores BASE_URL that is not an http(s) URL", () => {
      process.env.BASE_URL = "not-a-url";
      expect(resolveBaseUrl("http://localhost:3000")).toBe("http://localhost:3000");
    });
  });

  describe("getGoogleConfig", () => {
    it("returns null without client credentials", () => {
      expect(getGoogleConfig("http://localhost:3000")).toBeNull();
    });

    it("derives redirectUri from BASE_URL when GOOGLE_REDIRECT_URI unset", () => {
      process.env.GOOGLE_CLIENT_ID = "client-id";
      process.env.GOOGLE_CLIENT_SECRET = "client-secret";
      process.env.BASE_URL = "https://psikotest.id";
      expect(getGoogleConfig("http://localhost:3000")).toEqual({
        clientId: "client-id",
        clientSecret: "client-secret",
        redirectUri: "https://psikotest.id/api/auth/google/callback",
      });
    });

    it("falls back to request origin when BASE_URL unset", () => {
      process.env.GOOGLE_CLIENT_ID = "client-id";
      process.env.GOOGLE_CLIENT_SECRET = "client-secret";
      expect(getGoogleConfig("http://localhost:3000")?.redirectUri).toBe("http://localhost:3000/api/auth/google/callback");
    });

    it("GOOGLE_REDIRECT_URI overrides BASE_URL", () => {
      process.env.GOOGLE_CLIENT_ID = "client-id";
      process.env.GOOGLE_CLIENT_SECRET = "client-secret";
      process.env.BASE_URL = "https://psikotest.id";
      process.env.GOOGLE_REDIRECT_URI = "https://custom.example.com/api/auth/google/callback";
      expect(getGoogleConfig("http://localhost:3000")?.redirectUri).toBe("https://custom.example.com/api/auth/google/callback");
    });
  });
});