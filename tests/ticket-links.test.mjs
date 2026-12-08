import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");

const TICKET_URL =
  "https://www.ticketmaster.com/women-in-truth-abide-2027-macon-georgia-08-13-2027/event/0E00656B92D4AA03";
const OLD_EVENT_ID = "0E00643EBA28A733";

const ticketmasterUrls = [
  ...html.matchAll(/https?:\/\/(?:www\.)?ticketmaster\.com[^"'\s<>]*/g),
].map((m) => m[0]);

test("no reference to the old Ticketmaster event remains", () => {
  assert.ok(!html.includes(OLD_EVENT_ID), "old event id still in index.html");
});

test("every Ticketmaster link points to the ABIDE 2027 event", () => {
  assert.ok(ticketmasterUrls.length > 0, "no Ticketmaster links found");
  for (const url of ticketmasterUrls) assert.equal(url, TICKET_URL);
});

test("every Buy Tickets button opens the 2027 event in a new tab", () => {
  const buttons = [...html.matchAll(/<a\b([^>]*)>\s*Buy Tickets\s*<\/a>/g)];
  // At least the desktop nav, mobile nav overlay and mobile intro CTA.
  const MIN_BUY_BUTTONS = 3;
  assert.ok(buttons.length >= MIN_BUY_BUTTONS, `found ${buttons.length} Buy Tickets buttons`);
  for (const [, attrs] of buttons) {
    assert.ok(attrs.includes(`href="${TICKET_URL}"`), attrs);
    assert.match(attrs, /target="_blank"/);
    assert.match(attrs, /rel="noopener noreferrer"/);
  }
});

test("structured data offer uses the 2027 event", () => {
  const ld = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  );
  assert.ok(ld, "JSON-LD block not found");
  const data = JSON.parse(ld[1]);
  assert.equal(data.offers.url, TICKET_URL);
});
