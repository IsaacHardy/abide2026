// Keeps the lineup seeds (speakers.json, worship.json) and the names that
// index.html hardcodes for SEO (meta description, JSON-LD performers) in step.
// The live site renders the lineup from R2; these seeds are what gets
// uploaded there, so a stale name in index.html means search engines and
// link previews advertise someone who is no longer on the lineup.
// Limit: this checks the repo seeds, not R2. A lineup change made only in
// the admin app still needs the seeds and index.html updated by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(resolve(ROOT, f), "utf8");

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
  const named = desc.match(/Join ([A-Z].*?),? and more/);
  if (!named) return; // the description names nobody, so nothing can go stale
  const lineup = new Set([...speakers, ...worship].map((p) => p.name));
  for (const name of named[1].split(/,\s*/)) {
    assert.ok(lineup.has(name), `${name} is in the meta description but not on the lineup`);
  }
});
