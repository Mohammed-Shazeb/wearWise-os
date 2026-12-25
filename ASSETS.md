# WearWise catalog assets

## What ships

The 12 transparent garment SVGs under `public/catalog/` are original WearWise drawings for interface testing. No stock or third-party product photos are included. Regenerate from the original patterns with `npx tsx lib/catalog-art.ts`. Inventory, prices and details in `sampleCatalog` are fictional sample data. The removable sample wardrobe entries `trousers-owned` and `sweater-owned` reuse `trousers-new.webp` and `cream-new.webp`. Keep this wardrobe out of personal mode.

Files use `/catalog/{id}.svg` with viewBox origin `0 0`:

- **480 × 420:** `cream-new` ($48), `cream-thrift` ($18), `black-new`, `striped-thrift`, `shirt-new`, `denim-thrift`.
- **360 × 600:** `trousers-new` (black wide-leg), `trousers-thrift` (olive cargo), `jeans-thrift`, `skirt-new`.
- **480 × 540:** `blazer-new`, `coat-new`.

All illustrations are `photo: false`. Never send one to live try-on, even converted to JPEG. Resolve the ID from the server's own catalog and require `photo: true`; never trust photo flags or URLs from a client. A raster decoder cannot distinguish a genuine photo from an illustration.

## Desktop & sample-look visuals (`public/y2k/`)

The active Y2K desktop uses:

- **Wallpapers:** `wall-pink.webp`, `wall-aqua.webp`, `wall-cyber.webp`
- **Sample look scenes & hero stickers:** `y2k-hero.webp`, `y2k-menswear.webp`, `y2k-japan.webp`, `y2k-flatlay.webp`, `y2k-wardrobe.webp`, `prod-racing.webp`

Legacy unreferenced assets under `public/story/` and `public/campaign/` are excluded from Git tracking so only active assets ship in the repository. **Before public submission:** confirm you hold rights/terms permitting public display for every raster asset in `public/y2k/` (for example, original AI-generated imagery created under commercial/public-use terms, or licensed stock). Never keep unverified third-party photos or likenesses in the repository or catalog.

## Photos still required

For live detection, obtain a rights-cleared outfit flat lay. For live try-on, additionally obtain at least one **real, front-facing single-garment product photo**. Ideally source the two cream ribbed crewnecks and black wide-leg trousers. Every further item offered for live try-on needs its own photo. Use even lighting, a plain background and the whole garment in frame.

Only import products with permission for publication, thumbnails and the intended AI transfer. Manually verify photo authenticity, licenses and any linked listings. Keep license evidence private. The `rights` credit and all imported assets are public. Never import people, personal wardrobe shots, Pinterest saves or volunteer photos. A consenting adult shopper photo belongs only in the private session flow.

## Import

Prepare a folder of single-frame JPEG, PNG or WebP photos, ≤10 MiB and ≤40 megapixels each. Use filenames, not paths or URLs. Prepare a UTF-8 JSON manifest like this, replacing the example data and credit:

```json
{
  "version": 1,
  "items": [
    {
      "id": "studio-cream-knit",
      "title": "Cream crewneck",
      "category": "top",
      "subtype": "sweater",
      "colorFamily": "cream",
      "pattern": "ribbed",
      "silhouette": "regular",
      "material": "unknown",
      "source": "new",
      "priceCents": 4800,
      "file": "cream-front.jpg",
      "rights": "Photographer name, license and attribution"
    }
  ]
}
```

Use unique lowercase, hyphenated IDs distinct from the sample IDs. `source` is `new` or `thrift`. Use integer USD cents or explicit `null` for an unknown price, and `unknown` for uncertain attributes. Omit `listingUrl` unless you verified a public HTTPS product page. Never include signed URLs, credentials, `photo`, `image` or `box`.

1. From the project root run `npm run catalog:import -- "./product-photos" "./manifest.json"` with the actual paths. Each import **replaces the imported list**, leaving sample items intact. `{"version":1,"items":[]}` clears the imported list. Invalid input leaves the previous list active.
2. Review `lib/catalog.imported.json` and `public/catalog/photos/` together. The importer corrects orientation, strips metadata, flattens transparency onto white and writes JPEGs (long edge ≤1600 px, under 4 MB) plus `.thumb.jpg` thumbnails (≤360 px). Remove any unreferenced photos and thumbnails manually before deployment; they otherwise remain public.
3. Run `npx tsx --test tests/catalog.test.ts`, then `npm run build`. Include the generated manifest and referenced images in the release. The catalog statically imports the validated manifest at build time. Only these imported entries receive `photo: true`. Use `thumbnail(item)` for cards, `item.image` for the full product image.
