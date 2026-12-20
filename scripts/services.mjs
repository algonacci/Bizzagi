// Builds the bilingual Bizzagi Service-as-a-Software static pages:
//   Indonesian (ID, IDR):
//     - services.html                  (/services)
//     - services/<slug>.html           (/services/<slug>)
//     - terms.html                     (/terms)
//     - terms/<slug>.html              (/terms/<slug>)
//   English (EN, USD):
//     - en/services.html               (/en/services)
//     - en/services/<slug>.html        (/en/services/<slug>)
//     - en/terms.html                  (/en/terms)
//     - en/terms/<slug>.html           (/en/terms/<slug>)
//   Plus bilingual hreflang sitemap.xml (merging homepage, services, terms, and blog-src posts).
//
// Deliberately separate from scripts/blog.mjs so Content Hub's SHA-256 check on
// scripts/blog.mjs remains untouched.
//
// Usage: node scripts/services.mjs

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG_SOURCE = join(ROOT, "blog-src");

const catalogId = JSON.parse(readFileSync(join(ROOT, "data", "services.json"), "utf8"));
const catalogEn = JSON.parse(readFileSync(join(ROOT, "data", "services.en.json"), "utf8"));

const SITE = catalogId.meta.site;
const ORG_ID = `${SITE}/#organization`;

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function fitText(text, maxLen) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const cut = sliced.lastIndexOf(" ");
  return `${(cut > Math.floor(maxLen * 0.6) ? sliced.slice(0, cut) : sliced).replace(/[,.;:–—-]+$/, "")}…`;
}

function makeMetaTitle(prefix, name, suffix = " | Bizzagi", maxLen = 62) {
  const full = `${prefix}${name}${suffix}`;
  if (full.length <= maxLen) return full;
  const avail = maxLen - prefix.length - suffix.length;
  return `${prefix}${fitText(name, avail)}${suffix}`;
}

function waLink(phone, message) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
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

function validateCatalogs(idData, enData) {
  for (const [label, data, priceKey] of [
    ["id", idData, "priceIdr"],
    ["en", enData, "priceUsd"],
  ]) {
    const catIds = new Set(data.categories.map((c) => c.id));
    const seenSkus = new Set();
    const seenSlugs = new Set();
    for (const svc of data.services) {
      for (const key of ["sku", "slug", "category", "title", "summary", priceKey, "turnaround"]) {
        if (!svc[key]) throw new Error(`[${label}] Service missing required field ${key}: ${JSON.stringify(svc)}`);
      }
      if (svc.partnerRef) {
        for (const key of ["title", "text", "cta", "href"]) {
          if (!svc.partnerRef[key]) throw new Error(`[${label}] ${svc.sku}: partnerRef missing ${key}`);
        }
      }
      if (!catIds.has(svc.category)) throw new Error(`[${label}] ${svc.sku}: unknown category ${svc.category}`);
      if (seenSkus.has(svc.sku)) throw new Error(`[${label}] Duplicate SKU: ${svc.sku}`);
      if (seenSlugs.has(svc.slug)) throw new Error(`[${label}] Duplicate slug: ${svc.slug}`);
      seenSkus.add(svc.sku);
      seenSlugs.add(svc.slug);
    }
  }

  const idSlugs = idData.services.map((s) => `${s.sku}:${s.slug}`).join(",");
  const enSlugs = enData.services.map((s) => `${s.sku}:${s.slug}`).join(",");
  if (idSlugs !== enSlugs) {
    throw new Error("SKU/slug mismatch between data/services.json and data/services.en.json");
  }
}

const LOCALES = {
  id: {
    lang: "id",
    ogLocale: "id_ID",
    prefix: "",
    homeHref: "/",
    currency: "IDR",
    priceKey: "priceIdr",
    formatPrice: (n) => `Rp ${Number(n).toLocaleString("id-ID")}`,
    ui: {
      brandAria: "Bizzagi Beranda",
      navAria: "Navigasi utama",
      navHome: "Beranda",
      navServices: "Layanan",
      navTerms: "Ketentuan",
      navPortfolio: "Portofolio",
      navBlog: "Blog",
      navContact: "Kontak",
      themeAria: "Beralih mode terang atau gelap",
      menuAria: "Buka menu navigasi",
      generalWaText: "Halo Tim Bizzagi, saya ingin konsultasi mengenai katalog layanan Bizzagi.",
      footerWaText: "Halo Tim Bizzagi, saya ingin bertanya tentang layanan dan harga Bizzagi.",
      footerTagline: (legal) =>
        `Service-as-a-Software dari ${legal} — layanan digital, engineering, audit keamanan, dan otomasi AI dengan ruang lingkup tertulis dan harga terbuka.`,
      footerChatWa: "Chat WhatsApp",
      catalogTitle: (count) => `Katalog ${count} Layanan & Harga Terbuka | Bizzagi`,
      catalogDesc: (count) =>
        `Katalog ${count} SKU Service-as-a-Software Bizzagi dengan harga mulai IDR: Web & App, Technical SEO, Optimasi Shopee, Security Audit, AI Automation, dan Data & AI.`,
      catalogItemListName: "Katalog Layanan Service-as-a-Software Bizzagi",
      heroEyebrow: "SERVICE-AS-A-SOFTWARE &middot; HARGA TERBUKA",
      heroH1: "Semua layanan Bizzagi, <em>dalam satu daftar harga.</em>",
      heroLead:
        "Kami menjual hasil kerja yang selesai, bukan sekadar akses software atau proses penawaran panjang. Setiap SKU di bawah memiliki ruang lingkup tertulis, kriteria selesai (quality gate), harga mulai dalam Rupiah, dan ketentuannya sendiri.",
      heroExplore: (count) => `Jelajahi ${count} SKU layanan &darr;`,
      heroHow: "Cara memesan",
      heroWa: "Chat lewat WhatsApp",
      fallbackWaText:
        "Halo Tim Bizzagi, pekerjaan yang saya cari belum ada di katalog SKU. Saya ingin ceritakan kebutuhan saya:",
      statsAria: "Ringkasan katalog",
      statSkus: "SKU layanan terstandar",
      statCats: "Pilar kapabilitas inti",
      statScope: "Scope &amp; harga tertulis",
      statQa: "Verifikasi kualitas sebelum serah terima",
      searchPlaceholder: "Cari layanan: landing page, pen test, shopee, seo, bot, ai agent...",
      searchAria: "Cari layanan Bizzagi",
      clearSearchAria: "Hapus pencarian",
      categoryAria: "Filter kategori layanan",
      allCategories: (count) => `Semua kategori (${count})`,
      skuCount: (count) => `${count} SKU`,
      toolbarWaLabel: "Pesan custom via WhatsApp",
      emptyTitle: "Tidak ditemukan SKU yang cocok",
      emptyBody:
        "Coba kata kunci lain atau kirim ringkasan kebutuhan Anda lewat WhatsApp agar kami bantu petakan scope &amp; estimasi tetapnya.",
      emptyWa: "Ceritakan lewat WhatsApp",
      fromPrefix: "Mulai",
      howTitle: "Cara memesan",
      howSub: "Empat langkah deterministik. Aturan yang sama berlaku untuk semua SKU.",
      rulesTitle: "Tiga aturan yang tidak kami langgar",
      rulesSub: "Menjaga hasil kerja tetap terprediksi, tepat waktu, dan adil bagi kedua pihak.",
      faqTitle: "Pertanyaan yang sering diajukan",
      faqSub: "Ringkasan cepat sebelum Anda memilih SKU.",
      faqPrompt: "Masih ada pertanyaan atau butuh paket khusus?",
      faqWa: "Tanya lewat WhatsApp",
      detailDesc: (svc, price) =>
        fitText(`${svc.summary} Mulai ${price}, estimasi ${svc.turnaround}, scope tertulis & quality gate.`, 155),
      detailWaText: (svc, price) =>
        `Halo Tim Bizzagi, saya tertarik memesan layanan ${svc.sku} — ${svc.title} (Mulai ${price}). Boleh dibantu proses Tahap 1?`,
      secDeliverables: "Apa yang Anda dapatkan",
      secQa: "Kriteria selesai (Quality Gate)",
      secInputs: "Yang dibutuhkan dari Anda sebelum mulai",
      secHow: "Cara memesan",
      detailSteps: [
        "Kirim ringkasan kebutuhan singkat lewat formulir atau WhatsApp",
        "Setujui kerangka kerja &amp; batas ruang lingkup tertulis (Tahap 1)",
        "Tim Bizzagi mengeksekusi, menguji lewat quality gate, dan mengirim preview",
        "Lunasi tagihan, lalu terima penuh seluruh hasil kerja &amp; aksesnya",
      ],
      secMoreIn: (catName) => `Lainnya dalam ${catName}`,
      backAllServices: (count) => `&larr; Lihat semua ${count} layanan`,
      orderCardAria: "Ringkasan harga dan pemesanan",
      slaLabel: "Estimasi pengiriman:",
      btnReadTerms: "Baca ketentuan &amp; batasan layanan",
      btnOrderWa: "Pesan lewat WhatsApp",
      formTitle: "Pesan layanan ini",
      labelName: "Nama Anda",
      phName: "Nama lengkap / perusahaan",
      labelContact: "Email atau WhatsApp",
      phContact: "nama@perusahaan.com / 0812...",
      labelBrief: "Apa yang Anda butuhkan? Beberapa baris sudah cukup.",
      phBrief: "Ceritakan target hasil akhir, URL/toko saat ini, atau tenggat waktu yang diharapkan...",
      agreeHtml: (href, sku) =>
        `Saya telah membaca <a href="${href}">ketentuan &amp; ruang lingkup</a> untuk layanan ${sku}.`,
      btnSubmit: "Kirim permintaan via WhatsApp &rarr;",
      termsIndexTitle: "Ketentuan Layanan & Batas Ruang Lingkup | Bizzagi",
      termsIndexDesc:
        "Aturan kerja standar & ketentuan tertulis per SKU untuk layanan Service-as-a-Software Bizzagi di bawah PT Algonacci Sobat Nusantara.",
      termsEyebrow: (legal) => `KETENTUAN STANDAR &middot; ${legal}`,
      termsIndexH1: "Ketentuan layanan &amp; batas ruang lingkup",
      termsIndexSub:
        "Setiap SKU di Bizzagi berjalan dengan aturan inti yang sama agar hasil kerja dapat diprediksi, bebas biaya tersembunyi, dan jelas batas tanggung jawabnya.",
      termsPerSkuH2: "Ketentuan spesifik per SKU",
      termsPerSkuSub: "Pilih SKU untuk melihat daftar In-Scope, Out-of-Scope, dan Acceptance Criteria.",
      termsRowPrefix: "Ketentuan —",
      svcTermsTitle: (svc) => makeMetaTitle(`Ketentuan ${svc.sku}: `, svc.title),
      svcTermsDesc: (svc) =>
        fitText(`Ruang lingkup tertulis, pengecualian out-of-scope, aturan revisi & serah terima untuk ${svc.sku} ${svc.title} Bizzagi.`, 155),
      svcTermsWaText: (svc) =>
        `Halo Tim Bizzagi, saya sudah membaca ketentuan ${svc.sku} (${svc.title}) dan ingin lanjut pemesanan Tahap 1.`,
      svcTermsH1: (title) => `Ketentuan layanan: ${title}`,
      metaSku: "SKU",
      metaCat: "Kategori",
      metaFrom: "Harga mulai",
      metaSla: "Estimasi",
      metaEffective: "Berlaku",
      tSec1: "1. Ruang lingkup termasuk (In-Scope)",
      tSec2: "2. Tidak termasuk (Out-of-Scope)",
      tSec3: "3. Kewajiban input dari klien",
      tSec4: "4. Kriteria penerimaan &amp; quality gate",
      tSec5: "5. Aturan revisi, pembayaran &amp; kepemilikan",
      tRuleRev:
        "<strong>Revisi Tahap 1:</strong> Semua penyesuaian struktur, ruang lingkup, dan alur dilakukan pada Tahap 1 hingga kerangka disetujui tertulis. Perubahan arah di luar kerangka setelah tahap eksekusi dimulai dihitung sebagai SKU tambahan.",
      tRulePay: (legal) =>
        `<strong>Pembayaran:</strong> Tagihan diterbitkan resmi atas nama ${legal}. Serah terima penuh aset final, source code, kredensial produksi, atau laporan final dilakukan setelah pelunasan 100%.`,
      tRuleThird: (note) => `<strong>Biaya pihak ketiga:</strong> ${note}`,
      tRuleOwn:
        "<strong>Kepemilikan:</strong> Setelah pembayaran lunas, seluruh hasil kerja khusus yang dibuat untuk klien pada SKU ini menjadi milik klien sepenuhnya.",
      backToSku: (sku) => `&larr; Kembali ke halaman ${sku}`,
      continueWa: "Lanjut pesan lewat WhatsApp",
    },
  },
  en: {
    lang: "en",
    ogLocale: "en_US",
    prefix: "/en",
    homeHref: "/en",
    currency: "USD",
    priceKey: "priceUsd",
    formatPrice: (n) => `$${Number(n).toLocaleString("en-US")}`,
    ui: {
      brandAria: "Bizzagi Home",
      navAria: "Primary navigation",
      navHome: "Home",
      navServices: "Services",
      navTerms: "Terms",
      navPortfolio: "Portfolio",
      navBlog: "Blog",
      navContact: "Contact",
      themeAria: "Toggle light or dark mode",
      menuAria: "Open navigation menu",
      generalWaText: "Hi Bizzagi Team, I would like to discuss Bizzagi's productized service catalog.",
      footerWaText: "Hi Bizzagi Team, I have a question about Bizzagi's services and pricing.",
      footerTagline: (legal) =>
        `Service-as-a-Software by ${legal} — engineering, growth operations, security audits, and AI automation delivered with written scopes and transparent starting prices.`,
      footerChatWa: "Chat on WhatsApp",
      catalogTitle: (count) => `${count} Productized IT & AI Services (USD) | Bizzagi`,
      catalogDesc: (count) =>
        `${count} fixed-scope Service-as-a-Software SKUs with transparent USD pricing: Web & App, Technical SEO, Marketplace Ops, Security Audits, AI Automation & Data & AI.`,
      catalogItemListName: "Bizzagi Service-as-a-Software Catalog",
      heroEyebrow: "SERVICE-AS-A-SOFTWARE &middot; TRANSPARENT PRICING",
      heroH1: "Every Bizzagi service, <em>in one price sheet.</em>",
      heroLead:
        "We sell completed, verifiable work—not another dashboard your team has to operate or weeks of opaque agency quoting. Every SKU below ships with a written scope, quality gate, transparent USD estimate, and clear terms.",
      heroExplore: (count) => `Browse ${count} service SKUs &darr;`,
      heroHow: "How it works",
      heroWa: "Chat on WhatsApp",
      fallbackWaText:
        "Hi Bizzagi Team, the job I need isn't listed in the SKU catalog yet. Here is what I'm looking to get done:",
      statsAria: "Catalog summary",
      statSkus: "Standardized service SKUs",
      statCats: "Core capability pillars",
      statScope: "Written scopes &amp; pricing",
      statQa: "Human-in-the-loop quality gate",
      searchPlaceholder: "Search services: landing page, pen test, shopee, seo, bot, ai agent...",
      searchAria: "Search Bizzagi services",
      clearSearchAria: "Clear search",
      categoryAria: "Filter service category",
      allCategories: (count) => `All categories (${count})`,
      skuCount: (count) => `${count} SKUs`,
      toolbarWaLabel: "Request custom via WhatsApp",
      emptyTitle: "No matching SKUs found",
      emptyBody:
        "Try another keyword or message us on WhatsApp so we can map your desired outcome into a fixed-scope proposal.",
      emptyWa: "Describe via WhatsApp",
      fromPrefix: "From",
      howTitle: "How to order",
      howSub: "Four deterministic steps. The same clear rules apply to every SKU.",
      rulesTitle: "Three rules we never break",
      rulesSub: "Keeping outcomes predictable, on schedule, and fair for both sides.",
      faqTitle: "Frequently asked questions",
      faqSub: "Quick answers before selecting a SKU.",
      faqPrompt: "Still have questions or need a custom bundle?",
      faqWa: "Ask on WhatsApp",
      detailDesc: (svc, price) =>
        fitText(`${svc.summary} From ${price}, ${svc.turnaround}, written scope & quality gate.`, 155),
      detailWaText: (svc, price) =>
        `Hi Bizzagi Team, I'd like to order ${svc.sku} — ${svc.title} (From ${price}). Can we start Stage 1?`,
      secDeliverables: "What you get",
      secQa: "Acceptance criteria (Quality Gate)",
      secInputs: "What we need from you to start",
      secHow: "How to order",
      detailSteps: [
        "Send a short brief through the order form or WhatsApp",
        "Approve the written blueprint &amp; scope boundaries (Stage 1)",
        "Bizzagi executes, runs quality-gate verification, and shares a preview",
        "Settle the balance and receive complete handoff of all deliverables",
      ],
      secMoreIn: (catName) => `More in ${catName}`,
      backAllServices: (count) => `&larr; View all ${count} services`,
      orderCardAria: "Pricing and order summary",
      slaLabel: "Typical delivery:",
      btnReadTerms: "Read terms &amp; scope boundaries",
      btnOrderWa: "Order via WhatsApp",
      formTitle: "Order this service",
      labelName: "Your name",
      phName: "Full name / company",
      labelContact: "Email or WhatsApp",
      phContact: "you@company.com / +62...",
      labelBrief: "What do you need? A few lines are enough.",
      phBrief: "Share your target outcome, existing URL/store, or desired timeline...",
      agreeHtml: (href, sku) =>
        `I have read the <a href="${href}">terms &amp; scope boundaries</a> for ${sku}.`,
      btnSubmit: "Send request via WhatsApp &rarr;",
      termsIndexTitle: "Service Terms & Scope Boundaries | Bizzagi",
      termsIndexDesc:
        "Standard operating rules and per-SKU written scopes for Bizzagi Service-as-a-Software under PT Algonacci Sobat Nusantara.",
      termsEyebrow: (legal) => `STANDARD TERMS &middot; ${legal}`,
      termsIndexH1: "Service terms &amp; scope boundaries",
      termsIndexSub:
        "Every Bizzagi SKU follows the same core guardrails so delivery stays predictable, free of hidden fees, and crystal clear on accountability.",
      termsPerSkuH2: "Per-SKU written terms",
      termsPerSkuSub: "Select any SKU to inspect its exact In-Scope, Out-of-Scope, and Acceptance Criteria.",
      termsRowPrefix: "Terms —",
      svcTermsTitle: (svc) => makeMetaTitle(`Terms ${svc.sku}: `, svc.title),
      svcTermsDesc: (svc) =>
        fitText(`Written scope, out-of-scope exclusions, revision rules & handoff terms for Bizzagi ${svc.sku} ${svc.title}.`, 155),
      svcTermsWaText: (svc) =>
        `Hi Bizzagi Team, I have read the terms for ${svc.sku} (${svc.title}) and would like to proceed to Stage 1.`,
      svcTermsH1: (title) => `Service terms: ${title}`,
      metaSku: "SKU",
      metaCat: "Category",
      metaFrom: "Starting at",
      metaSla: "Turnaround",
      metaEffective: "Effective",
      tSec1: "1. Included in scope (In-Scope)",
      tSec2: "2. Excluded (Out-of-Scope)",
      tSec3: "3. Required client inputs",
      tSec4: "4. Acceptance criteria &amp; quality gate",
      tSec5: "5. Revisions, payment &amp; ownership",
      tRuleRev:
        "<strong>Stage 1 Revisions:</strong> All structural, scope, and workflow adjustments happen during Stage 1 until the written blueprint is approved. Directional pivots after execution begins are scoped as an additional SKU.",
      tRulePay: (legal) =>
        `<strong>Payment:</strong> Official invoices are issued under ${legal}. Full handoff of final assets, source code, production credentials, or reports occurs upon 100% settlement.`,
      tRuleThird: (note) => `<strong>Third-party costs:</strong> ${note}`,
      tRuleOwn:
        "<strong>Ownership:</strong> Once paid in full, all custom deliverables produced for the client under this SKU belong exclusively to the client.",
      backToSku: (sku) => `&larr; Back to ${sku} page`,
      continueWa: "Continue order on WhatsApp",
    },
  },
};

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

function renderHreflang(pathSuffix) {
  const idUrl = `${SITE}${pathSuffix}`;
  const enUrl = `${SITE}/en${pathSuffix}`;
  return `    <link rel="alternate" hreflang="id" href="${idUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${idUrl}" />`;
}

function renderLangSwitch(localeKey, pathSuffix) {
  const idHref = pathSuffix || "/";
  const enHref = `/en${pathSuffix}`;
  if (localeKey === "en") {
    return `<div class="bz-lang-switch" aria-label="Language switcher"><a href="${idHref}" hreflang="id" lang="id">ID</a><span class="is-current" aria-current="true">EN</span></div>`;
  }
  return `<div class="bz-lang-switch" aria-label="Pilih bahasa"><span class="is-current" aria-current="true">ID</span><a href="${enHref}" hreflang="en" lang="en">EN</a></div>`;
}

function renderHeader(localeKey, loc, meta, activeNav, pathSuffix) {
  const ui = loc.ui;
  const generalWa = waLink(meta.whatsappNumber, ui.generalWaText);
  return `    <header class="bz-header">
      <div class="bz-wrap bz-header-inner">
        <a href="${loc.homeHref}" class="bz-brand" aria-label="${ui.brandAria}">
          <img src="/assets/img/New_bizzagi.png" alt="Bizzagi" class="bz-brand-logo" />
        </a>

        <nav class="bz-nav" data-nav-menu aria-label="${ui.navAria}">
          <a href="${loc.homeHref}">${ui.navHome}</a>
          <a href="${loc.prefix}/services"${activeNav === "services" ? ' class="is-active"' : ""}>${ui.navServices}</a>
          <a href="${loc.prefix}/terms"${activeNav === "terms" ? ' class="is-active"' : ""}>${ui.navTerms}</a>
          <a href="${loc.homeHref}#portfolio">${ui.navPortfolio}</a>
          <a href="/blog">${ui.navBlog}</a>
          <a href="${loc.homeHref}#contact">${ui.navContact}</a>
        </nav>

        <div class="bz-header-actions">
          ${renderLangSwitch(localeKey, pathSuffix)}
          <a href="${generalWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-sm bz-header-cta">WhatsApp</a>
          <button type="button" class="bz-icon-btn" data-theme-toggle aria-label="${ui.themeAria}"></button>
          <button type="button" class="bz-icon-btn bz-mobile-toggle" data-nav-toggle aria-label="${ui.menuAria}" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
    </header>`;
}

function renderFooter(loc, meta) {
  const ui = loc.ui;
  const footerWa = waLink(meta.whatsappNumber, ui.footerWaText);
  return `    <footer class="bz-footer">
      <div class="bz-wrap bz-footer-inner">
        <div class="bz-footer-brand">
          <a href="${loc.homeHref}" class="bz-brand" aria-label="${ui.brandAria}">
            <img src="/assets/img/New_bizzagi.png" alt="Bizzagi" class="bz-brand-logo" />
          </a>
          <p>${escapeHtml(ui.footerTagline(meta.legalEntity))}</p>
          <div class="bz-footer-copy">&copy; 2026 Bizzagi &middot; ${escapeHtml(meta.address)}</div>
        </div>

        <div class="bz-footer-links">
          <a href="${loc.prefix}/services">${ui.navServices}</a>
          <a href="${loc.prefix}/terms">${ui.navTerms}</a>
          <a href="/blog">${ui.navBlog}</a>
          <a href="${loc.homeHref}#portfolio">${ui.navPortfolio}</a>
          <a href="${loc.homeHref}#contact">${ui.navContact}</a>
          <a href="${footerWa}" target="_blank" rel="noopener noreferrer" class="is-wa">${ui.footerChatWa}</a>
        </div>
      </div>
    </footer>

    <script defer src="/assets/js/services.js"></script>`;
}

function renderCatalogPage(localeKey, loc, data, orgSchemaHtml) {
  const { meta, categories, services, process: processSteps, rules, faqs } = data;
  const ui = loc.ui;
  const pathSuffix = "/services";
  const url = `${SITE}${loc.prefix}${pathSuffix}`;
  const title = ui.catalogTitle(services.length);
  const description = ui.catalogDesc(services.length);
  const ogImage = `${SITE}/assets/img/og/banner_services-${localeKey}.webp`;
  const fallbackWa = waLink(meta.whatsappNumber, ui.fallbackWaText);

  const grouped = categories.map((cat) => ({
    ...cat,
    items: services.filter((s) => s.category === cat.id),
  }));

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: ui.catalogItemListName,
    url,
    numberOfItems: services.length,
    itemListElement: services.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${SITE}${loc.prefix}/services/${svc.slug}`,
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
<html lang="${loc.lang}">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
${renderHreflang(pathSuffix)}
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="${loc.ogLocale}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${ogImage}" />

    <script type="application/ld+json">${JSON.stringify(itemListSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "${ui.navHome}", "item": "${SITE}${loc.homeHref}" },
        { "@type": "ListItem", "position": 2, "name": "${ui.navServices}", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader(localeKey, loc, meta, "services", pathSuffix)}

    <main>
      <section class="bz-hero">
        <div class="bz-wrap">
          <div class="bz-eyebrow">${ui.heroEyebrow}</div>
          <h1>${ui.heroH1}</h1>
          <p class="bz-hero-lead">${escapeHtml(ui.heroLead)}</p>
          <div class="bz-hero-actions">
            <a href="#catalog" class="bz-btn bz-btn-primary">${ui.heroExplore(services.length)}</a>
            <a href="#how" class="bz-btn bz-btn-ghost">${ui.heroHow}</a>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">${ui.heroWa}</a>
          </div>

          <div class="bz-stats" aria-label="${ui.statsAria}">
            <div class="bz-stat">
              <div class="bz-stat-value">${services.length}</div>
              <div class="bz-stat-label">${ui.statSkus}</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">${categories.length}</div>
              <div class="bz-stat-label">${ui.statCats}</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">100%</div>
              <div class="bz-stat-label">${ui.statScope}</div>
            </div>
            <div class="bz-stat">
              <div class="bz-stat-value">HITL</div>
              <div class="bz-stat-label">${ui.statQa}</div>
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
                placeholder="${escapeHtml(ui.searchPlaceholder)}"
                aria-label="${escapeHtml(ui.searchAria)}"
              />
              <div class="bz-search-trailing">
                <button type="button" class="bz-search-clear" data-catalog-clear aria-label="${escapeHtml(ui.clearSearchAria)}">&times;</button>
                <span class="bz-match-count" data-catalog-count>${ui.skuCount(services.length)}</span>
              </div>
            </div>

            <div class="bz-select-wrap">
              <select class="bz-select" data-catalog-category aria-label="${escapeHtml(ui.categoryAria)}">
                <option value="all">${escapeHtml(ui.allCategories(categories.length))}</option>
${categories.map((cat) => `                <option value="${cat.id}">${cat.index} — ${escapeHtml(cat.name)}</option>`).join("\n")}
              </select>
              <span class="bz-select-chevron" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </div>

            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-toolbar-wa">
              ${escapeHtml(ui.toolbarWaLabel)}
            </a>
          </div>
        </div>
      </div>

      <section class="bz-catalog">
        <div class="bz-wrap">
          <div class="bz-empty" data-catalog-empty>
            <h3>${escapeHtml(ui.emptyTitle)}</h3>
            <p>${ui.emptyBody}</p>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">${escapeHtml(ui.emptyWa)}</a>
          </div>

${grouped
  .map(
    (cat) => `          <div class="bz-cat-section" id="${cat.id}" data-cat-section="${cat.id}">
            <div class="bz-cat-head">
              <div class="bz-cat-title-group">
                <span class="bz-cat-index">${cat.index}</span>
                <h2>${escapeHtml(cat.name)}</h2>
              </div>
              <span class="bz-mono" style="font-size:0.84rem;color:var(--text-faint)">${ui.skuCount(cat.items.length)}</span>
            </div>
            <p class="bz-cat-desc">${escapeHtml(cat.description)}</p>
            <ul class="bz-sku-list">
${cat.items
  .map((svc) => {
    const searchTokens = [svc.sku, svc.title, svc.summary, cat.name, ...(svc.keywords || [])].join(" ");
    const priceDisplay = loc.formatPrice(svc[loc.priceKey]);
    return `              <li class="bz-sku-item" data-sku-item data-search="${escapeHtml(searchTokens)}">
                <a href="${loc.prefix}/services/${svc.slug}" class="bz-sku-row">
                  <span class="bz-sku-code">${escapeHtml(svc.sku)}</span>
                  <span class="bz-sku-title">${escapeHtml(svc.title)}</span>
                  <span class="bz-sku-sla">${escapeHtml(svc.turnaround)}</span>
                  <span class="bz-sku-price">${ui.fromPrefix} ${priceDisplay}</span>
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
            <h2>${escapeHtml(ui.howTitle)}</h2>
            <p>${escapeHtml(ui.howSub)}</p>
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
            <h2>${escapeHtml(ui.rulesTitle)}</h2>
            <p>${escapeHtml(ui.rulesSub)}</p>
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
            <h2>${escapeHtml(ui.faqTitle)}</h2>
            <p>${escapeHtml(ui.faqSub)}</p>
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
            <span style="color:var(--text-muted)">${escapeHtml(ui.faqPrompt)}</span>
            <a href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-sm">${escapeHtml(ui.faqWa)}</a>
          </div>
        </div>
      </section>
    </main>

${renderFooter(loc, meta)}
  </body>
</html>
`;
}

function renderServiceDetailPage(localeKey, loc, data, svc, category, siblings, orgSchemaHtml) {
  const { meta, services } = data;
  const ui = loc.ui;
  const pathSuffix = `/services/${svc.slug}`;
  const url = `${SITE}${loc.prefix}${pathSuffix}`;
  const priceRaw = svc[loc.priceKey];
  const priceDisplay = loc.formatPrice(priceRaw);
  const title = makeMetaTitle(`${svc.sku} – `, svc.title);
  const description = ui.detailDesc(svc, priceDisplay);
  const ogImage = `${SITE}/assets/img/og/banner_sku-${localeKey}-${svc.slug}.webp`;
  const directWa = waLink(meta.whatsappNumber, ui.detailWaText(svc, priceDisplay));
  const partnerNote = svc.partnerRef
    ? `
            <aside class="bz-partner-note">
              <h2>${escapeHtml(svc.partnerRef.title)}</h2>
              <p>${escapeHtml(svc.partnerRef.text)}</p>
              <a href="${escapeHtml(svc.partnerRef.href)}" class="bz-btn bz-btn-ghost bz-btn-sm" target="_blank" rel="noopener noreferrer">${escapeHtml(svc.partnerRef.cta)}</a>
            </aside>`
    : "";

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: svc.title,
    serviceType: category.name,
    description: svc.summary,
    url,
    provider: { "@id": ORG_ID },
    areaServed: localeKey === "en" ? ["ID", "Global"] : "ID",
    offers: {
      "@type": "Offer",
      priceCurrency: loc.currency,
      price: String(priceRaw),
      url,
      availability: "https://schema.org/InStock",
    },
  };

  return `<!DOCTYPE html>
<html lang="${loc.lang}">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
${renderHreflang(pathSuffix)}
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="keywords" content="${escapeHtml((svc.keywords || []).join(", "))}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="${loc.ogLocale}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${ogImage}" />

    <script type="application/ld+json">${JSON.stringify(serviceSchema)}</script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "${ui.navHome}", "item": "${SITE}${loc.homeHref}" },
        { "@type": "ListItem", "position": 2, "name": "${ui.navServices}", "item": "${SITE}${loc.prefix}/services" },
        { "@type": "ListItem", "position": 3, "name": "${escapeHtml(svc.title)}", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader(localeKey, loc, meta, "services", pathSuffix)}

    <main class="bz-detail-shell">
      <div class="bz-wrap">
        <div class="bz-detail-grid">
          <div class="bz-detail-main">
            <nav class="bz-eyebrow" aria-label="Breadcrumb">
              <span style="color:var(--accent)">${escapeHtml(svc.sku)}</span>
              <span>/</span>
              <a href="${loc.prefix}/services#${category.id}">${escapeHtml(category.name)}</a>
            </nav>

            <h1>${escapeHtml(svc.title)}</h1>
            <p class="bz-detail-summary">${escapeHtml(svc.summary)}</p>${partnerNote}

            <section class="bz-detail-block">
              <h2>${escapeHtml(ui.secDeliverables)}</h2>
              <ul class="bz-plain-list">
${svc.deliverables.map((d) => `                <li>${escapeHtml(d)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>${escapeHtml(ui.secQa)}</h2>
              <ul class="bz-plain-list is-muted">
${svc.acceptanceCriteria.map((c) => `                <li>${escapeHtml(c)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>${escapeHtml(ui.secInputs)}</h2>
              <ul class="bz-plain-list is-muted">
${svc.clientInputs.map((i) => `                <li>${escapeHtml(i)}</li>`).join("\n")}
              </ul>
            </section>

            <section class="bz-detail-block">
              <h2>${escapeHtml(ui.secHow)}</h2>
              <ol class="bz-plain-list is-numbered">
${ui.detailSteps.map((step, i) => `                <li><span class="bz-li-num">0${i + 1}</span><span>${step}</span></li>`).join("\n")}
              </ol>
            </section>

            <section class="bz-detail-block">
              <h2>${escapeHtml(ui.secMoreIn(category.name))}</h2>
              <ul class="bz-sku-list">
${siblings
  .map(
    (item) => `                <li class="bz-sku-item">
                  <a href="${loc.prefix}/services/${item.slug}" class="bz-sku-row">
                    <span class="bz-sku-code">${escapeHtml(item.sku)}</span>
                    <span class="bz-sku-title">${escapeHtml(item.title)}</span>
                    <span class="bz-sku-sla">${escapeHtml(item.turnaround)}</span>
                    <span class="bz-sku-price">${loc.formatPrice(item[loc.priceKey])}</span>
                  </a>
                </li>`
  )
  .join("\n")}
              </ul>
              <div style="margin-top:18px">
                <a href="${loc.prefix}/services" class="bz-btn bz-btn-ghost bz-btn-sm">${ui.backAllServices(services.length)}</a>
              </div>
            </section>
          </div>

          <aside class="bz-order-card" aria-label="${escapeHtml(ui.orderCardAria)}">
            <div class="bz-price-label">${escapeHtml(ui.fromPrefix)}</div>
            <div class="bz-price-amount">${priceDisplay}</div>
            <p class="bz-price-note">${escapeHtml(svc.priceNote)}</p>

            <div class="bz-sla-line">
              <span>${escapeHtml(ui.slaLabel)}</span> ${escapeHtml(svc.turnaround)}
            </div>

            <div class="bz-order-actions">
              <a href="${loc.prefix}/terms/${svc.slug}" class="bz-btn bz-btn-ghost bz-btn-block">${ui.btnReadTerms}</a>
              <a href="${directWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa bz-btn-block">${escapeHtml(ui.btnOrderWa)}</a>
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
              <h3>${escapeHtml(ui.formTitle)}</h3>
              <div class="bz-field">
                <label for="order-name">${escapeHtml(ui.labelName)}</label>
                <input id="order-name" name="name" type="text" class="bz-input" placeholder="${escapeHtml(ui.phName)}" required />
              </div>
              <div class="bz-field">
                <label for="order-contact">${escapeHtml(ui.labelContact)}</label>
                <input id="order-contact" name="contact" type="text" class="bz-input" placeholder="${escapeHtml(ui.phContact)}" required />
              </div>
              <div class="bz-field">
                <label for="order-brief">${escapeHtml(ui.labelBrief)}</label>
                <textarea id="order-brief" name="brief" class="bz-textarea" placeholder="${escapeHtml(ui.phBrief)}" required></textarea>
              </div>
              <label class="bz-checkbox">
                <input type="checkbox" name="agree" required />
                <span>${ui.agreeHtml(`${loc.prefix}/terms/${svc.slug}`, escapeHtml(svc.sku))}</span>
              </label>
              <button type="submit" class="bz-btn bz-btn-primary bz-btn-block">${ui.btnSubmit}</button>
              <div class="bz-form-status" data-form-status aria-live="polite"></div>
            </form>
          </aside>
        </div>
      </div>
    </main>

${renderFooter(loc, meta)}
  </body>
</html>
`;
}

function renderTermsIndexPage(localeKey, loc, data, orgSchemaHtml) {
  const { meta, rules, services } = data;
  const ui = loc.ui;
  const pathSuffix = "/terms";
  const url = `${SITE}${loc.prefix}${pathSuffix}`;

  return `<!DOCTYPE html>
<html lang="${loc.lang}">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(ui.termsIndexTitle)}</title>
    <link rel="canonical" href="${url}" />
${renderHreflang(pathSuffix)}
    <meta name="title" content="${escapeHtml(ui.termsIndexTitle)}" />
    <meta name="description" content="${escapeHtml(ui.termsIndexDesc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(ui.termsIndexTitle)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="${loc.ogLocale}" />
    <meta property="og:description" content="${escapeHtml(ui.termsIndexDesc)}" />
    <meta property="og:image" content="${SITE}/assets/img/og/banner_terms-${localeKey}.webp" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(ui.termsIndexTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ui.termsIndexDesc)}" />
    <meta name="twitter:image" content="${SITE}/assets/img/og/banner_terms-${localeKey}.webp" />
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader(localeKey, loc, meta, "terms", pathSuffix)}

    <main class="bz-terms-shell">
      <div class="bz-wrap">
        <div class="bz-terms-container">
          <div class="bz-eyebrow">${ui.termsEyebrow(escapeHtml(meta.legalEntity))}</div>
          <h1 class="bz-serif" style="margin:14px 0 14px;font-size:clamp(2rem,4vw,3.1rem);line-height:1.1">${ui.termsIndexH1}</h1>
          <p style="color:var(--text-muted);margin:0 0 32px">${escapeHtml(ui.termsIndexSub)}</p>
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
          <h2>${escapeHtml(ui.termsPerSkuH2)}</h2>
          <p>${escapeHtml(ui.termsPerSkuSub)}</p>
        </div>
        <ul class="bz-sku-list">
${services
  .map(
    (svc) => `          <li class="bz-sku-item">
            <a href="${loc.prefix}/terms/${svc.slug}" class="bz-sku-row">
              <span class="bz-sku-code">${escapeHtml(svc.sku)}</span>
              <span class="bz-sku-title">${escapeHtml(ui.termsRowPrefix)} ${escapeHtml(svc.title)}</span>
              <span class="bz-sku-sla">${escapeHtml(svc.turnaround)}</span>
              <span class="bz-sku-price">${loc.formatPrice(svc[loc.priceKey])}</span>
            </a>
          </li>`
  )
  .join("\n")}
        </ul>
      </div>
    </main>

${renderFooter(loc, meta)}
  </body>
</html>
`;
}

function renderServiceTermsPage(localeKey, loc, data, svc, category, orgSchemaHtml) {
  const { meta } = data;
  const ui = loc.ui;
  const pathSuffix = `/terms/${svc.slug}`;
  const url = `${SITE}${loc.prefix}${pathSuffix}`;
  const priceDisplay = loc.formatPrice(svc[loc.priceKey]);
  const title = ui.svcTermsTitle(svc);
  const description = ui.svcTermsDesc(svc);
  const ogImage = `${SITE}/assets/img/og/banner_sku-${localeKey}-${svc.slug}.webp`;
  const orderWa = waLink(meta.whatsappNumber, ui.svcTermsWaText(svc));

  return `<!DOCTYPE html>
<html lang="${loc.lang}">
  <head>
${HEAD_FONTS_AND_CSS}
    <title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${url}" />
${renderHreflang(pathSuffix)}
    <meta name="title" content="${escapeHtml(title)}" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:site_name" content="Bizzagi" />
    <meta property="og:locale" content="${loc.ogLocale}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${url}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "${ui.navHome}", "item": "${SITE}${loc.homeHref}" },
        { "@type": "ListItem", "position": 2, "name": "${ui.navTerms}", "item": "${SITE}${loc.prefix}/terms" },
        { "@type": "ListItem", "position": 3, "name": "${escapeHtml(svc.sku)} ${escapeHtml(svc.title)}", "item": "${url}" }
      ]
    }
    </script>
    ${orgSchemaHtml}
  </head>

  <body>
${renderHeader(localeKey, loc, meta, "terms", pathSuffix)}

    <main class="bz-terms-shell">
      <div class="bz-wrap">
        <div class="bz-terms-container">
          <nav class="bz-eyebrow" aria-label="Breadcrumb">
            <a href="${loc.prefix}/terms">${ui.navTerms}</a>
            <span>/</span>
            <a href="${loc.prefix}/services/${svc.slug}" style="color:var(--accent)">${escapeHtml(svc.sku)}</a>
          </nav>

          <h1 class="bz-serif" style="margin:14px 0 10px;font-size:clamp(1.9rem,3.6vw,2.9rem);line-height:1.12">
            ${escapeHtml(ui.svcTermsH1(svc.title))}
          </h1>
          <p style="margin:0;color:var(--text-muted)">${escapeHtml(svc.summary)}</p>

          <div class="bz-terms-meta">
            <div>${ui.metaSku}: <strong>${escapeHtml(svc.sku)}</strong></div>
            <div>${ui.metaCat}: <strong>${escapeHtml(category.name)}</strong></div>
            <div>${ui.metaFrom}: <strong>${priceDisplay}</strong></div>
            <div>${ui.metaSla}: <strong>${escapeHtml(svc.turnaround)}</strong></div>
            <div>${ui.metaEffective}: <strong>${escapeHtml(meta.lastUpdated)}</strong></div>
          </div>

          <section class="bz-detail-block">
            <h2>${ui.tSec1}</h2>
            <ul class="bz-plain-list">
${svc.deliverables.map((d) => `              <li>${escapeHtml(d)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>${ui.tSec2}</h2>
            <ul class="bz-plain-list is-muted">
${svc.exclusions.map((e) => `              <li>${escapeHtml(e)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>${ui.tSec3}</h2>
            <ul class="bz-plain-list is-muted">
${svc.clientInputs.map((i) => `              <li>${escapeHtml(i)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>${ui.tSec4}</h2>
            <ul class="bz-plain-list">
${svc.acceptanceCriteria.map((c) => `              <li>${escapeHtml(c)}</li>`).join("\n")}
            </ul>
          </section>

          <section class="bz-detail-block">
            <h2>${ui.tSec5}</h2>
            <ul class="bz-plain-list is-muted">
              <li>${ui.tRuleRev}</li>
              <li>${ui.tRulePay(escapeHtml(meta.legalEntity))}</li>
              <li>${ui.tRuleThird(escapeHtml(svc.priceNote))}</li>
              <li>${ui.tRuleOwn}</li>
            </ul>
          </section>

          <div style="margin-top:36px;display:flex;flex-wrap:wrap;gap:12px">
            <a href="${loc.prefix}/services/${svc.slug}" class="bz-btn bz-btn-ghost">${ui.backToSku(escapeHtml(svc.sku))}</a>
            <a href="${orderWa}" target="_blank" rel="noopener noreferrer" class="bz-btn bz-btn-wa">${escapeHtml(ui.continueWa)}</a>
          </div>
        </div>
      </div>
    </main>

${renderFooter(loc, meta)}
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
          updated: data.updated || data.date || catalogId.meta.lastUpdated,
        };
      })
      .sort((a, b) => b.updated.localeCompare(a.updated) || a.slug.localeCompare(b.slug));
  } catch {
    return [];
  }
}

function buildSitemap() {
  const blogPosts = readBlogEntries();
  const lastUpdated = catalogId.meta.lastUpdated;
  const latestDate = [lastUpdated, blogPosts[0]?.updated].filter(Boolean).sort().reverse()[0];

  const bilingualEntry = (idPath, enPath, changefreq, priority, lastmod = lastUpdated) => {
    const idUrl = `${SITE}${idPath}`;
    const enUrl = `${SITE}${enPath}`;
    const alternates = [
      `        <xhtml:link rel="alternate" hreflang="id" href="${idUrl}" />`,
      `        <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
      `        <xhtml:link rel="alternate" hreflang="x-default" href="${idUrl}" />`,
    ].join("\n");
    return [
      `    <url>\n        <loc>${idUrl}</loc>\n${alternates}\n        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`,
      `    <url>\n        <loc>${enUrl}</loc>\n${alternates}\n        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`,
    ].join("\n");
  };

  const singleEntry = (path, changefreq, priority, lastmod = latestDate) =>
    `    <url>\n        <loc>${SITE}${path}</loc>\n        <lastmod>${lastmod}T00:00:00+00:00</lastmod>\n        <changefreq>${changefreq}</changefreq>\n        <priority>${priority}</priority>\n    </url>`;

  const urls = [
    bilingualEntry("/", "/en", "daily", "1.00", latestDate),
    bilingualEntry("/services", "/en/services", "weekly", "0.95", lastUpdated),
    ...catalogId.services.map((svc) =>
      bilingualEntry(`/services/${svc.slug}`, `/en/services/${svc.slug}`, "weekly", "0.85", lastUpdated)
    ),
    bilingualEntry("/terms", "/en/terms", "monthly", "0.50", lastUpdated),
    ...catalogId.services.map((svc) =>
      bilingualEntry(`/terms/${svc.slug}`, `/en/terms/${svc.slug}`, "monthly", "0.45", lastUpdated)
    ),
    singleEntry("/blog", "weekly", "0.80"),
    ...blogPosts.map((post) => singleEntry(`/blog/${post.slug}`, "monthly", "0.70", post.updated)),
  ];

  writeFileSync(
    join(ROOT, "sitemap.xml"),
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
  );
}

function buildLocale(localeKey, data, orgSchemaHtml) {
  const loc = LOCALES[localeKey];
  const baseDir = localeKey === "en" ? join(ROOT, "en") : ROOT;
  mkdirSync(join(baseDir, "services"), { recursive: true });
  mkdirSync(join(baseDir, "terms"), { recursive: true });

  writeFileSync(join(baseDir, "services.html"), renderCatalogPage(localeKey, loc, data, orgSchemaHtml));
  writeFileSync(join(baseDir, "terms.html"), renderTermsIndexPage(localeKey, loc, data, orgSchemaHtml));

  const categoryMap = new Map(data.categories.map((c) => [c.id, c]));
  for (const svc of data.services) {
    const category = categoryMap.get(svc.category);
    const siblings = data.services.filter((item) => item.category === svc.category && item.slug !== svc.slug);
    writeFileSync(
      join(baseDir, "services", `${svc.slug}.html`),
      renderServiceDetailPage(localeKey, loc, data, svc, category, siblings, orgSchemaHtml)
    );
    writeFileSync(
      join(baseDir, "terms", `${svc.slug}.html`),
      renderServiceTermsPage(localeKey, loc, data, svc, category, orgSchemaHtml)
    );
  }
}

export function buildServices() {
  validateCatalogs(catalogId, catalogEn);
  const orgSchemaHtml = organizationSchema();

  buildLocale("id", catalogId, orgSchemaHtml);
  buildLocale("en", catalogEn, orgSchemaHtml);
  buildSitemap();

  return {
    locales: ["id", "en"],
    categories: catalogId.categories.length,
    servicesPerLocale: catalogId.services.length,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = buildServices();
  console.log(
    `services — ${result.servicesPerLocale} SKUs × ${result.locales.length} locales (${result.locales.join(", ")}) across ${result.categories} categories (+ terms & hreflang sitemap)`
  );
}
