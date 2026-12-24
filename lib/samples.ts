import { attributesSchema, type Item, type Slot } from "./types";
import type { Look } from "./workspace";

export function makeSamples(items: Item[]): Look[] {
  const top = items.find(i => i.id === "cream-new")!;
  const pants = items.find(i => i.id === "trousers-new")!;
  const coat = items.find(i => i.id === "coat-new")!;
  const shirt = items.find(i => i.id === "shirt-new")!;
  function look(id: string, name: string, image: string, aspect: number, a: Item, b: Item, boxes: [Slot["box"], Slot["box"]]): Look {
    const slots: Slot[] = [
      { ...attributesSchema.parse(a), id: `${id}-1`, box: boxes[0] },
      { ...attributesSchema.parse(b), id: `${id}-2`, box: boxes[1] },
    ];
    return { id, name, image, aspect, source: "Sample photograph", slots, active: slots[0].id, choices: {} };
  }
  return [
    look("neutral", "Everyday neutrals", "/y2k/y2k-hero.webp", 4 / 3, top, pants, [[.28,.22,.78,.58],[.30,.52,.78,.98]]),
    look("layers", "City layers", "/y2k/y2k-menswear.webp", 4 / 3, coat, pants, [[.28,.18,.78,.62],[.30,.52,.72,.98]]),
    look("weekend", "Weekend edit", "/y2k/y2k-japan.webp", 4 / 3, shirt, pants, [[.32,.28,.70,.62],[.28,.52,.78,.98]]),
  ];
}
