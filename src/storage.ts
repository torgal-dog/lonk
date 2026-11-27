import { detectLinkType } from "./detect.ts";
import { sanitizeHttpUrl, sanitizeLinkUrl } from "./escape.ts";
import {
  LINK_TYPES,
  type Env,
  type LinkType,
  type LonkData,
  type LonkGroup,
  type LonkLink,
  type LonkProfile,
  type ThemePreference,
} from "./types.ts";

const DATA_KV_KEY = "lonk:data:v1";

export function createDefaultData(siteTitle = "Lonk"): LonkData {
  return {
    profile: {
      name: siteTitle,
      bio: "Welcome to my corner of the web. Sign in at /admin to customize your profile and links.",
      avatarUrl: "",
      defaultTheme: "system",
      footerText: "Powered by Lonk",
    },
    groups: [],
    links: [
      {
        id: "starter-twitch",
        type: "twitch",
        title: "Watch on Twitch",
        url: "https://www.twitch.tv/",
        subtitle: "Live streams & VODs",
        enabled: true,
        order: 0,
      },
      {
        id: "starter-twitter",
        type: "twitter",
        title: "Follow on Twitter",
        url: "https://twitter.com/",
        subtitle: "Updates & announcements",
        enabled: true,
        order: 1,
      },
      {
        id: "starter-reddit",
        type: "reddit",
        title: "Join on Reddit",
        url: "https://www.reddit.com/",
        subtitle: "Community discussions",
        enabled: true,
        order: 2,
      },
      {
        id: "starter-custom",
        type: "custom",
        title: "My Website",
        url: "https://example.com/",
        subtitle: "Portfolio, blog & projects",
        enabled: true,
        order: 3,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function isValidLinkType(value: unknown): value is LinkType {
  return typeof value === "string" && (LINK_TYPES as readonly string[]).includes(value);
}

export function isValidTheme(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function normalizeGroupOrder(groups: LonkGroup[]): LonkGroup[] {
  return [...groups]
    .sort((a, b) => a.order - b.order)
    .map((group, index) => ({ ...group, order: index }));
}

function normalizeLinkOrder(
  links: LonkLink[],
  validGroupIds: ReadonlySet<string>,
): LonkLink[] {
  return [...links]
    .sort((a, b) => a.order - b.order)
    .map((link, index) => {
      const groupId =
        link.groupId && validGroupIds.has(link.groupId) ? link.groupId : undefined;
      return { ...link, groupId, order: index };
    });
}

export async function loadLonkData(env: Env): Promise<LonkData> {
  const defaultTitle = env.SITE_TITLE?.trim() || "Lonk";
  if (!env.LONK_KV) {
    return createDefaultData(defaultTitle);
  }
  const raw = await env.LONK_KV.get(DATA_KV_KEY, "text");
  if (!raw) {
    return createDefaultData(defaultTitle);
  }
  try {
    const parsed = JSON.parse(raw) as Partial<LonkData>;
    const fallback = createDefaultData(defaultTitle);
    const profile: LonkProfile = {
      name:
        typeof parsed.profile?.name === "string" && parsed.profile.name.trim()
          ? parsed.profile.name.trim().slice(0, 80)
          : fallback.profile.name,
      bio:
        typeof parsed.profile?.bio === "string"
          ? parsed.profile.bio.trim().slice(0, 280)
          : fallback.profile.bio,
      avatarUrl:
        typeof parsed.profile?.avatarUrl === "string" && parsed.profile.avatarUrl.trim()
          ? sanitizeHttpUrl(parsed.profile.avatarUrl) ?? ""
          : "",
      defaultTheme: isValidTheme(parsed.profile?.defaultTheme)
        ? parsed.profile.defaultTheme
        : "system",
      footerText:
        typeof parsed.profile?.footerText === "string"
          ? parsed.profile.footerText.trim().slice(0, 120)
          : fallback.profile.footerText,
    };

    const rawGroups: LonkGroup[] = Array.isArray(parsed.groups)
      ? parsed.groups
          .map((item, idx): LonkGroup | null => {
            if (!item || typeof item !== "object") return null;
            const rec = item as Partial<LonkGroup>;
            const title =
              typeof rec.title === "string" && rec.title.trim()
                ? rec.title.trim().slice(0, 80)
                : undefined;
            return {
              id:
                typeof rec.id === "string" && rec.id.trim()
                  ? rec.id.trim().slice(0, 64)
                  : crypto.randomUUID(),
              title,
              enabled: typeof rec.enabled === "boolean" ? rec.enabled : true,
              order:
                typeof rec.order === "number" && Number.isFinite(rec.order)
                  ? rec.order
                  : idx,
            };
          })
          .filter((x): x is LonkGroup => x !== null)
      : [];

    const groups = normalizeGroupOrder(rawGroups);
    const groupIds = new Set(groups.map((g) => g.id));

    const links: LonkLink[] = Array.isArray(parsed.links)
      ? parsed.links
          .map((item, idx): LonkLink | null => {
            if (!item || typeof item !== "object") return null;
            const rec = item as Partial<LonkLink>;
            const safeUrl = typeof rec.url === "string" ? sanitizeLinkUrl(rec.url) : null;
            if (!safeUrl) return null;
            const title =
              typeof rec.title === "string" ? rec.title.trim().slice(0, 100) : "";
            if (!title) return null;
            const rawGroupId =
              typeof rec.groupId === "string" ? rec.groupId.trim() : "";
            return {
              id:
                typeof rec.id === "string" && rec.id.trim()
                  ? rec.id.trim().slice(0, 64)
                  : crypto.randomUUID(),
              type: isValidLinkType(rec.type) ? rec.type : detectLinkType(safeUrl),
              title,
              url: safeUrl,
              subtitle:
                typeof rec.subtitle === "string" && rec.subtitle.trim()
                  ? rec.subtitle.trim().slice(0, 140)
                  : undefined,
              groupId: rawGroupId && groupIds.has(rawGroupId) ? rawGroupId : undefined,
              enabled: typeof rec.enabled === "boolean" ? rec.enabled : true,
              order: typeof rec.order === "number" && Number.isFinite(rec.order) ? rec.order : idx,
            };
          })
          .filter((x): x is LonkLink => x !== null)
      : fallback.links;

    return {
      profile,
      groups,
      links: normalizeLinkOrder(links, groupIds),
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return createDefaultData(defaultTitle);
  }
}

export async function saveLonkData(env: Env, data: LonkData): Promise<LonkData> {
  const groups = normalizeGroupOrder(data.groups ?? []);
  const groupIds = new Set(groups.map((g) => g.id));
  const normalized: LonkData = {
    profile: data.profile,
    groups,
    links: normalizeLinkOrder(data.links, groupIds),
    updatedAt: new Date().toISOString(),
  };
  await env.LONK_KV.put(DATA_KV_KEY, JSON.stringify(normalized));
  return normalized;
}

export interface ValidationResult<T> {
  ok: true;
  value: T;
}

export interface ValidationError {
  ok: false;
  error: string;
}

export function validateProfileInput(
  input: unknown,
): ValidationResult<LonkProfile> | ValidationError {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid profile payload." };
  }
  const body = input as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return { ok: false, error: "Display name is required." };
  }
  if (name.length > 80) {
    return { ok: false, error: "Display name must be 80 characters or fewer." };
  }

  const bio = typeof body.bio === "string" ? body.bio.trim() : "";
  if (bio.length > 280) {
    return { ok: false, error: "Bio must be 280 characters or fewer." };
  }

  const rawAvatar = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : "";
  let avatarUrl = "";
  if (rawAvatar) {
    const safeAvatar = sanitizeHttpUrl(rawAvatar);
    if (!safeAvatar) {
      return {
        ok: false,
        error: "Avatar URL must be a valid http:// or https:// URL.",
      };
    }
    avatarUrl = safeAvatar;
  }

  const defaultTheme = body.defaultTheme ?? "system";
  if (!isValidTheme(defaultTheme)) {
    return { ok: false, error: "Default theme must be system, light, or dark." };
  }

  const footerText =
    typeof body.footerText === "string" ? body.footerText.trim() : "";
  if (footerText.length > 120) {
    return { ok: false, error: "Footer text must be 120 characters or fewer." };
  }

  return {
    ok: true,
    value: {
      name,
      bio,
      avatarUrl,
      defaultTheme,
      footerText,
    },
  };
}

export interface GroupInput {
  title?: string;
  enabled: boolean;
}

export function validateGroupInput(
  input: unknown,
): ValidationResult<GroupInput> | ValidationError {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid group payload." };
  }
  const body = input as Record<string, unknown>;
  const rawTitle = typeof body.title === "string" ? body.title.trim() : "";
  if (rawTitle.length > 80) {
    return { ok: false, error: "Group heading must be 80 characters or fewer." };
  }
  const enabled = typeof body.enabled === "boolean" ? body.enabled : true;

  return {
    ok: true,
    value: {
      title: rawTitle || undefined,
      enabled,
    },
  };
}

export interface LinkInput {
  type: LinkType;
  title: string;
  url: string;
  subtitle?: string;
  groupId?: string;
  groupIdProvided: boolean;
  enabled: boolean;
}

export function validateLinkInput(
  input: unknown,
  validGroupIds?: ReadonlySet<string>,
): ValidationResult<LinkInput> | ValidationError {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid link payload." };
  }
  const body = input as Record<string, unknown>;

  const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
  const safeUrl = sanitizeLinkUrl(rawUrl);
  if (!safeUrl) {
    return {
      ok: false,
      error: "Please enter a valid http(s):// URL or mailto: email address.",
    };
  }

  let resolvedType: LinkType;
  if (body.type === undefined || body.type === null || body.type === "" || body.type === "auto") {
    resolvedType = detectLinkType(safeUrl);
  } else if (isValidLinkType(body.type)) {
    resolvedType = body.type;
  } else {
    return {
      ok: false,
      error: "Unsupported link type.",
    };
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return { ok: false, error: "Link title is required." };
  }
  if (title.length > 100) {
    return { ok: false, error: "Link title must be 100 characters or fewer." };
  }

  const rawSubtitle =
    typeof body.subtitle === "string" ? body.subtitle.trim() : "";
  if (rawSubtitle.length > 140) {
    return { ok: false, error: "Subtitle must be 140 characters or fewer." };
  }

  const groupIdProvided = "groupId" in body;
  let groupId: string | undefined;
  if (body.groupId !== undefined && body.groupId !== null && body.groupId !== "") {
    if (typeof body.groupId !== "string") {
      return { ok: false, error: "Invalid group ID." };
    }
    const trimmedGroup = body.groupId.trim();
    if (trimmedGroup) {
      if (validGroupIds && !validGroupIds.has(trimmedGroup)) {
        return { ok: false, error: "Selected group does not exist." };
      }
      groupId = trimmedGroup;
    }
  }

  const enabled = typeof body.enabled === "boolean" ? body.enabled : true;

  return {
    ok: true,
    value: {
      type: resolvedType,
      title,
      url: safeUrl,
      subtitle: rawSubtitle || undefined,
      groupId,
      groupIdProvided,
      enabled,
    },
  };
}

export function validateImportData(
  input: unknown,
): ValidationResult<LonkData> | ValidationError {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Import payload must be a JSON object." };
  }
  const body = input as Record<string, unknown>;
  const profileResult = validateProfileInput(body.profile);
  if (!profileResult.ok) return profileResult;

  const groups: LonkGroup[] = [];
  if (body.groups !== undefined) {
    if (!Array.isArray(body.groups)) {
      return { ok: false, error: "groups must be an array when provided." };
    }
    if (body.groups.length > 30) {
      return { ok: false, error: "Maximum 30 groups allowed." };
    }
    const seenGroupIds = new Set<string>();
    for (let i = 0; i < body.groups.length; i++) {
      const raw = body.groups[i];
      const validated = validateGroupInput(raw);
      if (!validated.ok) {
        return { ok: false, error: `Group #${i + 1}: ${validated.error}` };
      }
      const maybeId =
        raw && typeof raw === "object" && typeof (raw as { id?: unknown }).id === "string"
          ? (raw as { id: string }).id.trim().slice(0, 64)
          : "";
      const id = maybeId && !seenGroupIds.has(maybeId) ? maybeId : crypto.randomUUID();
      seenGroupIds.add(id);
      groups.push({
        id,
        ...validated.value,
        order: i,
      });
    }
  }

  const validGroupIds = new Set(groups.map((g) => g.id));

  if (!Array.isArray(body.links)) {
    return { ok: false, error: "Import payload must include a links array." };
  }
  if (body.links.length > 100) {
    return { ok: false, error: "Maximum 100 links allowed." };
  }

  const links: LonkLink[] = [];
  for (let i = 0; i < body.links.length; i++) {
    const raw = body.links[i];
    const validated = validateLinkInput(raw, validGroupIds);
    if (!validated.ok) {
      return { ok: false, error: `Link #${i + 1}: ${validated.error}` };
    }
    const { groupIdProvided: _ignored, ...linkFields } = validated.value;
    const maybeId =
      raw && typeof raw === "object" && typeof (raw as { id?: unknown }).id === "string"
        ? (raw as { id: string }).id.trim().slice(0, 64)
        : "";
    links.push({
      id: maybeId || crypto.randomUUID(),
      ...linkFields,
      order: i,
    });
  }

  return {
    ok: true,
    value: {
      profile: profileResult.value,
      groups,
      links,
      updatedAt: new Date().toISOString(),
    },
  };
}
