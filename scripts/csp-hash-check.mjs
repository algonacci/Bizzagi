import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_OPEN = /<script(?=[\s/>])/gi;
const SCRIPT_CLOSE = /<\/script(?=[\s/>])[^>]*>/gi;
const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
const DATA_TYPES = new Set(["application/json", "application/ld+json"]);
const SCRIPT_DIRECTIVES = ["script-src-elem", "script-src", "default-src"];

function readOpenTag(html, from) {
  const attrs = new Map();
  let i = from;
  ATTR.lastIndex = i;
  while (i < html.length) {
    while (/[\s/]/.test(html[i] ?? "")) i++;
    if (i >= html.length) return null;
    if (html[i] === ">") return { attrs, end: i + 1 };
    ATTR.lastIndex = i;
    const m = ATTR.exec(html);
    if (!m || m.index !== i) return null;
    const name = m[1].toLowerCase();
    if (!attrs.has(name)) attrs.set(name, m[2] ?? m[3] ?? m[4] ?? "");
    i = ATTR.lastIndex;
  }
  return null;
}

export function extractInlineScripts(html) {
  const scripts = [];
  SCRIPT_OPEN.lastIndex = 0;
  let open;
  while ((open = SCRIPT_OPEN.exec(html))) {
    const tag = readOpenTag(html, SCRIPT_OPEN.lastIndex);
    if (!tag) break;
    SCRIPT_CLOSE.lastIndex = tag.end;
    const close = SCRIPT_CLOSE.exec(html);
    const bodyEnd = close ? close.index : html.length;
    SCRIPT_OPEN.lastIndex = close ? SCRIPT_CLOSE.lastIndex : html.length;
    if (tag.attrs.has("src")) continue;
    const type = (tag.attrs.get("type") ?? "").trim().toLowerCase();
    if (DATA_TYPES.has(type)) continue;
    scripts.push(html.slice(tag.end, bodyEnd));
  }
  return scripts;
}

export function scriptHashesFromHeaders(headers) {
  const policies = headers
    .split("\n")
    .map((line) => line.match(/^\s*Content-Security-Policy(?:-Report-Only)?\s*:(.*)$/i)?.[1])
    .filter((value) => value !== undefined);
  if (!policies.length) throw new Error("public/_headers tidak memuat Content-Security-Policy");
  return policies.map((policy) => {
    const directives = new Map();
    for (const part of policy.split(";")) {
      const [name, ...sources] = part.trim().split(/\s+/);
      if (name && !directives.has(name.toLowerCase())) directives.set(name.toLowerCase(), sources);
    }
    const directive = SCRIPT_DIRECTIVES.find((d) => directives.has(d));
    if (!directive) throw new Error("CSP tidak punya script-src-elem, script-src, atau default-src");
    const hashes = directives.get(directive).flatMap((s) => s.match(/^'(sha256-[A-Za-z0-9+/]+={0,2})'$/)?.[1] ?? []);
    return { directive, hashes: new Set(hashes) };
  });
}

export async function checkCspHashes(distDir) {
  const policies = scriptHashesFromHeaders(await readFile(join(distDir, "_headers"), "utf8"));
  const found = new Map();
  const files = (await readdir(distDir, { recursive: true })).filter((f) => f.endsWith(".html"));
  for (const file of files) {
    for (const body of extractInlineScripts(await readFile(join(distDir, file), "utf8"))) {
      const hash = "sha256-" + createHash("sha256").update(body).digest("base64");
      if (!found.has(hash)) found.set(hash, file);
    }
  }
  const missing = [];
  const stale = [];
  for (const { directive, hashes } of policies) {
    for (const [hash, file] of found) if (!hashes.has(hash)) missing.push(`${hash} (${file}) di ${directive}`);
    for (const hash of hashes) if (!found.has(hash)) stale.push(`${hash} di ${directive}`);
  }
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
