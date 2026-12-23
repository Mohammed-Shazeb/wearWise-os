import type { GarmentAttributes, Item } from "./types";

export type Match = { item: Item; score: number; comparable: number; reason: string };

type Decision = {
  action: "Recreate" | "Thrift" | "Buy" | "Skip";
  selectedId: string | null;
  spendCents: number;
  evidence: string;
  nextStep: string;
  alternative?: Match;
};

const fields = [
  ["subtype", 35, "style"],
  ["colorFamily", 30, "color"],
  ["silhouette", 20, "cut"],
  ["pattern", 15, "pattern"],
] as const;
type Field = (typeof fields)[number][0];

const aliases: Record<Field, Record<string, string>> = {
  subtype: { tee: "t-shirt", tshirt: "t-shirt", trousers: "pants", jumper: "sweater" },
  colorFamily: { ivory: "cream", grey: "gray" },
  silhouette: { "wide-leg": "wide leg", "straight-leg": "straight leg" },
  pattern: { plain: "solid", stripes: "striped" },
};

function normalize(field: Field, value: string) {
  const key = value.trim().toLowerCase();
  if (!key || key === "unknown") return null;
  return Object.hasOwn(aliases[field], key) ? aliases[field][key] : key;
}

export function money(cents: number | null): string {
  if (cents === null) return "Price unknown";
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

function compare(a: Match, b: Match): number {
  return b.score - a.score ||
    (a.item.priceCents ?? Infinity) - (b.item.priceCents ?? Infinity) ||
    (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0);
}

export function rankMatches(attributes: GarmentAttributes, items: Item[]): Match[] {
  if (attributes.category === "unknown") return [];
  return items.filter(item => item.category === attributes.category).map(item => {
    let score = 0;
    const same: string[] = [];
    const different: string[] = [];
    for (const [field, points, label] of fields) {
      const target = normalize(field, attributes[field]);
      const candidate = normalize(field, item[field]);
      if (!target || !candidate) continue;
      if (target === candidate) {
        score += points;
        same.push(label);
      } else {
        different.push(label);
      }
    }
    const comparable = same.length + different.length;
    const reason = [
      score < 70 && "Weak match",
      comparable < 2 && "Not enough details to recommend",
      same.length > 0 && `Same ${same.join(", ")}`,
      different.length > 0 && `Different ${different.join(", ")}`,
    ].filter(Boolean).join(" · ");
    return { item, score, comparable, reason };
  }).sort(compare);
}

function skip(evidence: string, nextStep: string): Decision {
  return { action: "Skip", selectedId: null, spendCents: 0, evidence, nextStep };
}

function describe({ item, score }: Match): string {
  const details = [item.colorFamily, item.subtype].filter(value => value.toLowerCase() !== "unknown");
  const source = { new: "New", thrift: "Secondhand", owned: "Your" }[item.source];
  const cost = item.source === "owned" ? "$0 new spend" : money(item.priceCents);
  return `${source} ${details.join(" ") || item.title}: ${score} points, ${cost}`;
}

type PricedMatch = Match & { item: { priceCents: number } };

export function decideItem(
  attributes: GarmentAttributes,
  offers: Match[],
  confirmed: Match | undefined,
  capCents: number | null,
  allowThrift: boolean,
): Decision {
  if (attributes.category === "unknown") {
    return skip("The garment category is unknown.", "Edit the category to find matches.");
  }
  const edit = "Edit the garment details to improve matching.";
  if (fields.filter(([key]) => normalize(key, attributes[key])).length < 2) {
    return skip("At least two known attributes are needed.", edit);
  }

  const catalog = offers.filter(({ item }) =>
    item.category === attributes.category && item.source !== "owned");
  const allowed = catalog.filter(({ item }) => allowThrift || item.source === "new");
  const comparable = allowed.filter(match => match.comparable >= 2);
  const strong = comparable.filter(match => match.score >= 70);
  const priced = strong.filter((match): match is PricedMatch => {
    const price = match.item.priceCents;
    return price !== null && Number.isSafeInteger(price) && price >= 0;
  });
  const eligible = priced.filter(({ item }) => capCents === null || item.priceCents <= capCents)
    .sort(compare);

  if (confirmed?.item.source === "owned" && confirmed.item.category === attributes.category &&
      confirmed.score >= 80 && confirmed.comparable >= 2) {
    const alternative = eligible[0];
    return {
      action: "Recreate", selectedId: confirmed.item.id, spendCents: 0, alternative,
      evidence: alternative ? `${describe(confirmed)} vs. ${describe(alternative)}.` : `${describe(confirmed)}.`,
      nextStep: "Try your own piece with the rest of the look.",
    };
  }

  if (!catalog.length) return skip("No offers in this category.", edit);
  if (!allowed.length) return skip("Only secondhand offers are available.", "Include thrift to compare them.");
  if (!comparable.length) return skip("Fewer than two attributes can be compared.", edit);
  if (!strong.length) return skip("No eligible match reaches 70 points.", edit);
  if (!priced.length) return skip("Matching offers have no verified price.", "Check the listing price first.");
  if (!eligible.length) {
    const lowest = Math.min(...priced.map(({ item }) => item.priceCents));
    return skip(`The lowest matching price is ${money(lowest)}, above your ${money(capCents)} cap.`,
      "Check your wardrobe for a substitute.");
  }

  const retail = eligible.find(({ item }) => item.source === "new");
  const used = eligible.find(({ item }) => item.source === "thrift");
  const preferUsed = used && (!retail ||
    (used.item.priceCents < retail.item.priceCents && used.score >= retail.score - 10));
  const selected = preferUsed ? used : retail!;
  const alternative = (preferUsed ? retail : used) ?? eligible[1];
  let evidence = `${describe(selected)}.`;
  if (alternative) {
    const difference = alternative.item.priceCents - selected.item.priceCents;
    const tradeoff = difference === 0 ? "Same price" :
      `${money(Math.abs(difference))} ${difference > 0 ? "less" : "more"}`;
    evidence = `${describe(selected)} vs. ${describe(alternative)}. ${tradeoff} for the selected piece.`;
  }
  return {
    action: preferUsed ? "Thrift" : "Buy", selectedId: selected.item.id,
    spendCents: selected.item.priceCents, evidence, alternative,
    nextStep: preferUsed ? "Check the condition and measurements." : "Check sizing and the return policy.",
  };
}
