export const SITE = "https://bizzagi.com";
export const ORG_ID = `${SITE}/#organization`;

const orgDescription = {
  id: "Platform Service-as-a-Software di Jakarta di bawah PT Algonacci Sobat Nusantara dengan katalog layanan terstandar dan harga terbuka: Web & App Engineering, Growth & Digital Operations (SEO, Ads, Social Media), Marketplace Optimization, Security Audits, serta AI Agents & Business Automation.",
  en: "Jakarta-based Service-as-a-Software platform under PT Algonacci Sobat Nusantara with standardized SKUs and transparent pricing: Web & App Engineering, Growth & Digital Operations (SEO, Ads, Social Media), Marketplace Optimization, Security Audits, and AI Agents & Business Automation.",
};

export const organizationSchema = (lang: "id" | "en" = "id") => ({
  "@context": "https://schema.org",
  "@type": ["Organization", "ProfessionalService"],
  "@id": ORG_ID,
  name: "Bizzagi",
  url: `${SITE}/`,
  logo: `${SITE}/assets/img/BIZZAGI.png`,
  image: `${SITE}/assets/img/BIZZAGI.png`,
  description: orgDescription[lang],
  areaServed: "ID",
  address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
  sameAs: ["https://www.instagram.com/bizzagi", "https://www.linkedin.com/company/bizzagi"],
  parentOrganization: { "@id": "https://algonetwork.id/#organization" },
});

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export const escapeHtml = (text: string | number) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const waLink = (phone: string, message: string) =>
  `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
