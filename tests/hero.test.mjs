import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(resolve(ROOT, file), "utf8");
const html = read("index.html");
const css = read("src/input.css");

const heroSection = html.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0];

test("hero artwork is sized by the fit-to-screen rules", () => {
  assert.ok(heroSection, "hero section not found");
  assert.match(heroSection, /<img [^>]*class="hero-art[ "]/);
  assert.match(css, /\.hero-art\s*\{[^}]*width:\s*var\(--hero-size\)/);
  assert.match(css, /#hero\s*\{[^}]*height:\s*var\(--hero-height\)/);
});

test("hero no longer relies on negative-margin cropping", () => {
  assert.doesNotMatch(heroSection, /-m[tb]-\[75px\]/);
  assert.doesNotMatch(html, /<section id="hero"[^>]*mb-\[-75px\]/);
});

test("hero image declares its real square shape", () => {
  assert.match(heroSection, /width="2048" height="2048"/);
});

test("fit-to-screen rules are inlined into the page", () => {
  assert.match(html, /\.hero-art\{/);
});
