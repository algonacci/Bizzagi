import catalogIdJson from "../../data/services.json";
import catalogEnJson from "../../data/services.en.json";

export type Category = { id: string; index: string; name: string; shortName?: string; icon?: string; description: string };
export type PartnerRef = { title: string; text: string; cta: string; href: string };
export type Service = {
  sku: string;
  slug: string;
  category: string;
  featured?: boolean;
  title: string;
  summary: string;
  priceIdr?: number;
  priceUsd?: number;
  priceNote: string;
  turnaround: string;
  keywords?: string[];
  deliverables: string[];
  clientInputs: string[];
  exclusions: string[];
  acceptanceCriteria: string[];
  partnerRef?: PartnerRef;
  updated?: string;
  related?: { href: string; text: string; cta: string };
  guide?: {
    metaTitle: string;
    metaDescription: string;
    title: string;
    intro: string;
    options: { slug: string; text: string }[];
    factorsTitle: string;
    factors: string[];
    faqTitle: string;
    faqs: { q: string; a: string }[];
  };
};
export type Catalog = {
  meta: { brand: string; legalEntity: string; site: string; whatsappNumber: string; whatsappDisplay: string; email: string; address: string; currency: string; lastUpdated: string };
  process: { step: string; title: string; description: string }[];
  rules: { title: string; description: string }[];
  faqs: { q: string; a: string }[];
  categories: Category[];
  services: Service[];
};
export type LocaleKey = "id" | "en";

export const catalogs: Record<LocaleKey, Catalog> = { id: catalogIdJson as Catalog, en: catalogEnJson as Catalog };

const WARRANTY_ADDED = "2026-12-28";
export const TERMS_UPDATED = [WARRANTY_ADDED, catalogs.id.meta.lastUpdated].sort()[1];

export function fitText(text: string, maxLen: number) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const cut = sliced.lastIndexOf(" ");
  return `${(cut > Math.floor(maxLen * 0.6) ? sliced.slice(0, cut) : sliced).replace(/[,.;:–—-]+$/, "")}…`;
}

export function makeMetaTitle(prefix: string, name: string, suffix = " | Bizzagi", maxLen = 62) {
  const full = `${prefix}${name}${suffix}`;
  if (full.length <= maxLen) return full;
  const avail = maxLen - prefix.length - suffix.length;
  return `${prefix}${fitText(name, avail)}${suffix}`;
}

export function validateCatalogs(idData: Catalog, enData: Catalog) {
  for (const [label, data, priceKey] of [
    ["id", idData, "priceIdr"],
    ["en", enData, "priceUsd"],
  ] as const) {
    const catIds = new Set(data.categories.map((c) => c.id));
    const seenSkus = new Set();
    const seenSlugs = new Set();
    for (const svc of data.services) {
      for (const key of ["sku", "slug", "category", "title", "summary", priceKey, "turnaround"] as const) {
        if (!svc[key]) throw new Error(`[${label}] Service missing required field ${key}: ${JSON.stringify(svc)}`);
      }
      if (svc.partnerRef) {
        for (const key of ["title", "text", "cta", "href"] as const) {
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

const LOCALE_DATA = {
  id: {
    lang: "id",
    ogLocale: "id_ID",
    prefix: "",
    homeHref: "/",
    currency: "IDR",
    priceKey: "priceIdr",
    formatPrice: (n: number) => `Rp ${Number(n).toLocaleString("id-ID")}`,
    ui: {
      brandAria: "Bizzagi Beranda",
      navAria: "Navigasi utama",
      navHome: "Beranda",
      navServices: "Layanan",
      navTerms: "Ketentuan",
      navPortfolio: "Portofolio",
      navBlog: "Blog",
      navContact: "Kontak",
      navPrivacy: "Privasi",
      themeAria: "Beralih mode terang atau gelap",
      menuAria: "Buka menu navigasi",
      generalWaText: "Halo Tim Bizzagi, saya ingin konsultasi mengenai katalog layanan Bizzagi.",
      footerWaText: "Halo Tim Bizzagi, saya ingin bertanya tentang layanan dan harga Bizzagi.",
      footerTagline: (legal: string | number) =>
        `Service-as-a-Software dari ${legal}: layanan digital, engineering, audit keamanan, dan otomasi AI dengan ruang lingkup tertulis dan harga terbuka.`,
      footerChatWa: "Chat WhatsApp",
      catalogTitle: (count: string | number) => `Katalog ${count} Layanan & Harga Terbuka | Bizzagi`,
      catalogDesc: (count: string | number) =>
        `Katalog ${count} SKU Bizzagi dengan harga mulai IDR: Web & App, SEO, Marketplace, Security, AI, Data, Consulting, Infra, dan Training.`,
      catalogItemListName: "Katalog Layanan Service-as-a-Software Bizzagi",
      heroEyebrow: "SERVICE-AS-A-SOFTWARE &middot; HARGA TERBUKA",
      heroH1: "Semua layanan Bizzagi, <em>dalam satu daftar harga.</em>",
      heroLead:
        "Kami menjual hasil kerja yang selesai, bukan sekadar akses software atau proses penawaran panjang. Setiap SKU di bawah memiliki ruang lingkup tertulis, kriteria selesai (quality gate), harga mulai dalam Rupiah, dan ketentuannya sendiri.",
      heroExplore: (count: string | number) => `Jelajahi ${count} SKU layanan &darr;`,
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
      allCategories: (count: string | number) => `Semua kategori (${count})`,
      skuCount: (count: string | number) => `${count} SKU`,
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
      detailDesc: (svc: Service, price: string) =>
        fitText(`${svc.summary} Mulai ${price}, estimasi ${svc.turnaround}, scope tertulis & quality gate.`, 155),
      detailWaText: (svc: Service, price: string) =>
        `Halo Tim Bizzagi, saya tertarik memesan layanan ${svc.sku} (${svc.title}), mulai ${price}. Boleh dibantu proses Tahap 1?`,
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
      secMoreIn: (catName: string | number) => `Lainnya dalam ${catName}`,
      backAllServices: (count: string | number) => `&larr; Lihat semua ${count} layanan`,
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
      formPrivacyHtml: (href: string) => `Situs ini tidak menyimpan isian form. Isian hanya disusun menjadi pesan WhatsApp di perangkat Anda. <a href="${href}">Kebijakan privasi</a>`,
      agreeHtml: (href: string, sku: string) =>
        `Saya telah membaca <a href="${href}">ketentuan &amp; ruang lingkup</a> untuk layanan ${sku}.`,
      btnSubmit: "Kirim permintaan via WhatsApp &rarr;",
      termsIndexTitle: "Ketentuan Layanan & Batas Ruang Lingkup | Bizzagi",
      termsIndexDesc:
        "Aturan kerja standar & ketentuan tertulis per SKU untuk layanan Service-as-a-Software Bizzagi di bawah PT Algonacci Sobat Nusantara.",
      termsEyebrow: (legal: string | number) => `KETENTUAN STANDAR &middot; ${legal}`,
      termsIndexH1: "Ketentuan layanan &amp; batas ruang lingkup",
      termsIndexSub:
        "Setiap SKU di Bizzagi berjalan dengan aturan inti yang sama agar hasil kerja dapat diprediksi, bebas biaya tersembunyi, dan jelas batas tanggung jawabnya.",
      warrantyTitle: "Garansi perbaikan 30 hari",
      warrantyText:
        "Bila ada fungsi dalam ruang lingkup yang disepakati tidak berjalan sesuai kesepakatan, kami memperbaikinya tanpa biaya selama 30 hari setelah serah terima. Fitur baru, perubahan yang dibuat pihak lain, dan gangguan layanan pihak ketiga tidak termasuk.",
      termsPerSkuH2: "Ketentuan spesifik per SKU",
      termsPerSkuSub: "Pilih SKU untuk melihat daftar In-Scope, Out-of-Scope, dan Acceptance Criteria.",
      termsRowPrefix: "Ketentuan:",
      svcTermsTitle: (svc: Service) => makeMetaTitle(`Ketentuan ${svc.sku}: `, svc.title),
      svcTermsDesc: (svc: Service) =>
        fitText(`Ruang lingkup tertulis, pengecualian out-of-scope, aturan revisi & serah terima untuk ${svc.sku} ${svc.title} Bizzagi.`, 155),
      svcTermsWaText: (svc: Service) =>
        `Halo Tim Bizzagi, saya sudah membaca ketentuan ${svc.sku} (${svc.title}) dan ingin lanjut pemesanan Tahap 1.`,
      svcTermsH1: (title: string | number) => `Ketentuan layanan: ${title}`,
      metaSku: "SKU",
      metaCat: "Kategori",
      metaFrom: "Harga mulai",
      metaSla: "Estimasi",
      metaEffective: "Berlaku",
      tSec1: "1. Ruang lingkup termasuk (In-Scope)",
      tSec2: "2. Tidak termasuk (Out-of-Scope)",
      tSec3: "3. Kewajiban input dari klien",
      tSec4: "4. Kriteria penerimaan &amp; quality gate",
      tSec5: "5. Aturan revisi, pembayaran, kepemilikan &amp; garansi",
      tRuleRev:
        "<strong>Revisi Tahap 1:</strong> Semua penyesuaian struktur, ruang lingkup, dan alur dilakukan pada Tahap 1 hingga kerangka disetujui tertulis. Perubahan arah di luar kerangka setelah tahap eksekusi dimulai dihitung sebagai SKU tambahan.",
      tRulePay: (legal: string | number) =>
        `<strong>Pembayaran:</strong> Tagihan diterbitkan resmi atas nama ${legal}. Serah terima penuh aset final, source code, kredensial produksi, atau laporan final dilakukan setelah pelunasan 100%.`,
      tRuleThird: (note: string | number) => `<strong>Biaya pihak ketiga:</strong> ${note}`,
      tRuleOwn:
        "<strong>Kepemilikan:</strong> Setelah pembayaran lunas, seluruh hasil kerja khusus yang dibuat untuk klien pada SKU ini menjadi milik klien sepenuhnya.",
      backToSku: (sku: string | number) => `&larr; Kembali ke halaman ${sku}`,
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
    formatPrice: (n: number) => `$${Number(n).toLocaleString("en-US")}`,
    ui: {
      brandAria: "Bizzagi Home",
      navAria: "Primary navigation",
      navHome: "Home",
      navServices: "Services",
      navTerms: "Terms",
      navPortfolio: "Portfolio",
      navBlog: "Blog",
      navContact: "Contact",
      navPrivacy: "Privacy",
      themeAria: "Toggle light or dark mode",
      menuAria: "Open navigation menu",
      generalWaText: "Hi Bizzagi Team, I would like to discuss Bizzagi's productized service catalog.",
      footerWaText: "Hi Bizzagi Team, I have a question about Bizzagi's services and pricing.",
      footerTagline: (legal: string | number) =>
        `Service-as-a-Software by ${legal}: engineering, growth operations, security audits, and AI automation delivered with written scopes and transparent starting prices.`,
      footerChatWa: "Chat on WhatsApp",
      catalogTitle: (count: string | number) => `${count} Productized IT & AI Services (USD) | Bizzagi`,
      catalogDesc: (count: string | number) =>
        `${count} fixed-scope Service-as-a-Software SKUs with transparent USD pricing: Web & App, SEO, Marketplace, Security, AI, Data, Consulting, Infra & Training.`,
      catalogItemListName: "Bizzagi Service-as-a-Software Catalog",
      heroEyebrow: "SERVICE-AS-A-SOFTWARE &middot; TRANSPARENT PRICING",
      heroH1: "Every Bizzagi service, <em>in one price sheet.</em>",
      heroLead:
        "We sell completed, verifiable work, not another dashboard your team has to operate or weeks of opaque agency quoting. Every SKU below ships with a written scope, quality gate, transparent USD estimate, and clear terms.",
      heroExplore: (count: string | number) => `Browse ${count} service SKUs &darr;`,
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
      allCategories: (count: string | number) => `All categories (${count})`,
      skuCount: (count: string | number) => `${count} SKUs`,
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
      detailDesc: (svc: Service, price: string) =>
        fitText(`${svc.summary} From ${price}, ${svc.turnaround}, written scope & quality gate.`, 155),
      detailWaText: (svc: Service, price: string) =>
        `Hi Bizzagi Team, I'd like to order ${svc.sku} (${svc.title}), from ${price}. Can we start Stage 1?`,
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
      secMoreIn: (catName: string | number) => `More in ${catName}`,
      backAllServices: (count: string | number) => `&larr; View all ${count} services`,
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
      formPrivacyHtml: (href: string) => `This site does not store the form. It only becomes a WhatsApp message on your device. <a href="${href}">Privacy policy</a>`,
      agreeHtml: (href: string, sku: string) =>
        `I have read the <a href="${href}">terms &amp; scope boundaries</a> for ${sku}.`,
      btnSubmit: "Send request via WhatsApp &rarr;",
      termsIndexTitle: "Service Terms & Scope Boundaries | Bizzagi",
      termsIndexDesc:
        "Standard operating rules and per-SKU written scopes for Bizzagi Service-as-a-Software under PT Algonacci Sobat Nusantara.",
      termsEyebrow: (legal: string | number) => `STANDARD TERMS &middot; ${legal}`,
      termsIndexH1: "Service terms &amp; scope boundaries",
      termsIndexSub:
        "Every Bizzagi SKU follows the same core guardrails so delivery stays predictable, free of hidden fees, and crystal clear on accountability.",
      warrantyTitle: "30-day bug warranty",
      warrantyText:
        "If a function in the agreed scope does not work as agreed, we fix it free of charge within 30 days after handover. New features, changes made by others, and faults in third-party services are not covered.",
      termsPerSkuH2: "Per-SKU written terms",
      termsPerSkuSub: "Select any SKU to inspect its exact In-Scope, Out-of-Scope, and Acceptance Criteria.",
      termsRowPrefix: "Terms:",
      svcTermsTitle: (svc: Service) => makeMetaTitle(`Terms ${svc.sku}: `, svc.title),
      svcTermsDesc: (svc: Service) =>
        fitText(`Written scope, out-of-scope exclusions, revision rules & handoff terms for Bizzagi ${svc.sku} ${svc.title}.`, 155),
      svcTermsWaText: (svc: Service) =>
        `Hi Bizzagi Team, I have read the terms for ${svc.sku} (${svc.title}) and would like to proceed to Stage 1.`,
      svcTermsH1: (title: string | number) => `Service terms: ${title}`,
      metaSku: "SKU",
      metaCat: "Category",
      metaFrom: "Starting at",
      metaSla: "Turnaround",
      metaEffective: "Effective",
      tSec1: "1. Included in scope (In-Scope)",
      tSec2: "2. Excluded (Out-of-Scope)",
      tSec3: "3. Required client inputs",
      tSec4: "4. Acceptance criteria &amp; quality gate",
      tSec5: "5. Revisions, payment, ownership &amp; warranty",
      tRuleRev:
        "<strong>Stage 1 Revisions:</strong> All structural, scope, and workflow adjustments happen during Stage 1 until the written blueprint is approved. Directional pivots after execution begins are scoped as an additional SKU.",
      tRulePay: (legal: string | number) =>
        `<strong>Payment:</strong> Official invoices are issued under ${legal}. Full handoff of final assets, source code, production credentials, or reports occurs upon 100% settlement.`,
      tRuleThird: (note: string | number) => `<strong>Third-party costs:</strong> ${note}`,
      tRuleOwn:
        "<strong>Ownership:</strong> Once paid in full, all custom deliverables produced for the client under this SKU belong exclusively to the client.",
      backToSku: (sku: string | number) => `&larr; Back to ${sku} page`,
      continueWa: "Continue order on WhatsApp",
    },
  },
};

export type Locale = (typeof LOCALE_DATA)[LocaleKey];
export const LOCALES: Record<LocaleKey, Locale> = LOCALE_DATA;
export const priceOf = (loc: Locale, svc: Service) => svc[loc.priceKey as "priceIdr" | "priceUsd"] as number;

validateCatalogs(catalogs.id, catalogs.en);
