import { getCollection } from "astro:content";
import { markdownToHtml } from "./markdown";

export type Cover = { url: string; alt: string; author?: string; authorUrl?: string; sourceUrl?: string };

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  keyword: string;
  date: string;
  updated: string;
  readingMinutes: number;
  cover: Cover | null;
  html: string;
};

export async function getPosts(): Promise<BlogPost[]> {
  const entries = await getCollection("blog");
  return entries
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(({ id, data, body = "" }) => ({
      slug: id,
      title: data.title,
      description: data.description,
      keyword: data.keyword,
      date: data.date,
      updated: data.updated || data.date,
      readingMinutes: Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200)),
      cover: data.cover
        ? { url: data.cover, alt: data.cover_alt || data.title, author: data.cover_author, authorUrl: data.cover_author_url, sourceUrl: data.cover_source_url }
        : null,
      html: markdownToHtml(body.trim()),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export const shareSrc = (url: string) => `${url}&w=1200&h=630&q=75&fm=jpg&fit=crop`;

export const coverSrc = (url: string, width: number) => `${url}&w=${width}&q=75&auto=format&fit=crop&ar=16:9`;

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
