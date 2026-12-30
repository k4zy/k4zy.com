import assert from "node:assert/strict";
import { readdir, readFile, writeFile } from "node:fs/promises";

const redirects = ["/index.html / 308"];
const posts = (await readdir("dist/blog")).filter(name => name.endsWith(".html")).sort();
assert(posts.length, "Missing blog pages");

for (const file of ["index.html", "404.html", ...posts.map(name => "blog/" + name)]) {
  const path = "dist/" + file;
  const html = await readFile(path, "utf8");
  assert.doesNotMatch(html, /googletagmanager\.com|gtag-init|google-analytics\.com/i, file);
  if (file === "404.html") continue; // No metadata template on this page.

  const route = file === "index.html" ? "/" : "/" + file.slice(0, -5);
  if (route !== "/") {
    assert.match(route, /^\/blog\/\d{4}-\d{2}-\d{2}$/);
    redirects.push(`${route}.html ${route} 308`, `${route}/ ${route} 308`);
  }

  const url = "https://www.k4zy.com" + route;
  assert(html.includes(`<link rel="canonical" href="${url}"`), file);
  assert(html.includes(`<meta property="og:url" content="${url}"`), file);
  const robots = '<meta name="robots" content="index, follow"';
  assert(html.includes(robots), file);
  await writeFile(path, html.replace(robots, '<meta name="robots" content="noindex, nofollow"'));
}

async function writeRules(name, rules) {
  const path = "dist/" + name;
  await writeFile(path, rules, { flag: "wx" });
  assert.equal(await readFile(path, "utf8"), rules);
}

await writeRules("_redirects", redirects.join("\n") + "\n");
await writeRules("_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n");
