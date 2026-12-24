import assert from "node:assert/strict";
import test from "node:test";
import { allowedPinImage, boardTarget, pinImageSources, readBoardFeed } from "../lib/pinterest";

test("board links become the public RSS feed and reject pins, profiles and other hosts", () => {
  assert.deepEqual(boardTarget("https://www.pinterest.com/katie_bocskay/outfits/"), {
    feed: "https://www.pinterest.com/katie_bocskay/outfits.rss",
  });
  assert.deepEqual(boardTarget("pinterest.co.uk/katie_bocskay/outfits.rss"), {
    feed: "https://www.pinterest.com/katie_bocskay/outfits.rss",
  });
  assert.deepEqual(boardTarget("https://pin.it/Ab12Cd"), { short: "https://pin.it/Ab12Cd" });
  for (const value of [
    "https://www.pinterest.com/pin/123/",
    "https://www.pinterest.com/katie_bocskay/",
    "https://example.com/katie_bocskay/outfits/",
    "https://www.pinterest.com/search/pins/?q=dress",
    "javascript:alert(1)",
  ]) {
    assert.throws(() => boardTarget(value));
  }
});

test("pin images stay on the Pinterest image hosts and prefer a larger copy", () => {
  const thumb = "https://i.pinimg.com/236x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg";
  assert.equal(allowedPinImage(thumb)?.hostname, "i.pinimg.com");
  assert.deepEqual(pinImageSources(thumb), [
    "https://i.pinimg.com/originals/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg",
    "https://i.pinimg.com/736x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg",
    thumb,
  ]);
  assert.equal(allowedPinImage("https://evil.example/236x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg"), null);
  assert.equal(allowedPinImage("https://i.pinimg.com/236x/../secret.jpg"), null);
});

test("board feeds yield pin photos and skip empty images", () => {
  const xml = `<?xml version="1.0"?><rss><channel>
    <title>outfits</title>
    <item><title>Night look</title><description>&lt;img src="https://i.pinimg.com/236x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg"&gt;</description></item>
    <item><title></title><description>&lt;img src=""&gt;</description></item>
    <item><title>Repeat</title><description>&lt;img src="https://i.pinimg.com/236x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg"&gt;</description></item>
  </channel></rss>`;
  assert.deepEqual(readBoardFeed(xml), {
    board: "outfits",
    pins: [{ name: "Night look", image: "https://i.pinimg.com/236x/dc/59/c7/dc59c78056607f0250deb7611d387731.jpg" }],
  });
});
