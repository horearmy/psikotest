export type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export type GoogleTokenResponse = {
  access_token?: string;
  id_token?: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

export type GoogleProfile = {
  id?: string;
  email?: string;
  verified_email?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  locale?: string;
};

export function resolveBaseUrl(reqBaseUrl: string): string {
  const configured = process.env.BASE_URL?.trim().replace(/\/+$/, "");
  return configured && /^https?:\/\//.test(configured) ? configured : reqBaseUrl;
}

export function getGoogleConfig(baseUrl: string): GoogleConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const origin = resolveBaseUrl(baseUrl);
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;
  return { clientId, clientSecret, redirectUri };
}

export function buildGoogleAuthUrl(config: GoogleConfig, encodedState: string): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", encodedState);
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export function encodeOAuthState(state: string, next: string): string {
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return `${state}.${Buffer.from(safeNext, "utf8").toString("base64url")}`;
}

export function decodeOAuthState(encoded: string): { state: string; next: string } | null {
  const dot = encoded.indexOf(".");
  if (dot <= 0) return null;
  const state = encoded.slice(0, dot);
  let next: string;
  try {
    next = Buffer.from(encoded.slice(dot + 1), "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!next.startsWith("/") || next.startsWith("//")) next = "/dashboard";
  return { state, next };
}

export async function exchangeGoogleCode(config: GoogleConfig, code: string): Promise<GoogleTokenResponse> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed: ${res.status}`);
  return (await res.json()) as GoogleTokenResponse;
}

export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Google profile failed: ${res.status}`);
  return (await res.json()) as GoogleProfile;
}