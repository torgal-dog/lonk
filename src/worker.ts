import {
  buildLogoutCookieHeader,
  buildSessionCookieHeader,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  isAuthenticated,
  isPasswordConfigured,
  isSameOriginRequest,
  recordFailedLogin,
  verifyPassword,
} from "./auth.ts";
import { LONK_FAVICON_SVG } from "./icons.ts";
import {
  loadLonkData,
  saveLonkData,
  validateGroupInput,
  validateImportData,
  validateLinkInput,
  validateProfileInput,
} from "./storage.ts";
import type { Env, LonkGroup, LonkLink } from "./types.ts";
import { renderAdminPage } from "./views/admin.ts";
import { renderPageShell, renderThemeToggleButton } from "./views/layout.ts";
import { renderLoginPage } from "./views/login.ts";
import { renderPublicPage } from "./views/public.ts";

const MAX_LINKS = 100;
const MAX_GROUPS = 30;

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' https: http: data:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

function htmlResponse(
  html: string,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function jsonResponse(
  payload: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

async function readJsonBody(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function ensureKvBound(env: Env): Response | null {
  if (!env.LONK_KV) {
    return jsonResponse(
      {
        error:
          "LONK_KV namespace is not bound. Check your wrangler.toml or Cloudflare Dashboard KV bindings.",
      },
      500,
    );
  }
  return null;
}

export async function handleRequest(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  // Static favicon
  if (path === "/favicon.svg" && (method === "GET" || method === "HEAD")) {
    return new Response(method === "HEAD" ? null : LONK_FAVICON_SVG, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // Health check
  if (path === "/health" && method === "GET") {
    return jsonResponse({ ok: true, service: "lonk" });
  }

  // Public LinkStack page
  if (path === "/" && (method === "GET" || method === "HEAD")) {
    const data = await loadLonkData(env);
    const html = renderPublicPage(data);
    return htmlResponse(method === "HEAD" ? "" : html, 200, {
      "Cache-Control": "no-cache",
    });
  }

  // Admin page (Login or Dashboard)
  if (path === "/admin" && method === "GET") {
    const data = await loadLonkData(env);
    const authed = await isAuthenticated(request, env);
    if (!authed) {
      return htmlResponse(
        renderLoginPage({
          siteName: data.profile.name,
          defaultTheme: data.profile.defaultTheme,
          passwordConfigured: isPasswordConfigured(env),
        }),
        200,
        { "Cache-Control": "no-store" },
      );
    }
    return htmlResponse(renderAdminPage(data), 200, {
      "Cache-Control": "no-store",
    });
  }

  // Admin Login
  if (path === "/admin/login" && method === "POST") {
    if (!isSameOriginRequest(request, url)) {
      return jsonResponse({ error: "Cross-origin login rejected." }, 403);
    }

    const data = await loadLonkData(env);
    const wantsJson =
      request.headers.get("Accept")?.includes("application/json") ||
      request.headers.get("Content-Type")?.includes("application/json");

    const respondError = (message: string, status: number): Response => {
      if (wantsJson) {
        return jsonResponse({ error: message }, status);
      }
      return htmlResponse(
        renderLoginPage({
          siteName: data.profile.name,
          defaultTheme: data.profile.defaultTheme,
          passwordConfigured: isPasswordConfigured(env),
          errorMessage: message,
        }),
        status,
        { "Cache-Control": "no-store" },
      );
    };

    if (!isPasswordConfigured(env)) {
      return respondError(
        "Admin password is not configured on this Worker yet.",
        503,
      );
    }

    const rate = await checkLoginRateLimit(request, env);
    if (!rate.allowed) {
      return respondError(
        "Too many failed login attempts. Please wait 15 minutes and try again.",
        429,
      );
    }

    let password = "";
    const contentType = request.headers.get("Content-Type") || "";
    if (contentType.includes("application/json")) {
      const body = (await readJsonBody(request)) as { password?: unknown } | null;
      password = typeof body?.password === "string" ? body.password : "";
    } else {
      try {
        const form = await request.formData();
        const raw = form.get("password");
        password = typeof raw === "string" ? raw : "";
      } catch {
        return respondError("Invalid form submission.", 400);
      }
    }

    const valid = await verifyPassword(password, env.ADMIN_PASSWORD!);
    if (!valid) {
      await recordFailedLogin(request, env);
      return respondError("Incorrect password. Please try again.", 401);
    }

    await clearFailedLogins(request, env);
    const token = await createSessionToken(env);
    const cookie = buildSessionCookieHeader(token, url);

    if (wantsJson) {
      return jsonResponse({ ok: true }, 200, { "Set-Cookie": cookie });
    }

    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin",
        "Set-Cookie": cookie,
        "Cache-Control": "no-store",
        ...SECURITY_HEADERS,
      },
    });
  }

  // Admin Logout
  if (path === "/admin/logout" && method === "POST") {
    if (!isSameOriginRequest(request, url)) {
      return jsonResponse({ error: "Cross-origin logout rejected." }, 403);
    }
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin",
        "Set-Cookie": buildLogoutCookieHeader(url),
        "Cache-Control": "no-store",
        ...SECURITY_HEADERS,
      },
    });
  }

  // Protected Admin JSON API
  if (path.startsWith("/api/admin/")) {
    if (!(await isAuthenticated(request, env))) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }
    if (method !== "GET" && method !== "HEAD" && !isSameOriginRequest(request, url)) {
      return jsonResponse({ error: "Cross-origin request rejected." }, 403);
    }

    // GET /api/admin/data
    if (path === "/api/admin/data" && method === "GET") {
      const data = await loadLonkData(env);
      return jsonResponse(data);
    }

    // All write endpoints require KV binding
    const kvError = ensureKvBound(env);
    if (kvError) return kvError;

    // PUT /api/admin/profile
    if (path === "/api/admin/profile" && method === "PUT") {
      const body = await readJsonBody(request);
      const validated = validateProfileInput(body);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400);
      }
      const data = await loadLonkData(env);
      const saved = await saveLonkData(env, {
        ...data,
        profile: validated.value,
      });
      return jsonResponse(saved);
    }

    // POST /api/admin/groups
    if (path === "/api/admin/groups" && method === "POST") {
      const body = await readJsonBody(request);
      const validated = validateGroupInput(body);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400);
      }
      const data = await loadLonkData(env);
      if (data.groups.length >= MAX_GROUPS) {
        return jsonResponse(
          { error: `Maximum of ${MAX_GROUPS} groups reached.` },
          400,
        );
      }
      const newGroup: LonkGroup = {
        id: crypto.randomUUID(),
        ...validated.value,
        order: data.groups.length,
      };
      const saved = await saveLonkData(env, {
        ...data,
        groups: [...data.groups, newGroup],
      });
      return jsonResponse(saved, 201);
    }

    // PUT /api/admin/groups/reorder
    if (path === "/api/admin/groups/reorder" && method === "PUT") {
      const body = (await readJsonBody(request)) as { ids?: unknown } | null;
      if (!body || !Array.isArray(body.ids)) {
        return jsonResponse({ error: "Expected { ids: string[] }." }, 400);
      }
      const data = await loadLonkData(env);
      const byId = new Map(data.groups.map((g) => [g.id, g]));
      const reordered: LonkGroup[] = [];
      const seen = new Set<string>();
      for (const rawId of body.ids) {
        if (typeof rawId !== "string" || seen.has(rawId)) continue;
        const found = byId.get(rawId);
        if (found) {
          seen.add(rawId);
          reordered.push(found);
        }
      }
      for (const group of data.groups) {
        if (!seen.has(group.id)) {
          reordered.push(group);
        }
      }
      const saved = await saveLonkData(env, {
        ...data,
        groups: reordered.map((group, idx) => ({ ...group, order: idx })),
      });
      return jsonResponse(saved);
    }

    // PUT or DELETE /api/admin/groups/:id
    if (path.startsWith("/api/admin/groups/")) {
      const groupId = decodeURIComponent(path.slice("/api/admin/groups/".length));
      if (!groupId || groupId.includes("/")) {
        return jsonResponse({ error: "Invalid group ID." }, 400);
      }
      const data = await loadLonkData(env);
      const idx = data.groups.findIndex((g) => g.id === groupId);
      if (idx === -1) {
        return jsonResponse({ error: "Group not found." }, 404);
      }

      if (method === "PUT") {
        const body = await readJsonBody(request);
        const validated = validateGroupInput(body);
        if (!validated.ok) {
          return jsonResponse({ error: validated.error }, 400);
        }
        const updatedGroups = [...data.groups];
        updatedGroups[idx] = {
          ...updatedGroups[idx],
          ...validated.value,
        };
        const saved = await saveLonkData(env, {
          ...data,
          groups: updatedGroups,
        });
        return jsonResponse(saved);
      }

      if (method === "DELETE") {
        const updatedGroups = data.groups.filter((g) => g.id !== groupId);
        const updatedLinks = data.links.map((l) =>
          l.groupId === groupId ? { ...l, groupId: undefined } : l,
        );
        const saved = await saveLonkData(env, {
          ...data,
          groups: updatedGroups,
          links: updatedLinks,
        });
        return jsonResponse(saved);
      }
    }

    // POST /api/admin/links
    if (path === "/api/admin/links" && method === "POST") {
      const body = await readJsonBody(request);
      const data = await loadLonkData(env);
      const validGroupIds = new Set(data.groups.map((g) => g.id));
      const validated = validateLinkInput(body, validGroupIds);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400);
      }
      if (data.links.length >= MAX_LINKS) {
        return jsonResponse(
          { error: `Maximum of ${MAX_LINKS} links reached.` },
          400,
        );
      }
      const { groupIdProvided: _ignored, ...linkFields } = validated.value;
      const newLink: LonkLink = {
        id: crypto.randomUUID(),
        ...linkFields,
        order: data.links.length,
      };
      const saved = await saveLonkData(env, {
        ...data,
        links: [...data.links, newLink],
      });
      return jsonResponse(saved, 201);
    }

    // PUT /api/admin/links/reorder
    if (path === "/api/admin/links/reorder" && method === "PUT") {
      const body = (await readJsonBody(request)) as { ids?: unknown } | null;
      if (!body || !Array.isArray(body.ids)) {
        return jsonResponse({ error: "Expected { ids: string[] }." }, 400);
      }
      const data = await loadLonkData(env);
      const byId = new Map(data.links.map((l) => [l.id, l]));
      const reordered: LonkLink[] = [];
      const seen = new Set<string>();
      for (const rawId of body.ids) {
        if (typeof rawId !== "string" || seen.has(rawId)) continue;
        const found = byId.get(rawId);
        if (found) {
          seen.add(rawId);
          reordered.push(found);
        }
      }
      // Preserve any existing links not included in ids at the end
      for (const link of data.links) {
        if (!seen.has(link.id)) {
          reordered.push(link);
        }
      }
      const saved = await saveLonkData(env, {
        ...data,
        links: reordered.map((link, idx) => ({ ...link, order: idx })),
      });
      return jsonResponse(saved);
    }

    // PUT or DELETE /api/admin/links/:id
    if (path.startsWith("/api/admin/links/")) {
      const linkId = decodeURIComponent(path.slice("/api/admin/links/".length));
      if (!linkId || linkId.includes("/")) {
        return jsonResponse({ error: "Invalid link ID." }, 400);
      }
      const data = await loadLonkData(env);
      const idx = data.links.findIndex((l) => l.id === linkId);
      if (idx === -1) {
        return jsonResponse({ error: "Link not found." }, 404);
      }

      if (method === "PUT") {
        const body = await readJsonBody(request);
        const validGroupIds = new Set(data.groups.map((g) => g.id));
        const validated = validateLinkInput(body, validGroupIds);
        if (!validated.ok) {
          return jsonResponse({ error: validated.error }, 400);
        }
        const { groupIdProvided, ...linkFields } = validated.value;
        const updatedLinks = [...data.links];
        updatedLinks[idx] = {
          ...updatedLinks[idx],
          ...linkFields,
          groupId: groupIdProvided ? linkFields.groupId : updatedLinks[idx].groupId,
        };
        const saved = await saveLonkData(env, {
          ...data,
          links: updatedLinks,
        });
        return jsonResponse(saved);
      }

      if (method === "DELETE") {
        const updatedLinks = data.links.filter((l) => l.id !== linkId);
        const saved = await saveLonkData(env, {
          ...data,
          links: updatedLinks,
        });
        return jsonResponse(saved);
      }
    }

    // PUT /api/admin/import
    if (path === "/api/admin/import" && method === "PUT") {
      const body = await readJsonBody(request);
      const validated = validateImportData(body);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400);
      }
      const saved = await saveLonkData(env, validated.value);
      return jsonResponse(saved);
    }

    return jsonResponse({ error: "Endpoint not found." }, 404);
  }

  // Not found
  if (path.startsWith("/api/")) {
    return jsonResponse({ error: "Not found." }, 404);
  }

  return htmlResponse(
    renderPageShell({
      title: "404 — Not Found",
      defaultTheme: "system",
      bodyHtml: `${renderThemeToggleButton("icon-btn--bordered theme-fab")}
      <main class="center-page">
        <div class="notfound">
          <p class="notfound-code">404</p>
          <h1 class="notfound-title">Page not found</h1>
          <p class="notfound-desc">The page you’re looking for doesn’t exist or has been moved.</p>
          <a class="btn btn-secondary" href="/">Go to homepage</a>
        </div>
      </main>`,
    }),
    404,
  );
}
