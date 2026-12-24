import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const DATA_SCRIPT = /application\/(ld\+)?json/;

export async function checkCspHashes(distDir) {
  const headers = await readFile(join(distDir, "_headers"), "utf8");
  const csp = headers.split("\n").find((line) => /Content-Security-Policy/.test(line)) ?? "";
  const listed = new Set(csp.match(/sha256-[A-Za-z0-9+/=]+/g) ?? []);
  const found = new Map();
  const files = (await readdir(distDir, { recursive: true })).filter((f) => f.endsWith(".html"));
  for (const file of files) {
    const html = await readFile(join(distDir, file), "utf8");
    for (const [, attrs, body] of html.matchAll(INLINE_SCRIPT)) {
      if (DATA_SCRIPT.test(attrs)) continue;
      const hash = "sha256-" + createHash("sha256").update(body).digest("base64");
      if (!found.has(hash)) found.set(hash, file);
    }
  }
  const missing = [...found].filter(([hash]) => !listed.has(hash)).map(([hash, file]) => `${hash} (${file})`);
  const stale = [...listed].filter((hash) => !found.has(hash));
  return { missing, stale };
}

export default function cspHashCheck() {
  return {
    name: "csp-hash-check",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const { missing, stale } = await checkCspHashes(fileURLToPath(dir));
        if (!missing.length && !stale.length) return logger.info("hash CSP di public/_headers cocok dengan skrip inline");
        const lines = [
          ...missing.map((m) => `belum ada di public/_headers: ${m}`),
          ...stale.map((s) => `tidak dipakai skrip mana pun: ${s}`),
        ];
        throw new Error(`Hash CSP basi.\n${lines.join("\n")}`);
      },
    },
  };
}
