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
    look("neutral", "Everyday neutrals", "/campaign/neutral.webp", 0.75, top, pants, [[.18,.27,.82,.62],[.28,.58,.78,.99]]),
    look("layers", "City layers", "/campaign/movement.webp", 0.75, coat, pants, [[.18,.28,.92,.92],[.22,.62,.62,.99]]),
    look("weekend", "Weekend edit", "/campaign/street.webp", 0.75, shirt, pants, [[.28,.28,.72,.62],[.22,.58,.78,.99]]),
  ];
}
