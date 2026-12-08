// Keeps the lineup seeds (speakers.json, worship.json) and the names that
// index.html hardcodes for SEO (meta description, JSON-LD performers) in step.
// The live site renders the lineup from R2; these seeds are what gets
// uploaded there, so a stale name in index.html means search engines and
// link previews advertise someone who is no longer on the lineup.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(resolve(ROOT, f), "utf8");

const BRAND = ["#e0dd90", "#b7ceca", "#ff8d53", "#f26ba4", "#fde6d3", "#f0a398"];

const speakers = JSON.parse(read("speakers.json"));
const worship = JSON.parse(read("worship.json"));
const html = read("index.html");

function jsonLdEvent() {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "index.html has a JSON-LD block");
  return JSON.parse(m[1]);
}

function metaDescription() {
  const m = html.match(/<meta name="description" content="([^"]*)">/);
  assert.ok(m, "index.html has a meta description");
  return m[1];
}

test("JSON-LD performers are exactly the speakers then the worship leaders", () => {
  const performers = jsonLdEvent().performer.map((p) => p.name);
  const expected = [...speakers, ...worship].map((p) => p.name);
  assert.deepEqual(performers, expected);
});

test("meta description only names people on the lineup", () => {
  const desc = metaDescription();
  const named = desc.match(/Join (.*?), and more/);
  assert.ok(named, "meta description keeps the 'Join …, and more' phrasing");
  const lineup = new Set([...speakers, ...worship].map((p) => p.name));
  for (const name of named[1].split(/,\s*/)) {
    assert.ok(lineup.has(name), `${name} is in the meta description but not on the lineup`);
  }
});

for (const [file, list, textField] of [
  ["speakers.json", speakers, "bio"],
  ["worship.json", worship, "role"],
]) {
  test(`${file} entries pass the admin's save rules`, () => {
    assert.ok(Array.isArray(list) && list.length > 0);
    const names = new Set();
    for (const p of list) {
      assert.ok(p.name?.trim(), `${file}: name required`);
      assert.ok(!names.has(p.name), `${file}: duplicate ${p.name}`);
      names.add(p.name);
      assert.ok(p[textField]?.trim(), `${file}: ${p.name} needs a ${textField}`);
      assert.ok(p.img?.trim(), `${file}: ${p.name} needs an image`);
      for (const k of ["cardBg", "pillBg", "pillText"]) {
        if (p[k] != null) assert.ok(BRAND.includes(p[k].toLowerCase()), `${file}: ${p.name} ${k} is not a brand color`);
      }
    }
  });
}
