import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import cspHashCheck from "./scripts/csp-hash-check.mjs";

export default defineConfig({
  site: "https://bizzagi.com",
  output: "static",
  trailingSlash: "never",
  compressHTML: false,
  build: { format: "preserve" },
  integrations: [cspHashCheck()],
  markdown: { syntaxHighlight: false },
  vite: { plugins: [tailwindcss()] },
});
