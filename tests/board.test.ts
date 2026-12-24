import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import sharp from "sharp";
import { POST as board } from "../app/api/board/route";

const origin = "https://demo.example";
const calls: string[] = [];

beforeEach(t => {
  calls.length = 0;
  assert.ok("mock" in t);
});

function post(body: object, requestOrigin = origin) {
  return new Request(origin, {
    method: "POST",
    headers: { origin: requestOrigin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function jpeg() {
  return sharp({ create: { width: 640, height: 800, channels: 3, background: "#f3d2c4" } }).jpeg().toBuffer();
}

test("board import downloads public pin photos and rejects other hosts", async t => {
  const photo = await jpeg();
  t.mock.method(globalThis, "fetch", async (url: string) => {
    calls.push(String(url));
    if (String(url).endsWith("/outfits.rss")) {
      return new Response(`<?xml version="1.0"?><rss><channel><title>outfits</title>
        <item><title>Cream look</title><description>&lt;img src="https://i.pinimg.com/236x/aa/bb/cc/aabbccdd.jpg"&gt;</description></item>
      </channel></rss>`, { headers: { "content-type": "text/xml" } });
    }
    if (String(url).includes("pinimg.com")) return new Response(photo, { headers: { "content-type": "image/jpeg" } });
    throw Error("Unexpected fetch");
  });
  const response = await board(post({ url: "https://www.pinterest.com/demo/outfits/", consent: true }));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.board, "outfits");
  assert.equal(body.pins.length, 1);
  assert.equal(body.pins[0].type, "image/jpeg");
  assert.ok(body.pins[0].data.length > 20);
  assert.ok(calls.some(url => url.endsWith("/demo/outfits.rss")));
  assert.ok(calls.every(url => url.includes("pinterest.com") || url.includes("pinimg.com")));

  const blocked = await board(post({ url: "https://example.com/demo/outfits/", consent: true }));
  assert.equal(blocked.status, 400);
  const foreign = post({ url: "https://www.pinterest.com/demo/outfits/", consent: true }, "https://other.example");
  assert.equal((await board(foreign)).status, 403);
  const noConsent = await board(post({ url: "https://www.pinterest.com/demo/outfits/", consent: false }));
  assert.equal(noConsent.status, 400);
});
