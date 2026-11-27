import type { LinkType } from "./types.ts";

export interface DetectionRule {
  type: LinkType;
  domains: readonly string[];
  hostPrefixes?: readonly string[];
}

/**
 * Shared domain matching rules used both server-side and in the Admin UI
 * for instant URL-to-service auto-detection.
 */
export const DETECTION_RULES: readonly DetectionRule[] = [
  { type: "reddit", domains: ["reddit.com", "redd.it"] },
  { type: "twitch", domains: ["twitch.tv"] },
  { type: "twitter", domains: ["twitter.com", "x.com", "t.co"] },
  { type: "youtube", domains: ["youtube.com", "youtu.be", "youtube-nocookie.com"] },
  { type: "instagram", domains: ["instagram.com", "instagr.am"] },
  { type: "tiktok", domains: ["tiktok.com"] },
  { type: "discord", domains: ["discord.gg", "discord.com", "discordapp.com"] },
  { type: "github", domains: ["github.com", "github.io"] },
  { type: "bluesky", domains: ["bsky.app", "bsky.social"] },
  {
    type: "mastodon",
    domains: [
      "mastodon.social",
      "mastodon.online",
      "mastodon.world",
      "mastodon.cloud",
      "mstdn.social",
      "mstdn.jp",
      "mas.to",
      "hachyderm.io",
      "fosstodon.org",
      "infosec.exchange",
      "techhub.social",
      "universeodon.com",
      "c.im",
    ],
    hostPrefixes: ["mastodon.", "mstdn."],
  },
  { type: "threads", domains: ["threads.net", "threads.com"] },
  { type: "facebook", domains: ["facebook.com", "fb.com", "fb.me"] },
  { type: "linkedin", domains: ["linkedin.com", "lnkd.in"] },
  {
    type: "steam",
    domains: ["steamcommunity.com", "steampowered.com", "s.team"],
  },
  { type: "kick", domains: ["kick.com"] },
  { type: "patreon", domains: ["patreon.com"] },
  { type: "kofi", domains: ["ko-fi.com"] },
  { type: "buymeacoffee", domains: ["buymeacoffee.com", "bmc.link"] },
  { type: "itchio", domains: ["itch.io"] },
  { type: "spotify", domains: ["spotify.com", "spoti.fi"] },
  { type: "soundcloud", domains: ["soundcloud.com", "snd.sc"] },
  { type: "bandcamp", domains: ["bandcamp.com"] },
  { type: "telegram", domains: ["t.me", "telegram.me", "telegram.org"] },
  { type: "whatsapp", domains: ["wa.me", "whatsapp.com"] },
  { type: "substack", domains: ["substack.com"] },
];

const PLAIN_EMAIL_RE = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

function hostMatchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

/**
 * Automatically detect the best LinkType from a URL or email input.
 * Accepts full URLs (`https://instagram.com/lonk`), bare hostnames (`twitch.tv/lonk`),
 * `mailto:` links (`mailto:hi@lonk.dev`), and plain email addresses (`hi@lonk.dev`).
 */
export function detectLinkType(raw: string): LinkType {
  const trimmed = raw.trim();
  if (!trimmed) return "custom";

  if (/^mailto:/i.test(trimmed) || PLAIN_EMAIL_RE.test(trimmed)) {
    return "email";
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return "custom";
  }

  if (parsed.protocol === "mailto:") {
    return "email";
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "custom";
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  for (const rule of DETECTION_RULES) {
    if (rule.domains.some((d) => hostMatchesDomain(host, d))) {
      return rule.type;
    }
    if (rule.hostPrefixes?.some((prefix) => host.startsWith(prefix))) {
      return rule.type;
    }
  }

  return "custom";
}
