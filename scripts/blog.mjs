// Builds the Bizzagi blog from Markdown: blog-src/*.md → blog/<slug>.html +
// blog.html (list) + sitemap.xml. Articles are committed static HTML — same
// pattern as Braincore-id/blog — so there is no runtime dependency at all.
//
// Front matter: title, description, date (YYYY-MM-DD), keyword, optional
// updated, and cover fields written by scripts/blog-cover.mjs (Unsplash).
//
// Usage: node scripts/blog.mjs

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "blog-src");
const SITE = "https://bizzagi.com";
const organizationId = `${SITE}/#organization`;

function organizationSchema() {
  // Reuse the homepage definition for each generated blog page.
  const homepage = readFileSync(join(ROOT, "index.html"), "utf8");
  const scripts = homepage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  for (const [, body] of scripts) {
    if (JSON.parse(body)["@id"] === organizationId) {
      return `<script type="application/ld+json">${body}</script>`;
    }
  }
  throw new Error("Missing Bizzagi Organization schema in index.html");
}

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text) {
  const code = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`);
  out = out
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const external = /^https?:\/\//.test(href) && !href.startsWith(SITE);
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${code[Number(i)]}</code>`);
}

export function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let paragraph = [];
  let list = null;
  const flushParagraph = () => { if (paragraph.length) html.push(`<p>${inline(paragraph.join(" "))}</p>`); paragraph = []; };
  const flushList = () => { if (list) html.push(`<${list.tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${list.tag}>`); list = null; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      flushParagraph(); flushList();
      const lang = line.slice(3).trim();
      const body = [];
      while (++i < lines.length && !lines[i].startsWith("```")) body.push(lines[i]);
      html.push(`<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(body.join("\n"))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    const item = line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.*)$/);
    if (item) {
      flushParagraph();
      const tag = item[1] ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push(item[3]);
      continue;
    }
    if (line.startsWith(">")) { flushParagraph(); flushList(); html.push(`<blockquote><p>${inline(line.replace(/^>\s?/, ""))}</p></blockquote>`); continue; }
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    if (list) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    paragraph.push(line.trim());
  }
  flushParagraph(); flushList();
  return html.join("\n");
}

function parse(file) {
  const raw = readFileSync(join(SOURCE, file), "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing front matter`);
  const data = Object.fromEntries(match[1].split("\n").filter(Boolean).map((line) => {
    const at = line.indexOf(":");
    return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1")];
  }));
  for (const key of ["title", "description", "date", "keyword"]) if (!data[key]) throw new Error(`${file}: front matter needs ${key}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
  if (data.description.length > 155) throw new Error(`${file}: description exceeds 155 characters`);
  if (`${data.title} | Bizzagi`.length > 60) throw new Error(`${file}: title + " | Bizzagi" exceeds 60 characters`);
  if (/^#\s/m.test(match[2])) throw new Error(`${file}: the page title is the only H1; start sections at ##`);
  const words = match[2].split(/\s+/).filter(Boolean).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: data.title,
    description: data.description,
    keyword: data.keyword,
    date: data.date,
    updated: data.updated || data.date,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    cover: data.cover ? { url: data.cover, alt: data.cover_alt || data.title, author: data.cover_author, authorUrl: data.cover_author_url, sourceUrl: data.cover_source_url } : null,
    html: markdownToHtml(match[2].trim()),
  };
}

const coverSrc = (url, width) => `${url}&w=${width}&q=75&auto=format&fit=crop&ar=16:9`;
const formatDate = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const HEAD_ASSETS = `    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />

    <!-- Favicons -->
    <link href="/assets/img/bizzagi_logomark.png" rel="icon" />

    <!-- Google Fonts -->
    <link
      href="https://fonts.googleapis.com/css?family=Open+Sans:300,300i,400,400i,600,600i,700,700i|Raleway:300,300i,400,400i,500,500i,600,600i,700,700i|Poppins:300,300i,400,400i,500,500i,600,600i,700,700i"
      rel="stylesheet"
    />

    <!-- Vendor CSS Files -->
    <link href="/assets/vendor/aos/aos.css" rel="stylesheet" />
    <link href="/assets/vendor/bootstrap/css/bootstrap.min.css" rel="stylesheet" />
    <link href="/assets/vendor/bootstrap-icons/bootstrap-icons.css" rel="stylesheet" />
    <link href="/assets/vendor/boxicons/css/boxicons.min.css" rel="stylesheet" />
    <link href="/assets/vendor/glightbox/css/glightbox.min.css" rel="stylesheet" />
    <link href="/assets/vendor/remixicon/remixicon.css" rel="stylesheet" />
    <link href="/assets/vendor/swiper/swiper-bundle.min.css" rel="stylesheet" />

    <!-- Template Main CSS File -->
    <link href="/assets/css/style.css" rel="stylesheet" />`;

const ARTICLE_CSS = `    <style>
      .blog-content { padding: 120px 0 60px; }
      .article-body { color: rgba(255, 255, 255, 0.75); line-height: 1.8; font-size: 1.05rem; }
      .article-body > * + * { margin-top: 1.25rem; }
      .article-body h2 { margin-top: 2.5rem; font-size: 1.6rem; font-weight: 700; color: #fff; }
      .article-body h3 { margin-top: 2rem; font-size: 1.25rem; font-weight: 700; color: #fff; }
      .article-body strong { color: #fff; }
      .article-body a { color: #ffc451; text-decoration: underline; text-underline-offset: 3px; }
      .article-body ul { list-style: disc; padding-left: 1.5rem; }
      .article-body ol { list-style: decimal; padding-left: 1.5rem; }
      .article-body li + li { margin-top: 0.5rem; }
      .article-body code { font-size: 0.9em; color: #fff; background: rgba(255, 255, 255, 0.08); border-radius: 0.35rem; padding: 0.1rem 0.35rem; }
      .article-body pre { overflow-x: auto; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 0.75rem; background: rgba(0, 0, 0, 0.35); padding: 1.25rem; font-size: 0.875rem; line-height: 1.7; }
      .article-body pre code { background: none; padding: 0; }
      .article-body blockquote { border-left: 3px solid #ffc451; padding-left: 1rem; font-style: italic; }
      .blog-card { border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 0.75rem; overflow: hidden; height: 100%; transition: transform 0.2s ease, border-color 0.2s ease; }
      .blog-card:hover { transform: translateY(-4px); border-color: #ffc451; }
      .blog-card .card-body { padding: 1.5rem; }
      .blog-card h2 { font-size: 1.35rem; }
      .blog-card a { color: inherit; }
      .blog-card:hover h2 a { color: #ffc451; }
      .blog-meta { color: rgba(255, 255, 255, 0.5); font-size: 0.85rem; }
      .cover-credit { color: rgba(255, 255, 255, 0.5); font-size: 0.8rem; margin-top: 0.5rem; }
      .cover-credit a { color: rgba(255, 255, 255, 0.7); }
    </style>`;

const HEADER = `    <!-- ======= Header ======= -->
    <header id="header" class="fixed-top header-inner-pages">
      <div class="container d-flex align-items-center justify-content-lg-between">
        <div class="logo me-auto me-lg-0">
          <a href="/">
            <img src="/assets/img/New_bizzagi.png" alt="Logo Bizzagi" />
          </a>
        </div>

        <nav id="navbar" class="navbar order-last order-lg-0">
          <ul>
            <li><a class="nav-link" href="/#hero">Home</a></li>
            <li><a class="nav-link" href="/#about">About</a></li>
            <li><a class="nav-link" href="/#services">Services</a></li>
            <li><a class="nav-link" href="/#portfolio">Portfolio</a></li>
            <li><a class="nav-link" href="/#team">Team</a></li>
            <li><a class="nav-link" href="/#contact">Contact</a></li>
            <li><a class="nav-link" href="/blog">Blog</a></li>
          </ul>
          <i class="bi bi-list mobile-nav-toggle"></i>
        </nav>

        <a href="/#about" class="get-started-btn">Get Started</a>
      </div>
    </header>
    <!-- End Header -->`;

const FOOTER = `    <!-- ======= Footer ======= -->
    <footer id="footer">
      <div class="footer-top">
        <div class="container">
          <div class="row">
            <div class="col-lg-4 col-md-6">
              <div class="footer-info">
                <h3>Bizzagi<span>.</span></h3>
                <br />
                <p>
                  Jl. Letjen S. Parman No.28 <br />
                  Grogol Petamburan Kota Jakarta Barat Daerah Khusus Ibukota
                  Jakarta 11470
                  <br /><br />
                  <strong>Phone:</strong> +62 812 9985 1190<br />
                  <strong>Email:</strong> bizzagi.id@gmail.com<br />
                </p>
              </div>
            </div>

            <div class="col-lg-4 col-md-6 footer-links">
              <h4>Useful Links</h4>
              <ul>
                <li><i class="bx bx-chevron-right"></i> <a href="/">Home</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/#about">About us</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/#services">Services</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/blog">Blog</a></li>
              </ul>
            </div>

            <div class="col-lg-4 col-md-6 footer-links">
              <h4>Our Services</h4>
              <ul>
                <li><i class="bx bx-chevron-right"></i> <a href="/#services">Social Media Marketing</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/#services">Search Engine Optimization</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/#services">Ads Management</a></li>
                <li><i class="bx bx-chevron-right"></i> <a href="/#services">UI/UX &amp; Graphic Design</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="container">
        <div class="copyright">
          &copy; Copyright <strong><span>Bizzagi</span></strong>. All Rights Reserved
        </div>
      </div>
    </footer>
    <!-- End Footer -->

    <div id="preloader"></div>
    <a href="#" class="back-to-top d-flex align-items-center justify-content-center"><i class="bi bi-arrow-up-short"></i></a>

    <!-- Template Main JS File -->
    <script defer src="/assets/js/main.js"></script>`;

function articlePage(post, others) {
  const url = `${SITE}/blog/${post.slug}`;
  const ogImage = post.cover ? coverSrc(post.cover.url, 1200) : `${SITE}/assets/img/BIZZAGI.png`;
  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_ASSETS}

${ARTICLE_CSS}

    <!-- Primary Meta Tags -->
    <title>${post.title} | Bizzagi</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="${post.title} | Bizzagi" />
    <meta name="description" content="${post.description}" />
    <meta name="keywords" content="${post.keyword}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article" />
    <meta property="article:published_time" content="${post.date}" />
    <meta property="article:modified_time" content="${post.updated}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${post.title} | Bizzagi" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:description" content="${post.description}" />
    <meta property="og:image" content="${ogImage}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${post.title} | Bizzagi" />
    <meta name="twitter:description" content="${post.description}" />
    <meta name="twitter:image" content="${ogImage}" />

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": "${url}#article",
      "headline": "${post.title}",
      "description": "${post.description}",
      "url": "${url}",
      "mainEntityOfPage": "${url}",
      "image": "${ogImage}",
      "inLanguage": "id-ID",
      "datePublished": "${post.date}",
      "dateModified": "${post.updated}",
      "keywords": "${post.keyword}",
      "author": { "@id": "${organizationId}" },
      "publisher": { "@id": "${organizationId}" }
    }
    </script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": "${SITE}/blog" },
        { "@type": "ListItem", "position": 3, "name": "${post.title}", "item": "${url}" }
      ]
    }
    </script>
    ${organizationSchema()}
  </head>

  <body>
${HEADER}

    <main id="main">
      <section class="blog-content">
        <div class="container">
          <div class="row justify-content-center">
            <div class="col-lg-8">
              <nav aria-label="breadcrumb">
                <ol class="breadcrumb" style="background: transparent; padding-left: 0">
                  <li class="breadcrumb-item"><a href="/">Home</a></li>
                  <li class="breadcrumb-item"><a href="/blog">Blog</a></li>
                  <li class="breadcrumb-item active" aria-current="page">${post.title}</li>
                </ol>
              </nav>
              <article>
                <h1>${post.title}</h1>
                <p class="blog-meta">Tim Bizzagi &middot; <time datetime="${post.date}">${formatDate(post.date)}</time> &middot; ${post.readingMinutes} menit baca</p>
${
  post.cover
    ? `                <figure class="mt-4">
                  <img src="${coverSrc(post.cover.url, 1200)}" srcset="${coverSrc(post.cover.url, 720)} 720w, ${coverSrc(post.cover.url, 1200)} 1200w, ${coverSrc(post.cover.url, 1800)} 1800w" sizes="(min-width: 768px) 720px, 100vw" width="1200" height="675" alt="${post.cover.alt}" fetchpriority="high" class="img-fluid rounded" />
                  <figcaption class="cover-credit">Foto oleh <a href="${post.cover.authorUrl}" target="_blank" rel="noopener noreferrer">${post.cover.author}</a> di <a href="${post.cover.sourceUrl}" target="_blank" rel="noopener noreferrer">Unsplash</a></figcaption>
                </figure>
`
    : ""
}                <div class="article-body mt-4">
${post.html}
                </div>
              </article>
${
  others.length
    ? `              <aside class="mt-5 pt-4" style="border-top: 1px solid rgba(255,255,255,0.12)">
                <h2 style="font-size: 1.3rem">Artikel lain</h2>
                <ul>
${others.map((item) => `                  <li><a href="/blog/${item.slug}" style="color: #ffc451; font-weight: 600">${item.title}</a></li>`).join("\n")}
                </ul>
              </aside>
`
    : ""
}            </div>
          </div>
        </div>
      </section>
    </main>

${FOOTER}
  </body>
</html>
`;
}

function listPage(posts) {
  const url = `${SITE}/blog`;
  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_ASSETS}

${ARTICLE_CSS}

    <!-- Primary Meta Tags -->
    <title>Blog | Bizzagi</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="Blog | Bizzagi" />
    <meta name="description" content="Artikel dan panduan digital marketing dari Bizzagi: SEO, social media marketing, iklan digital, dan content marketing untuk bisnis Indonesia." />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="Blog | Bizzagi" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:description" content="Artikel dan panduan digital marketing dari Bizzagi: SEO, social media marketing, iklan digital, dan content marketing untuk bisnis Indonesia." />
    <meta property="og:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="Blog | Bizzagi" />
    <meta name="twitter:description" content="Artikel dan panduan digital marketing dari Bizzagi: SEO, social media marketing, iklan digital, dan content marketing untuk bisnis Indonesia." />
    <meta name="twitter:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": "${url}" }
      ]
    }
    </script>
    ${organizationSchema()}
  </head>

  <body>
${HEADER}

    <main id="main">
      <section class="blog-content">
        <div class="container">
          <div class="section-title" style="padding-bottom: 30px">
            <h2>Blog</h2>
            <p>Panduan digital marketing untuk bisnis Indonesia</p>
          </div>
          <div class="row gy-4">
${posts
  .map(
    (post) => `            <div class="col-lg-6">
              <article class="blog-card">
                <a href="/blog/${post.slug}">
${
  post.cover
    ? `                  <img src="${coverSrc(post.cover.url, 800)}" width="800" height="450" alt="${post.cover.alt}" loading="lazy" decoding="async" class="img-fluid" />
`
    : ""
}                  <div class="card-body">
                    <p class="blog-meta"><time datetime="${post.date}">${formatDate(post.date)}</time> &middot; ${post.readingMinutes} menit baca</p>
                    <h2 class="mt-2">${post.title}</h2>
                    <p class="mt-2" style="color: rgba(255,255,255,0.7)">${post.description}</p>
                    <span style="color: #ffc451; font-weight: 600; font-size: 0.9rem">Baca artikel &rarr;</span>
                  </div>
                </a>
              </article>
            </div>`
  )
  .join("\n")}
          </div>
        </div>
      </section>
    </main>

${FOOTER}
  </body>
</html>
`;
}

export function buildBlog() {
  const posts = readdirSync(SOURCE).filter((file) => file.endsWith(".md")).sort().map(parse)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

  for (const post of posts) {
    const dir = join(ROOT, "blog");
    mkdirSync(dir, { recursive: true });
    const others = posts.filter((item) => item.slug !== post.slug).slice(0, 3);
    writeFileSync(join(dir, `${post.slug}.html`), articlePage(post, others));
  }
  writeFileSync(join(ROOT, "blog.html"), listPage(posts));

  const entry = (path, changefreq, priority, lastmod = posts[0]?.date || "2026-12-08") =>
    `    <url>\n        <loc>${SITE}${path}</loc>\n        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`;
  const sitemap = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entry("/", "daily", "1.00")}
${entry("/blog", "weekly", "0.80")}
${posts.map((post) => entry(`/blog/${post.slug}`, "monthly", "0.70", post.updated)).join("\n")}
</urlset>
`;
  writeFileSync(join(ROOT, "sitemap.xml"), sitemap);
  return posts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(`blog — ${buildBlog().length} posts`);
