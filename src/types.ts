export type LinkType =
  | "reddit"
  | "twitch"
  | "twitter"
  | "youtube"
  | "instagram"
  | "tiktok"
  | "discord"
  | "github"
  | "email"
  | "bluesky"
  | "mastodon"
  | "threads"
  | "facebook"
  | "linkedin"
  | "steam"
  | "kick"
  | "patreon"
  | "kofi"
  | "buymeacoffee"
  | "itchio"
  | "spotify"
  | "soundcloud"
  | "bandcamp"
  | "telegram"
  | "whatsapp"
  | "substack"
  | "custom";

export type ThemePreference = "system" | "light" | "dark";

export interface LonkGroup {
  id: string;
  title?: string;
  enabled: boolean;
  order: number;
}

export interface LonkLink {
  id: string;
  type: LinkType;
  title: string;
  url: string;
  subtitle?: string;
  groupId?: string;
  enabled: boolean;
  order: number;
}

export interface LonkProfile {
  name: string;
  bio: string;
  avatarUrl: string;
  defaultTheme: ThemePreference;
  footerText: string;
}

export interface LonkData {
  profile: LonkProfile;
  groups: LonkGroup[];
  links: LonkLink[];
  updatedAt: string;
}

/**
 * Minimal subset of Cloudflare KVNamespace used by Lonk.
 * Keeping this self-contained lets Lonk type-check and run tests in plain Node
 * as well as inside Cloudflare Workers without extra runtime dependencies.
 */
export interface LonkKVNamespace {
  get(key: string, type?: "text"): Promise<string | null>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface Env {
  LONK_KV: LonkKVNamespace;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  SITE_TITLE?: string;
}

export type LinkCategory =
  | "Core"
  | "Social"
  | "Creators & Gaming"
  | "Audio, Messaging & Writing";

export interface LinkTypeMeta {
  id: LinkType;
  label: string;
  category: LinkCategory;
  placeholderTitle: string;
  placeholderUrl: string;
}

export const LINK_TYPES: readonly LinkType[] = [
  "reddit",
  "twitch",
  "twitter",
  "youtube",
  "instagram",
  "tiktok",
  "discord",
  "github",
  "email",
  "bluesky",
  "mastodon",
  "threads",
  "facebook",
  "linkedin",
  "steam",
  "kick",
  "patreon",
  "kofi",
  "buymeacoffee",
  "itchio",
  "spotify",
  "soundcloud",
  "bandcamp",
  "telegram",
  "whatsapp",
  "substack",
  "custom",
] as const;

export const LINK_TYPE_META: Record<LinkType, LinkTypeMeta> = {
  reddit: {
    id: "reddit",
    label: "Reddit",
    category: "Core",
    placeholderTitle: "Join me on Reddit",
    placeholderUrl: "https://www.reddit.com/u/yourname",
  },
  twitch: {
    id: "twitch",
    label: "Twitch",
    category: "Core",
    placeholderTitle: "Watch live on Twitch",
    placeholderUrl: "https://www.twitch.tv/yourchannel",
  },
  twitter: {
    id: "twitter",
    label: "Twitter / X",
    category: "Core",
    placeholderTitle: "Follow on Twitter",
    placeholderUrl: "https://twitter.com/yourhandle",
  },
  youtube: {
    id: "youtube",
    label: "YouTube",
    category: "Core",
    placeholderTitle: "Subscribe on YouTube",
    placeholderUrl: "https://www.youtube.com/@yourchannel",
  },
  instagram: {
    id: "instagram",
    label: "Instagram",
    category: "Core",
    placeholderTitle: "Follow on Instagram",
    placeholderUrl: "https://www.instagram.com/yourhandle",
  },
  tiktok: {
    id: "tiktok",
    label: "TikTok",
    category: "Core",
    placeholderTitle: "Follow on TikTok",
    placeholderUrl: "https://www.tiktok.com/@yourhandle",
  },
  discord: {
    id: "discord",
    label: "Discord",
    category: "Core",
    placeholderTitle: "Join my Discord",
    placeholderUrl: "https://discord.gg/yourinvite",
  },
  github: {
    id: "github",
    label: "GitHub",
    category: "Core",
    placeholderTitle: "Code on GitHub",
    placeholderUrl: "https://github.com/yourname",
  },
  email: {
    id: "email",
    label: "Email",
    category: "Core",
    placeholderTitle: "Email Me",
    placeholderUrl: "mailto:hello@example.com",
  },
  bluesky: {
    id: "bluesky",
    label: "Bluesky",
    category: "Social",
    placeholderTitle: "Follow on Bluesky",
    placeholderUrl: "https://bsky.app/profile/yourhandle.bsky.social",
  },
  mastodon: {
    id: "mastodon",
    label: "Mastodon",
    category: "Social",
    placeholderTitle: "Follow on Mastodon",
    placeholderUrl: "https://mastodon.social/@yourhandle",
  },
  threads: {
    id: "threads",
    label: "Threads",
    category: "Social",
    placeholderTitle: "Follow on Threads",
    placeholderUrl: "https://www.threads.net/@yourhandle",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    category: "Social",
    placeholderTitle: "Find me on Facebook",
    placeholderUrl: "https://www.facebook.com/yourpage",
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    category: "Social",
    placeholderTitle: "Connect on LinkedIn",
    placeholderUrl: "https://www.linkedin.com/in/yourname",
  },
  steam: {
    id: "steam",
    label: "Steam",
    category: "Creators & Gaming",
    placeholderTitle: "Add me on Steam",
    placeholderUrl: "https://steamcommunity.com/id/yourname",
  },
  kick: {
    id: "kick",
    label: "Kick",
    category: "Creators & Gaming",
    placeholderTitle: "Watch live on Kick",
    placeholderUrl: "https://kick.com/yourchannel",
  },
  patreon: {
    id: "patreon",
    label: "Patreon",
    category: "Creators & Gaming",
    placeholderTitle: "Support on Patreon",
    placeholderUrl: "https://www.patreon.com/yourname",
  },
  kofi: {
    id: "kofi",
    label: "Ko-fi",
    category: "Creators & Gaming",
    placeholderTitle: "Support me on Ko-fi",
    placeholderUrl: "https://ko-fi.com/yourname",
  },
  buymeacoffee: {
    id: "buymeacoffee",
    label: "Buy Me a Coffee",
    category: "Creators & Gaming",
    placeholderTitle: "Buy Me a Coffee",
    placeholderUrl: "https://buymeacoffee.com/yourname",
  },
  itchio: {
    id: "itchio",
    label: "itch.io",
    category: "Creators & Gaming",
    placeholderTitle: "Play my games on itch.io",
    placeholderUrl: "https://yourname.itch.io",
  },
  spotify: {
    id: "spotify",
    label: "Spotify",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Listen on Spotify",
    placeholderUrl: "https://open.spotify.com/artist/...",
  },
  soundcloud: {
    id: "soundcloud",
    label: "SoundCloud",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Listen on SoundCloud",
    placeholderUrl: "https://soundcloud.com/yourname",
  },
  bandcamp: {
    id: "bandcamp",
    label: "Bandcamp",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Music on Bandcamp",
    placeholderUrl: "https://yourband.bandcamp.com",
  },
  telegram: {
    id: "telegram",
    label: "Telegram",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Message on Telegram",
    placeholderUrl: "https://t.me/yourhandle",
  },
  whatsapp: {
    id: "whatsapp",
    label: "WhatsApp",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Chat on WhatsApp",
    placeholderUrl: "https://wa.me/15551234567",
  },
  substack: {
    id: "substack",
    label: "Substack",
    category: "Audio, Messaging & Writing",
    placeholderTitle: "Read my Substack",
    placeholderUrl: "https://yourname.substack.com",
  },
  custom: {
    id: "custom",
    label: "Custom Link",
    category: "Core",
    placeholderTitle: "My Website",
    placeholderUrl: "https://example.com",
  },
};
