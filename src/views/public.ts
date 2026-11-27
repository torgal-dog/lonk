import { escapeHtml } from "../escape.ts";
import { ARROW_OUT_ICON, getLinkTypeIcon, renderAvatar } from "../icons.ts";
import { LINK_TYPE_META, type LonkData, type LonkLink } from "../types.ts";
import { renderPageShell, renderThemeToggleButton } from "./layout.ts";

function renderLinksList(links: LonkLink[]): string {
  return `<ul class="links-stack">
    ${links
      .map((link) => {
        const typeMeta = LINK_TYPE_META[link.type] ?? LINK_TYPE_META.custom;
        const isMailto = link.url.toLowerCase().startsWith("mailto:");
        const targetAttrs = isMailto
          ? ""
          : ' target="_blank" rel="noopener noreferrer"';
        return `<li>
          <a class="link-card" data-type="${escapeHtml(link.type)}" href="${escapeHtml(link.url)}"${targetAttrs}>
            <span class="link-badge" title="${escapeHtml(typeMeta.label)}">${getLinkTypeIcon(link.type, 20)}</span>
            <span class="link-body">
              <span class="link-title">${escapeHtml(link.title)}</span>
              ${link.subtitle ? `<span class="link-subtitle">${escapeHtml(link.subtitle)}</span>` : ""}
            </span>
            <span class="link-arrow" aria-hidden="true">${ARROW_OUT_ICON}</span>
          </a>
        </li>`;
      })
      .join("\n")}
  </ul>`;
}

export function renderPublicPage(data: LonkData): string {
  const { profile } = data;
  const visibleLinks = data.links.filter((link) => link.enabled);

  const sections: Array<{ title?: string; links: LonkLink[] }> = [];

  const ungrouped = visibleLinks.filter((link) => !link.groupId);
  if (ungrouped.length > 0) {
    sections.push({ links: ungrouped });
  }

  for (const group of data.groups ?? []) {
    if (!group.enabled) continue;
    const groupLinks = visibleLinks.filter((link) => link.groupId === group.id);
    if (groupLinks.length > 0) {
      sections.push({ title: group.title, links: groupLinks });
    }
  }

  const linksMarkup =
    sections.length > 0
      ? `<div class="links-groups">
          ${sections
            .map(
              (sec) => `<section class="link-group${sec.title ? " link-group--titled" : ""}">
                ${sec.title ? `<h2 class="link-group-title">${escapeHtml(sec.title)}</h2>` : ""}
                ${renderLinksList(sec.links)}
              </section>`,
            )
            .join("\n")}
        </div>`
      : `<div class="empty-state">No links yet.</div>`;

  const footerMarkup = profile.footerText
    ? `<footer class="profile-footer">${escapeHtml(profile.footerText)}</footer>`
    : "";

  const bodyHtml = `${renderThemeToggleButton("icon-btn--bordered theme-fab")}
  <main class="profile-page">
    <header class="profile-header">
      ${renderAvatar(profile.name, profile.avatarUrl, "profile-avatar")}
      <h1 class="profile-name">${escapeHtml(profile.name)}</h1>
      ${profile.bio ? `<p class="profile-bio">${escapeHtml(profile.bio)}</p>` : ""}
    </header>
    <nav aria-label="Links">
      ${linksMarkup}
    </nav>
    ${footerMarkup}
  </main>`;

  return renderPageShell({
    title: profile.name,
    description: profile.bio || `${profile.name} — Links`,
    defaultTheme: profile.defaultTheme,
    bodyHtml,
  });
}
