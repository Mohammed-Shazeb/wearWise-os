import type { Item, Slot } from "./types";
import { rankMatches } from "./matching";

export type Choice = {
  product?: string;
  owned?: string;
  cap?: string;
  noLimit?: boolean;
  newOnly?: boolean;
};
export type Look = {
  id: string;
  name: string;
  image: string;
  aspect: number;
  slots: Slot[];
  source: string;
  active?: string;
  choices: Record<string, Choice>;
  busy?: boolean;
  error?: string;
};

export function describe(slot: Slot) {
  const name = [slot.colorFamily, slot.subtype === "unknown" ? slot.category : slot.subtype]
    .filter(v => v !== "unknown").join(" ") || "Untagged piece";
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function outfit(look: Look, products: Item[], wardrobe: Item[]) {
  const rows = look.slots.map(slot => {
    const choice = look.choices[slot.id] ?? {};
    const offers = rankMatches(slot, products).filter(m => m.comparable >= 2);
    const original = offers.find(m => m.item.source === "new" && m.score >= 70);
    const product = offers.find(m => m.item.id === choice.product);
    const owned = rankMatches(slot, wardrobe).find(m => m.item.id === choice.owned && m.comparable >= 2 && m.score >= 80);
    const picked = owned || product;
    return { slot, picked, original, owned, product, choice, offers };
  });
  const missing = rows.filter(r => !r.picked).map(r => describe(r.slot));
  const total = (field: "picked" | "original") => {
    let cents = 0;
    for (const row of rows) {
      const item = row[field]?.item;
      if (!item) {
        if (field === "original") return null;
        continue;
      }
      if (item.source === "owned") continue;
      if (item.priceCents === null) return null;
      cents += item.priceCents;
    }
    return cents;
  };
  const original = total("original");
  const spend = total("picked");
  const ownedCount = rows.filter(r => r.owned).length;
  const thriftCents = rows.reduce((sum, row) => {
    const item = row.picked?.item;
    return item?.source === "thrift" && item.priceCents != null ? sum + item.priceCents : sum;
  }, 0);
  const saved = original != null && spend != null ? Math.max(0, original - spend) : null;
  const percent = original && saved != null ? Math.round((saved / original) * 100) : null;
  return { rows, missing, original, spend, ownedCount, thriftCents, saved, percent };
}
