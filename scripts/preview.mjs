// Serves the static export in ./out the way GitHub Pages does, under BASE_PATH.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const base = process.env.BASE_PATH ?? "";
const port = Number(process.env.PORT ?? 4173);
const root = join(import.meta.dirname, "../out");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".json": "application/json" };

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const send = async (file, status = 200) => {
    const body = await readFile(file);
    res.writeHead(status, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  };
  if (path === base && base) return res.writeHead(301, { location: `${base}/` }).end();
  const inside = normalize(path.slice(base.length)).replace(/^(\.\.[/\\])+/, "");
  try {
    if (!path.startsWith(base)) throw new Error("outside the base path");
    await send(join(root, inside.endsWith("/") ? `${inside}index.html` : inside));
  } catch {
    await send(join(root, "404.html"), 404).catch(() => res.writeHead(404).end());
  }
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
