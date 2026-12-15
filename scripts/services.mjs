// Builds the Bizzagi Service-as-a-Software static pages from data/services.json:
//   - services.html                  (/services)
//   - services/<slug>.html           (/services/<slug>)
//   - terms.html                     (/terms)
//   - terms/<slug>.html              (/terms/<slug>)
//   - sitemap.xml                    (merges homepage, services, terms, and blog-src posts)
//
// Deliberately separate from scripts/blog.mjs so Content Hub's SHA-256 check on
// scripts/blog.mjs remains untouched.
//
// Usage: node scripts/services.mjs

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_PATH = join(ROOT, "data", "services.json");
const BLOG_SOURCE = join(ROOT, "blog-src");

const catalog = JSON.parse(readFileSync(DATA_PATH, "utf8"));
const { meta, categories, services, process: processSteps, rules, faqs } = catalog;
const SITE = meta.site;
const ORG_ID = `${SITE}/#organization`;

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatIdr = (amount) => `Rp ${Number(amount).toLocaleString("id-ID")}`;

function waLink(message) {
  return `https://api.whatsapp.com/send?phone=${meta.whatsappNumber}&text=${encodeURIComponent(message)}`;
}

function organizationSchema() {
  const homepage = readFileSync(join(ROOT, "index.html"), "utf8");
  const scripts = homepage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  for (const [, body] of scripts) {
    if (JSON.parse(body)["@id"] === ORG_ID) {
      return `<script type="application/ld+json">${body}</script>`;
    }
  }
  throw new Error("Missing Bizzagi Organization schema in index.html");
}

function validateCatalog() {
  const catIds = new Set(categories.map((c) => c.id));
  const seenSkus = new Set();
  const seenSlugs = new Set();
  for (const svc of services) {
    for (const key of ["sku", "slug", "category", "title", "summary", "priceIdr", "turnaround"]) {
      if (!svc[key]) throw new Error(`Service missing required field ${key}: ${JSON.stringify(svc)}`);
    }
    if (!catIds.has(svc.category)) throw new Error(`${svc.sku}: unknown category ${svc.category}`);
    if (seenSkus.has(svc.sku)) throw new Error(`Duplicate SKU: ${svc.sku}`);
    if (seenSlugs.has(svc.slug)) throw new Error(`Duplicate slug: ${svc.slug}`);
    seenSkus.add(svc.sku);
    seenSlugs.add(svc.slug);
  }
}

const HEAD_FONTS_AND_CSS = `    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link href="/assets/img/bizzagi_logomark.png" rel="icon" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
    <link href="/assets/css/services.css" rel="stylesheet" />`;

function renderHeader(activeNav = "services") {
  const generalWa = waLink("Halo Tim Bizzagi, saya ingin konsultasi mengenai katalog layanan Bizzagi.");
  return `    <header class="bz-header">
      <div class="bz-wrap bz-header-inner">
        <a href="/" class="bz-brand" aria-label="Bizzagi Beranda">
          <img src="/assets/img/New_bizzagi.png" alt="Bizzagi" class="bz-brand-logo" />
        </a>

        <nav class="bz-nav" data-nav-menu aria-label="Navigasi utama">
          <a href="/">Beranda</a>
          <a href="/services"${activeNav === "services" ? ' class="is-active"' : ""}>Layanan</a>
          <a href="/terms"${activeNav === "terms" ? ' class="is-active"' : ""}>Ketentuan</a>
          <a href="/#portfolio">Portofolio</a>
          <a href="/blog">Blog</a>
          <a href="/#contact">Kontak</a>
        </nav>

        <div class="bz-header-actions">
          <a href="${generalWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-sm bz-header-cta">WhatsApp</a>
          <button type="button" class="bz-icon-btn" data-theme-toggle aria-label="Beralih mode terang atau gelap"></button>
          <button type="button" class="bz-icon-btn bz-mobile-toggle" data-nav-toggle aria-label="Buka menu navigasi" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
    </header>`;
}

function renderFooter() {
  const footerWa = waLink("Halo Tim Bizzagi, saya ingin bertanya tentang layanan dan harga Bizzagi.");
  return `    <footer class="bz-footer">
      <div class="bz-wrap bz-footer-inner">
        <div class="bz-footer-brand">
          <a href="/" class="bz-brand" aria-label="Bizzagi Beranda">
            <img src="/assets/img/New_bizzagi.png" alt="Bizzagi" class="bz-brand-logo" />
          </a>
          <p>Service-as-a-Software dari ${escapeHtml(meta.legalEntity)} — layanan digital, engineering, audit keamanan, dan otomasi AI dengan ruang lingkup tertulis dan harga terbuka.</p>
          <div class="bz-footer-copy">&copy; 2026 Bizzagi &middot; ${escapeHtml(meta.address)}</div>
        </div>

        <div class="bz-footer-links">
          <a href="/services">Layanan</a>
          <a href="/terms">Ketentuan</a>
          <a href="/blog">Blog</a>
          <a href="/#portfolio">Portofolio</a>
          <a href="/#contact">Kontak</a>
          <a href="${footerWa}" target="_blank" rel="noopener noreferrer" class="is-wa">Chat WhatsApp</a>
        </div>
      </div>
    </footer>

    <script defer src="/assets/js/services.js"></script>`;
}

function renderCatalogPage(orgSchemaHtml) {
  const url = `${SITE}/services`;
  const title = `Katalog ${services.length} Layanan & Harga Terbuka | Bizzagi`;
  const description = `Katalog Service-as-a-Software Bizzagi: ${services.length} SKU terstandar untuk Web & App Engineering, Technical SEO, Marketplace Optimization, Security Audit, dan AI Automation.`;
  const fallbackWa = waLink("Halo Tim Bizzagi, pekerjaan yang saya cari belum ada di katalog SKU. Saya ingin ceritakan kebutuhan saya:");

  const grouped = categories.map((cat) => ({
    ...cat,
    items: services.filter((s) => s.category === cat.id),
  }));

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Katalog Layanan Service-as-a-Software Bizzagi",
    url,
    numberOfItems: services.length,
    itemListElement: services.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${SITE}/services/${svc.slug}`,
      name: `${svc.sku} — ${svc.title}`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <script type="application/ld+json">${JSON.stringify(itemListSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Beranda", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": "Layanan", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader("services")}

    <main>
      <section class="bz-hero">
        <div class="bz-wrap">
          <div class="bz-eyebrow">SERVICE-AS-A-SOFTWARE &middot; HARGA TERBUKA</div>
          <h1>Semua layanan Bizzagi, <em>dalam satu daftar harga.</em></h1>
          <p class="bz-hero-lead">
            Kami menjual hasil kerja yang selesai, bukan sekadar akses software atau proses penawaran panjang. Setiap SKU di bawah memiliki ruang lingkup tertulis, kriteria selesai (quality gate), harga mulai dalam Rupiah, dan ketentuannya sendiri.
          </p>
          <div class="bz-hero-actions">
            <a href="#catalog" class="bz-btn bz-btn-primary">Jelajahi ${services.length} SKU layanan &darr;</a>
            <a href="#how" class="bz-btn bz-btn-ghost">Cara memesan</a>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">Chat lewat WhatsApp</a>
          </div>

          <div class="bz-stats" aria-label="Ringkasan katalog">
            <div class="bz-stat">
              <div class="bz-stat-value">${services.length}</div>
              <div class="bz-stat-label">SKU layanan terstandar</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">${categories.length}</div>
              <div class="bz-stat-label">Pilar kapabilitas inti</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">100%</div>
              <div class="bz-stat-label">Scope &amp; harga tertulis</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">HITL</div>
              <div class="bz-stat-label">Verifikasi kualitas sebelum serah terima</div>
            </div>
          </div>
        </div>
      </section>

      <div class="bz-toolbar-wrap" id="catalog">
        <div class="bz-wrap">
          <div class="bz-toolbar">
            <div class="bz-search-box">
              <span class="bz-search-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input
                type="search"
                class="bz-search-input"
                data-catalog-search
                placeholder="Cari layanan: landing page, pen test, shopee, seo, bot, ai agent..."
                aria-label="Cari layanan Bizzagi"
              />
              <div class="bz-search-trailing">
                <button type="button" class="bz-search-clear" data-catalog-clear aria-label="Hapus pencarian">&times;</button>
                <span class="bz-match-count" data-catalog-count>${services.length} SKU</span>
              </div>
            </div>

            <div class="bz-select-wrap">
              <select class="bz-select" data-catalog-category aria-label="Filter kategori layanan">
                <option value="all">Semua kategori (${categories.length})</option>
${categories.map((cat) => `                <option value="${cat.id}">${cat.index} — ${escapeHtml(cat.name)}</option>`).join("\n")}
              </select>
              <span class="bz-select-chevron" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </div>

            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-toolbar-wa">
              Request custom via WhatsApp
            </a>
          </div>
        </div>
      </div>

      <section class="bz-catalog">
        <div class="bz-wrap">
          <div class="bz-empty" data-catalog-empty>
            <h3>Tidak ditemukan SKU yang cocok</h3>
            <p>Coba kata kunci lain atau kirim ringkasan kebutuhan Anda lewat WhatsApp agar kami bantu petakan scope &amp; estimasi tetapnya.</p>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">Ceritakan lewat WhatsApp</a>
          </div>

${grouped
  .map(
    (cat) => `          <div class="bz-cat-section" id="${cat.id}" data-cat-section="${cat.id}">
            <div class="bz-cat-head">
              <div class="bz-cat-title-group">
                <span class="bz-cat-index">${cat.index}</span>
                <h2>${escapeHtml(cat.name)}</h2>
              </div>
              <span class="bz-mono" style="font-size:0.84rem;color:var(--text-faint)">${cat.items.length} SKU</span>
            </div>
            <p class="bz-cat-desc">${escapeHtml(cat.description)}</p>
            <ul class="bz-sku-list">
${cat.items
  .map((svc) => {
    const searchTokens = [svc.sku, svc.title, svc.summary, cat.name, ...(svc.keywords || [])].join(" ");
    return `              <li class="bz-sku-item" data-sku-item data-search="${escapeHtml(searchTokens)}">
                <a href="/services/${svc.slug}" class="bz-sku-row">
                  <span class="bz-sku-code">${escapeHtml(svc.sku)}</span>
                  <span class="bz-sku-title">${escapeHtml(svc.title)}</span>
                  <span class="bz-sku-sla">${escapeHtml(svc.turnaround)}</span>
                  <span class="bz-sku-price">Mulai ${formatIdr(svc.priceIdr)}</span>
                </a>
              </li>`;
  })
  .join("\n")}
            </ul>
          </div>`
  )
  .join("\n\n")}
        </div>
      </section>

      <section class="bz-band" id="how">
        <div class="bz-wrap">
          <div class="bz-band-head has-accent-rule">
            <h2>Cara memesan</h2>
            <p>Empat langkah deterministik. Aturan yang sama berlaku untuk semua SKU.</p>
          </div>
          <div class="bz-steps-grid">
${processSteps
  .map(
    (item) => `            <article class="bz-step-card">
              <div class="bz-step-num">${escapeHtml(item.step)}</div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.description)}</p>
            </article>`
  )
  .join("\n")}
          </div>
        </div>
      </section>

      <section class="bz-band" id="rules">
        <div class="bz-wrap">
          <div class="bz-band-head">
            <h2>Tiga aturan yang tidak kami langgar</h2>
            <p>Menjaga hasil kerja tetap terprediksi, tepat waktu, dan adil bagi kedua pihak.</p>
          </div>
          <div class="bz-rules-panel">
${rules
  .map(
    (rule) => `            <article class="bz-rule-col">
              <h3>${escapeHtml(rule.title)}</h3>
              <p>${escapeHtml(rule.description)}</p>
            </article>`
  )
  .join("\n")}
          </div>
        </div>
      </section>

      <section class="bz-band" id="faq">
        <div class="bz-wrap">
          <div class="bz-band-head">
            <h2>Pertanyaan yang sering diajukan</h2>
            <p>Ringkasan cepat sebelum Anda memilih SKU.</p>
          </div>
          <div class="bz-faq-list">
${faqs
  .map(
    (faq, i) => `            <div class="bz-faq-item" data-faq-item>
              <button type="button" class="bz-faq-trigger" data-faq-trigger aria-expanded="false" aria-controls="faq-a-${i}">
                <span>${escapeHtml(faq.q)}</span>
                <span class="bz-faq-icon" aria-hidden="true">+</span>
              </button>
              <div class="bz-faq-answer" id="faq-a-${i}">${escapeHtml(faq.a)}</div>
            </div>`
  )
  .join("\n")}
          </div>
          <div style="margin-top:28px;display:flex;flex-wrap:wrap;align-items:center;gap:14px">
            <span style="color:var(--text-muted)">Masih ada pertanyaan atau butuh paket khusus?</span>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-sm">Tanya lewat WhatsApp</a>
          </div>
        </div>
      </section>
    </main>

${renderFooter()}
  </body>
</html>
`;
}

function renderServiceDetailPage(svc, category, siblings, orgSchemaHtml) {
  const url = `${SITE}/services/${svc.slug}`;
  const priceDisplay = formatIdr(svc.priceIdr);
  const title = `${svc.title} (${svc.sku}) | Bizzagi`;
  const description = `${svc.summary} Mulai ${priceDisplay}, estimasi ${svc.turnaround}, ruang lingkup tertulis dan quality gate sebelum serah terima.`.slice(0, 158);
  const directWa = waLink(
    `Halo Tim Bizzagi, saya tertarik memesan layanan ${svc.sku} — ${svc.title} (Mulai ${priceDisplay}). Boleh dibantu proses Tahap 1?`
  );

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: svc.title,
    serviceType: category.name,
    description: svc.summary,
    url,
    provider: { "@id": ORG_ID },
    areaServed: "ID",
    offers: {
      "@type": "Offer",
      priceCurrency: meta.currency,
      price: String(svc.priceIdr),
      url,
      availability: "https://schema.org/InStock",
    },
  };

  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="keywords" content="${escapeHtml((svc.keywords || []).join(", "))}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${SITE}/assets/img/BIZZAGI.png" />

    <script type="application/ld+json">${JSON.stringify(serviceSchema)}</script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Beranda", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": "Layanan", "item": "${SITE}/services" },
        { "@type": "ListItem", "position": 3, "name": "${escapeHtml(svc.title)}", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader("services")}

    <main class="bz-detail-shell">
      <div class="bz-wrap">
        <div class="bz-detail-grid">
          <div class="bz-detail-main">
            <nav class="bz-eyebrow" aria-label="Breadcrumb">
              <span style="color:var(--accent)">${escapeHtml(svc.sku)}</span>
              <span>/</span>
              <a href="/services#${category.id}">${escapeHtml(category.name)}</a>
            </nav>

            <h1>${escapeHtml(svc.title)}</h1>
            <p class="bz-detail-summary">${escapeHtml(svc.summary)}</p>

            <section class="bz-detail-block">
              <h2>Apa yang Anda dapatkan</h2>
              <ul class="bz-plain-list">
${svc.deliverables.map((d) => `                <li>${escapeHtml(d)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>Kriteria selesai (Quality Gate)</h2>
              <ul class="bz-plain-list is-muted">
${svc.acceptanceCriteria.map((c) => `                <li>${escapeHtml(c)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>Yang dibutuhkan dari Anda sebelum mulai</h2>
              <ul class="bz-plain-list is-muted">
${svc.clientInputs.map((i) => `                <li>${escapeHtml(i)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>Cara memesan</h2>
              <ol class="bz-plain-list is-numbered">
                <li><span class="bz-li-num">01</span><span>Kirim ringkasan kebutuhan singkat lewat formulir atau WhatsApp</span></li>
                <li><span class="bz-li-num">02</span><span>Setujui kerangka kerja &amp; batas ruang lingkup tertulis (Tahap 1)</span></li>
                <li><span class="bz-li-num">03</span><span>Tim Bizzagi mengeksekusi, menguji lewat quality gate, dan mengirim preview</span></li>
                <li><span class="bz-li-num">04</span><span>Lunasi tagihan, lalu terima penuh seluruh hasil kerja &amp; aksesnya</span></li>
              </ol>
            </section>

            <section class="bz-detail-block">
              <h2>Lainnya dalam ${escapeHtml(category.name)}</h2>
              <ul class="bz-sku-list">
${siblings
  .map(
    (item) => `                <li class="bz-sku-item">
                  <a href="/services/${item.slug}" class="bz-sku-row">
                    <span class="bz-sku-code">${escapeHtml(item.sku)}</span>
                    <span class="bz-sku-title">${escapeHtml(item.title)}</span>
                    <span class="bz-sku-sla">${escapeHtml(item.turnaround)}</span>
                    <span class="bz-sku-price">${formatIdr(item.priceIdr)}</span>
                  </a>
                </li>`
  )
  .join("\n")}
              </ul>
              <div style="margin-top:18px">
                <a href="/services" class="bz-btn bz-btn-ghost bz-btn-sm">&larr; Lihat semua ${services.length} layanan</a>
              </div>
            </section>
          </div>

          <aside class="bz-order-card" aria-label="Ringkasan harga dan pemesanan">
            <div class="bz-price-label">Mulai</div>
            <div class="bz-price-amount">${priceDisplay}</div>
            <p class="bz-price-note">${escapeHtml(svc.priceNote)}</p>

            <div class="bz-sla-line">
              <span>Estimasi pengiriman:</span> ${escapeHtml(svc.turnaround)}
            </div>

            <div class="bz-order-actions">
              <a href="/terms/${svc.slug}" class="bz-btn bz-btn-ghost bz-btn-block">Baca ketentuan &amp; batasan layanan</a>
              <a href="${directWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-block">Pesan lewat WhatsApp</a>
            </div>

            <hr class="bz-order-divider" />

            <form
              class="bz-order-form"
              data-sku-order-form
              data-wa-phone="${meta.whatsappNumber}"
              data-sku="${escapeHtml(svc.sku)}"
              data-title="${escapeHtml(svc.title)}"
              data-price="${priceDisplay}"
              novalidate
            >
              <h3>Pesan layanan ini</h3>
              <div class="bz-field">
                <label for="order-name">Nama Anda</label>
                <input id="order-name" name="name" type="text" class="bz-input" placeholder="Nama lengkap / perusahaan" required />
              </div>
              <div class="bz-field">
                <label for="order-contact">Email atau WhatsApp</label>
                <input id="order-contact" name="contact" type="text" class="bz-input" placeholder="nama@perusahaan.com / 0812..." required />
              </div>
              <div class="bz-field">
                <label for="order-brief">Apa yang Anda butuhkan? Beberapa baris sudah cukup.</label>
                <textarea id="order-brief" name="brief" class="bz-textarea" placeholder="Ceritakan target hasil akhir, URL/toko saat ini, atau tenggat waktu yang diharapkan..." required></textarea>
              </div>
              <label class="bz-checkbox">
                <input type="checkbox" name="agree" required />
                <span>Saya telah membaca <a href="/terms/${svc.slug}">ketentuan &amp; ruang lingkup</a> untuk layanan ${escapeHtml(svc.sku)}.</span>
              </label>
              <button type="submit" class="bz-btn bz-btn-primary bz-btn-block">Kirim permintaan via WhatsApp &rarr;</button>
              <div class="bz-form-status" data-form-status aria-live="polite"></div>
            </form>
          </aside>
        </div>
      </div>
    </main>

${renderFooter()}
  </body>
</html>
`;
}

function renderTermsIndexPage(orgSchemaHtml) {
  const url = `${SITE}/terms`;
  const title = "Ketentuan Layanan & Batas Ruang Lingkup | Bizzagi";
  const description = "Aturan kerja standar dan ketentuan tertulis per SKU untuk semua layanan Service-as-a-Software Bizzagi di bawah PT Algonacci Sobat Nusantara.";

  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow" />
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader("terms")}

    <main class="bz-terms-shell">
      <div class="bz-wrap">
        <div class="bz-terms-container">
          <div class="bz-eyebrow">KETENTUAN STANDAR &middot; ${escapeHtml(meta.legalEntity)}</div>
          <h1 class="bz-serif" style="margin:14px 0 14px;font-size:clamp(2rem,4vw,3.1rem);line-height:1.1">Ketentuan layanan &amp; batas ruang lingkup</h1>
          <p style="color:var(--text-muted);margin:0 0 32px">
            Setiap SKU di Bizzagi berjalan dengan aturan inti yang sama agar hasil kerja dapat diprediksi, bebas biaya tersembunyi, dan jelas batas tanggung jawabnya.
          </p>
        </div>

        <div class="bz-rules-panel" style="margin-bottom:44px">
${rules
  .map(
    (rule) => `          <article class="bz-rule-col">
            <h3>${escapeHtml(rule.title)}</h3>
            <p>${escapeHtml(rule.description)}</p>
          </article>`
  )
  .join("\n")}
        </div>

        <div class="bz-band-head">
          <h2>Ketentuan spesifik per SKU</h2>
          <p>Pilih SKU untuk melihat daftar In-Scope, Out-of-Scope, dan Acceptance Criteria.</p>
        </div>
        <ul class="bz-sku-list">
${services
  .map(
    (svc) => `          <li class="bz-sku-item">
            <a href="/terms/${svc.slug}" class="bz-sku-row">
              <span class="bz-sku-code">${escapeHtml(svc.sku)}</span>
              <span class="bz-sku-title">Ketentuan — ${escapeHtml(svc.title)}</span>
              <span class="bz-sku-sla">${escapeHtml(svc.turnaround)}</span>
              <span class="bz-sku-price">${formatIdr(svc.priceIdr)}</span>
            </a>
          </li>`
  )
  .join("\n")}
        </ul>
      </div>
    </main>

${renderFooter()}
  </body>
</html>
`;
}

function renderServiceTermsPage(svc, category, orgSchemaHtml) {
  const url = `${SITE}/terms/${svc.slug}`;
  const priceDisplay = formatIdr(svc.priceIdr);
  const title = `Ketentuan ${svc.sku}: ${svc.title} | Bizzagi`;
  const description = `Ruang lingkup tertulis, pengecualian (out-of-scope), aturan revisi, dan syarat serah terima untuk layanan ${svc.sku} ${svc.title} Bizzagi.`;
  const orderWa = waLink(
    `Halo Tim Bizzagi, saya sudah membaca ketentuan ${svc.sku} (${svc.title}) dan ingin lanjut pemesanan Tahap 1.`
  );

  return `<!DOCTYPE html>
<html lang="id">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow" />
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Beranda", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": "Ketentuan", "item": "${SITE}/terms" },
        { "@type": "ListItem", "position": 3, "name": "${escapeHtml(svc.sku)} ${escapeHtml(svc.title)}", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader("terms")}

    <main class="bz-terms-shell">
      <div class="bz-wrap">
        <div class="bz-terms-container">
          <nav class="bz-eyebrow" aria-label="Breadcrumb">
            <a href="/terms">Ketentuan</a>
            <span>/</span>
            <a href="/services/${svc.slug}" style="color:var(--accent)">${escapeHtml(svc.sku)}</a>
          </nav>

          <h1 class="bz-serif" style="margin:14px 0 10px;font-size:clamp(1.9rem,3.6vw,2.9rem);line-height:1.12">
            Ketentuan layanan: ${escapeHtml(svc.title)}
          </h1>
          <p style="margin:0;color:var(--text-muted)">${escapeHtml(svc.summary)}</p>

          <div class="bz-terms-meta">
            <div>SKU: <strong>${escapeHtml(svc.sku)}</strong></div>
            <div>Kategori: <strong>${escapeHtml(category.name)}</strong></div>
            <div>Harga mulai: <strong>${priceDisplay}</strong></div>
            <div>Estimasi: <strong>${escapeHtml(svc.turnaround)}</strong></div>
            <div>Berlaku: <strong>${escapeHtml(meta.lastUpdated)}</strong></div>
          </div>

          <section class="bz-detail-block">
            <h2>1. Ruang lingkup termasuk (In-Scope)</h2>
            <ul class="bz-plain-list">
${svc.deliverables.map((d) => `              <li>${escapeHtml(d)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>2. Tidak termasuk (Out-of-Scope)</h2>
            <ul class="bz-plain-list is-muted">
${svc.exclusions.map((e) => `              <li>${escapeHtml(e)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>3. Kewajiban input dari klien</h2>
            <ul class="bz-plain-list is-muted">
${svc.clientInputs.map((i) => `              <li>${escapeHtml(i)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>4. Kriteria penerimaan &amp; quality gate</h2>
            <ul class="bz-plain-list">
${svc.acceptanceCriteria.map((c) => `              <li>${escapeHtml(c)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>5. Aturan revisi, pembayaran &amp; kepemilikan</h2>
            <ul class="bz-plain-list is-muted">
              <li><strong>Revisi Tahap 1:</strong> Semua penyesuaian struktur, ruang lingkup, dan alur dilakukan pada Tahap 1 hingga kerangka disetujui tertulis. Perubahan arah di luar kerangka setelah tahap eksekusi dimulai dihitung sebagai SKU tambahan.</li>
              <li><strong>Pembayaran:</strong> Tagihan diterbitkan resmi atas nama ${escapeHtml(meta.legalEntity)}. Serah terima penuh aset final, source code, kredensial produksi, atau laporan final dilakukan setelah pelunasan 100%.</li>
              <li><strong>Biaya pihak ketiga:</strong> ${escapeHtml(svc.priceNote)}</li>
              <li><strong>Kepemilikan:</strong> Setelah pembayaran lunas, seluruh hasil kerja khusus yang dibuat untuk klien pada SKU ini menjadi milik klien sepenuhnya.</li>
            </ul>
          </section>

          <div style="margin-top:36px;display:flex;flex-wrap:wrap;gap:12px">
            <a href="/services/${svc.slug}" class="bz-btn bz-btn-ghost">&larr; Kembali ke halaman ${escapeHtml(svc.sku)}</a>
            <a href="${orderWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">Lanjut pesan lewat WhatsApp</a>
          </div>
        </div>
      </div>
    </main>

${renderFooter()}
  </body>
</html>
`;
}

function readBlogEntries() {
  try {
    return readdirSync(BLOG_SOURCE)
      .filter((file) => file.endsWith(".md"))
      .sort()
      .map((file) => {
        const raw = readFileSync(join(BLOG_SOURCE, file), "utf8");
        const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        const data = match
          ? Object.fromEntries(
              match[1]
                .split(/\r?\n/)
                .filter(Boolean)
                .map((line) => {
                  const at = line.indexOf(":");
                  return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"(.*)"$/, "$1")];
                })
            )
          : {};
        return {
          slug: file.replace(/\.md$/, ""),
          updated: data.updated || data.date || meta.lastUpdated,
        };
      })
      .sort((a, b) => b.updated.localeCompare(a.updated) || a.slug.localeCompare(b.slug));
  } catch {
    return [];
  }
}

function buildSitemap() {
  const blogPosts = readBlogEntries();
  const latestDate = [meta.lastUpdated, blogPosts[0]?.updated].filter(Boolean).sort().reverse()[0];
  const entry = (path, changefreq, priority, lastmod = latestDate) =>
    `    <url>\n        <loc>${SITE}${path}</loc>\n        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`;

  const urls = [
    entry("/", "daily", "1.00"),
    entry("/services", "weekly", "0.95", meta.lastUpdated),
    ...services.map((svc) => entry(`/services/${svc.slug}`, "weekly", "0.85", meta.lastUpdated)),
    entry("/terms", "monthly", "0.50", meta.lastUpdated),
    ...services.map((svc) => entry(`/terms/${svc.slug}`, "monthly", "0.45", meta.lastUpdated)),
    entry("/blog", "weekly", "0.80"),
    ...blogPosts.map((post) => entry(`/blog/${post.slug}`, "monthly", "0.70", post.updated)),
  ];

  writeFileSync(
    join(ROOT, "sitemap.xml"),
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
  );
}

export function buildServices() {
  validateCatalog();
  const orgSchemaHtml = organizationSchema();

  mkdirSync(join(ROOT, "services"), { recursive: true });
  mkdirSync(join(ROOT, "terms"), { recursive: true });

  writeFileSync(join(ROOT, "services.html"), renderCatalogPage(orgSchemaHtml));
  writeFileSync(join(ROOT, "terms.html"), renderTermsIndexPage(orgSchemaHtml));

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  for (const svc of services) {
    const category = categoryMap.get(svc.category);
    const siblings = services.filter((item) => item.category === svc.category && item.slug !== svc.slug);
    writeFileSync(
      join(ROOT, "services", `${svc.slug}.html`),
      renderServiceDetailPage(svc, category, siblings, orgSchemaHtml)
    );
    writeFileSync(
      join(ROOT, "terms", `${svc.slug}.html`),
      renderServiceTermsPage(svc, category, orgSchemaHtml)
    );
  }

  buildSitemap();
  return { categories: categories.length, services: services.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = buildServices();
  console.log(`services — ${result.services} SKUs across ${result.categories} categories (+ terms & sitemap)`);
}
