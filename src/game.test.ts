import { it, expect } from "vitest";
import {
  start,
  act,
  finish,
  goals,
  level,
  die,
  score,
  threshold,
} from "./game";
import { solutions } from "./routes";
it("pays for movement, rejects remote and over-budget actions and advances only on end turn", () => {
  const g = start(0, 2);
  expect(g.turn).toBe(1);
  expect(act(g, "go:3").ap).toBe(1);
  expect(act(act(g, "go:3"), "go:8")).toEqual(act(g, "go:3"));
  expect(act(g, "take:vol2")).toEqual(g);
  expect(finish(g).turn).toBe(2);
});
it("checks one shared die per room and guarantees favourite rooms at a distance", () => {
  let g = start(0, 1);
  expect(threshold(g, 4, 0)).toBe(1);
  expect(threshold(g, 4, 1)).toBe(2);
  while (die(g.seed, 1, 4) !== 1) g = start(0, g.seed + 1);
  g = finish(act(act(g, "go:4"), "put:primer"));
  expect(g.logs[0].rolls).toHaveLength(12);
  expect(level(g, 0)).toBe(1);
  expect(level(g, 1)).toBe(0);
});
it("supports 100,000 d6 samples for all thresholds", () => {
  const rolls = Array.from({ length: 100000 }, (_, i) => die(i, 1, 4));
  for (let n = 1; n <= 6; n++)
    expect(
      Math.abs(rolls.filter((d) => d >= n).length / rolls.length - (7 - n) / 6),
    ).toBeLessThan(0.007);
});
it("rewriting a lesson erases its effects but keeps transported volumes", () => {
  let g = start(0, 5);
  for (const actions of solutions[0].slice(0, 6))
    g = finish(actions.reduce(act, g));
  expect(level(g, 0)).toBe(2);
  g = act(g, "take:primer");
  expect(level(g, 0)).toBe(0);
  expect(g.players[0].hand).toContain("vol3");
});
for (const [i, route] of solutions.entries())
  it("wins mission " + i + " in nine legal turns across 100 seeds", () => {
    for (let s = 1; s <= 100; s++) {
      let g = start(i, s);
      for (const actions of route) {
        for (const key of actions) {
          const old = g;
          g = act(g, key);
          expect(g.ap, JSON.stringify([s, g.turn, key])).toBeLessThan(old.ap);
        }
        g = finish(g);
      }
      expect(g.done).toBe(true);
      expect(goals(g).every(Boolean)).toBe(true);
      expect(score(g)).toBeGreaterThanOrEqual(100);
      expect(finish(g)).toBe(g);
      expect(act(g, "go:5")).toBe(g);
    }
  });
it("does not teach from a publication still waiting to be picked up", () => {
  let g = start(0, 3);
  for (const actions of solutions[0].slice(0, 2))
    g = finish(actions.reduce(act, g));
  expect(g.published[0].key).toBe("vol2");
  expect(level(finish(g), 0, 2)).toBe(1);
});
it("replays the actual room contents and moves from each turn", () => {
  let g = start(0, 1);
  for (const actions of solutions[0].slice(0, 5))
    g = finish(actions.reduce(act, g));
  expect(g.logs[0].board.placed.map((x) => x.key)).toEqual(["primer"]);
  expect(g.logs[0].board.published).toEqual([]);
  expect(g.logs[0].board.players[0].room).toBe(4);
});
it("transcribes in the Future and protects the technique across a rewrite", () => {
  let g = start(1, 8);
  g = finish(finish(act(act(g, "go:3"), "put:primer")));
  g = act(g, "copy:vol2");
  expect(g.ap).toBe(2);
  expect(g.protected).toContain("vol2");
  expect(g.players[0].hand).not.toContain("blank");
  g = act(finish(g), "take:fire");
  expect(g.players[0].hand).toContain("vol2");
});
it("an incomplete project loses, a prepared one finishes, and erase propagates all the way", () => {
  let g = start(0, 15);
  for (const actions of solutions[0].slice(0, 8))
    g = finish(actions.reduce(act, g));
  expect(goals(g).every(Boolean)).toBe(true);
  g = act(act(g, "go:4"), "take:primer");
  expect(level(g, 0)).toBe(0);
  expect(goals(g)[1]).toBe(false);
  expect(score(finish(g))).toBeLessThan(100);
});
it("checks learning prerequisites before the room resolves and allows recovery", () => {
  let g = start(0, 7);
  for (const actions of solutions[0].slice(0, 3))
    g = finish(actions.reduce(act, g));
  g = act(act(act(g, "take:primer"), "put:primer"), "put:vol2");
  g = finish(g);
  expect(level(g, 0)).toBe(1);
  expect(level(finish(g), 0)).toBe(2);
});
it("honours preparation for the chosen resident and only for that turn", () => {
  let g = act(start(0, 7), "go:9");
  expect(threshold(g, 9, 0)).toBe(4);
  g = act(g, "boost:0");
  expect(threshold(g, 9, 0)).toBe(3);
  expect(threshold(g, 9, 1)).toBe(2);
  g = act(g, "prep:0");
  expect(threshold(g, 9, 0)).toBe(1);
  expect(threshold(finish(g), 9, 0)).toBe(4);
});
it("exposes 5/6 odds, lets a lamp improve them and does not undo independently learned lessons", () => {
  let g = act(start(2, 12), "go:8");
  expect(threshold(g, 8, 0)).toBe(2);
  g = finish(act(act(g, "put:lamp"), "put:primer"));
  expect(level(g, 0)).toBe(1);
  expect(g.logs[0].checks[8][0]).toBe(1);
  g = act(g, "take:lamp");
  expect(level(g, 0)).toBe(1);
});
it("rejects malformed movement and cannot take two copies of a volume", () => {
  let g = start(0, 3);
  expect(act(g, "go:-1")).toBe(g);
  for (const actions of solutions[0].slice(0, 2))
    g = finish(actions.reduce(act, g));
  const copy = act(g, "take:vol2");
  expect(act(copy, "take:vol2")).toBe(copy);
});
it("shows a research result in the correct era for the author", () => {
  let g = start(0, 1);
  for (const actions of solutions[0].slice(0, 2))
    g = finish(actions.reduce(act, g));
  expect(g.facts.find((f) => f.id === "printvol2")?.era).toBe(1);
  expect(g.published[0].era).toBe(2);
});
it("keeps a combined home check and bonus roll reproducible", () => {
  for (let i = 0; i < 100; i++) {
    const g = start(3, i);
    expect(finish(g)).toEqual(finish(g));
    expect(g.locations).toHaveLength(3);
    expect([4, 3, 6, 9, 5, 7].map((r, i) => threshold(g, r, i))).toEqual([
      1, 1, 1, 1, 1, 1,
    ]);
  }
});
it("protects the only copy of a manual when a full hand sends it to supplies", () => {
  let g = start(0, 416);
  for (const actions of [
    ...solutions[0].slice(0, 2),
    ["take:vol2", "search:blank"],
    ["put:vol2"],
    ["take:notes", "take:vol2"],
  ])
    g = finish(actions.reduce(act, g));
  expect(g.supply).toContain("vol2");
  expect(level(g, 0)).toBe(1);
  expect(g.players[0].hand).toContain("blank");
  expect(act(g, "copy:vol2") === g).toBe(true);
});
