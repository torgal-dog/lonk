#!/usr/bin/env node
/**
 * Zero-dependency local preview server for Lonk (requires Node 22.6+ / Node 25).
 * Stores KV data in `.lonk-local-data.json` so you can preview & test Lonk immediately
 * without installing Wrangler or connecting to Cloudflare.
 *
 * Usage:
 *   ADMIN_PASSWORD=secret node scripts/dev-local.mjs
 *   PORT=8787 ADMIN_PASSWORD=secret npm run dev:local
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleRequest } from "../src/worker.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const dbPath = path.join(rootDir, ".lonk-local-data.json");

function loadDevVars() {
  const varsPath = path.join(rootDir, ".dev.vars");
  const out = {};
  if (!fs.existsSync(varsPath)) return out;
  const lines = fs.readFileSync(varsPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function createFileKV(filePath) {
  const readStore = () => {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch {
      return {};
    }
  };
  const writeStore = (store) => {
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), "utf8");
  };

  return {
    async get(key) {
      const store = readStore();
      const entry = store[key];
      if (!entry) return null;
      if (entry.exp && Date.now() > entry.exp) {
        delete store[key];
        writeStore(store);
        return null;
      }
      return typeof entry.value === "string" ? entry.value : null;
    },
    async put(key, value, options) {
      const store = readStore();
      store[key] = {
        value,
        exp: options?.expirationTtl
          ? Date.now() + options.expirationTtl * 1000
          : null,
      };
      writeStore(store);
    },
    async delete(key) {
      const store = readStore();
      delete store[key];
      writeStore(store);
    },
  };
}

const fileVars = loadDevVars();
const env = {
  LONK_KV: createFileKV(dbPath),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || fileVars.ADMIN_PASSWORD || "lonk",
  SESSION_SECRET: process.env.SESSION_SECRET || fileVars.SESSION_SECRET,
  SITE_TITLE: process.env.SITE_TITLE || fileVars.SITE_TITLE || "Lonk",
};

const port = Number(process.env.PORT || 8787);

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${port}`;
    const url = `http://${host}${req.url || "/"}`;

    const chunks = [];
    if (req.method !== "GET" && req.method !== "HEAD") {
      for await (const chunk of req) {
        chunks.push(chunk);
      }
    }

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else if (v !== undefined) {
        headers.set(k, v);
      }
    }

    const webReq = new Request(url, {
      method: req.method,
      headers,
      body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
    });

    const webRes = await handleRequest(webReq, env);

    res.statusCode = webRes.status;
    webRes.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const setCookies =
      typeof webRes.headers.getSetCookie === "function"
        ? webRes.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      res.setHeader("Set-Cookie", setCookies);
    }

    const body = Buffer.from(await webRes.arrayBuffer());
    res.end(body);
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain");
    res.end("Internal Server Error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`\n  Lonk local preview running at: http://127.0.0.1:${port}`);
  console.log(`  Admin panel:                   http://127.0.0.1:${port}/admin`);
  console.log(
    `  Admin password:                ${process.env.ADMIN_PASSWORD || fileVars.ADMIN_PASSWORD ? "(from env / .dev.vars)" : '"lonk" (default for local preview)'}\n`,
  );
});
