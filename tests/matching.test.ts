import assert from "node:assert/strict";
import test from "node:test";
import { decideItem, money, rankMatches, type Match } from "../lib/matching";
import type { GarmentAttributes, Item } from "../lib/types";

const sweater: GarmentAttributes = {
  category: "top", subtype: "sweater", colorFamily: "cream",
  silhouette: "relaxed", pattern: "ribbed", material: "unknown",
};

function item(id: string, overrides: Partial<Item> = {}): Item {
  return {
    ...sweater, id, title: id, source: "new", priceCents: 4800,
    image: "/test.svg", rights: "fixture", photo: false, ...overrides,
  };
}

// Synthetic scores exercise the decision thresholds independently of the four weights.
function match(source: Item["source"], score: number, priceCents: number | null): Match {
  return { item: item(source, { source, priceCents }), score, comparable: 4, reason: "fixture" };
}

const retail = match("new", 95, 4800);
const used = match("thrift", 90, 1800);
const owned = match("owned", 85, null);
const offers = [used, retail];

test("money distinguishes free, unknown and fractional dollar amounts", () => {
  assert.equal(money(0), "$0");
  assert.equal(money(4800), "$48");
  assert.equal(money(4850), "$48.50");
  assert.equal(money(1), "$0.01");
  assert.match(money(null), /unknown/i);
});

test("rank uses only weighted attributes, with aliases and a hard category gate", () => {
  const items = [
    item("black", { colorFamily: "black", priceCents: 500 }),
    item("ivory", { colorFamily: " IVORY ", material: "wool" }),
    item("cut", { silhouette: "fitted" }),
    item("style", { subtype: "blouse" }),
    item("print", { pattern: "solid" }),
    item("bottom", { category: "bottom" }),
  ];
  const ranked = rankMatches(sweater, items);
  assert.deepEqual(ranked.map(m => [m.item.id, m.score, m.comparable]), [
    ["ivory", 100, 4], ["print", 85, 4], ["cut", 80, 4], ["black", 70, 4], ["style", 65, 4],
  ]);
  assert.match(ranked[2].reason, /different cut/i);
  assert.doesNotMatch(ranked[3].reason, /weak/i);
  assert.match(ranked[4].reason, /weak/i);
  assert.equal(rankMatches({ ...sweater, colorFamily: "black" }, items)[0].item.id, "black");
  assert.deepEqual(rankMatches({ ...sweater, category: "unknown" }, items), []);
});

test("unknown values never earn points or count as comparable, even in pairs", () => {
  const sparse = { ...sweater, pattern: "unknown", silhouette: "unknown" };
  const ranked = rankMatches(sparse, [
    item("one", { colorFamily: "unknown", pattern: "unknown" }),
    item("none", { colorFamily: "unknown", subtype: "unknown" }),
  ]);
  assert.deepEqual(ranked.map(m => [m.score, m.comparable]), [[35, 1], [0, 0]]);
  assert.match(ranked[0].reason, /not enough/i);
  const result = decideItem(sparse, ranked, undefined, null, true);
  assert.equal(result.action, "Skip");
  assert.match(result.nextStep, /edit/i);
});

test("rank keeps every result and breaks ties by price then ID without mutating input", () => {
  const items = ["z", "a", "b", "c", "d", "e", "f"].map(id => item(id));
  items.push(item("free", { priceCents: 0 }), item("missing", { priceCents: null }));
  const ids = rankMatches(sweater, items).map(m => m.item.id);
  assert.deepEqual(ids, ["free", "a", "b", "c", "d", "e", "f", "z", "missing"]);
  assert.equal(items[0].id, "z");
});

test("confirmation, condition and cap changes yield all four verdicts", () => {
  const recreate = decideItem(sweater, offers, owned, null, true);
  assert.equal(recreate.action, "Recreate");
  assert.equal(recreate.selectedId, "owned");
  assert.equal(recreate.spendCents, 0);
  assert.equal(recreate.alternative, retail);
  assert.match(recreate.evidence, /\$0.*\$48/);

  const thrift = decideItem(sweater, offers, undefined, null, true);
  assert.equal(thrift.action, "Thrift");
  assert.equal(thrift.selectedId, "thrift");
  assert.equal(thrift.spendCents, 1800);
  assert.equal(thrift.alternative, retail);
  assert.match(thrift.evidence, /cream sweater.*\$18.*\$48.*\$30/);

  const buy = decideItem(sweater, offers, undefined, 4800, false);
  assert.equal(buy.action, "Buy");
  assert.equal(buy.selectedId, "new");
  assert.equal(buy.spendCents, 4800);
  assert.equal(buy.alternative, undefined);

  const skip = decideItem(sweater, offers, undefined, 1200, true);
  assert.equal(skip.action, "Skip");
  assert.equal(skip.selectedId, null);
  assert.equal(skip.spendCents, 0);
  assert.match(skip.evidence, /\$18.*\$12/);
  assert.ok(skip.nextStep);
});

test("only a confirmed owned match at 80+ with evidence can fill a zero-cap slot", () => {
  const decide = (confirmed?: Match) => decideItem(sweater, [...offers, owned], confirmed, 0, true);
  assert.equal(decide({ ...owned, score: 80 }).action, "Recreate");
  assert.equal(decide({ ...owned, score: 79 }).action, "Skip");
  assert.equal(decide({ ...owned, comparable: 1 }).action, "Skip");
  assert.equal(decide(retail).action, "Skip");
  assert.equal(decide().action, "Skip");
});

test("thrift must be cheaper and no more than ten points behind qualifying new", () => {
  const choose = (score: number, price: number) =>
    decideItem(sweater, [retail, match("thrift", score, price)], undefined, null, true);
  assert.equal(choose(85, 4799).action, "Thrift");
  assert.equal(choose(84, 1800).action, "Buy");
  assert.equal(choose(95, 4800).action, "Buy");
  assert.equal(choose(100, 4900).action, "Buy");
  assert.equal(decideItem(sweater, offers, undefined, 1800, true).action, "Thrift");
});

test("filter before ranking; reject weak, sparse, unpriced and out-of-budget matches", () => {
  const free = match("new", 70, 0);
  const invalid = [
    match("new", 69, 0), { ...used, comparable: 1 }, match("new", 100, null),
    match("thrift", 100, -1), retail,
  ];
  assert.equal(decideItem(sweater, invalid, undefined, 2000, true).action, "Skip");
  assert.equal(decideItem(sweater, [free, ...invalid], undefined, 0, true).action, "Buy");
  assert.equal(decideItem(sweater, [free, retail], undefined, null, true).spendCents, 4800);
  assert.equal(decideItem(sweater, [match("new", 100, null)], undefined, null, true).action, "Skip");
});

test("changing category invalidates both stale offers and ownership", () => {
  for (const category of ["unknown", "bottom"] as const) {
    const result = decideItem({ ...sweater, category }, offers, owned, null, true);
    assert.equal(result.action, "Skip");
    assert.match(result.nextStep, /edit/i);
  }
});
