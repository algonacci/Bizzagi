import type { APIRoute } from "astro";
import { TERMS_UPDATED, catalogs } from "@/lib/catalog";
import { getPosts } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { PRIVACY_UPDATED } from "@/data/privacy";
import { GEO_AGENCY_UPDATED } from "@/data/geo-agency";

export const GET: APIRoute = async () => {
  const { meta, services } = catalogs.id;
  const lastUpdated = meta.lastUpdated;
  const posts = (await getPosts())
    .map((post) => ({ slug: post.slug, updated: post.updated }))
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.slug.localeCompare(b.slug));
  const latestDate = [lastUpdated, posts[0]?.updated].filter(Boolean).sort().reverse()[0];

  const url = (loc: string, lastmod: string, changefreq: string, priority: string, alternates = "") =>
    `    <url>\n        <loc>${loc}</loc>\n${alternates}        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`;

  const bilingual = (idPath: string, enPath: string, changefreq: string, priority: string, lastmod = lastUpdated, enLastmod = lastmod) => {
    const idUrl = `${SITE}${idPath}`;
    const enUrl = `${SITE}${enPath}`;
    const alternates =
      [
        `        <xhtml:link rel="alternate" hreflang="id" href="${idUrl}" />`,
        `        <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
        `        <xhtml:link rel="alternate" hreflang="x-default" href="${idUrl}" />`,
      ].join("\n") + "\n";
    return [url(idUrl, lastmod, changefreq, priority, alternates), url(enUrl, enLastmod, changefreq, priority, alternates)].join("\n");
  };

  const entries = [
    bilingual("/", "/en", "daily", "1.00", latestDate),
    bilingual("/services", "/en/services", "weekly", "0.95"),
    ...services.map((svc, i) =>
      bilingual(`/services/${svc.slug}`, `/en/services/${svc.slug}`, "weekly", "0.85", svc.updated ?? lastUpdated, catalogs.en.services[i].updated ?? lastUpdated),
    ),
    url(`${SITE}/en/geo-agency`, GEO_AGENCY_UPDATED, "monthly", "0.80"),
    bilingual("/terms", "/en/terms", "monthly", "0.50", TERMS_UPDATED),
    ...services.map((svc) => bilingual(`/terms/${svc.slug}`, `/en/terms/${svc.slug}`, "monthly", "0.45", TERMS_UPDATED)),
    bilingual("/privacy", "/en/privacy", "yearly", "0.30", PRIVACY_UPDATED),
    url(`${SITE}/blog`, latestDate, "weekly", "0.80"),
    ...posts.map((post) => url(`${SITE}/blog/${post.slug}`, post.updated, "monthly", "0.70")),
  ];

  const xml = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
