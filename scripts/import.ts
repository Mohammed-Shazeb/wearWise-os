import { readFile } from "node:fs/promises";
import { importCatalog } from "../lib/catalog-import";

async function main() {
  const [folder, manifest] = process.argv.slice(2);
  if (!folder || !manifest) throw new Error("Usage: npm run catalog:import -- <folder> <manifest.json>");
  const count = await importCatalog(folder, JSON.parse(await readFile(manifest, "utf8")));
  console.log(`Imported ${count} photo products. Rebuild to publish this catalog.`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Catalog import failed.");
  process.exitCode = 1;
});
