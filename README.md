# Lonk

Self-hosted link page for Cloudflare Workers and Workers KV. Named after Lonk, a nod on mixing adult and young character models in a certain guy-with-a-sword game.

One deployment is one page for one owner. Profile settings, link groups, and links (up to 100) live in a single KV key. Editing at `/admin` is behind a password. No runtime dependencies.

## Features

- Manage, group, reorder, and hide links from `/admin`, with live preview and JSON export/import.
- Automatic icon and color detection from URLs (GitHub, X/Twitter, Bluesky, Mastodon, Threads, Reddit, YouTube, Twitch, Kick, Discord, Telegram, WhatsApp, Instagram, TikTok, Facebook, LinkedIn, Steam, itch.io, Patreon, Ko-fi, Buy Me a Coffee, Spotify, SoundCloud, Bandcamp, Substack, `mailto:`), with manual override and custom links.
- Light, dark, and system themes.
- Password-protected `/admin` using stateless HMAC-SHA256 `HttpOnly` cookies and optional PBKDF2-SHA256 password hashing.
- Fits the Cloudflare free tier: 1 Worker request and 1 KV read per page view (100k/day limit), KV writes only when saving in `/admin` (1k/day limit), ~1–5 KB total storage.

## Deploy via CLI

Requires Node.js 20+ and a Cloudflare account. Not in the mood to install node locally? [Deploy from Git](#deploy-from-git).

1. Install dependencies and log in:

   ```bash
   git clone <repo-url> lonk
   cd lonk
   npm install
   npx wrangler login
   ```

2. Create the KV namespace:

   ```bash
   npx wrangler kv namespace create LONK_KV
   ```

   Uncomment `id` in `wrangler.toml` and set it to the returned namespace ID. Edit `name` if you want a different `*.workers.dev` subdomain.

3. Set the admin password:

   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   ```

   To store a PBKDF2-SHA256 hash instead of plaintext, run `npm run hash-password -- "your-password"` and pass the `pbkdf2:sha256:...` output to `wrangler secret put ADMIN_PASSWORD`.

   To rotate sessions independently of `ADMIN_PASSWORD`, set `npx wrangler secret put SESSION_SECRET`.

4. Deploy:

   ```bash
   npm run deploy
   ```

   Sign in at `https://<your-worker>.workers.dev/admin` to configure the page.

## Deploy from Git

1. Clone this repo.
2. In the Cloudflare Dashboard, open **Compute → Workers & Pages → Create application → Continue with GitHub/GitLab**.
   - Build command: leave empty
   - Deploy command: `npx wrangler deploy`
3. Add secret `ADMIN_PASSWORD` under **Settings → Variables and Secrets**.
4. Optional custom domain (requires Cloudflare DNS): **Settings → Domains & Routes → Add → Custom Domain**.

## Local development

Standalone local server (Node.js 22.6+, no Cloudflare dependency; writes to `.lonk-local-data.json`):

```bash
ADMIN_PASSWORD=lonk npm run dev:local
```

Serves `/` and `/admin` on `http://127.0.0.1:8787`.

With Wrangler:

```bash
cp .dev.vars.example .dev.vars
# set ADMIN_PASSWORD in .dev.vars
npm run dev
```

Tests and typecheck:

```bash
npm test
npm run typecheck
```

## Security

- Links accept only `http://`, `https://`, and sanitized `mailto:` URLs (`avatarUrl` accepts `http(s)://` only).
- Rendered fields are HTML-escaped; responses send `Content-Security-Policy`, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
- State-changing `/admin` requests check `Origin`, `Referer`, and `Sec-Fetch-Site`.
- Login is rate-limited per IP to 10 failed attempts per 15 minutes.
