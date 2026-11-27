import { escapeHtml } from "./escape.ts";
import type { LinkType } from "./types.ts";

/**
 * Crisp inline SVGs for all supported link types and UI controls.
 * Zero external icon CDNs -> instant load & full offline/privacy friendliness.
 */
export function getLinkTypeIcon(type: LinkType, size = 22): string {
  const attrs = `width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"`;
  switch (type) {
    case "reddit":
      return `<svg ${attrs} fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.02.16.03.33.03.5 0 2.54-2.96 4.6-6.61 4.6-3.65 0-6.61-2.06-6.61-4.6 0-.17.01-.34.04-.5a1.52 1.52 0 0 1-.82-1.35 1.53 1.53 0 0 1 2.58-1.12 7.5 7.5 0 0 1 4.06-1.28l.77-3.63a.35.35 0 0 1 .42-.27l2.53.54a1.1 1.1 0 1 1-.15.69l-2.22-.47-.68 3.2a7.44 7.44 0 0 1 3.96 1.26 1.53 1.53 0 1 1 1.7 2.43zM9.42 12.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm5.16 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm-5.04 3.55a.35.35 0 0 0 0 .5c.73.73 1.94.8 2.46.8s1.73-.07 2.46-.8a.35.35 0 0 0-.5-.5c-.46.46-1.43.6-1.96.6-.53 0-1.5-.14-1.96-.6a.35.35 0 0 0-.5 0z"/></svg>`;
    case "twitch":
      return `<svg ${attrs} fill="currentColor"><path d="M4.3 3L3 6.3v12.9h4.5V22h2.6l2.6-2.8h3.9L21 14.8V3H4.3zm14.9 10.9l-2.6 2.6h-4.3L9.9 19v-2.5H6.2V4.8h13v9.1zM14.7 7.6h1.8v5h-1.8v-5zm-4.5 0H12v5h-1.8v-5z"/></svg>`;
    case "twitter":
      return `<svg ${attrs} fill="currentColor"><path d="M21.5 6.6c-.7.3-1.45.52-2.24.61a3.9 3.9 0 0 0 1.71-2.16 7.8 7.8 0 0 1-2.48.95 3.9 3.9 0 0 0-6.64 3.55A11.08 11.08 0 0 1 3.82 5.5a3.9 3.9 0 0 0 1.21 5.2 3.86 3.86 0 0 1-1.77-.49v.05a3.9 3.9 0 0 0 3.13 3.82 3.94 3.94 0 0 1-1.76.07 3.9 3.9 0 0 0 3.64 2.71A7.83 7.83 0 0 1 2.5 18.5a11.05 11.05 0 0 0 5.98 1.75c7.17 0 11.1-5.94 11.1-11.09 0-.17 0-.34-.01-.5.76-.55 1.42-1.24 1.93-2.06z"/></svg>`;
    case "youtube":
      return `<svg ${attrs} fill="currentColor"><path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.94C18.14 5.6 12 5.6 12 5.6s-6.14 0-7.86.46a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 1.75 12a28.7 28.7 0 0 0 .45 3.999 2.75 2.75 0 0 0 1.94 1.94c1.72.461 7.86.461 7.86.461s6.14 0 7.86-.46a2.75 2.75 0 0 0 1.94-1.941A28.7 28.7 0 0 0 22.25 12a28.7 28.7 0 0 0-.45-3.999zM10 15.1V8.9l5.3 3.1L10 15.1z"/></svg>`;
    case "instagram":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>`;
    case "tiktok":
      return `<svg ${attrs} fill="currentColor"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.69 5.69 0 0 0-.77-.05A5.68 5.68 0 1 0 15.54 15.4V9.1a7.3 7.3 0 0 0 4.26 1.37V7.38a4.28 4.28 0 0 1-3.2-1.56z"/></svg>`;
    case "discord":
      return `<svg ${attrs} fill="currentColor"><path d="M19.27 5.33A16.9 16.9 0 0 0 15.05 4c-.18.33-.39.77-.53 1.12a15.7 15.7 0 0 0-5.04 0C9.34 4.77 9.13 4.33 8.95 4a16.9 16.9 0 0 0-4.22 1.33C2.06 9.35 1.34 13.27 1.7 17.14a17.1 17.1 0 0 0 5.18 2.63c.42-.58.79-1.2 1.11-1.85-.61-.23-1.19-.52-1.74-.85.15-.11.29-.22.43-.34 3.35 1.56 6.99 1.56 10.3 0 .14.12.28.23.43.34-.55.33-1.13.62-1.74.85.32.65.69 1.27 1.11 1.85a17.1 17.1 0 0 0 5.18-2.63c.43-4.49-.72-8.38-2.69-11.81zM8.68 14.77c-1.01 0-1.84-.94-1.84-2.09s.81-2.09 1.84-2.09c1.04 0 1.86.95 1.84 2.09 0 1.15-.81 2.09-1.84 2.09zm6.64 0c-1.01 0-1.84-.94-1.84-2.09s.81-2.09 1.84-2.09c1.04 0 1.86.95 1.84 2.09 0 1.15-.8 2.09-1.84 2.09z"/></svg>`;
    case "github":
      return `<svg ${attrs} fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z"/></svg>`;
    case "email":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;
    case "bluesky":
      return `<svg ${attrs} fill="currentColor"><path d="M5.75 4.4C8.1 6.17 10.63 9.76 12 11.77c1.37-2.01 3.9-5.6 6.25-7.37 1.74-1.3 4.55-2.31 4.55.9 0 .64-.37 5.38-.58 6.15-.75 2.68-3.48 3.36-5.91 2.95 4.25.72 5.33 3.12 3 5.51-4.44 4.55-6.38-1.14-6.88-2.6-.09-.27-.14-.4-.18-.4-.04 0-.09.13-.18.4-.5 1.46-2.44 7.15-6.88 2.6-2.33-2.39-1.25-4.79 3-5.51-2.43.41-5.16-.27-5.91-2.95C1.57 10.68 1.2 5.94 1.2 5.3c0-3.21 2.81-2.2 4.55-.9z"/></svg>`;
    case "mastodon":
      return `<svg ${attrs} fill="currentColor"><path d="M20.9 8.6c-.3-3.1-2.1-4.9-5.3-5.3C14.4 3.1 13.3 3 12 3s-2.4.1-3.6.3C5.2 3.7 3.4 5.5 3.1 8.6c-.1 1.3-.1 2.7-.1 4 0 3.7.4 7.1 4.6 8.1 1.7.4 3.2.5 4.4.4 2.1-.1 3.3-.7 3.3-.7l-.1-1.6s-1.5.5-3.2.4c-1.7-.1-3.4-.2-3.7-2.2 0-.2-.1-.4-.1-.6 0 0 1.6.4 3.7.5 1.3.1 2.5-.1 3.7-.2 2.4-.3 4.5-1.7 4.8-3.1.4-2 .4-4.9.5-5zm-3.2 5.1h-2V9.6c0-.9-.4-1.3-1.1-1.3-.8 0-1.2.5-1.2 1.6v2.5h-2V9.9c0-1.1-.4-1.6-1.2-1.6-.7 0-1.1.4-1.1 1.3v4.1h-2V9.5c0-.9.2-1.6.7-2.1.5-.5 1.1-.8 2-.8 1 0 1.7.4 2.2 1.1l.5.8.5-.8c.5-.7 1.2-1.1 2.2-1.1.9 0 1.5.3 2 .8.5.5.7 1.2.7 2.1v4.2z"/></svg>`;
    case "threads":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.8 11.4c-.2-3.4-2.1-5.4-5.1-5.4-2.8 0-4.8 1.9-5 4.7"/><path d="M15.8 12.2c0 2.1-1.4 3.5-3.5 3.5-1.7 0-2.9-1-2.9-2.4 0-1.6 1.5-2.6 3.9-2.6 1.2 0 2.2.2 3 .6 1.5.8 2.4 2.1 2.4 3.8 0 3.3-2.6 5.4-6.7 5.4-4.7 0-7.7-3.2-7.7-8.5S7.3 3.5 12 3.5c3.4 0 6 1.6 7.1 4.4"/></svg>`;
    case "facebook":
      return `<svg ${attrs} fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z"/></svg>`;
    case "linkedin":
      return `<svg ${attrs} fill="currentColor"><path d="M6.5 8.5A1.75 1.75 0 1 1 6.5 5a1.75 1.75 0 0 1 0 3.5zM5 10h3v9.5H5V10zm5 0h2.85v1.3h.04c.4-.75 1.37-1.55 2.83-1.55 3.03 0 3.58 2 3.58 4.6v5.15h-3v-4.56c0-1.09-.02-2.49-1.52-2.49-1.52 0-1.75 1.19-1.75 2.41v4.64h-3V10z"/></svg>`;
    case "steam":
      return `<svg ${attrs} fill="currentColor"><path d="M12 2a10 10 0 0 0-9.9 8.6l5.3 2.2a2.8 2.8 0 0 1 1.6-.5h.2l2.4-3.5v-.1a3.7 3.7 0 1 1 3.7 3.7h-.1l-3.4 2.4v.2a2.8 2.8 0 0 1-5.5.6L2.4 14A10 10 0 1 0 12 2zm-3.2 14.3-1.2-.5a2.1 2.1 0 1 0 2.9-1.9l1.2.5a1.5 1.5 0 1 1-2.9 1.9zm6.5-5.6a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zm0-1a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z"/></svg>`;
    case "kick":
      return `<svg ${attrs} fill="currentColor"><path d="M4 3h5v5h2V6h2V4h6v5h-2v2h-2v2h2v2h2v6h-6v-2h-2v-2H9v4H4V3z"/></svg>`;
    case "patreon":
      return `<svg ${attrs} fill="currentColor"><circle cx="14.5" cy="9.5" r="5.5"/><rect x="4" y="4" width="3.5" height="16" rx="1"/></svg>`;
    case "kofi":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7z"/><path d="M16 9h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M10 14.2s-2.4-1.5-2.4-3.1a1.5 1.5 0 0 1 2.4-1.1 1.5 1.5 0 0 1 2.4 1.1c0 1.6-2.4 3.1-2.4 3.1z" fill="currentColor" stroke="none"/></svg>`;
    case "buymeacoffee":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h11l-1 10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8z"/><path d="M4 8h13"/><path d="M16 10h2a2 2 0 0 1 0 4h-2.2"/><path d="M8.5 4.5c0 1 .5 1.5.5 2"/><path d="M12 4.5c0 1 .5 1.5.5 2"/></svg>`;
    case "itchio":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="11" rx="4"/><path d="M7 12.5h4"/><path d="M9 10.5v4"/><circle cx="15.5" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13.5" r="0.9" fill="currentColor" stroke="none"/></svg>`;
    case "spotify":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 9.8c3-.9 6.5-.6 9.2.9"/><path d="M8.3 12.8c2.4-.7 5.2-.4 7.4.8"/><path d="M9.1 15.6c1.9-.5 4-.3 5.7.6"/></svg>`;
    case "soundcloud":
      return `<svg ${attrs} fill="currentColor"><path d="M11.5 8.5a4.5 4.5 0 0 1 4.4 3.5h.6a3 3 0 1 1 0 6h-5.8a.7.7 0 0 1-.7-.7V9.2a.7.7 0 0 1 .7-.7h.8zM7.6 11.2c.4 0 .7.3.7.7v5.4a.7.7 0 1 1-1.4 0v-5.4c0-.4.3-.7.7-.7zm-2.3 1.6c.4 0 .7.3.7.7v3.8a.7.7 0 1 1-1.4 0v-3.8c0-.4.3-.7.7-.7zm-2.3 1.4c.4 0 .7.3.7.7v2.4a.7.7 0 1 1-1.4 0v-2.4c0-.4.3-.7.7-.7z"/></svg>`;
    case "bandcamp":
      return `<svg ${attrs} fill="currentColor"><path d="M2.5 17.5 8.4 6.5h13.1l-5.9 11H2.5z"/></svg>`;
    case "telegram":
      return `<svg ${attrs} fill="currentColor"><path d="M20.8 4.6 3.5 11.3c-.9.35-.89 1.63.02 1.96l4.38 1.54 1.68 5.1c.28.86 1.38 1.07 1.95.37l2.44-2.96 4.42 3.24c.74.54 1.8.13 2-.77l2.58-13.7c.18-.97-.76-1.76-1.67-1.48zM9.8 14.3l7.9-5.2-6.1 6.7-.4 2.7-1.4-4.2z"/></svg>`;
    case "whatsapp":
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20.5 4.3 16A8.5 8.5 0 1 1 8 19.7L3 20.5z"/><path d="M9.4 8.9c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.5c.2-.2.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.4.8-.6.4-1.5.5-2.6.1-2.3-.8-4.5-3-5.3-5.3-.4-1.1-.3-2 .1-2.6z" fill="currentColor" stroke="none"/></svg>`;
    case "substack":
      return `<svg ${attrs} fill="currentColor"><path d="M4 4h16v2.4H4V4zm0 4.4h16v2.4H4V8.4zM4 12.8h16V21l-8-4.5L4 21v-8.2z"/></svg>`;
    case "custom":
    default:
      return `<svg ${attrs} fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
  }
}

const ui = (body: string, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const SUN_ICON = ui(`<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>`);
export const MOON_ICON = ui(`<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`);
export const MONITOR_ICON = ui(`<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>`);
export const ARROW_OUT_ICON = ui(`<path d="M7 17 17 7"/><path d="M7 7h10v10"/>`);
export const ARROW_LEFT_ICON = ui(`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`);
export const PLUS_ICON = ui(`<path d="M5 12h14"/><path d="M12 5v14"/>`);
export const PENCIL_ICON = ui(`<path d="M21.17 6.81a2.83 2.83 0 0 0-4-4L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>`);
export const TRASH_ICON = ui(`<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`);
export const CHEVRON_UP_ICON = ui(`<path d="m18 15-6-6-6 6"/>`);
export const CHEVRON_DOWN_ICON = ui(`<path d="m6 9 6 6 6-6"/>`);
export const X_ICON = ui(`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`);
export const DOWNLOAD_ICON = ui(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>`);
export const UPLOAD_ICON = ui(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>`);
export const LOGOUT_ICON = ui(`<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>`);
export const CHECK_CIRCLE_ICON = ui(`<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>`);
export const ALERT_CIRCLE_ICON = ui(`<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>`);
export const LINK_ICON = ui(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`);
export const GROUP_ICON = ui(`<rect width="18" height="7" x="3" y="3" rx="1.5"/><rect width="18" height="7" x="3" y="14" rx="1.5"/>`);

/** Brand mark: rounded square with an "L" glyph. Used for favicon & UI. */
export const BRAND_MARK_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="lonk-bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2fb8"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><rect width="64" height="64" fill="url(#lonk-bm)"/><path d="M22 16h9v23h13v9H22z" fill="#ffffff"/></svg>`;

export const LONK_FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3b2fb8"/>
      <stop offset="1" stop-color="#6d28d9"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <path d="M22 16h9v23h13v9H22z" fill="#ffffff"/>
</svg>`;

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "L";
  if (words.length === 1) return words[0].slice(0, 2);
  return `${words[0][0]}${words[1][0]}`;
}

export function renderAvatar(name: string, avatarUrl: string, className = ""): string {
  const cls = `avatar${className ? ` ${className}` : ""}`;
  if (avatarUrl) {
    return `<span class="${cls}"><img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(name)}" loading="eager" decoding="async"></span>`;
  }
  const initials = escapeHtml(getInitials(name).toUpperCase());
  return `<span class="${cls}" role="img" aria-label="${escapeHtml(name)}">${initials}</span>`;
}
