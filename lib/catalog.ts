import imported from "./catalog.imported.json";
import { illustrationSchema, photoCatalogSchema, uniqueIds } from "./catalog.schema";
import type { GarmentAttributes, Item } from "./types";

const knit = {
  category: "top", subtype: "sweater", colorFamily: "cream", pattern: "ribbed", silhouette: "regular",
} as const;
const tailored = {
  category: "bottom", subtype: "trousers", colorFamily: "black", pattern: "solid", silhouette: "wide-leg",
} as const;

function sample(id: string, title: string, source: Item["source"], priceCents: number,
  attributes: GarmentAttributes, illustration = id): Item {
  return illustrationSchema.parse({
    id, title, source, priceCents, ...attributes, image: `/catalog/${illustration}.webp`,
    rights: "Generated sample photograph for WearWise. Sample inventory and price; not a live listing.",
    photo: false,
  });
}

export const sampleCatalog: Item[] = [
  sample("cream-new", "Ribbed crewneck", "new", 4800, { ...knit, material: "merino wool" }),
  sample("cream-thrift", "Fisherman’s rib crewneck", "thrift", 1800, { ...knit, material: "unknown" }),
  sample("black-new", "Black ribbed crewneck", "new", 1600, { ...knit, colorFamily: "black", material: "cotton" }),
  sample("striped-thrift", "Breton stripe pullover", "thrift", 2200, {
    ...knit, colorFamily: "navy", pattern: "striped", silhouette: "relaxed", material: "cotton",
  }),
  sample("shirt-new", "Sky blue Oxford shirt", "new", 5600, {
    category: "top", subtype: "shirt", colorFamily: "blue", pattern: "solid", silhouette: "oversized", material: "cotton",
  }),
  sample("trousers-new", "Wide-leg trousers", "new", 7800, { ...tailored, material: "wool blend" }),
  sample("trousers-thrift", "Olive cargo trousers", "thrift", 2600, {
    ...tailored, colorFamily: "green", silhouette: "tapered", material: "cotton twill",
  }),
  sample("jeans-thrift", "Straight-leg jeans", "thrift", 3200, {
    category: "bottom", subtype: "jeans", colorFamily: "blue", pattern: "solid", silhouette: "straight", material: "denim",
  }),
  sample("skirt-new", "Pleated midi skirt", "new", 6400, {
    category: "bottom", subtype: "skirt", colorFamily: "brown", pattern: "solid", silhouette: "a-line", material: "satin",
  }),
  sample("blazer-new", "Camel tailored blazer", "new", 12400, {
    category: "outerwear", subtype: "blazer", colorFamily: "tan", pattern: "solid", silhouette: "regular", material: "wool",
  }),
  sample("denim-thrift", "Washed denim jacket", "thrift", 3800, {
    category: "outerwear", subtype: "jacket", colorFamily: "blue", pattern: "solid", silhouette: "cropped", material: "denim",
  }),
  sample("coat-new", "Belted trench coat", "new", 15600, {
    category: "outerwear", subtype: "coat", colorFamily: "brown", pattern: "solid", silhouette: "longline", material: "gabardine",
  }),
];

export const sampleWardrobe: Item[] = [
  sample("trousers-owned", "My black trousers", "owned", 0, { ...tailored, material: "unknown" }, "trousers-new"),
  sample("sweater-owned", "My cream sweater", "owned", 0, { ...knit, material: "unknown" }, "cream-new"),
];

const photos = photoCatalogSchema.parse(imported).items.map(item => ({ ...item, photo: true }));
export const catalog: Item[] = [...sampleCatalog, ...photos];
uniqueIds([...catalog, ...sampleWardrobe]);

export function thumbnail(item: Item): string {
  return item.photo ? item.image.replace(/\.jpg$/, ".thumb.jpg") : item.image;
}
