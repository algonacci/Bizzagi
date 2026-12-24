import assert from "node:assert/strict";
import { test } from "node:test";
import { extractInlineScripts, scriptHashesFromHeaders } from "./csp-hash-check.mjs";

test("skrip dengan kapitalisasi lain atau spasi di tag penutup tetap terbaca", () => {
  const html = `<SCRIPT>a()</SCRIPT ><script type="module">b()</script\n>`;
  assert.deepEqual(extractInlineScripts(html), ["a()", "b()"]);
});

test("hanya type JSON yang dilewati, bukan atribut lain yang menyebut JSON", () => {
  const html = [
    `<script type="application/ld+json">{}</script>`,
    `<script type=" Application/JSON ">{}</script>`,
    `<script data-format="application/json">run()</script>`,
    `<script src="/x.js"></script>`,
    `<script data-x="a>b">c()</script>`,
  ].join("");
  assert.deepEqual(extractInlineScripts(html), ["run()", "c()"]);
});

test("hash hanya diambil dari direktif skrip", () => {
  const [p] = scriptHashesFromHeaders(
    "  Content-Security-Policy-Report-Only: script-src 'self' 'sha256-AAA='; style-src 'sha256-BBB='\n",
  );
  assert.equal(p.directive, "script-src");
  assert.deepEqual([...p.hashes], ["sha256-AAA="]);
});

test("script-src-elem diutamakan, default-src jadi cadangan", () => {
  const [elem] = scriptHashesFromHeaders("Content-Security-Policy: script-src 'sha256-A='; script-src-elem 'sha256-B='");
  assert.deepEqual([...elem.hashes], ["sha256-B="]);
  const [fallback] = scriptHashesFromHeaders("Content-Security-Policy: default-src 'self' 'sha256-C='");
  assert.deepEqual([...fallback.hashes], ["sha256-C="]);
});

test("CSP tanpa direktif skrip ditolak", () => {
  assert.throws(() => scriptHashesFromHeaders("Content-Security-Policy: style-src 'sha256-A='"));
  assert.throws(() => scriptHashesFromHeaders("X-Frame-Options: DENY"));
});

test("skrip tambahan yang hash-nya belum terdaftar dan hash di style-src menggagalkan cek", async () => {
  const { mkdtemp, writeFile } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");
  const { checkCspHashes } = await import("./csp-hash-check.mjs");
  const dir = await mkdtemp(join(tmpdir(), "csp-"));
  const sha = (s) => "sha256-" + createHash("sha256").update(s).digest("base64");
  await writeFile(join(dir, "index.html"), "<script>a()</script><Script>b()</Script >");
  await writeFile(join(dir, "_headers"), `/*\n  Content-Security-Policy: script-src '${sha("a()")}'; style-src '${sha("b()")}'\n`);
  const { missing, stale } = await checkCspHashes(dir);
  assert.equal(missing.length, 1);
  assert.match(missing[0], new RegExp(sha("b()").replace(/[+/]/g, "\\$&")));
  assert.deepEqual(stale, []);
});

test("skrip di dalam komentar atau elemen teks mentah tidak dihitung", () => {
  const html = [
    `<!-- <script>old()</script> -->`,
    `<!--><script>a()</script>`,
    `<textarea><script>example()</script></textarea>`,
    `<TITLE><script>t()</script></TITLE >`,
    `<style>/* <script>s()</script> */</style>`,
    `<script>b()</script>`,
  ].join("");
  assert.deepEqual(extractInlineScripts(html), ["a()", "b()"]);
});

test("_headers dengan akhir baris CRLF tetap terbaca", () => {
  const policies = scriptHashesFromHeaders("/*\r\n  Content-Security-Policy: script-src 'sha256-A='\r\n  X-Frame-Options: DENY\r\n");
  assert.deepEqual([...policies[0].hashes], ["sha256-A="]);
});
