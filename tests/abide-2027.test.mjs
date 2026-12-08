import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(resolve(ROOT, file), "utf8");
const html = read("index.html");

const SITE_URL = "https://abide2027.com/";

function meta(attr, name) {
  const re = new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`);
  const m = html.match(re);
  assert.ok(m, `<meta ${attr}="${name}"> not found`);
  return m[1];
}

function jsonLd() {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "JSON-LD block not found");
  return JSON.parse(m[1]);
}

function assertIs2027(text, label) {
  assert.match(text, /2027/, `${label} should mention 2027: ${text}`);
  assert.match(text, /August 13/, `${label} should give the 2027 dates: ${text}`);
  assert.doesNotMatch(text, /2026|July/, `${label} still mentions 2026: ${text}`);
}

test("page title names ABIDE 2027 and its dates", () => {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.match(title, /ABIDE 2027/);
  assert.match(title, /Aug(ust)? 13/);
  assert.doesNotMatch(title, /2026|July/);
});

test("search description and social cards describe ABIDE 2027", () => {
  assertIs2027(meta("name", "description"), "meta description");
  assertIs2027(meta("property", "og:description"), "og:description");
  assertIs2027(meta("name", "twitter:description"), "twitter:description");
  for (const [attr, name] of [["property", "og:title"], ["name", "twitter:title"]]) {
    const value = meta(attr, name);
    assert.match(value, /ABIDE 2027/, `${name}: ${value}`);
    assert.doesNotMatch(value, /2026/, `${name}: ${value}`);
  }
});

test("canonical and social URLs point to abide2027.com", () => {
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE_URL}">`));
  assert.equal(meta("property", "og:url"), SITE_URL);
});

test("structured event data describes the 2027 event at Macon Coliseum", () => {
  const data = jsonLd();
  assert.match(data.name, /ABIDE 2027/);
  assert.match(data.startDate, /^2027-08-13T/);
  assert.match(data.endDate, /^2027-08-14T/);
  // Eastern Daylight Time in August, so search engines get the right local time.
  assert.match(data.startDate, /-04:00$/);
  assert.match(data.endDate, /-04:00$/);
  assert.equal(data.location["@type"], "Place");
  assert.equal(data.location.name, "Macon Coliseum");
  assert.equal(data.location.address.addressLocality, "Macon");
  assert.equal(data.location.address.addressRegion, "GA");
  assert.equal(data.url, SITE_URL);
});

test("hero image description gives the 2027 dates", () => {
  const alt = html.match(/<img src="https:\/\/media\.abide2026\.com\/hero-banner\.webp(?:\?v=\d+)?"[\s\S]*?alt="([^"]*)"/);
  assert.ok(alt, "hero image not found");
  assertIs2027(alt[1], "hero alt text");
  assert.match(alt[1], /Macon Coliseum/);
});

test("Add to Calendar link creates the 2027 event in Eastern time", () => {
  const m = html.match(/href="(https:\/\/calendar\.google\.com\/calendar\/render\?[^"]*)"/);
  assert.ok(m, "calendar link not found");
  const params = new URL(m[1].replaceAll("&amp;", "&")).searchParams;
  assert.match(params.get("text"), /ABIDE 2027/);
  assert.equal(params.get("dates"), "20270813T170000/20270814T170000");
  assert.equal(params.get("ctz"), "America/New_York");
  assert.match(params.get("location"), /Macon Coliseum/);
});

test("schedule and date callouts use the 2027 weekend", () => {
  assert.match(html, />Friday, August 13</);
  assert.match(html, />Saturday, August 14</);
  assert.match(html, /August 13 &ndash; 14, 2027/);
});

test("no visible 2026 or July dates remain on the page", () => {
  const visible = html
    .replaceAll("media.abide2026.com", "") // image host, not shown to visitors
    .replace(/&copy; \d{4}/, ""); // copyright year follows the calendar, not the event
  assert.doesNotMatch(visible, /2026/);
  assert.doesNotMatch(visible, /July 31/);
});

test("sitemap and robots.txt point to abide2027.com", () => {
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, new RegExp(`<loc>${SITE_URL}</loc>`));
  assert.doesNotMatch(sitemap, /abide2026\.com/);
  assert.match(read("robots.txt"), /^Sitemap: https:\/\/abide2027\.com\/sitemap\.xml$/m);
});
