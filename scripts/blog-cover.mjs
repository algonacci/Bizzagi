// Picks an Unsplash cover photo for every article whose front matter has
// `cover_query` but no `cover` yet, and writes the photo URL and credit back into
// the Markdown file. Run it while writing, not during the build, so the API key
// never has to live in Vercel:
//
//   UNSPLASH_ACCESS_KEY=... UNSPLASH_APP_NAME=... node scripts/blog-cover.mjs
//   (or put both in ../.env.unsplash, one level above the repo)
//
// Unsplash API guidelines this follows: images are hotlinked from images.unsplash.com,
// the download endpoint is pinged when a photo is chosen, and every photo is
// credited to its photographer with UTM links (rendered by src/pages/blog/[slug].astro).
// To pick a different photo, delete the cover_* lines and change cover_query.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "blog-src");
const envFile = join(ROOT, "..", ".env.unsplash");
if (existsSync(envFile)) for (const line of readFileSync(envFile, "utf8").split("\n")) {
  const at = line.indexOf("=");
  if (at > 0 && !process.env[line.slice(0, at)]) process.env[line.slice(0, at)] = line.slice(at + 1).trim();
}
const KEY = process.env.UNSPLASH_ACCESS_KEY;
const APP = process.env.UNSPLASH_APP_NAME || "blog";
if (!KEY) throw new Error("Set UNSPLASH_ACCESS_KEY (or create ../.env.unsplash)");

const api = async (url) => {
  const response = await fetch(url, { headers: { Authorization: `Client-ID ${KEY}`, "Accept-Version": "v1" } });
  if (!response.ok) throw new Error(`Unsplash ${response.status} for ${url}`);
  return response.json();
};
const utm = (url) => `${url}${url.includes("?") ? "&" : "?"}utm_source=${encodeURIComponent(APP)}&utm_medium=referral`;
const quote = (text) => `"${text.replace(/"/g, "'").replace(/\s+/g, " ").trim()}"`;

for (const file of readdirSync(SOURCE).filter((name) => name.endsWith(".md")).sort()) {
  const path = join(SOURCE, file);
  const raw = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match || /^cover:/m.test(match[1])) continue;
  const query = match[1].match(/^cover_query:\s*(.+)$/m)?.[1].replace(/^"(.*)"$/, "$1");
  if (!query) { console.log(`${file}: no cover_query, skipped`); continue; }
  const { results } = await api(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high&per_page=10`);
  const photo = results.find((item) => item.width >= 1600) ?? results[0];
  if (!photo) { console.log(`${file}: nothing found for "${query}"`); continue; }
  await api(photo.links.download_location);
  const alt = photo.alt_description || photo.description || query;
  const fields = [
    `cover: ${photo.urls.raw}`,
    `cover_alt: ${quote(alt.charAt(0).toUpperCase() + alt.slice(1))}`,
    `cover_author: ${quote(photo.user.name)}`,
    `cover_author_url: ${utm(photo.user.links.html)}`,
    `cover_source_url: ${utm("https://unsplash.com")}`,
  ];
  writeFileSync(path, raw.replace(match[0], `---\n${match[1]}\n${fields.join("\n")}\n---\n`));
  console.log(`${file}: ${photo.user.name} — ${alt}`);
}
