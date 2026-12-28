import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

const load = async (hostname) => {
  const added = [];
  globalThis.window = { location: { hostname } };
  globalThis.document = { createElement: () => ({}), head: { append: (el) => added.push(el) } };
  await import(`../src/scripts/pageSetup.ts?host=${hostname}`);
  return { added, layer: globalThis.window.dataLayer };
};

afterEach(() => {
  delete globalThis.window;
  delete globalThis.document;
});

test("pratinjau dan localhost tidak memuat apa pun", async () => {
  for (const host of ["localhost", "bizzagi.sociopath-xyz.workers.dev", "bizzagi.com.contoh.id"]) {
    const { added, layer } = await load(host);
    assert.equal(added.length, 0, host);
    assert.equal(layer, undefined, host);
  }
});

test("izin bawaan dicatat sebelum gtm.js, dan analitik ditolak untuk EEA, GB, dan CH", async () => {
  const { added, layer } = await load("bizzagi.com");
  assert.equal(added.length, 1);
  const [everywhere, region, start] = layer;
  for (const entry of [everywhere, region]) assert.equal(Object.prototype.toString.call(entry), "[object Arguments]");
  assert.equal(everywhere[2].analytics_storage, "granted");
  assert.equal(region[2].analytics_storage, "denied");
  assert.equal(region[2].region.length, 32);
  for (const entry of [everywhere, region])
    for (const key of ["ad_storage", "ad_user_data", "ad_personalization"]) assert.equal(entry[2][key], "denied");
  assert.equal(start.event, "gtm.js");
});
