import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { defineCollection } from "astro:content";
import type { Loader } from "astro/loaders";
import { z } from "astro/zod";

const SOURCE = resolve("blog-src");

// Not YAML: hand-written titles may contain ": " without quotes.
function parseFile(file: string) {
  const raw = readFileSync(join(SOURCE, file), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`blog-src/${file}: missing front matter`);
  const data = Object.fromEntries(
    match[1]
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const at = line.indexOf(":");
        return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1")];
      }),
  );
  return { raw, data, body: match[2] };
}

const blogLoader: Loader = {
  name: "blog-src",
  async load({ store, parseData, generateDigest, watcher }) {
    const sync = async () => {
      store.clear();
      for (const file of readdirSync(SOURCE).filter((name) => name.endsWith(".md")).sort()) {
        const id = file.replace(/\.md$/, "");
        const { raw, data, body } = parseFile(file);
        if (/^#\s/m.test(body)) throw new Error(`blog-src/${file}: the page title is the only H1; start sections at ##`);
        store.set({ id, data: await parseData({ id, data, filePath: `blog-src/${file}` }), body, digest: generateDigest(raw) });
      }
    };
    await sync();
    watcher?.add(SOURCE);
    watcher?.on("all", (_event, path) => {
      if (path.startsWith(SOURCE) && path.endsWith(".md")) void sync();
    });
  },
};

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD");

const blog = defineCollection({
  loader: blogLoader,
  schema: z
    .object({
      title: z.string().min(1, "front matter needs title"),
      description: z.string().min(1, "front matter needs description").max(155, "description exceeds 155 characters"),
      date,
      keyword: z.string().min(1, "front matter needs keyword"),
      updated: date.optional(),
      cover: z.string().optional(),
      cover_alt: z.string().optional(),
      cover_author: z.string().optional(),
      cover_author_url: z.string().optional(),
      cover_source_url: z.string().optional(),
      cover_query: z.string().optional(),
    })
    .refine((data) => `${data.title} | Bizzagi`.length <= 60, { message: 'title + " | Bizzagi" exceeds 60 characters' })
    .refine((data) => !data.cover || (data.cover.startsWith("https://images.unsplash.com/") && data.cover_author && data.cover_author_url && data.cover_source_url), {
      message: "cover must be an images.unsplash.com URL with cover_author, cover_author_url and cover_source_url",
    }),
});

export const collections = { blog };
