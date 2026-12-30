import fs from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

export type Post = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  content: string;
};

export function getAllPosts(): Post[] {
  return fs.readdirSync("content", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name: slug }) => {
      const { data, content } = matter.read(join("content", slug, "index.md"));
      const { title, date, tags } = data;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(slug) || typeof title !== "string" ||
          typeof date !== "string" || !/^\d{8}$/.test(date) ||
          !Array.isArray(tags) || tags.some(tag => typeof tag !== "string")) {
        throw new Error(`Invalid post: ${slug}`);
      }
      return { slug, title, date, tags, content };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
