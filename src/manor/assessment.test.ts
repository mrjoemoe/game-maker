import { it, expect } from "vitest";
import { population, observe, roles } from "../../scripts/assessment/agents";
import { start } from "./rules";
import { offer } from "./guide";
it("uses only actual offers, in reproducible equal groups, with a sealed holdout", () => {
  const group = population("full", 360),
    other = population("holdout", 360);
  expect(group.length).toBe(10080);
  expect(new Set([...group, ...other].map((x) => x.seed)).size).toBe(13080);
  expect(group.every((d) => offer(d.seed).some((o) => o.id === d.id))).toBe(
    true,
  );
  for (let i = 0; i < 6; i++)
    expect(group.filter((d) => d.id === i)).toHaveLength(1680);
  expect(population("quick", 360)).toEqual(group.slice(0, 120));
  expect(new Set(roles).size).toBe(12);
});
it("does not leak the deal, future dice or draw order", () => {
  const g = start(),
    snapshot = observe(g);
  g.seed++;
  g.piles.forEach((p) => p.reverse());
  expect(observe(g)).toEqual(snapshot);
  expect(snapshot).not.toHaveProperty("seed");
  expect(snapshot).not.toHaveProperty("piles");
});
import { simulate } from "../../scripts/assessment/simulate";
it("all twelve strategies finish on the very same unscreened deal with a legal replay", () => {
  const deal = population("quick", 360)[0];
  const results = roles.map((role) => simulate(deal, role));
  for (const result of results) {
    expect(result.seed).toBe(deal.seed);
    expect(result.turns).toHaveLength(9);
  }
  expect(
    new Set(results.map((r) => JSON.stringify(r.actions))).size,
  ).toBeGreaterThan(6);
});
