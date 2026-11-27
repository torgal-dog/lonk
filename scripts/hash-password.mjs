#!/usr/bin/env node
/**
 * Optional helper to hash an admin password using PBKDF2-SHA256 (100,000 iterations,
 * compatible with Cloudflare Workers Web Crypto limits).
 *
 * Usage:
 *   node scripts/hash-password.mjs "my-super-secret-password"
 */

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "<your-password>"');
  process.exit(1);
}

const iterations = 100_000;
const salt = new Uint8Array(16);
crypto.getRandomValues(salt);

const encoder = new TextEncoder();
const baseKey = await crypto.subtle.importKey(
  "raw",
  encoder.encode(password),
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
    256,
  ),
);

const toHex = (bytes) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

console.log(`pbkdf2:sha256:${iterations}:${toHex(salt)}:${toHex(derived)}`);
