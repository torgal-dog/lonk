/**
 * Escape untrusted text for safe insertion into HTML body and double/single-quoted attributes.
 */
export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Safely serialize JSON for embedding inside a <script> tag without allowing `</script>` breakouts.
 */
export function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

const SIMPLE_EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

/**
 * Validate and normalize an HTTP(S) URL. Returns null if invalid or unsafe (e.g. javascript:, data:).
 */
export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  // Allow users to type bare domains like "twitch.tv/lonk" without breaking,
  // while rejecting any explicit non-http(s) scheme like "javascript:alert(1)".
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      // Allow localhost for local testing, reject malformed single words like "https://foo"
      if (parsed.hostname !== "localhost") {
        return null;
      }
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validate and normalize a `mailto:` URL (or bare email address like `hello@example.com`).
 * Allows optional safe query parameters (`subject`, `body`, `cc`, `bcc`).
 */
export function sanitizeMailtoUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject any ASCII control chars / newlines
  if (/[\r\n\0]/.test(trimmed)) return null;

  let body = trimmed;
  if (/^mailto:/i.test(body)) {
    body = body.slice("mailto:".length);
  } else if (!body.includes("@") || body.includes("://")) {
    return null;
  }

  const qIdx = body.indexOf("?");
  const addressPart = (qIdx === -1 ? body : body.slice(0, qIdx)).trim();
  const queryPart = qIdx === -1 ? "" : body.slice(qIdx + 1);

  if (!addressPart) return null;
  // Support one or comma-separated recipient addresses, each strictly validated
  const addresses = addressPart.split(",").map((a) => a.trim());
  if (addresses.length === 0 || addresses.length > 5) return null;
  for (const addr of addresses) {
    if (!SIMPLE_EMAIL_RE.test(addr)) return null;
  }

  const normalizedAddress = addresses.join(",");
  if (!queryPart) {
    return `mailto:${normalizedAddress}`;
  }

  const allowedParams = new Set(["subject", "body", "cc", "bcc"]);
  const parsedParams = new URLSearchParams(queryPart);
  const safeParams = new URLSearchParams();
  for (const [key, value] of parsedParams.entries()) {
    const lowerKey = key.toLowerCase();
    if (allowedParams.has(lowerKey)) {
      safeParams.append(lowerKey, value);
    }
  }
  const serialized = safeParams.toString();
  return serialized
    ? `mailto:${normalizedAddress}?${serialized}`
    : `mailto:${normalizedAddress}`;
}

/**
 * Validate and normalize a Lonk link URL: supports `http://`, `https://`, and `mailto:`
 * (as well as bare hostnames like `instagram.com/lonk` or bare emails like `hi@lonk.dev`).
 */
export function sanitizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^mailto:/i.test(trimmed)) {
    return sanitizeMailtoUrl(trimmed);
  }

  // Bare email address without scheme -> normalize to mailto:
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && SIMPLE_EMAIL_RE.test(trimmed)) {
    return sanitizeMailtoUrl(trimmed);
  }

  return sanitizeHttpUrl(trimmed);
}
