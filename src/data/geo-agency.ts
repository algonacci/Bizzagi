export const GEO_AGENCY_UPDATED = "2026-12-28";

const RETAINER_IDR = 3500000;
const retainerPrice = `Rp${RETAINER_IDR.toLocaleString("en-US")}`;

export const geoAgency = {
  title: "GEO Agency & B2B SaaS Website Design, SE Asia | Bizzagi",
  description:
    "Bizzagi builds B2B SaaS websites and content that buyers and AI search tools can read. Compare GEO with SEO, see the scope, and check starting prices.",
  h1: "B2B SaaS website design and GEO agency for Southeast Asia",
  lead: "Your buyers read for weeks before they book a demo, and more of that reading happens inside ChatGPT, Perplexity, and Google. We build the pages both the buyer and the tool need to find.",
  waText: "Hi Bizzagi Team, we sell B2B software and would like to discuss our website and GEO.",
  buyersTitle: "What a long sales cycle asks of your website",
  buyers: [
    {
      who: "The person who will use it",
      asks: "Does it do my job, and does it work with the tools we already have?",
      page: "Product and use case pages, with an integration list in plain text.",
    },
    {
      who: "The person who pays",
      asks: "What does it cost, and has a company like ours done this?",
      page: "A pricing page and case studies that show the starting point, the work, and the result.",
    },
    {
      who: "The person who can say no",
      asks: "Where is our data kept, and what happens if we leave?",
      page: "Security, data export, and contract answers that do not need a call.",
    },
  ],
  compareTitle: "How GEO differs from traditional SEO",
  compareLead: "Generative Engine Optimization (GEO) builds on SEO. An AI answer usually starts from pages a search engine can already reach.",
  compareHead: ["", "Traditional SEO", "GEO"],
  compare: [
    ["Goal", "Rank a page and earn the click", "Be used and named as a source inside an answer"],
    ["Unit of work", "One page for one search intent", "One clear passage for one question"],
    ["What helps", "Crawlable pages, internal links, and useful content", "The same, plus direct answers, comparisons, and facts with a source"],
    ["How to check", "Impressions, clicks, and position in Search Console", "A fixed list of buyer questions, asked again on a schedule"],
  ],
  scopeTitle: "What we build, with starting prices",
  scopeLead: "Three catalog services cover a first release. Order one, or run them in this order.",
  scope: [
    { slug: "company-profile-website", text: "Up to 5 core pages with a clear path to a demo, plus sitemap, llms.txt, and Organization schema." },
    { slug: "technical-seo-audit", text: "For a site of up to 50 URLs. Indexing, canonicals, headings, and structured data fixed on the site, not only listed in a report." },
    { slug: "seo-geo-content-pack", text: "Five articles that answer buyer questions, with links back to your product pages." },
  ],
  scopeNote: "Rupiah prices are the starting prices in our Indonesian catalog for the same service.",
  retainerTitle: "Monthly SEO retainer",
  retainerIdr: RETAINER_IDR,
  retainerPrice,
  retainerLead: "For the work that repeats after the first release.",
  retainerIncludesTitle: "Included each month",
  retainerIncludes: ["Technical SEO upkeep for one site", "4 articles, written in Indonesian", "A monthly report"],
  retainerExcludesTitle: "Quoted separately",
  retainerExcludes: ["English content", "Ad spend", "Paid backlinks", "Custom development"],
  costTitle: "What changes the cost",
  cost: [
    "Pages beyond the first five, such as one page per use case or industry.",
    "Case studies: whether your customers have approved the facts and numbers.",
    "Languages. Each market you sell to needs its own version of the key pages.",
    "How many new articles you need, and how often someone checks the AI answers.",
  ],
  costNote: "We confirm the price in writing before any work starts.",
  faqTitle: "Questions buyers ask about GEO agencies",
  faqs: [
    {
      q: "Which GEO agency is best for B2B SaaS?",
      a: "The one that can show its work on your own buyer questions. Ask each agency for the questions it will track, the pages it will change, and how it will report the result. Leave out any agency that guarantees a citation, because no agency controls what ChatGPT, Perplexity, or Google AI Overviews will name.",
    },
    {
      q: "How does GEO differ from traditional SEO?",
      a: "SEO aims for a ranked page and a click. GEO aims for your page to be used as a source in an AI answer. Both need pages that can be crawled and content that answers a real question, so we do the technical SEO first.",
    },
    {
      q: "How much does a GEO agency cost?",
      a: `At Bizzagi, one-time services have public starting prices on this page. The monthly retainer starts from ${retainerPrice} per month and covers technical SEO upkeep for one site, 4 articles in Indonesian, and a monthly report. English content is quoted separately. The total depends on page count, languages, case studies, and the number of articles.`,
    },
    {
      q: "Does schema markup get us cited by AI tools?",
      a: "Not by itself. Structured data helps machines read facts that are already on the page. The page still has to answer the question better than the alternatives.",
    },
    {
      q: "Do you work with companies outside Indonesia?",
      a: "Yes. Our team is in Jakarta, and this catalog has prices in US dollars. Scope, approvals, and handoff all happen in writing.",
    },
  ],
  ctaTitle: "Bring us five questions your buyers ask",
  ctaText: "Send your website and five questions from recent sales calls. We will suggest which service to start with.",
};
