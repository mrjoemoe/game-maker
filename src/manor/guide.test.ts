import { it, expect } from "vitest";
import { goals } from "./catalog";
import { playable } from "./guide";
it("has a public winning route for every goal", () => {
  for (const { id, title } of goals)
    expect(playable(id, 416), title).toBeTruthy();
});
import { guided, offer } from "./guide";
import {
  at,
  perform,
  start,
  level,
  items,
  outcome,
  consequence,
} from "./rules";
import { base } from "./catalog";
import * as fc from "fast-check";
it("replays six tutorials with no privileged action or pregranted victory", () => {
  for (let i = 0; i < 6; i++) {
    const d = guided(i),
      g = start(d.id, d.seed, d.guest);
    for (const s of d.steps) {
      expect(g.done).toBe(false);
      expect(at(g)).toBe(s.from);
      expect(g.turn).toBe(s.turn);
      expect(perform(g, s.action)).toBe(true);
      expect(g.drawn).toBe(3);
      expect(g.actions).toBeGreaterThanOrEqual(0);
      expect(items(g, d.id).length).toBeLessThanOrEqual(5);
    }
    expect(g.history.every((h) => h.scene.hand.length <= 7)).toBe(true);
    expect(g.history.length).toBe(9);
    expect(outcome(g).win).toBe(true);
    expect(perform(g, { op: "end" })).toBe(false);
  }
});
it("invalidates unsupported knowledge while a brought-back manual survives", () => {
  const g = start();
  g.players[0].room = 4;
  g.hand.push("lesson03:made:0:2");
  g.lessons.push(
    { id: "l", skill: 0, level: 2, era: 0, who: 0, room: 4, turn: 1 },
    { id: "master", skill: 0, level: 3, era: 1, who: 0, room: 4, turn: 2 },
  );
  expect(level(g, 0, 0)).toBe(2);
  const id = g.lessons[0].id;
  expect(consequence(g, id).lessons).toHaveLength(2);
  expect(perform(g, { op: "rewrite", id })).toBe(true);
  expect(level(g, 0, 0, 2)).toBe(1);
  expect(g.hand.some((x) => base(x) === "lesson03")).toBe(true);
});
it("deals three distinct goals with independent, reproducible decks", () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 100000 }), (seed) => {
      const list = offer(seed);
      expect(new Set(list.map((x) => x.id)).size).toBe(3);
      for (const d of list) {
        expect(d.steps).toHaveLength(0);
        expect(start(d.id, d.seed).hand).toEqual(start(0, seed).hand);
      }
    }),
    { numRuns: 40, seed: 426 },
  );
});
it("uses Henry’s paper across both rewinds for Margaret’s invitation", () => {
  const d = guided(4),
    g = start(d.id, d.seed);
  for (const { action, turn } of d.steps) {
    expect(perform(g, action)).toBe(true);
    if (action.op === "end" && turn === 2)
      expect(
        g.table.some((x) => x.madeBy === 5 && base(x.id) === "royalPaper"),
      ).toBe(true);
    if (action.op === "end" && [3, 6].includes(turn))
      expect(g.hand.some((id) => base(id) === "royalPaper")).toBe(true);
  }
  expect(level(g, 4, 4)).toBe(3);
  expect(level(g, 4, 2)).toBe(2);
  expect(outcome(g).win).toBe(true);
});
import { actionMatches } from "./guide";
it("leaves publishing entirely up to the resident", () => {
  const kit = guided(0).steps.find((s) =>
    s.action.id?.startsWith("kit:"),
  )!.action;
  expect(kit.who).toBeUndefined();
  expect(kit).not.toHaveProperty("skill");
  expect(actionMatches(kit, { ...kit, who: 1 })).toBe(false);
});
it("delivers room products after cleanup and lets the favourite claim them next turn", () => {
  const d = guided(2),
    g = start(d.id, d.seed, d.guest);
  for (const step of d.steps) {
    if (step.turn === 8) break;
    perform(g, step.action);
  }
  expect(g.table.find((x) => base(x.id) === "rose")?.room).toBe(7);
  expect(items(g, 5).some((x) => base(x.id) === "rose")).toBe(false);
  for (const step of d.steps.filter((x) => x.turn >= 8))
    perform(g, step.action);
  expect(outcome(g).win).toBe(true);
  expect(g.table.length).toBe(0);
});
