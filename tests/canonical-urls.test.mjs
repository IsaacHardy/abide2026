import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(resolve(ROOT, file), "utf8");
const html = read("index.html");

test("the canonical URL is abide2027.com", () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/abide2027\.com\/">/);
});

test("social previews link to abide2027.com", () => {
  assert.match(html, /<meta property="og:url" content="https:\/\/abide2027\.com\/">/);
});

test("the sitemap lists only abide2027.com pages", () => {
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, ["https://abide2027.com/"]);
});

test("robots.txt points crawlers at the abide2027.com sitemap", () => {
  assert.match(read("robots.txt"), /^Sitemap: https:\/\/abide2027\.com\/sitemap\.xml$/m);
});

test("no page link still points at the old abide2026.com site", () => {
  // media.abide2026.com is the R2 image host and stays as it is.
  for (const file of ["index.html", "sitemap.xml", "robots.txt"]) {
    const stale = read(file).match(/https?:\/\/(?:www\.)?abide2026\.com[^"'\s<>]*/g);
    assert.equal(stale, null, `${file}: ${stale}`);
  }
});
