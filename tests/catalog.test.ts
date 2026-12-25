import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import sharp from "sharp";
import { catalog, sampleCatalog, sampleWardrobe, thumbnail } from "../lib/catalog";
import { importCatalog } from "../lib/catalog-import";
import { importSchema, photoCatalogSchema, uniqueIds } from "../lib/catalog.schema";

const product = {
  id: "studio-top", title: "Studio top", category: "top", subtype: "shirt",
  colorFamily: "blue", pattern: "solid", silhouette: "regular", source: "new",
  rights: "Original test fixture", priceCents: 2400, file: "shirt.jpg",
};

async function sandbox(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), "wearwise-import-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "lib"));
  return root;
}

test("seeded offers, wardrobe and photo eligibility stay distinct", () => {
  uniqueIds([...catalog, ...sampleWardrobe]);
  assert.ok(new Set(sampleCatalog.map(item => item.image)).size >= 12);
  assert.deepEqual(new Set(sampleCatalog.map(item => item.category)), new Set(["top", "bottom", "outerwear"]));
  const trousers = sampleWardrobe.find(item => item.id === "trousers-owned")!;
  const sweater = sampleWardrobe.find(item => item.id === "sweater-owned")!;
  assert.equal(trousers.source, "owned");
  assert.equal(trousers.priceCents, 0);
  assert.equal(catalog.some(item => item.source === "owned"), false);
  const lookup = (id: string) => sampleCatalog.find(item => item.id === id)!;
  const fields = ({ category, subtype, colorFamily, pattern, silhouette }: typeof trousers) =>
    [category, subtype, colorFamily, pattern, silhouette];
  assert.deepEqual(fields(trousers), fields(lookup("trousers-new")));
  assert.deepEqual(fields(trousers), ["bottom", "trousers", "black", "solid", "wide-leg"]);
  assert.deepEqual(fields(sweater), fields(lookup("cream-new")));
  assert.deepEqual(fields(lookup("cream-new")), ["top", "sweater", "cream", "ribbed", "regular"]);
  assert.deepEqual(fields(lookup("cream-new")), fields(lookup("cream-thrift")));
  assert.equal(lookup("cream-new").priceCents, 4800);
  assert.equal(lookup("cream-thrift").priceCents, 1800);
  assert.equal(lookup("black-new").colorFamily, "black");
  assert.ok([...sampleCatalog, ...sampleWardrobe].every(item => !item.photo && item.image.endsWith(".webp")));
  assert.ok(catalog.every(item => item.photo === item.image.endsWith(".jpg")));
});

test("all local catalog images are present, decodable and have the expected format", async () => {
  for (const item of [...catalog, ...sampleWardrobe]) {
    const image = sharp(join("public", item.image));
    const metadata = await image.metadata();
    assert.equal(metadata.format, item.photo ? "jpeg" : "webp");
    if (item.photo) {
      const thumb = await sharp(join("public", thumbnail(item))).metadata();
      assert.ok(Math.max(thumb.width, thumb.height) <= 360);
    } else {
      assert.ok(metadata.width && metadata.height);
    }
    await image.resize(64).png().toBuffer();
  }
});

test("reject invalid prices, ambiguous rights, unsafe links, filenames and status overrides", () => {
  const parse = (changes: object) => importSchema.parse({ version: 1, items: [{ ...product, ...changes }] });
  assert.equal(parse({ priceCents: null }).items[0].priceCents, null);
  assert.equal(parse({ listingUrl: "https://example.com/items/coat" }).items[0].material, "unknown");
  for (const priceCents of [-1, 1.01, Number.MAX_SAFE_INTEGER + 1, "1200", NaN, undefined]) {
    assert.throws(() => parse({ priceCents }));
  }
  for (const listingUrl of ["javascript:alert(1)", "http://example.com", "https://user@shop.example.com",
    "//shop.example.com", "https://localhost", "https://127.0.0.1", "https://shop.example.com\\@bad.com"]) {
    assert.throws(() => parse({ listingUrl }));
  }
  for (const file of ["../shirt.jpg", "..\\shirt.jpg", "shirt.svg", "https://example.com/x.jpg"]) {
    assert.throws(() => parse({ file }));
  }
  for (const change of [{ rights: " " }, { rights: "unknown" }, { photo: true }, { source: "owned" }, { image: "/x" }]) {
    assert.throws(() => parse(change));
  }
  assert.throws(() => photoCatalogSchema.parse({ version: 1, items: [sampleCatalog[0]] }));
});

test("reject duplicates, missing files, format mismatch and corrupt data before publishing", async t => {
  const root = await sandbox(t);
  const run = (...items: object[]) => importCatalog(root, { version: 1, items }, root);
  await assert.rejects(run(product, product), /Duplicate/);
  await assert.rejects(run({ ...product, id: "cream-new" }), /Duplicate/);
  await assert.rejects(run({ ...product, id: sampleWardrobe[0].id }), /Duplicate/);
  await assert.rejects(run(product), /ENOENT/);
  const file = join(root, product.file);
  await writeFile(file, "not a photo");
  await assert.rejects(run(product), /unsupported/i);
  const pixels = sharp({ create: { width: 100, height: 100, channels: 3, background: "blue" } });
  await writeFile(file, await pixels.png().toBuffer());
  await assert.rejects(run(product), /extension/);
  await writeFile(file, await pixels.jpeg().toBuffer());
  await assert.rejects(run(product, { ...product, id: "another", file: "missing.png" }), /ENOENT/);
  await assert.rejects(readFile(join(root, "lib", "catalog.imported.json")), /ENOENT/);
});

test("import publishes an orientation-corrected JPEG and thumbnail without EXIF", async t => {
  const root = await sandbox(t);
  await sharp({ create: { width: 2000, height: 1000, channels: 3, background: "blue" } })
    .withMetadata({ orientation: 6 }).jpeg().toFile(join(root, product.file));
  const manifest = { version: 1, items: [product] };
  assert.equal(await importCatalog(root, manifest, root), 1);
  const data = await readFile(join(root, "lib", "catalog.imported.json"), "utf8");
  const [item] = photoCatalogSchema.parse(JSON.parse(data)).items;
  assert.equal(item.id, product.id);
  const thumb = thumbnail({ ...item, photo: true });
  for (const [path, width, height] of [[item.image, 800, 1600], [thumb, 180, 360]] as const) {
    const image = await sharp(join(root, "public", path)).metadata();
    assert.equal(image.format, "jpeg");
    assert.equal(image.exif, undefined);
    assert.deepEqual([image.width, image.height], [width, height]);
  }
  await assert.rejects(importCatalog(root, { version: 1, items: [{ ...product, file: "missing.png" }] }, root));
  assert.equal(await readFile(join(root, "lib", "catalog.imported.json"), "utf8"), data);
});
