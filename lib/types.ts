import { z } from "zod";

const label = z.string().trim().min(1).max(60);
export const categories = ["top", "bottom", "outerwear", "dress", "shoes", "accessory", "unknown"] as const;
export const attributesSchema = z.object({
  category: z.enum(categories),
  subtype: label,
  colorFamily: label,
  pattern: label,
  silhouette: label,
  material: label.default("unknown"),
});
const edge = z.number().min(0).max(1);
export const boxSchema = z.tuple([edge, edge, edge, edge]).refine(([l,t,r,b]) => l < r && t < b);
export const detectionSchema = attributesSchema.extend({ box: boxSchema });
export const visionSchema = z.object({ garments: z.array(detectionSchema).max(6) });
export type GarmentAttributes = z.infer<typeof attributesSchema>;
export type Detection = z.infer<typeof detectionSchema>;
export type Slot = Detection & { id: string };
export type Item = GarmentAttributes & {
  id: string;
  title: string;
  source: "new" | "thrift" | "owned";
  priceCents: number | null;
  image: string;
  photo: boolean;
  rights: string;
  listingUrl?: string;
  box?: Detection["box"];
};
export type Access = { configured: boolean; authorized: boolean; vision: boolean; clothsy: boolean };
