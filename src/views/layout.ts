import { escapeHtml } from "../escape.ts";
import { MOON_ICON, SUN_ICON } from "../icons.ts";
import { BASE_CSS } from "../styles.ts";
import type { ThemePreference } from "../types.ts";

export interface PageShellOptions {
  title: string;
  description?: string;
  defaultTheme: ThemePreference;
  topbarHtml?: string;
  bodyHtml: string;
  extraScript?: string;
}

/**
 * Shared HTML layout with zero-FOUC dark/light theme detection.
 */
export function renderPageShell(options: PageShellOptions): string {
  const { title, description, defaultTheme, topbarHtml, bodyHtml, extraScript } =
    options;

  const themeBootstrap = `(function(){
  var def=${JSON.stringify(defaultTheme)};
  var saved=null;
  try{saved=localStorage.getItem('lonk-theme');}catch(e){}
  var theme=saved==='light'||saved==='dark'?saved:(def==='light'||def==='dark'?def:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  document.documentElement.setAttribute('data-theme',theme);
})();`;

  const themeToggleScript = `(function(){
  function setTheme(next){
    document.documentElement.setAttribute('data-theme',next);
    try{localStorage.setItem('lonk-theme',next);}catch(e){}
    document.querySelectorAll('[data-theme-toggle]').forEach(function(btn){
      btn.setAttribute('aria-label',next==='dark'?'Switch to light mode':'Switch to dark mode');
      btn.setAttribute('title',next==='dark'?'Switch to light mode':'Switch to dark mode');
    });
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var cur=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
      setTheme(cur==='dark'?'light':'dark');
    });
  });
})();`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  ${description ? `<meta name="description" content="${escapeHtml(description)}">` : ""}
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap">
  <script>${themeBootstrap}</script>
  <style>${BASE_CSS}</style>
</head>
<body>
  ${topbarHtml ?? ""}
  ${bodyHtml}
  <script>${themeToggleScript}</script>
  ${extraScript ? `<script>${extraScript}</script>` : ""}
</body>
</html>`;
}

export function renderThemeToggleButton(extraClass = ""): string {
  return `<button type="button" class="icon-btn theme-toggle${extraClass ? ` ${extraClass}` : ""}" data-theme-toggle aria-label="Toggle color theme" title="Toggle color theme">
    <span class="icon-sun">${SUN_ICON}</span>
    <span class="icon-moon">${MOON_ICON}</span>
  </button>`;
}
