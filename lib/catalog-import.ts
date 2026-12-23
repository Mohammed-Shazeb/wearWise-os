import { createHash } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { sampleCatalog, sampleWardrobe } from "./catalog";
import { importSchema, photoCatalogSchema, uniqueIds } from "./catalog.schema";

async function normalize(folder: string, file: string) {
  const path = join(folder, file);
  const stat = await lstat(path);
  if (!stat.isFile() || stat.size > 10 * 1024 * 1024) {
    throw new Error(`${file}: expected a regular file up to 10 MiB.`);
  }
  const image = sharp(await readFile(path), { limitInputPixels: 40_000_000, failOn: "warning" });
  const { format, pages } = await image.metadata();
  const expected = file.split(".").pop()?.toLowerCase().replace(/^jpg$/, "jpeg");
  if (format !== expected || (pages ?? 1) !== 1) {
    throw new Error(`${file}: expected a single JPEG, PNG or WebP matching the extension.`);
  }
  const jpeg = await image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" }).jpeg({ quality: 88 }).toBuffer();
  if (jpeg.length >= 4_000_000) throw new Error(`${file}: processed image exceeds the try-on limit.`);
  return jpeg;
}

export async function importCatalog(folder: string, manifest: unknown, root = process.cwd()) {
  const { items } = importSchema.parse(manifest);
  uniqueIds([...sampleCatalog, ...sampleWardrobe, ...items]);
  // Decode every source before publishing any files. Switch the build manifest last.
  const stage = await mkdtemp(join(root, "lib", "catalog-stage-"));
  try {
    const products = [];
    const outputs: string[] = [];
    for (const { file, ...product } of items) {
      const jpeg = await normalize(folder, file);
      const digest = createHash("sha256").update(jpeg).digest("hex").slice(0, 16);
      const stem = `${product.id}-${digest}`;
      await writeFile(join(stage, `${stem}.jpg`), jpeg);
      await sharp(jpeg).resize(360, 360, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82 }).toFile(join(stage, `${stem}.thumb.jpg`));
      outputs.push(`${stem}.jpg`, `${stem}.thumb.jpg`);
      products.push({ ...product, image: `/catalog/photos/${stem}.jpg` });
    }
    const data = photoCatalogSchema.parse({ version: 1, items: products });
    const target = join(root, "public", "catalog", "photos");
    await mkdir(target, { recursive: true });
    for (const file of outputs) await rename(join(stage, file), join(target, file));
    const index = "catalog.imported.json";
    await writeFile(join(stage, index), `${JSON.stringify(data, null, 2)}\n`);
    await rename(join(stage, index), join(root, "lib", index));
    return data.items.length;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
