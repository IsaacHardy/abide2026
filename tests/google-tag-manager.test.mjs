import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");

const CONTAINER_ID = "GTM-KNL56GR7";

const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
const afterBodyOpen = html.slice(html.search(/<body\b[^>]*>/));

test("the GTM loader script sits at the top of <head>", () => {
  const loader = head.match(
    /<script>\(function\(w,d,s,l,i\)\{[\s\S]*?googletagmanager\.com\/gtm\.js\?id=[\s\S]*?\}\)\(window,document,'script','dataLayer','([^']+)'\);<\/script>/,
  );
  assert.ok(loader, "GTM loader script not found in <head>");
  assert.equal(loader[1], CONTAINER_ID);

  // Google asks for the loader as high in <head> as possible: only the
  // charset/viewport meta tags may precede it.
  const beforeLoader = head.slice("<head>".length, loader.index);
  const tagsBefore = [...beforeLoader.matchAll(/<(?!!--)([^>]+)>/g)].map((m) => m[1]);
  for (const tag of tagsBefore) {
    assert.match(tag, /^meta (charset|name="viewport")/, `<${tag}> precedes the GTM loader`);
  }
});

test("the GTM noscript iframe opens <body>", () => {
  const noscript = afterBodyOpen.match(
    /^<body\b[^>]*>\s*(?:<!--[\s\S]*?-->\s*)*<noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html\?id=([^"]+)"/,
  );
  assert.ok(noscript, "GTM noscript iframe must be the first element after <body>");
  assert.equal(noscript[1], CONTAINER_ID);
});

test("the container is installed exactly once", () => {
  assert.equal(html.match(/gtm\.js\?id=/g)?.length, 1);
  assert.equal(html.match(/ns\.html\?id=/g)?.length, 1);
});

test("no standalone Google Analytics tag is added", () => {
  // GA4 is configured inside Tag Manager, so gtag.js must not load directly.
  // Skip the inlined CSS so minified class names can't trip the id check.
  const markup = html.replace(/<style>[\s\S]*?<\/style>/g, "");
  assert.ok(!markup.includes("googletagmanager.com/gtag/js"), "gtag.js found");
  assert.doesNotMatch(markup, /\bG-[A-Z0-9]{6,}\b/, "GA4 measurement id found");
});
