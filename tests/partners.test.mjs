import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/partners.js";
import { onRequestGet as adminGet } from "../admin/functions/api/partners.js";

const bucket = {
  async list() {
    return {
      objects: [
        { key: "partner-acme.webp" },
        { key: "partner-community-photo-2027.webp" },
      ],
      truncated: false,
    };
  },
};

test("sponsor list skips site photos stored under the partner- prefix", async () => {
  const site = await (await onRequest({ env: { MEDIA_BUCKET: bucket } })).json();
  assert.deepEqual(site.map((p) => p.src), ["https://media.abide2026.com/partner-acme.webp"]);
  const admin = await (await adminGet({ env: { MEDIA_BUCKET: bucket } })).json();
  assert.deepEqual(admin.map((p) => p.key), ["partner-acme.webp"]);
});
