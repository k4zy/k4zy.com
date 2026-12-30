import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

const files = new Map();
for (const file of await readdir("dist", { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const path = file.parentPath.slice("dist".length).replaceAll("\\", "/") + "/" + file.name;
  files.set(path === "/index.html" ? "/" : path.replace(/\.html$/, ""), path);
}

createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  const clean = path === "/index.html" ? "/" : path.replace(/\/$/, "").replace(/\.html$/, "") || "/";
  const file = files.get(clean);
  if (file && clean !== path) {
    res.writeHead(308, { Location: clean }).end();
    return;
  }
  const target = file ?? "/404.html";
  try {
    const body = await readFile("dist" + target);
    res.writeHead(file ? 200 : 404, {
      "Content-Type": types[extname(target)] ?? "application/octet-stream",
    }).end(body);
  } catch {
    res.writeHead(500).end();
  }
}).listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));
