import { imageSize } from "@/lib/image-size";

// Homepage copy per locale, taken verbatim from the former index.html and en/index.html.
const portfolio = [
  ["porto-3", "filter-web", "100 Website Untuk UMKM", "Web development", "App 1"],
  ["porto-2", "filter-campaign", "100 Website Untuk UMKM", "Digital Campaign", "Web 3"],
  ["porto-1", "filter-seo", "Souvia", "SEO Audit", "App 1"],
  ["porto-4", "", "Individual Client", "Copywriting for portfolio", "App 1"],
  ["porto-5", "", "Braincore", "Social media content", "App 1"],
  ["porto-6", "", "Algigod", "Social media content", "App 1"],
  ["porto-7", "", "Fishinc", "UI/UX Design", "App 1"],
  ["porto-8", "", "MyLips", "Social Media Content", "App 1"],
  ["porto-9", "", "Sequis", "Social Media Content", "App 1"],
  ["porto-10", "", "Sequis", "Social Media Content", "App 1"],
  ["porto-11", "", "IGF", "Social Media Content", "App 1"],
  ["porto-12", "", "HIMTI", "Web UI Design", "App 1"],
  ["porto-13", "", "Design Exploration", "Travel Web UI Design", "App 1"],
  ["porto-14", "", "Design Exploration", "Web UI Design", "App 1"],
  ["porto-15", "", "Design Exploration", "Planner UI Design", "App 1"],
  ["porto-16", "", "Design Exploration", "Social Media Content", "App 1"],
  ["porto-17", "", "Wiradiputra", "Social Media Content", "App 1"],
  ["porto-18", "", "Wiradiputra", "Social Media Content", "App 1"],
  ["porto-19", "", "Seedhood", "Social Media Content", "App 1"],
  ["porto-20", "", "IKS", "Social Media Content", "App 1"],
  ["porto-21", "", "Algigod", "Social Media Content", "App 1"],
  ["porto-22", "", "Seedhood", "Social Media Content", "App 1"],
  ["porto-23", "", "Algigod", "Social Media Content", "App 1"],
].map(([image, filter, title, kind, lightboxTitle]) => ({ image, filter, title, kind, lightboxTitle, ...imageSize(`portfolio/${image}.webp`) }));

const team = [
  ["eric", "Eric", "Eric Julianto", "Project Manager", "https://x.com/algonacci", "100"],
  ["alifio", "Alifio", "Alifio Wibisono", "Marketing Officer", "#", "100"],
  ["ijal", "Ijal", "Safrizal Ardana Ardiyansa", "Project Manager", "#", "100"],
  ["doni", "Doni", "Doni Wirawan", "Graphic Designer", "#", "200"],
  ["idham", "Idham", "Idham Ar Rasyid", "Interaction Designer", "#", "200"],
  ["daffa", "Idham", "Daffa Yusuf", "Interaction Designer", "#", "200"],
].map(([image, alt, name, role, twitter, delay]) => ({ image, alt, name, role, twitter, delay }));

const clients = [
  ["SOUVIA.webp", "Souvia"],
  ["Denaza.png", "Denaza"],
  ["IndotekAI.png", "Indotek.ai"],
  ["Optimaxx.png", "Optimaxx"],
  ["Yrama_Widya.png", "Yrama Widya"],
].map(([file, alt]) => ({ file, alt }));

const pillarIcons = ["fa-earth-americas", "fa-searchengin", "fa-store", "fa-shield-halved", "fa-robot"] as const;
const pillarAnchors = ["web-app-engineering", "growth-digital-ops", "marketplace-commerce", "security-audits", "ai-agents-automation"];
const heroIcons = ["ri-code-s-slash-line", "ri-bar-chart-box-line", "ri-store-line", "ri-shield-check-line", "ri-database-2-line"] as const;
const heroLabels = ["Web &amp; App Engineering", "Growth &amp; Digital Ops", "Marketplace Optimization", "Security &amp; Audits", "AI Agents &amp; Automation"];
const featureIcons = ["bx-receipt", "bx-cube-alt", "bx-images", "bx-shield"] as const;
const skuSlugs = [
  ["BZ-001", "one-page-landing-page"],
  ["BZ-003", "company-profile-website"],
  ["BZ-007", "technical-seo-audit"],
  ["BZ-014", "shopee-store-optimization"],
  ["BZ-018", "web-pentest-baseline"],
  ["BZ-023", "ai-whatsapp-support-agent"],
  ["BZ-024", "business-workflow-automation"],
];

const id = {
  lang: "id" as "id" | "en",
  base: "",
  prefix: "",
  homeHref: "/",
  title: "Bizzagi – Service-as-a-Software: Web, SEO, Security &amp; AI",
  canonical: "https://bizzagi.com/",
  description:
    "Platform Service-as-a-Software Bizzagi: 117 SKU dengan harga terbuka untuk web, SEO, marketplace, security, AI, data, consulting, infra, dan training.",
  keywords:
    "service as a software, jasa pembuatan website, technical seo, optimize shopee, penetration testing, ai automation, n8n, digital marketing jakarta",
  ogLocale: "id_ID",
  ogLocaleAlternate: "en_US",
  ogImage: "https://bizzagi.com/assets/img/og.jpg",
  nav: ["Beranda", "Tentang", "Layanan", "Portofolio", "Tim", "Kontak", "Blog"],
  langAria: "Pilih bahasa",
  catalogCta: "Lihat Katalog",
  heroH1: "Hasil Kerja Beres, Bukan Sekadar Tools",
  heroH2: "Platform Service-as-a-Software dengan katalog SKU, ruang lingkup tertulis, dan harga terbuka",
  aboutH3: "Eksekusi Digital &amp; Otomasi Terukur untuk Bisnis Indonesia",
  aboutLead:
    "Di Bizzagi, kami memadukan engineering, workflow terotomasi, dan verifikasi tim berpengalaman di Jakarta untuk menuntaskan pekerjaan digital Anda tanpa proses penawaran berbelit.",
  aboutList: [
    "Katalog layanan terstandar (SKU) dengan ruang lingkup tertulis dan harga mulai terbuka.",
    "Kapabilitas lintas Web Engineering, Technical SEO, Marketplace Optimization, Security Audit, dan AI Automation.",
    "Quality gate &amp; verifikasi manusia (HITL) sebelum setiap deliverable diserahkan penuh.",
  ],
  aboutOutro:
    "Fokus kami sederhana: Anda membayar hasil kerja yang selesai dan bisa diverifikasi—bukan sekadar akses dashboard yang tetap harus Anda kerjakan sendiri.",
  features: [
    ["Katalog SKU &amp; Scope Tertulis", "Setiap layanan memiliki kode SKU, daftar deliverables, dan batasan ruang lingkup jelas sejak awal sebelum eksekusi."],
    ["Workflow Deterministik", "Didukung boilerplate teruji dan pipeline otomasi sehingga hasil konsisten, cepat, dan terukur."],
    ["Quality Gate &amp; Auditabilitas", "Setiap output melewati pemeriksaan kriteria selesai dan review operator manusia sebelum serah terima."],
    ["Kepemilikan Penuh Aset", "Setelah pelunasan, seluruh kode sumber, laporan, dan akses produksi diserahkan penuh kepada bisnis Anda."],
  ],
  servicesTitle: ["Service-as-a-Software", "Productized Services Dengan Harga Terbuka"],
  pillars: [
    ["Web &amp; App Engineering", "Landing page satu halaman, product launch page, company profile multi-halaman, aplikasi web MVP, hingga setup hosting CI/CD dan optimasi kecepatan.", "6 SKU &middot; Mulai Rp 600.000"],
    ["Growth &amp; Digital Operations", "Technical SEO &amp; GEO, paket artikel SEO, iklan Meta Ads, produksi konten sosial media, automasi email, UI/UX Figma, dan bot Discord/Telegram.", "7 SKU &middot; Mulai Rp 1.500.000"],
    ["Marketplace Optimization", "Audit &amp; optimasi toko Shopee, perbaikan katalog 30 SKU produk, pengelolaan iklan marketplace, hingga dashboard analitik order dan margin.", "4 SKU &middot; Mulai Rp 1.200.000"],
    ["Security &amp; Technical Audits", "Web application penetration test (OWASP), audit keamanan API, secret &amp; dependency scanning repositori, serta hardening server Linux &amp; Cloudflare WAF.", "5 SKU &middot; Mulai Rp 1.250.000"],
    ["AI Agents &amp; Business Automation", "AI customer support &amp; sales agent (WhatsApp/Web), automasi workflow n8n &amp; CRM, ekstraksi dokumen/invoice otomatis, hingga AI Knowledge Base (RAG) internal tim.", "6 SKU &middot; Mulai Rp 2.250.000"],
  ],
  pillarCta: "Lihat SKU &rarr;",
  boardEyebrow: "KATALOG SKU UNGGULAN &middot; ZERO-FRICTION PRICING",
  boardH3: "Pilih hasil kerja yang ingin langsung diselesaikan",
  boardSub: "Setiap halaman layanan mencantumkan deliverables tertulis, quality gate, estimasi waktu, dan ketentuannya sebelum Anda memesan.",
  skus: [
    ["Landing page satu halaman", "Mulai Rp 750.000"],
    ["Website company profile multi-halaman", "Mulai Rp 2.500.000"],
    ["Audit &amp; perbaikan Technical SEO + GEO", "Mulai Rp 1.500.000"],
    ["Audit &amp; optimasi toko Shopee menyeluruh", "Mulai Rp 1.500.000"],
    ["Web application penetration test dasar (OWASP)", "Mulai Rp 3.500.000"],
    ["AI Customer Support &amp; Sales Agent (WhatsApp / Web)", "Mulai Rp 3.500.000"],
    ["Automasi workflow bisnis (n8n / Webhook / CRM)", "Mulai Rp 2.500.000"],
  ],
  boardAll: "Lihat semua 117 SKU &amp; harga &rarr;",
  boardTerms: "Baca aturan &amp; ketentuan layanan",
  ctaH3: "Siap Memesan Pekerjaan yang Langsung Beres?",
  ctaP: "Pilih langsung dari katalog SKU Bizzagi dengan ruang lingkup tertulis dan harga terbuka, atau ceritakan target hasil akhir Anda lewat WhatsApp.",
  ctaCatalog: "Lihat Katalog Layanan",
  ctaWaHref:
    "https://api.whatsapp.com/send?phone=6281299851190&text=Halo%20Tim%20Bizzagi%2C%20saya%20ingin%20konsultasi%20mengenai%20katalog%20layanan%20Bizzagi.",
  ctaWa: "Chat WhatsApp",
  portfolioTitle: ["Portofolio", "Karya &amp; Proyek Kami"],
  filters: ["Semua", "SEO", "Campaign", "Social Media", "Web Development"],
  countsH3: "Dampak Kami dalam Angka",
  countsP: "Bizzagi membantu bisnis menuntaskan kebutuhan website, growth, marketplace, keamanan, hingga otomasi operasional secara terukur.",
  counts: [
    ["Klien Puas", "yang telah bertumbuh dan mengoptimalkan operasional digitalnya bersama Bizzagi."],
    ["Proyek Selesai", "dengan standar eksekusi cepat, rapi, dan fokus pada hasil akhir."],
  ],
  teamTitle: ["Tim", "Kenali Tim Kami"],
  contactTitle: ["Kontak", "Hubungi Kami"],
  contactLabels: ["Lokasi:", "Email:", "Telepon:"],
  form: { name: "Nama Anda", email: "Email Anda", subject: "Subjek", message: "Pesan", loading: "Memuat", sent: "Pesan Anda telah terkirim. Terima kasih!", submit: "Kirim Pesan" },
  footerLinksTitle: "Tautan Penting",
  footerLinks: [
    ["/", "Beranda"],
    ["/services", "Katalog Layanan (117 SKU)"],
    ["/terms", "Ketentuan Layanan"],
    ["/en", "English Version"],
    ["/blog", "Blog"],
    ["/blog/jasa-pembuatan-website", "Website untuk Kampanye"],
    ["/blog/jasa-iklan-facebook-instagram", "Brief Iklan Facebook dan Instagram"],
    ["/blog/jasa-social-media-management", "Panduan Social Media Management"],
    ["/blog/apa-itu-seo", "Apa Itu SEO?"],
    ["/blog/social-media-marketing-untuk-bisnis", "Social Media Marketing untuk Bisnis"],
  ],
  footerServicesTitle: "Layanan Kami",
  newsletterText: "Berlangganan email untuk update info terbaru dari kami",
};

type HomeCopy = typeof id;

const en: HomeCopy = {
  lang: "en",
  base: "/",
  prefix: "/en",
  homeHref: "/en",
  title: "Bizzagi – Productized Web, SEO, Security &amp; AI Services",
  canonical: "https://bizzagi.com/en",
  description:
    "Bizzagi Service-as-a-Software: 117 fixed-scope SKUs with transparent USD pricing for web, SEO, marketplace, security, AI, data, consulting, infra, and training.",
  keywords: "service as a software, productized web development, technical seo, shopee optimization, penetration testing, ai automation, n8n, jakarta",
  ogLocale: "en_US",
  ogLocaleAlternate: "id_ID",
  ogImage: "https://bizzagi.com/assets/img/og-en.jpg",
  nav: ["Home", "About", "Services", "Portfolio", "Team", "Contact", "Blog"],
  langAria: "Language switcher",
  catalogCta: "View Catalog",
  heroH1: "Completed Work, Not Another Tool",
  heroH2: "Service-as-a-Software with standardized SKUs, written scopes, and transparent pricing",
  aboutH3: "Verifiable Digital &amp; AI Execution for Modern Businesses",
  aboutLead:
    "At Bizzagi, we combine engineering, automated workflows, and human-in-the-loop verification from our Jakarta team to ship completed digital outcomes without slow agency quoting.",
  aboutList: [
    "Standardized SKU catalog with explicit written scopes and transparent starting prices.",
    "End-to-end capabilities across Web Engineering, Technical SEO, Marketplace Optimization, Security Audits, and AI Automation.",
    "Deterministic quality gates &amp; human-in-the-loop (HITL) checks before every final deliverable handoff.",
  ],
  aboutOutro: "Our focus is simple: you pay for completed, verifiable work— not another software dashboard your team still has to operate themselves.",
  features: [
    ["Standardized SKUs &amp; Written Scopes", "Every service carries a clear SKU code, concrete deliverables, and explicit scope boundaries before work begins."],
    ["Deterministic Workflows", "Backed by proven boilerplates and automated execution pipelines for consistent, fast, and predictable delivery."],
    ["Quality Gates &amp; Auditability", "Every artifact passes explicit acceptance criteria and human operator verification before client handoff."],
    ["100% Asset Ownership", "Upon settlement, all custom source code, audit reports, and production credentials belong completely to your business."],
  ],
  servicesTitle: ["Service-as-a-Software", "Productized Services With Transparent Pricing"],
  pillars: [
    ["Web &amp; App Engineering", "One-page landing pages, product launch pages, multi-page company profiles, web app MVPs, CI/CD hosting setup, and speed optimization.", "6 SKUs &middot; From $39"],
    ["Growth &amp; Digital Operations", "Technical SEO &amp; GEO, static SEO article packs, Meta Ads campaigns, monthly social content ops, email automation, UI/UX Figma kits, and Discord/Telegram bots.", "7 SKUs &middot; From $99"],
    ["Marketplace Optimization", "Shopee store audit &amp; optimization, 30-SKU catalog SEO fixes, marketplace ads management, and automated order/margin analytics dashboards.", "4 SKUs &middot; From $79"],
    ["Security &amp; Technical Audits", "OWASP web application penetration tests, API security audits, repo secret &amp; dependency scanning, plus Linux VPS &amp; Cloudflare WAF hardening.", "5 SKUs &middot; From $79"],
    ["AI Agents &amp; Business Automation", "AI customer support &amp; sales agents (WhatsApp/Web), n8n &amp; CRM workflow automation, document/invoice extraction, and internal RAG knowledge bases.", "6 SKUs &middot; From $149"],
  ],
  pillarCta: "Browse SKUs &rarr;",
  boardEyebrow: "FEATURED SKUS &middot; ZERO-FRICTION PRICING",
  boardH3: "Pick the outcome you want completed next",
  boardSub: "Every dedicated service page lists written deliverables, quality-gate checks, turnaround time, and scope boundaries before you order.",
  skus: [
    ["One-page landing page", "From $49"],
    ["Multi-page company profile website", "From $159"],
    ["Technical SEO + GEO audit &amp; implementation", "From $99"],
    ["End-to-end Shopee store audit &amp; optimization", "From $99"],
    ["Baseline web application penetration test (OWASP)", "From $229"],
    ["AI Customer Support &amp; Sales Agent (WhatsApp / Web)", "From $229"],
    ["Business workflow automation (n8n / Webhook / CRM)", "From $159"],
  ],
  boardAll: "View all 117 SKUs &amp; pricing &rarr;",
  boardTerms: "Read service terms &amp; guardrails",
  ctaH3: "Ready to Ship Completed Work Without the Friction?",
  ctaP: "Choose directly from Bizzagi's SKU catalog with written scopes and transparent starting prices, or tell us your desired outcome on WhatsApp.",
  ctaCatalog: "Browse Service Catalog",
  ctaWaHref:
    "https://api.whatsapp.com/send?phone=6281299851190&text=Hi%20Bizzagi%20Team%2C%20I%20would%20like%20to%20discuss%20Bizzagi%27s%20service%20catalog.",
  ctaWa: "Chat on WhatsApp",
  portfolioTitle: ["Portfolio", "Selected Work &amp; Projects"],
  filters: ["All", "SEO", "Campaign", "Social Media", "Web Development"],
  countsH3: "Our Impact in Numbers",
  countsP: "Bizzagi helps businesses execute web engineering, growth, marketplace optimization, security audits, and operational automation predictably.",
  counts: [
    ["Happy Clients", "who have scaled and streamlined their digital operations with Bizzagi."],
    ["Projects Completed", "with fast, clean execution and strict focus on verifiable outcomes."],
  ],
  teamTitle: ["Team", "Meet Our Team"],
  contactTitle: ["Contact", "Contact Us"],
  contactLabels: ["Location:", "Email:", "Phone:"],
  form: { name: "Your Name", email: "Your Email", subject: "Subject", message: "Message", loading: "Loading", sent: "Your message has been sent. Thank you!", submit: "Send Message" },
  footerLinksTitle: "Useful Links",
  footerLinks: [
    ["/en", "Home"],
    ["/en/services", "Service Catalog (117 SKUs)"],
    ["/en/terms", "Service Terms"],
    ["/", "Versi Bahasa Indonesia"],
    ["/blog", "Blog"],
    ["/blog/jasa-pembuatan-website", "Website untuk Kampanye"],
    ["/blog/jasa-iklan-facebook-instagram", "Brief Iklan Facebook dan Instagram"],
    ["/blog/jasa-social-media-management", "Panduan Social Media Management"],
    ["/blog/apa-itu-seo", "Apa Itu SEO?"],
    ["/blog/social-media-marketing-untuk-bisnis", "Social Media Marketing untuk Bisnis"],
  ],
  footerServicesTitle: "Our Services",
  newsletterText: "Subscribe for productized service updates and guides",
};

export const home = { id, en };
export type { HomeCopy };
export { portfolio, team, clients, pillarIcons, pillarAnchors, heroIcons, heroLabels, featureIcons, skuSlugs };
