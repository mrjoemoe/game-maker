import { it, expect } from "vitest";
import { goals, plans, decks } from "./catalog";
it("deals a full collection with personal goals for all six residents", () => {
  expect(decks.map((d) => d.length)).toEqual([30, 30, 30]);
  expect(plans).toHaveLength(24);
  expect(goals).toHaveLength(48);
  for (let i = 0; i < 6; i++)
    expect(goals.filter((x) => x.who === i)).toHaveLength(8);
  expect(new Set(goals.map((x) => x.product)).size).toBe(24);
});
