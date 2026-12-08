import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/_middleware.js";

// Calls the Pages middleware the way Cloudflare does: with the request and a
// `next` that serves the static site.
async function visit(url, { method = "GET" } = {}) {
  const served = new Response("site", { status: 200 });
  const res = await onRequest({
    request: new Request(url, { method }),
    next: async () => served,
  });
  return { res, servedSite: res.status === 200 && (await res.clone().text()) === "site" };
}

test("abide2026.com redirects permanently to abide2027.com", async () => {
  const { res } = await visit("https://abide2026.com/");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://abide2027.com/");
});

test("the redirect keeps the path and UTM parameters intact", async () => {
  const { res } = await visit(
    "https://abide2026.com/some/page?utm_source=instagram&utm_medium=social&utm_campaign=abide27&fbclid=abc%20123",
  );
  assert.equal(res.status, 301);
  assert.equal(
    res.headers.get("location"),
    "https://abide2027.com/some/page?utm_source=instagram&utm_medium=social&utm_campaign=abide27&fbclid=abc%20123",
  );
});

for (const host of ["www.abide2026.com", "www.abide2027.com", "ABIDE2026.com"]) {
  test(`${host} redirects to abide2027.com`, async () => {
    const { res } = await visit(`https://${host}/?utm_source=email`);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), "https://abide2027.com/?utm_source=email");
  });
}

test("plain http on an old host lands on https abide2027.com", async () => {
  const { res } = await visit("http://abide2026.com/");
  assert.equal(res.headers.get("location"), "https://abide2027.com/");
});

for (const url of [
  "https://abide2027.com/?utm_source=email",
  "https://abide2026.pages.dev/",
  "https://my-branch.abide2026.pages.dev/",
  "http://localhost:8788/",
  "https://media.abide2026.com/hero-banner.webp",
]) {
  test(`${url} is served normally, not redirected`, async () => {
    const { servedSite } = await visit(url);
    assert.ok(servedSite);
  });
}

for (const url of ["https://abide2026.pages.dev/", "https://my-branch.abide2026.pages.dev/"]) {
  test(`${url} asks search engines not to index it`, async () => {
    const { res } = await visit(url);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-robots-tag"), "noindex");
  });
}

test("abide2027.com stays indexable", async () => {
  const { res } = await visit("https://abide2027.com/");
  assert.equal(res.headers.get("x-robots-tag"), null);
});

test("the middleware stays off /admin and static assets", async () => {
  const { readFile } = await import("node:fs/promises");
  const routes = JSON.parse(await readFile(new URL("../_routes.json", import.meta.url), "utf8"));
  assert.deepEqual(routes.include, ["/*"]);
  // /admin/* must skip Functions so the _redirects rule that hides it applies.
  for (const path of ["/admin/*", "/assets/*", "/dist/*"]) {
    assert.ok(routes.exclude.includes(path), `${path} not excluded`);
  }
});
