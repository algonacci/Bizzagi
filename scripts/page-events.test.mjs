import assert from "node:assert/strict";
import { test } from "node:test";
import { describeLink } from "../src/scripts/pageEvents.ts";

const PAGE = "https://bizzagi.com/";

test("isi pesan, alamat email, dan query tidak ikut tercatat", () => {
  assert.deepEqual(describeLink("https://wa.me/628123?text=nama%20saya", PAGE), { event: "wa_click" });
  assert.deepEqual(describeLink("https://api.whatsapp.com/send?phone=628123&text=x", PAGE), { event: "wa_click" });
  assert.deepEqual(describeLink("mailto:a@b.id?subject=x", PAGE), { event: "cta_click", destination: "email" });
  assert.deepEqual(describeLink("/en/services/x?a=1", PAGE), { event: "cta_click", destination: "/en/services/x" });
});

test("tautan biasa dan situs lain tidak dihitung sebagai CTA", () => {
  for (const href of ["/blog/artikel", "/", "https://contoh.id/services/x", "tel:+62812"]) assert.equal(describeLink(href, PAGE), null, href);
});
