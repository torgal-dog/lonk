import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectLinkType } from "../src/detect.ts";
import { sanitizeLinkUrl } from "../src/escape.ts";
import { getLinkTypeIcon } from "../src/icons.ts";
import { handleRequest } from "../src/worker.ts";
import { LINK_TYPES, type Env, type LinkType, type LonkData, type LonkKVNamespace } from "../src/types.ts";

function createMemoryKV(): LonkKVNamespace {
  const store = new Map<string, string>();
  return {
    async get(key: string): Promise<string | null> {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    async put(key: string, value: string): Promise<void> {
      store.set(key, value);
    },
    async delete(key: string): Promise<void> {
      store.delete(key);
    },
  };
}

function createEnv(overrides: Partial<Env> = {}): Env {
  return {
    LONK_KV: createMemoryKV(),
    ADMIN_PASSWORD: "hyrule-secret-password",
    SITE_TITLE: "Lonk",
    ...overrides,
  };
}

function extractSessionCookie(res: Response): string {
  const header = res.headers.get("Set-Cookie");
  assert.ok(header, "Expected Set-Cookie header");
  return header.split(";")[0];
}

async function loginAndGetCookie(
  env: Env,
  password = "hyrule-secret-password",
): Promise<string> {
  const res = await handleRequest(
    new Request("https://lonk.example/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: "https://lonk.example",
      },
      body: JSON.stringify({ password }),
    }),
    env,
  );
  assert.equal(res.status, 200);
  const setCookie = res.headers.get("Set-Cookie") || "";
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  assert.match(setCookie, /Secure/);
  return extractSessionCookie(res);
}

describe("Lonk Cloudflare Worker", () => {
  it("serves public LinkStack page with starter links, theme toggle, and favicon", async () => {
    const env = createEnv();

    const homeRes = await handleRequest(new Request("https://lonk.example/"), env);
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get("Content-Type") || "", /text\/html/);
    assert.equal(homeRes.headers.get("X-Frame-Options"), "DENY");
    assert.equal(homeRes.headers.get("X-Content-Type-Options"), "nosniff");

    const html = await homeRes.text();
    assert.match(html, /data-theme-toggle/);
    assert.match(html, /data-type="twitch"/);
    assert.match(html, /data-type="twitter"/);
    assert.match(html, /data-type="reddit"/);
    assert.match(html, /data-type="custom"/);

    const favRes = await handleRequest(
      new Request("https://lonk.example/favicon.svg"),
      env,
    );
    assert.equal(favRes.status, 200);
    assert.match(favRes.headers.get("Content-Type") || "", /image\/svg\+xml/);

    const healthRes = await handleRequest(
      new Request("https://lonk.example/health"),
      env,
    );
    assert.equal(healthRes.status, 200);
    assert.deepEqual(await healthRes.json(), { ok: true, service: "lonk" });
  });

  it("protects admin dashboard and API behind password authentication", async () => {
    const env = createEnv();

    const adminLoggedOut = await handleRequest(
      new Request("https://lonk.example/admin"),
      env,
    );
    assert.equal(adminLoggedOut.status, 200);
    assert.match(await adminLoggedOut.text(), /Admin Sign In/);

    const apiUnauthorized = await handleRequest(
      new Request("https://lonk.example/api/admin/data"),
      env,
    );
    assert.equal(apiUnauthorized.status, 401);

    const wrongPw = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://lonk.example",
        },
        body: JSON.stringify({ password: "wrong-password" }),
      }),
      env,
    );
    assert.equal(wrongPw.status, 401);

    // Cross-origin login must be rejected
    const csrfLogin = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ password: "hyrule-secret-password" }),
      }),
      env,
    );
    assert.equal(csrfLogin.status, 403);

    // Successful login unlocks /admin
    const cookie = await loginAndGetCookie(env);
    const adminLoggedIn = await handleRequest(
      new Request("https://lonk.example/admin", {
        headers: { Cookie: cookie },
      }),
      env,
    );
    assert.equal(adminLoggedIn.status, 200);
    assert.match(await adminLoggedIn.text(), /Lonk Admin/);

    // Logout clears session cookie
    const logoutRes = await handleRequest(
      new Request("https://lonk.example/admin/logout", {
        method: "POST",
        headers: { Cookie: cookie, Origin: "https://lonk.example" },
      }),
      env,
    );
    assert.equal(logoutRes.status, 303);
    assert.match(logoutRes.headers.get("Set-Cookie") || "", /Max-Age=0/);
  });

  it("supports PBKDF2-hashed ADMIN_PASSWORD secrets", async () => {
    const password = "my-strong-lonk-passphrase";
    const salt = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    const baseKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
        baseKey,
        256,
      ),
    );
    const toHex = (b: Uint8Array) =>
      Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    const hashStr = `pbkdf2:sha256:100000:${toHex(salt)}:${toHex(bits)}`;

    const env = createEnv({ ADMIN_PASSWORD: hashStr });
    const cookie = await loginAndGetCookie(env, password);
    assert.ok(cookie.startsWith("lonk_session="));

    const badRes = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://lonk.example",
        },
        body: JSON.stringify({ password: "nope" }),
      }),
      env,
    );
    assert.equal(badRes.status, 401);
  });

  it("rate limits repeated failed login attempts", async () => {
    const env = createEnv();
    for (let i = 0; i < 10; i++) {
      const res = await handleRequest(
        new Request("https://lonk.example/admin/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: "https://lonk.example",
            "CF-Connecting-IP": "203.0.113.42",
          },
          body: JSON.stringify({ password: "bad" }),
        }),
        env,
      );
      assert.equal(res.status, 401);
    }

    const blocked = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://lonk.example",
          "CF-Connecting-IP": "203.0.113.42",
        },
        body: JSON.stringify({ password: "hyrule-secret-password" }),
      }),
      env,
    );
    assert.equal(blocked.status, 429);
  });

  it("supports full CRUD, reordering, hiding, and all 4 link types", async () => {
    const env = createEnv();
    const cookie = await loginAndGetCookie(env);
    const headers = {
      "Content-Type": "application/json",
      Cookie: cookie,
      Origin: "https://lonk.example",
    };

    // Start fresh via import with 0 links
    const resetRes = await handleRequest(
      new Request("https://lonk.example/api/admin/import", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          profile: {
            name: "Hero of Lonk",
            bio: "Streaming & building cool stuff",
            avatarUrl: "",
            defaultTheme: "dark",
            footerText: "Built with Lonk",
          },
          links: [],
        }),
      }),
      env,
    );
    assert.equal(resetRes.status, 200);

    // Reject unsafe javascript: URL and unsupported link type
    const xssUrlRes = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "custom",
          title: "Evil",
          url: "javascript:alert(1)",
        }),
      }),
      env,
    );
    assert.equal(xssUrlRes.status, 400);

    const badTypeRes = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "myspace",
          title: "Old School",
          url: "https://myspace.com/lonk",
        }),
      }),
      env,
    );
    assert.equal(badTypeRes.status, 400);

    // Create all 4 supported link types
    const toCreate = [
      { type: "reddit", title: "My Subreddit", url: "https://reddit.com/r/lonk", subtitle: "r/lonk" },
      { type: "twitch", title: "Live Streams", url: "twitch.tv/lonk", subtitle: "Tue & Thu" },
      { type: "twitter", title: "Tweets", url: "https://twitter.com/lonk" },
      { type: "custom", title: "Portfolio", url: "https://lonk.dev", subtitle: "Projects" },
    ];

    let state!: LonkData;
    for (const item of toCreate) {
      const res = await handleRequest(
        new Request("https://lonk.example/api/admin/links", {
          method: "POST",
          headers,
          body: JSON.stringify(item),
        }),
        env,
      );
      assert.equal(res.status, 201);
      state = (await res.json()) as LonkData;
    }

    assert.equal(state.links.length, 4);
    assert.equal(state.links[1].url, "https://twitch.tv/lonk");

    // Reorder: put Custom first
    const reorderedIds = [
      state.links[3].id,
      state.links[0].id,
      state.links[1].id,
      state.links[2].id,
    ];
    const reorderRes = await handleRequest(
      new Request("https://lonk.example/api/admin/links/reorder", {
        method: "PUT",
        headers,
        body: JSON.stringify({ ids: reorderedIds }),
      }),
      env,
    );
    assert.equal(reorderRes.status, 200);
    state = (await reorderRes.json()) as LonkData;
    assert.equal(state.links[0].type, "custom");

    // Hide Twitter link and verify it's omitted on public page
    const twitterLink = state.links.find((l) => l.type === "twitter")!;
    const hideRes = await handleRequest(
      new Request(`https://lonk.example/api/admin/links/${twitterLink.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          type: twitterLink.type,
          title: twitterLink.title,
          url: twitterLink.url,
          enabled: false,
        }),
      }),
      env,
    );
    assert.equal(hideRes.status, 200);

    const publicHtml = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.match(publicHtml, /Portfolio/);
    assert.match(publicHtml, /My Subreddit/);
    assert.match(publicHtml, /Live Streams/);
    assert.doesNotMatch(publicHtml, />Tweets</);

    // Delete Reddit link
    const redditLink = state.links.find((l) => l.type === "reddit")!;
    const delRes = await handleRequest(
      new Request(`https://lonk.example/api/admin/links/${redditLink.id}`, {
        method: "DELETE",
        headers,
      }),
      env,
    );
    assert.equal(delRes.status, 200);
    state = (await delRes.json()) as LonkData;
    assert.equal(state.links.length, 3);
  });

  it("escapes untrusted HTML in profile and link fields", async () => {
    const env = createEnv();
    const cookie = await loginAndGetCookie(env);
    const headers = {
      "Content-Type": "application/json",
      Cookie: cookie,
      Origin: "https://lonk.example",
    };

    const profileRes = await handleRequest(
      new Request("https://lonk.example/api/admin/profile", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          name: '<script>alert("xss")</script>',
          bio: 'Hello "world" & <b>friends</b>',
          avatarUrl: "",
          defaultTheme: "light",
          footerText: "Safe <Footer>",
        }),
      }),
      env,
    );
    assert.equal(profileRes.status, 200);

    const html = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.doesNotMatch(html, /<script>alert\("xss"\)<\/script>/);
    assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
    assert.match(html, /Hello &quot;world&quot; &amp; &lt;b&gt;friends&lt;\/b&gt;/);
  });

  it("handles HTML form login redirects and unconfigured ADMIN_PASSWORD gracefully", async () => {
    const unconfiguredEnv = createEnv({ ADMIN_PASSWORD: "" });
    const setupPage = await handleRequest(
      new Request("https://lonk.example/admin"),
      unconfiguredEnv,
    );
    assert.equal(setupPage.status, 200);
    assert.match(await setupPage.text(), /Admin password is not configured yet/);

    const loginUnconfigured = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Origin: "https://lonk.example",
        },
        body: "password=anything",
      }),
      unconfiguredEnv,
    );
    assert.equal(loginUnconfigured.status, 503);

    const env = createEnv();
    const formLogin = await handleRequest(
      new Request("https://lonk.example/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Origin: "https://lonk.example",
        },
        body: "password=hyrule-secret-password",
      }),
      env,
    );
    assert.equal(formLogin.status, 303);
    assert.equal(formLogin.headers.get("Location"), "/admin");
    assert.match(formLogin.headers.get("Set-Cookie") || "", /lonk_session=/);
  });

  it("auto-detects all 26 supported services, custom URLs, and mailto emails", () => {
    const cases: Array<[string, LinkType]> = [
      ["https://www.reddit.com/u/lonk", "reddit"],
      ["https://redd.it/abc123", "reddit"],
      ["https://www.twitch.tv/lonk", "twitch"],
      ["https://twitter.com/lonk", "twitter"],
      ["https://x.com/lonk", "twitter"],
      ["https://www.youtube.com/@lonk", "youtube"],
      ["https://youtu.be/dQw4w9WgXcQ", "youtube"],
      ["https://www.instagram.com/lonk", "instagram"],
      ["https://www.tiktok.com/@lonk", "tiktok"],
      ["https://discord.gg/hyrule", "discord"],
      ["https://discord.com/invite/hyrule", "discord"],
      ["https://github.com/lonk", "github"],
      ["mailto:lonk@example.com", "email"],
      ["mailto:lonk@example.com?subject=Hello", "email"],
      ["lonk@example.com", "email"],
      ["https://bsky.app/profile/lonk.bsky.social", "bluesky"],
      ["https://mastodon.social/@lonk", "mastodon"],
      ["https://mastodon.gamedev.place/@lonk", "mastodon"],
      ["https://hachyderm.io/@lonk", "mastodon"],
      ["https://www.threads.net/@lonk", "threads"],
      ["https://threads.com/@lonk", "threads"],
      ["https://www.facebook.com/lonk", "facebook"],
      ["https://www.linkedin.com/in/lonk", "linkedin"],
      ["https://steamcommunity.com/id/lonk", "steam"],
      ["https://s.team/p/abc", "steam"],
      ["https://kick.com/lonk", "kick"],
      ["https://www.patreon.com/lonk", "patreon"],
      ["https://ko-fi.com/lonk", "kofi"],
      ["https://buymeacoffee.com/lonk", "buymeacoffee"],
      ["https://bmc.link/lonk", "buymeacoffee"],
      ["https://lonk.itch.io/quest", "itchio"],
      ["https://open.spotify.com/artist/123", "spotify"],
      ["https://soundcloud.com/lonk", "soundcloud"],
      ["https://lonk.bandcamp.com/album/ost", "bandcamp"],
      ["https://t.me/lonk", "telegram"],
      ["https://wa.me/15551234567", "whatsapp"],
      ["https://lonk.substack.com", "substack"],
      ["https://my-portfolio.dev", "custom"],
    ];

    for (const [input, expected] of cases) {
      assert.equal(detectLinkType(input), expected, `Expected ${input} -> ${expected}`);
    }

    // Ensure every declared LinkType has a valid SVG icon
    for (const type of LINK_TYPES) {
      const svg = getLinkTypeIcon(type);
      assert.match(svg, /^<svg /);
      assert.match(svg, /<\/svg>$/);
    }
  });

  it("validates and normalizes mailto links and supports server-side auto-detection", async () => {
    assert.equal(sanitizeLinkUrl("hello@lonk.dev"), "mailto:hello@lonk.dev");
    assert.equal(
      sanitizeLinkUrl("MAILTO:hello@lonk.dev?subject=Hi&body=Hey&evil=ignored"),
      "mailto:hello@lonk.dev?subject=Hi&body=Hey",
    );
    assert.equal(sanitizeLinkUrl("mailto:not-an-email"), null);
    assert.equal(sanitizeLinkUrl("mailto:hi@lonk.dev\r\nBcc:evil@x.com"), null);
    assert.equal(sanitizeLinkUrl("javascript:alert(1)"), null);

    const env = createEnv();
    const cookie = await loginAndGetCookie(env);
    const headers = {
      "Content-Type": "application/json",
      Cookie: cookie,
      Origin: "https://lonk.example",
    };

    // Create links using `type: "auto"` (including Instagram + bare email)
    const igRes = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "auto",
          title: "My Photos",
          url: "instagram.com/hero_of_lonk",
        }),
      }),
      env,
    );
    assert.equal(igRes.status, 201);
    const afterIg = (await igRes.json()) as LonkData;
    const igLink = afterIg.links[afterIg.links.length - 1];
    assert.equal(igLink.type, "instagram");
    assert.equal(igLink.url, "https://instagram.com/hero_of_lonk");

    const mailRes = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "auto",
          title: "Contact Me",
          url: "hello@lonk.dev",
        }),
      }),
      env,
    );
    assert.equal(mailRes.status, 201);
    const afterMail = (await mailRes.json()) as LonkData;
    const mailLink = afterMail.links[afterMail.links.length - 1];
    assert.equal(mailLink.type, "email");
    assert.equal(mailLink.url, "mailto:hello@lonk.dev");

    // Verify public page renders mailto: link WITHOUT target="_blank" and Instagram WITH target="_blank"
    const publicHtml = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.match(
      publicHtml,
      /<a class="link-card" data-type="email" href="mailto:hello@lonk\.dev">/,
    );
    assert.match(
      publicHtml,
      /<a class="link-card" data-type="instagram" href="https:\/\/instagram\.com\/hero_of_lonk" target="_blank" rel="noopener noreferrer">/,
    );
  });

  it("supports link groups with optional headings, reordering, hiding, and non-destructive deletion", async () => {
    const env = createEnv();
    const cookie = await loginAndGetCookie(env);
    const headers = {
      "Content-Type": "application/json",
      Cookie: cookie,
      Origin: "https://lonk.example",
    };

    // Start clean
    await handleRequest(
      new Request("https://lonk.example/api/admin/import", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          profile: {
            name: "Lonk",
            bio: "",
            avatarUrl: "",
            defaultTheme: "dark",
            footerText: "",
          },
          links: [
            { type: "twitch", title: "Twitch", url: "https://twitch.tv/lonk" },
            { type: "reddit", title: "Reddit", url: "https://reddit.com/u/lonk" },
          ],
        }),
      }),
      env,
    );

    // Create a group WITH a heading ("Support Ukraine")
    const g1Res = await handleRequest(
      new Request("https://lonk.example/api/admin/groups", {
        method: "POST",
        headers,
        body: JSON.stringify({ title: "Support Ukraine" }),
      }),
      env,
    );
    assert.equal(g1Res.status, 201);
    let state = (await g1Res.json()) as LonkData;
    assert.equal(state.groups.length, 1);
    const g1 = state.groups[0];
    assert.equal(g1.title, "Support Ukraine");

    // Create a group WITHOUT a heading (untitled spacing-only group) + an empty group
    const g2Res = await handleRequest(
      new Request("https://lonk.example/api/admin/groups", {
        method: "POST",
        headers,
        body: JSON.stringify({ title: "   " }),
      }),
      env,
    );
    assert.equal(g2Res.status, 201);
    state = (await g2Res.json()) as LonkData;
    const g2 = state.groups[1];
    assert.equal(g2.title, undefined);

    const gEmptyRes = await handleRequest(
      new Request("https://lonk.example/api/admin/groups", {
        method: "POST",
        headers,
        body: JSON.stringify({ title: "Empty Section" }),
      }),
      env,
    );
    assert.equal(gEmptyRes.status, 201);

    // Reject link assigned to unknown groupId
    const badGroupLink = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "custom",
          title: "Bad",
          url: "https://example.com",
          groupId: "does-not-exist",
        }),
      }),
      env,
    );
    assert.equal(badGroupLink.status, 400);

    // Add links to g1 and g2
    await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "custom",
          title: "Help people evacuate",
          url: "https://example.org/evacuate",
          groupId: g1.id,
        }),
      }),
      env,
    );
    await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "custom",
          title: "Come Back Alive foundation",
          url: "https://savelife.in.ua/en/",
          groupId: g1.id,
        }),
      }),
      env,
    );
    const l3Res = await handleRequest(
      new Request("https://lonk.example/api/admin/links", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "email",
          title: "Direct Email",
          url: "mailto:hi@lonk.dev",
          groupId: g2.id,
        }),
      }),
      env,
    );
    state = (await l3Res.json()) as LonkData;

    // Verify public page rendering:
    // - Ungrouped links first (no h2)
    // - "Support Ukraine" heading rendered for g1
    // - Untitled g2 rendered as its own .link-group WITHOUT an h2
    // - Empty group ("Empty Section") omitted completely
    const html1 = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.match(html1, /<h2 class="link-group-title">Support Ukraine<\/h2>/);
    assert.doesNotMatch(html1, /Empty Section/);
    const groupMatches = html1.match(/<section class="link-group/g) || [];
    assert.equal(groupMatches.length, 3);
    const headingMatches = html1.match(/<h2 class="link-group-title">/g) || [];
    assert.equal(headingMatches.length, 1);
    assert.ok(html1.indexOf("Support Ukraine") < html1.indexOf("Direct Email"));

    // Reorder groups: put untitled g2 before g1
    const reorderRes = await handleRequest(
      new Request("https://lonk.example/api/admin/groups/reorder", {
        method: "PUT",
        headers,
        body: JSON.stringify({ ids: [g2.id, g1.id] }),
      }),
      env,
    );
    assert.equal(reorderRes.status, 200);
    const html2 = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.ok(html2.indexOf("Direct Email") < html2.indexOf("Support Ukraine"));

    // Hide g1 -> hides both its heading and its links on the public page
    await handleRequest(
      new Request(`https://lonk.example/api/admin/groups/${g1.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ title: g1.title, enabled: false }),
      }),
      env,
    );
    const htmlHidden = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.doesNotMatch(htmlHidden, /Support Ukraine/);
    assert.doesNotMatch(htmlHidden, /Come Back Alive foundation/);

    // Delete g1 -> links inside g1 are preserved and moved to ungrouped (visible again!)
    const delGroupRes = await handleRequest(
      new Request(`https://lonk.example/api/admin/groups/${g1.id}`, {
        method: "DELETE",
        headers,
      }),
      env,
    );
    assert.equal(delGroupRes.status, 200);
    state = (await delGroupRes.json()) as LonkData;
    const rescued = state.links.find((l) => l.title === "Come Back Alive foundation");
    assert.ok(rescued);
    assert.equal(rescued.groupId, undefined);

    const htmlAfterDel = await (
      await handleRequest(new Request("https://lonk.example/"), env)
    ).text();
    assert.match(htmlAfterDel, /Come Back Alive foundation/);
  });
});
