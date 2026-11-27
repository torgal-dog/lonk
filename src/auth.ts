import type { Env } from "./types.ts";

const SESSION_COOKIE_NAME = "lonk_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_SECONDS = 60 * 15; // 15 minutes
const PBKDF2_MAX_ITERATIONS = 100_000; // Cloudflare Workers Web Crypto cap

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const padded = input
      .replaceAll("-", "+")
      .replaceAll("_", "/")
      .padEnd(Math.ceil(input.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function getSessionSigningSecret(env: Env): Promise<string | null> {
  if (env.SESSION_SECRET && env.SESSION_SECRET.trim().length > 0) {
    return env.SESSION_SECRET;
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length === 0) {
    return null;
  }
  // Derive a dedicated signing key from ADMIN_PASSWORD so users only need to set one secret.
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`lonk-session-signing-v1:${env.ADMIN_PASSWORD}`),
  );
  return bytesToBase64Url(new Uint8Array(digest));
}

export function isPasswordConfigured(env: Env): boolean {
  return typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD.length > 0;
}

/**
 * Verifies a submitted password against `env.ADMIN_PASSWORD`.
 * Supports either:
 *  - Plaintext secret (recommended default for Cloudflare Worker encrypted secrets)
 *  - PBKDF2-SHA256 hash in the format `pbkdf2:sha256:<iterations>:<saltHex>:<hashHex>`
 */
export async function verifyPassword(
  candidate: string,
  configured: string,
): Promise<boolean> {
  if (!configured || typeof candidate !== "string") {
    return false;
  }

  if (configured.startsWith("pbkdf2:sha256:")) {
    const parts = configured.split(":");
    if (parts.length !== 5) return false;
    const iterations = Number(parts[2]);
    const salt = hexToBytes(parts[3]);
    const expectedHash = hexToBytes(parts[4]);
    if (
      !Number.isInteger(iterations) ||
      iterations < 10_000 ||
      iterations > PBKDF2_MAX_ITERATIONS ||
      !salt ||
      !expectedHash
    ) {
      return false;
    }

    const baseKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode(candidate),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const derived = new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt,
          iterations,
          hash: "SHA-256",
        },
        baseKey,
        expectedHash.length * 8,
      ),
    );
    return constantTimeEqual(derived, expectedHash);
  }

  // Constant-time comparison via SHA-256 digests so lengths are never leaked.
  const [candidateDigest, configuredDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(`lonk-pw:${candidate}`)),
    crypto.subtle.digest("SHA-256", encoder.encode(`lonk-pw:${configured}`)),
  ]);
  return constantTimeEqual(
    new Uint8Array(candidateDigest),
    new Uint8Array(configuredDigest),
  );
}

interface SessionPayload {
  v: 1;
  exp: number;
}

export async function createSessionToken(env: Env): Promise<string> {
  const secret = await getSessionSigningSecret(env);
  if (!secret) {
    throw new Error("ADMIN_PASSWORD is not configured");
  }
  const payload: SessionPayload = {
    v: 1,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadEncoded = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadEncoded));
  const sigEncoded = bytesToBase64Url(new Uint8Array(sig));
  return `${payloadEncoded}.${sigEncoded}`;
}

export async function verifySessionToken(
  token: string,
  env: Env,
): Promise<boolean> {
  const secret = await getSessionSigningSecret(env);
  if (!secret) return false;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx !== token.lastIndexOf(".")) return false;

  const payloadEncoded = token.slice(0, dotIdx);
  const sigEncoded = token.slice(dotIdx + 1);
  const sigBytes = base64UrlToBytes(sigEncoded);
  if (!sigBytes) return false;

  const key = await importHmacKey(secret);
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(payloadEncoded)),
  );
  if (!constantTimeEqual(sigBytes, expectedSig)) {
    return false;
  }

  const payloadBytes = base64UrlToBytes(payloadEncoded);
  if (!payloadBytes) return false;

  try {
    const parsed = JSON.parse(decoder.decode(payloadBytes)) as Partial<SessionPayload>;
    if (parsed.v !== 1 || typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function getCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return part.slice(eqIdx + 1).trim();
    }
  }
  return null;
}

export async function isAuthenticated(
  request: Request,
  env: Env,
): Promise<boolean> {
  const token = getCookie(request, SESSION_COOKIE_NAME);
  if (!token) return false;
  return verifySessionToken(token, env);
}

export function buildSessionCookieHeader(
  token: string,
  requestUrl: URL,
): string {
  const secure = requestUrl.protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function buildLogoutCookieHeader(requestUrl: URL): string {
  const secure = requestUrl.protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

/**
 * Same-origin CSRF check for state-changing requests (POST, PUT, PATCH, DELETE).
 */
export function isSameOriginRequest(request: Request, requestUrl: URL): boolean {
  const origin = request.headers.get("Origin");
  if (origin) {
    return origin === requestUrl.origin;
  }
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return new URL(referer).origin === requestUrl.origin;
    } catch {
      return false;
    }
  }
  // Allow non-browser / direct API calls only when Sec-Fetch-Site is absent or same-origin.
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }
  return true;
}

function getClientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function getRateLimitKey(request: Request): Promise<string> {
  const ip = getClientIp(request);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`lonk-rl:${ip}`),
  );
  return `rl_login_${bytesToBase64Url(new Uint8Array(digest)).slice(0, 24)}`;
}

export async function checkLoginRateLimit(
  request: Request,
  env: Env,
): Promise<{ allowed: boolean; remaining: number }> {
  if (!env.LONK_KV) {
    return { allowed: true, remaining: RATE_LIMIT_MAX_ATTEMPTS };
  }
  const key = await getRateLimitKey(request);
  const raw = await env.LONK_KV.get(key, "text");
  const count = raw ? Number(raw) : 0;
  if (Number.isFinite(count) && count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0 };
  }
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - (Number.isFinite(count) ? count : 0)),
  };
}

export async function recordFailedLogin(
  request: Request,
  env: Env,
): Promise<void> {
  if (!env.LONK_KV) return;
  const key = await getRateLimitKey(request);
  const raw = await env.LONK_KV.get(key, "text");
  const count = raw && Number.isFinite(Number(raw)) ? Number(raw) : 0;
  await env.LONK_KV.put(key, String(count + 1), {
    expirationTtl: RATE_LIMIT_WINDOW_SECONDS,
  });
}

export async function clearFailedLogins(
  request: Request,
  env: Env,
): Promise<void> {
  if (!env.LONK_KV) return;
  const key = await getRateLimitKey(request);
  const raw = await env.LONK_KV.get(key, "text");
  if (raw) {
    await env.LONK_KV.delete(key);
  }
}
