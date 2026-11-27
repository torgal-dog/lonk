import { escapeHtml } from "../escape.ts";
import { ARROW_LEFT_ICON, BRAND_MARK_SVG } from "../icons.ts";
import type { ThemePreference } from "../types.ts";
import { renderPageShell, renderThemeToggleButton } from "./layout.ts";

export interface LoginPageOptions {
  siteName: string;
  defaultTheme: ThemePreference;
  passwordConfigured: boolean;
  errorMessage?: string;
}

export function renderLoginPage(options: LoginPageOptions): string {
  const { siteName, defaultTheme, passwordConfigured, errorMessage } = options;

  const setupNotice = !passwordConfigured
    ? `<div class="alert alert--warning" role="alert">
        <strong>Admin password is not configured yet.</strong>
        Run <code class="code-inline">npx wrangler secret put ADMIN_PASSWORD</code> (or add <code class="code-inline">ADMIN_PASSWORD</code> to <code class="code-inline">.dev.vars</code> locally), then refresh.
      </div>`
    : "";

  const errorBanner = errorMessage
    ? `<div class="alert" role="alert">${escapeHtml(errorMessage)}</div>`
    : "";

  const bodyHtml = `${renderThemeToggleButton("icon-btn--bordered theme-fab")}
  <main class="center-page">
    <div class="auth-box">
      <div class="auth-logo"><span class="brand-mark">${BRAND_MARK_SVG}</span></div>
      <h1 class="auth-title">Sign in to Lonk</h1>
      <p class="auth-sub">Enter your admin password to manage ${escapeHtml(siteName)}.</p>
      <div class="card auth-card">
        ${setupNotice}
        ${errorBanner}
        <form method="POST" action="/admin/login">
          <div class="field">
            <label class="field-label" for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              class="input"
              autocomplete="current-password"
              required
              ${passwordConfigured ? "autofocus" : "disabled"}
            >
          </div>
          <button type="submit" class="btn btn-primary btn-block" ${passwordConfigured ? "" : "disabled"}>Sign in</button>
        </form>
      </div>
      <div class="auth-back"><a class="btn btn-ghost btn-sm" href="/">${ARROW_LEFT_ICON}Back to page</a></div>
    </div>
  </main>`;

  return renderPageShell({
    title: `Admin Sign In — ${siteName}`,
    defaultTheme,
    bodyHtml,
  });
}
