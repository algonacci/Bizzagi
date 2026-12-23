import { existsSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "@/lib/site";

const OG_DIR = "public/assets/img/og";

export const skuOgImage = (kind: "services" | "terms", locale: string, slug: string) => {
  const skuFile = `banner_sku-${locale}-${slug}.webp`;
  const fallback = kind === "services" ? `banner_services-${locale}.webp` : `banner_terms-${locale}.webp`;
  const file = existsSync(join(OG_DIR, skuFile)) ? skuFile : fallback;
  return `${SITE}/assets/img/og/${file}`;
};
