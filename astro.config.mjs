import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://bizzagi.com",
  output: "static",
  trailingSlash: "never",
  compressHTML: false,
  build: { format: "preserve" },
  markdown: { syntaxHighlight: false },
  vite: { plugins: [tailwindcss()] },
});
