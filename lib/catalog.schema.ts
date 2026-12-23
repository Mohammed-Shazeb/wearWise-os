import { z } from "zod";
import { attributesSchema } from "./types";

const id = z.string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const listing = z.url({
  protocol: /^https$/,
  hostname: z.regexes.domain,
}).refine(value => {
  const url = new URL(value);
  return /^https:\/\/[^/\\@\s]+(?:[/?#]|$)/i.test(value)
    && !url.username && !url.password && !url.port
    && !/[\s\\]/.test(value) && !/\.(local|localhost|internal)$/i.test(url.hostname);
}, "Use a verified public HTTPS listing without credentials.");

const product = attributesSchema.extend({
  id,
  title: z.string().trim().min(1).max(120),
  source: z.enum(["new", "thrift"]),
  priceCents: z.int().nonnegative().nullable(),
  rights: z.string().trim().min(1).max(500).refine(text => !/^unknown$/i.test(text)),
  listingUrl: listing.optional(),
});

export const illustrationSchema = product.extend({
  source: z.enum(["new", "thrift", "owned"]),
  image: z.string().regex(/^\/catalog\/[a-z0-9-]+\.(?:svg|webp)$/),
  photo: z.literal(false),
}).strict();

export const importSchema = z.strictObject({
  version: z.literal(1),
  items: z.array(product.extend({
    file: z.string().max(180).regex(/^[a-z0-9][a-z0-9 _.-]*\.(?:jpe?g|png|webp)$/i),
  }).strict()),
});

export const photoCatalogSchema = z.strictObject({
  version: z.literal(1),
  items: z.array(product.extend({
    image: z.string().regex(/^\/catalog\/photos\/[a-z0-9-]+-[0-9a-f]{16}\.jpg$/),
  }).strict().refine(item => item.image.replace(/-[0-9a-f]{16}\.jpg$/, "") === `/catalog/photos/${item.id}`,
    "Photo filename must match product ID.")),
});

export function uniqueIds<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) throw new Error(`Duplicate catalog ID: ${item.id}`);
    seen.add(item.id);
  }
  return items;
}
