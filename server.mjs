import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = __dirname;
const STATE_FILE = path.join(ROOT_DIR, "progress.json");
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function getLanIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readRequestBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("BODY_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleApiState(req, res) {
  if (req.method === "GET") {
    try {
      const raw = await fs.readFile(STATE_FILE, "utf8");
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(raw);
    } catch (err) {
      if (err.code === "ENOENT") {
        res.writeHead(204, { "Cache-Control": "no-store" });
        res.end();
        return;
      }
      sendJson(res, 500, { error: "Failed to read state" });
    }
    return;
  }

  if (req.method === "PUT") {
    try {
      const raw = await readRequestBody(req, MAX_BODY_BYTES);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        sendJson(res, 400, { error: "Invalid state object" });
        return;
      }
      const formatted = JSON.stringify(parsed, null, 2);
      const tmpPath = `${STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, formatted, "utf8");
      await fs.rename(tmpPath, STATE_FILE);
      sendJson(res, 200, { ok: true, updatedAt: parsed.updatedAt || null });
    } catch (err) {
      if (err.message === "BODY_TOO_LARGE") {
        sendJson(res, 413, { error: "Payload too large" });
        return;
      }
      if (err instanceof SyntaxError) {
        sendJson(res, 400, { error: "Invalid JSON" });
        return;
      }
      sendJson(res, 500, { error: "Failed to save state" });
    }
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
}

async function handleStatic(req, res, pathname) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  let decoded;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  const relPath = decoded.replace(/^\/+/, "");
  const resolved = path.resolve(ROOT_DIR, relPath);

  if (resolved !== ROOT_DIR && !resolved.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  // Never serve progress.json directly as static or hidden files
  const base = path.basename(resolved);
  if (base.startsWith(".") || base === "progress.json" || base === "server.mjs") {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const data = await fs.readFile(resolved);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    });
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(data);
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/api/state") {
      await handleApiState(req, res);
      return;
    }
    await handleStatic(req, res, url.pathname);
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain) {
  const port = Number(process.env.PORT) || 8787;
  const server = createAppServer();
  server.listen(port, "0.0.0.0", () => {
    console.log("");
    console.log("  RCM Music Quest server is running!");
    console.log(`  - On this Mac:   http://localhost:${port}`);
    const ips = getLanIPs();
    for (const ip of ips) {
      console.log(`  - On your iPad:  http://${ip}:${port}`);
    }
    console.log("");
    console.log("  Tip: Open on iPad Safari -> Share -> Add to Home Screen.");
    console.log("  Press Ctrl+C to stop.");
    console.log("");
  });
}
