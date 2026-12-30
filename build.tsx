import fs from "node:fs/promises";
import dayjs from "dayjs";
import { Hono } from "hono";
import { html, raw } from "hono/html";
import { ssgParams, toSSG } from "hono/ssg";
import { HeadTemplate } from "./components/HeadTemplate.js";
import { Layout } from "./components/Layout.js";
import { getAllPosts } from "./libs/contentResolver.js";
import { markdownToHtml, markdownToText } from "./libs/markdownToHtml.js";

const app = new Hono();
const posts = new Map(getAllPosts().map(post => [post.slug, post]));
const document = (page: ReturnType<typeof Layout>) => html`<!DOCTYPE html>${page}`;

app.get("/", c => c.html(document(
  <Layout head={<HeadTemplate path="/" />}>
    <main>
      {Array.from(posts.values(), post => (
        <section class="post">
          <a class="postLink" href={`/blog/${post.slug}`}>{post.title}</a>
          <time datetime={post.date} title={post.date}>
            {dayjs(post.date).format("MMM D, YYYY")}
          </time>
        </section>
      ))}
    </main>
  </Layout>
)));

app.get(
  "/blog/:slug",
  ssgParams(async () => Array.from(posts.keys(), slug => ({ slug }))),
  async c => {
    const post = posts.get(c.req.param("slug"));
    if (!post) return c.notFound();
    const summary = (await markdownToText(post.content)).slice(0, 80);
    // Only trusted, repository-authored Markdown may contain raw HTML.
    const body = raw(await markdownToHtml(post.content));
    return c.html(document(
      <Layout head={<HeadTemplate path={c.req.path} title={post.title} summary={summary} />}>
        <main>
          <article>
            <h1 class="blogTitle">{post.title}</h1>
            <ul id="tags">
              {post.tags.map(tag => <li class="tag">{tag}</li>)}
            </ul>
            <time>{dayjs(post.date).format("MMM D, YYYY")}</time>
            <section><div>{body}</div></section>
          </article>
        </main>
      </Layout>
    ));
  }
);

app.get("/404", c => c.html(document(
  <Layout>
    <main class="main"><p>ページがありません。</p></main>
  </Layout>
)));

await fs.rm("dist", { recursive: true, force: true });
const result = await toSSG(app, fs, { dir: "dist" });
if (!result.success) throw new Error("Static generation failed", { cause: result.error });
for (const path of ["index", "404", ...Array.from(posts.keys(), slug => `blog/${slug}`)]) {
  await fs.access(`dist/${path}.html`);
}
await fs.cp("public", "dist", { recursive: true });
await fs.copyFile("styles/globals.css", "dist/globals.css");
await fs.copyFile("node_modules/highlight.js/styles/a11y-dark.css", "dist/a11y-dark.css");
