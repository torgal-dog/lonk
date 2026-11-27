export const BASE_CSS = `
:root {
  --bg: #fafafa;
  --surface: #ffffff;
  --surface-2: #f4f4f5;
  --surface-hover: #f4f4f5;
  --border: #e4e4e7;
  --border-strong: #d4d4d8;
  --text: #18181b;
  --text-muted: #71717a;
  --text-faint: #a1a1aa;
  --primary: #18181b;
  --primary-hover: #3f3f46;
  --primary-text: #ffffff;
  --danger: #dc2626;
  --danger-bg: #fef2f2;
  --danger-border: #fecaca;
  --warning-bg: #fffbeb;
  --warning-border: #fde68a;
  --ring: rgba(67, 56, 202, 0.18);
  --accent: #4338ca;
  --accent-2: #6d28d9;
  --accent-ink: #ffffff;
  --accent-soft: rgba(67, 56, 202, 0.08);
  --accent-border: rgba(67, 56, 202, 0.45);
  --accent-glow: rgba(99, 82, 230, 0.10);
  --backdrop: rgba(9, 9, 11, 0.40);
  --shadow-sm: 0 1px 2px rgba(16, 16, 20, 0.05);
  --shadow-md: 0 1px 3px rgba(16, 16, 20, 0.06), 0 6px 16px -4px rgba(16, 16, 20, 0.08);
  --shadow-lg: 0 24px 48px -12px rgba(16, 16, 20, 0.25), 0 0 0 1px rgba(16, 16, 20, 0.04);
  --radius-sm: 6px;
  --radius: 8px;
  --radius-lg: 12px;
  --font: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

html[data-theme="dark"] {
  --bg: #09090b;
  --surface: #131316;
  --surface-2: #1b1b1f;
  --surface-hover: #1f1f23;
  --border: #27272a;
  --border-strong: #3f3f46;
  --text: #fafafa;
  --text-muted: #a1a1aa;
  --text-faint: #71717a;
  --primary: #fafafa;
  --primary-hover: #d4d4d8;
  --primary-text: #09090b;
  --danger: #f87171;
  --danger-bg: rgba(248, 113, 113, 0.10);
  --danger-border: rgba(248, 113, 113, 0.30);
  --warning-bg: rgba(250, 204, 21, 0.08);
  --warning-border: rgba(250, 204, 21, 0.28);
  --ring: rgba(139, 124, 246, 0.28);
  --accent: #8b7cf6;
  --accent-2: #a78bfa;
  --accent-ink: #0c0a1d;
  --accent-soft: rgba(139, 124, 246, 0.12);
  --accent-border: rgba(139, 124, 246, 0.50);
  --accent-glow: rgba(99, 82, 230, 0.20);
  --backdrop: rgba(0, 0, 0, 0.60);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 1px 3px rgba(0, 0, 0, 0.4), 0 6px 16px -4px rgba(0, 0, 0, 0.5);
  --shadow-lg: 0 24px 48px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06);
}

*, *::before, *::after { box-sizing: border-box; }

html {
  -webkit-text-size-adjust: 100%;
  color-scheme: light dark;
}
html[data-theme="light"] { color-scheme: light; }
html[data-theme="dark"] { color-scheme: dark; }

body {
  margin: 0;
  min-height: 100dvh;
  font-family: var(--font);
  font-size: 14px;
  line-height: 1.5;
  color: var(--text);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-feature-settings: "cv11", "ss01";
}

a { color: inherit; }
button, input, textarea, select { font: inherit; color: inherit; }
h1, h2, h3, p { margin: 0; }
svg { flex-shrink: 0; }

:focus-visible {
  outline: 2px solid var(--text);
  outline-offset: 2px;
}

.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}

/* ---------------------------------------------------------------------------
   Buttons
   --------------------------------------------------------------------------- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text);
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color .12s ease, border-color .12s ease, color .12s ease, box-shadow .12s ease;
}
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn svg { width: 16px; height: 16px; }

.btn-primary { background: var(--primary); color: var(--primary-text); }
.btn-primary:hover:not(:disabled) { background: var(--primary-hover); }

.btn-secondary {
  background: var(--surface);
  border-color: var(--border);
  box-shadow: var(--shadow-sm);
}
.btn-secondary:hover:not(:disabled) { background: var(--surface-hover); border-color: var(--border-strong); }

.btn-ghost { color: var(--text-muted); }
.btn-ghost:hover:not(:disabled) { background: var(--surface-hover); color: var(--text); }

.btn-danger { background: var(--danger); color: #fff; }
.btn-danger:hover:not(:disabled) { filter: brightness(0.92); }
html[data-theme="dark"] .btn-danger { color: #18181b; }

.btn-sm { height: 32px; padding: 0 12px; font-size: 13px; }
.btn-block { width: 100%; }

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: background-color .12s ease, color .12s ease, border-color .12s ease;
}
.icon-btn svg { width: 16px; height: 16px; }
.icon-btn:hover:not(:disabled) { background: var(--surface-hover); color: var(--text); }
.icon-btn:disabled { opacity: .35; cursor: not-allowed; }
.icon-btn--bordered { border-color: var(--border); background: var(--surface); box-shadow: var(--shadow-sm); }
.icon-btn--danger:hover:not(:disabled) { background: var(--danger-bg); color: var(--danger); }

.theme-toggle .icon-sun { display: none; }
.theme-toggle .icon-moon { display: inline-flex; }
html[data-theme="dark"] .theme-toggle .icon-sun { display: inline-flex; }
html[data-theme="dark"] .theme-toggle .icon-moon { display: none; }

/* ---------------------------------------------------------------------------
   Forms
   --------------------------------------------------------------------------- */
.field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.field-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
}
.field-optional { font-weight: 400; color: var(--text-faint); }
.field-hint { font-size: 12.5px; color: var(--text-muted); }
.field-counter { font-size: 12px; font-weight: 400; color: var(--text-faint); font-variant-numeric: tabular-nums; }

.input, .textarea, .select {
  width: 100%;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  box-shadow: var(--shadow-sm);
  transition: border-color .12s ease, box-shadow .12s ease;
}
.input::placeholder, .textarea::placeholder { color: var(--text-faint); }
.textarea { height: auto; min-height: 84px; padding: 9px 12px; line-height: 1.5; resize: vertical; }
.select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 34px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 15 5 5 5-5'/%3E%3Cpath d='m7 9 5-5 5 5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  cursor: pointer;
}
.input:hover, .textarea:hover, .select:hover { border-color: var(--border-strong); }
.input:focus, .textarea:focus, .select:focus {
  outline: none;
  border-color: var(--text-faint);
  box-shadow: 0 0 0 3px var(--ring);
}
.input:disabled { opacity: .6; cursor: not-allowed; }

.input-group { position: relative; }
.input-group .input { padding-left: 40px; }
.input-prefix {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  color: var(--text-muted);
  pointer-events: none;
}
.input-prefix svg { width: 16px; height: 16px; }

.form-row { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 640px) { .form-row--2 { grid-template-columns: 1fr 1fr; } }

.segmented {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border-radius: var(--radius);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.segmented label { position: relative; }
.segmented input { position: absolute; opacity: 0; pointer-events: none; }
.segmented span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition: background-color .12s ease, color .12s ease;
}
.segmented span svg { width: 14px; height: 14px; }
.segmented span:hover { color: var(--text); }
.segmented input:checked + span { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
.segmented input:focus-visible + span { outline: 2px solid var(--text); outline-offset: 1px; }

/* ---------------------------------------------------------------------------
   Cards, alerts, badges
   --------------------------------------------------------------------------- */
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}
.card + .card { margin-top: 20px; }
.card-header { padding: 20px 24px 0; }
.card-title { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.card-desc { margin-top: 4px; font-size: 13.5px; color: var(--text-muted); }
.card-body { padding: 20px 24px 24px; display: flex; flex-direction: column; gap: 18px; }
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 24px;
  border-top: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
}
.card-footer-note { font-size: 13px; color: var(--text-muted); }

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 18px 24px;
}
.setting-row + .setting-row { border-top: 1px solid var(--border); }
.setting-title { font-size: 14px; font-weight: 500; }
.setting-desc { margin-top: 2px; font-size: 13px; color: var(--text-muted); }

.alert {
  padding: 10px 12px;
  border: 1px solid var(--danger-border);
  border-radius: var(--radius);
  background: var(--danger-bg);
  color: var(--text);
  font-size: 13px;
  line-height: 1.5;
}
.alert--warning { border-color: var(--warning-border); background: var(--warning-bg); }

.badge {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  font-size: 11.5px;
  font-weight: 500;
  color: var(--text-muted);
  white-space: nowrap;
}

.code-inline {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.86em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.brand-mark {
  display: inline-flex;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  overflow: hidden;
}
.brand-mark svg { width: 100%; height: 100%; display: block; }
html[data-theme="dark"] .brand-mark { box-shadow: 0 0 0 1px var(--border-strong); }

/* ---------------------------------------------------------------------------
   Admin: header & tabs
   --------------------------------------------------------------------------- */
.container { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 24px; }
@media (max-width: 560px) { .container { padding: 0 16px; } }

.app-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.app-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 56px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}
.brand-sep { color: var(--border-strong); font-weight: 300; font-size: 20px; line-height: 1; }
.brand-sub {
  font-weight: 500;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.header-actions { display: flex; align-items: center; gap: 4px; }
.header-actions form { margin: 0; display: flex; }
.header-actions .btn-label { display: none; }
@media (min-width: 640px) { .header-actions .btn-label { display: inline; } }
@media (max-width: 639px) { .header-actions .btn { width: 32px; padding: 0; } }

.tabs { display: flex; gap: 4px; margin-bottom: -1px; overflow-x: auto; scrollbar-width: none; }
.tabs::-webkit-scrollbar { display: none; }
.tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 10px;
  border: 0;
  background: none;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  white-space: nowrap;
}
.tab:first-child { margin-left: 0; }
.tab::before {
  content: "";
  position: absolute;
  inset: 7px 0;
  border-radius: 6px;
  z-index: -1;
  transition: background-color .12s ease;
}
.tab:hover { color: var(--text); }
.tab:hover::before { background: var(--surface-hover); }
.tab[aria-selected="true"] { color: var(--text); }
.tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--text);
}
.tab-count {
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 11.5px;
  line-height: 18px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.tabs { isolation: isolate; margin-left: -10px; margin-right: -10px; padding: 0 10px 0 0; }

/* ---------------------------------------------------------------------------
   Admin: layout
   --------------------------------------------------------------------------- */
.admin-main { padding-top: 32px; padding-bottom: 80px; }
.admin-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 40px; }
@media (min-width: 1080px) { .admin-grid { grid-template-columns: minmax(0, 1fr) 320px; gap: 56px; } }

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.page-head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.page-title { font-size: 20px; font-weight: 600; letter-spacing: -0.015em; line-height: 1.3; }
.page-desc { margin-top: 2px; font-size: 14px; color: var(--text-muted); }

.tab-panel[hidden] { display: none; }
.field[hidden] { display: none; }

/* Link groups & list */
.groups-stack { display: flex; flex-direction: column; gap: 16px; }
.groups-stack > .card + .card { margin-top: 0; }

.group-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 10px;
  background: var(--surface-2);
  border-bottom: 1px solid var(--border);
}
.group-bar--static { padding-left: 16px; }
.group-bar-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
button.group-bar-body:hover .group-bar-title {
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-underline-offset: 3px;
}
.group-bar-title {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.group-bar-title--untitled {
  color: var(--text-muted);
  font-weight: 500;
}
.group-card.is-group-hidden .group-bar-title,
.group-card.is-group-hidden .link-row { opacity: .55; }

.group-empty {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px;
  font-size: 13px;
  color: var(--text-muted);
}

/* Link list */
.link-list { overflow: hidden; }
.link-row {
  display: grid;
  grid-template-columns: 20px 40px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 10px;
  transition: background-color .12s ease;
}
.link-row + .link-row { border-top: 1px solid var(--border); }
.link-row:hover { background: color-mix(in srgb, var(--surface-hover) 55%, transparent); }

.reorder { display: flex; flex-direction: column; align-items: center; }
.reorder .icon-btn { width: 20px; height: 16px; border-radius: 4px; color: var(--text-faint); }
.reorder .icon-btn svg { width: 14px; height: 14px; }
.reorder .icon-btn:hover:not(:disabled) { color: var(--text); }
.reorder .icon-btn:disabled { opacity: 0; }

.link-row-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
}
.link-row-icon svg { width: 18px; height: 18px; }

.link-row-body {
  min-width: 0;
  padding: 2px 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
.link-row-title-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.link-row-title {
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.link-row-url {
  display: block;
  margin-top: 1px;
  font-size: 13px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.link-row-body:hover .link-row-title { text-decoration: underline; text-decoration-color: var(--border-strong); text-underline-offset: 3px; }
.link-row.is-hidden .link-row-icon,
.link-row.is-hidden .link-row-title,
.link-row.is-hidden .link-row-url { opacity: .5; }

.link-row-actions { display: flex; align-items: center; gap: 2px; }
.link-row-actions .switch { margin-right: 8px; }

.switch {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  width: 34px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--border-strong);
  cursor: pointer;
  transition: background-color .15s ease;
}
.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .2);
  transition: transform .15s ease;
}
.switch[aria-checked="true"] { background: var(--primary); }
.switch[aria-checked="true"]::after { transform: translateX(14px); }
html[data-theme="dark"] .switch[aria-checked="true"]::after { background: #09090b; }

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 24px;
}
.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-muted);
}
.empty-icon svg { width: 20px; height: 20px; }
.empty-title { font-size: 15px; font-weight: 600; }
.empty-desc { margin: 4px 0 18px; font-size: 13.5px; color: var(--text-muted); max-width: 36ch; }

/* Profile avatar editor */
.avatar-field { display: flex; align-items: center; gap: 16px; }
.avatar-field .field { flex: 1; }
.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  background: #27272a;
  color: #fafafa;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  box-shadow: 0 0 0 1px var(--border);
}
.avatar img, .avatar svg { width: 100%; height: 100%; object-fit: cover; display: block; }

/* Live preview */
.preview { display: none; }
@media (min-width: 1080px) {
  .preview { display: block; position: sticky; top: 132px; align-self: start; }
}
.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
}
.preview-head a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-decoration: none;
  color: var(--text-muted);
}
.preview-head a:hover { color: var(--text); }
.preview-head a svg { width: 14px; height: 14px; }
.phone {
  padding: 10px;
  border-radius: 40px;
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow: var(--shadow-md);
}
.phone-screen {
  height: 600px;
  max-height: calc(100dvh - 210px);
  min-height: 420px;
  overflow-y: auto;
  border-radius: 31px;
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 40px 16px 24px;
  scrollbar-width: none;
}
.phone-screen::-webkit-scrollbar { display: none; }
.pv-header { text-align: center; }
.pv-avatar { width: 64px; height: 64px; font-size: 20px; margin: 0 auto; }
.pv-name { margin-top: 12px; font-size: 16px; font-weight: 600; letter-spacing: -0.015em; word-break: break-word; }
.pv-bio { margin-top: 4px; font-size: 12.5px; line-height: 1.5; color: var(--text-muted); white-space: pre-line; word-break: break-word; }
.pv-groups { display: flex; flex-direction: column; gap: 20px; margin-top: 22px; }
.pv-group-title {
  margin: 0 0 8px;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
  word-break: break-word;
}
.pv-links { display: flex; flex-direction: column; gap: 8px; margin-top: 22px; }
.pv-group .pv-links { margin-top: 0; }
.pv-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 8px 8px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  font-size: 13px;
  font-weight: 500;
  min-width: 0;
}
.pv-link-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--surface-2);
}
.pv-link-icon svg { width: 15px; height: 15px; }
.pv-link span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-empty { margin-top: 24px; text-align: center; font-size: 12.5px; color: var(--text-faint); }
.pv-footer { margin-top: 28px; text-align: center; font-size: 11.5px; color: var(--text-faint); }

/* Dialog */
.modal {
  width: min(480px, calc(100vw - 32px));
  max-height: calc(100dvh - 48px);
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-lg);
}
.modal::backdrop { background: var(--backdrop); }
.modal[open] { animation: modal-in .16s ease-out; }
@keyframes modal-in { from { opacity: 0; transform: translateY(6px) scale(.98); } to { opacity: 1; transform: none; } }
.modal--sm { width: min(400px, calc(100vw - 32px)); }
.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 20px 0 24px;
}
.modal-title { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
.modal-desc { margin-top: 4px; font-size: 13.5px; color: var(--text-muted); }
.modal-body { padding: 20px 24px 24px; display: flex; flex-direction: column; gap: 16px; }
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 24px;
  border-top: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: 0 0 14px 14px;
}
.detected {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-muted);
}
.detected strong { font-weight: 500; color: var(--text); }

/* Toast */
.toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 100;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 32px);
  padding: 10px 14px;
  border-radius: 10px;
  background: #18181b;
  color: #fafafa;
  font-size: 13.5px;
  font-weight: 500;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  transform: translate(-50%, 8px);
  pointer-events: none;
  transition: opacity .16s ease, transform .16s ease;
}
html[data-theme="dark"] .toast { background: #27272a; }
.toast svg { width: 16px; height: 16px; color: #4ade80; }
.toast.is-error svg { color: #f87171; }
.toast.is-visible { opacity: 1; transform: translate(-50%, 0); }

/* ---------------------------------------------------------------------------
   Public profile page
   --------------------------------------------------------------------------- */
.theme-fab { position: fixed; top: 16px; right: 16px; z-index: 20; }

.profile-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 600px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 72px 20px 32px;
}
@media (max-width: 560px) { .profile-page { padding-top: 56px; } }

.profile-header { display: flex; flex-direction: column; align-items: center; text-align: center; }
.profile-avatar { width: 96px; height: 96px; font-size: 32px; }
.profile-name {
  margin-top: 16px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.25;
  word-break: break-word;
}
.profile-bio {
  margin-top: 6px;
  max-width: 44ch;
  font-size: 15px;
  line-height: 1.55;
  color: var(--text-muted);
  white-space: pre-line;
  word-break: break-word;
}

.links-groups {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.link-group--titled:not(:first-child) {
  margin-top: 4px;
}
.link-group-title {
  margin: 0 0 14px;
  text-align: center;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.35;
  color: var(--text);
  word-break: break-word;
}
.links-stack {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.link-group .links-stack {
  margin-top: 0;
}
.link-card {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 16px;
  align-items: center;
  gap: 14px;
  min-height: 64px;
  padding: 11px 18px 11px 11px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  color: var(--text);
  text-decoration: none;
  transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease;
}
.link-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); transform: translateY(-1px); }
.link-card:active { transform: translateY(0); }
.link-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
}
.link-body { display: flex; flex-direction: column; min-width: 0; }
.link-title {
  font-size: 15px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.link-subtitle {
  margin-top: 1px;
  font-size: 13px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.link-arrow { display: inline-flex; color: var(--text-faint); transition: color .15s ease, transform .15s ease; }
.link-arrow svg { width: 16px; height: 16px; }
.link-card:hover .link-arrow { color: var(--text); transform: translate(1px, -1px); }

.empty-state {
  margin-top: 32px;
  padding: 40px 24px;
  border: 1px dashed var(--border-strong);
  border-radius: 14px;
  text-align: center;
  font-size: 14px;
  color: var(--text-muted);
}

.profile-footer {
  margin-top: auto;
  padding-top: 56px;
  text-align: center;
  font-size: 12.5px;
  color: var(--text-faint);
}

/* ---------------------------------------------------------------------------
   Auth & 404
   --------------------------------------------------------------------------- */
.center-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 48px 20px;
}
.auth-box { width: 100%; max-width: 380px; }
.auth-logo { display: flex; justify-content: center; margin-bottom: 20px; }
.auth-logo .brand-mark { width: 40px; height: 40px; border-radius: 10px; }
.auth-title { text-align: center; font-size: 20px; font-weight: 600; letter-spacing: -0.015em; }
.auth-sub { margin-top: 4px; text-align: center; font-size: 14px; color: var(--text-muted); }
.auth-card { margin-top: 24px; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
.auth-card form { display: flex; flex-direction: column; gap: 16px; }
.auth-back {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  font-size: 13px;
}
.auth-back a { color: var(--text-muted); text-decoration: none; }
.auth-back a:hover { color: var(--text); }

.notfound { text-align: center; max-width: 420px; }
.notfound-code { font-size: 13px; font-weight: 500; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.notfound-title { margin-top: 8px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
.notfound-desc { margin: 8px 0 24px; font-size: 14px; color: var(--text-muted); }

/* ---------------------------------------------------------------------------
   Accent layer: restrained indigo / violet touches
   --------------------------------------------------------------------------- */
::selection { background: var(--accent); color: var(--accent-ink); }
.btn-primary { background: var(--accent); color: var(--accent-ink); }
.btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 86%, #000); }
html[data-theme="dark"] .btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 86%, #fff); }
body {
  background-image: radial-gradient(70% 420px at 50% -80px, var(--accent-glow), transparent);
  background-repeat: no-repeat;
}
.input:focus, .textarea:focus, .select:focus { border-color: var(--accent-border); }
.avatar { background: linear-gradient(135deg, #3b2fb8, #6d28d9); color: #fff; }
.link-badge, .pv-link-icon { background: var(--accent-soft); color: var(--accent); }
.link-card:hover { border-color: var(--accent-border); }
.link-card:hover .link-arrow { color: var(--accent); }
.tab[aria-selected="true"]::after { background: var(--accent); }
.switch[aria-checked="true"] { background: var(--accent); }
.detected strong { color: var(--accent); }
.link-row-body:hover .link-row-title { text-decoration-color: var(--accent); }
.auth-logo .brand-mark { box-shadow: 0 6px 20px -6px var(--accent-border); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
`;
