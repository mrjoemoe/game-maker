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
it("replays four tutorials with no privileged action or pregranted victory", () => {
  for (let i = 0; i < 4; i++) {
    const d = guided(i),
      g = start(d.id, d.seed, d.guest);
    for (const s of d.steps) {
      expect(g.done).toBe(false);
      expect(at(g)).toBe(s.from);
      expect(g.turn).toBe(s.turn);
      expect(perform(g, s.action)).toBe(true);
    }
    expect(g.history.length).toBe(9);
    expect(outcome(g).win).toBe(true);
    expect(perform(g, { op: "end" })).toBe(false);
  }
});
it("invalidates unsupported knowledge while a brought-back manual survives", () => {
  const d = guided(0),
    g = start(d.id, d.seed);
  for (const s of d.steps) {
    if (s.turn === 7) break;
    perform(g, s.action);
  }
  expect(level(g, 0, 0)).toBe(2);
  const id = g.lessons[0].id;
  expect(consequence(g, id).lessons).toHaveLength(2);
  expect(perform(g, { op: "rewrite", id })).toBe(true);
  expect(level(g, 0, 0, 2)).toBe(0);
  expect(g.hand.some((x) => base(x) === "lesson03")).toBe(true);
});
it("deals distinct playable goals with reproducible rolls and legal inventory", () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 100000 }), (seed) => {
      const list = offer(seed);
      expect(new Set(list.map((x) => x.id)).size).toBe(3);
      const d = list[seed % 3],
        g = start(d.id, d.seed);
      for (const s of d.steps) {
        expect(perform(g, s.action)).toBe(true);
        expect(g.history.every((h) => h.scene.hand.length <= 7)).toBe(true);
        expect(g.hand.length).toBeLessThanOrEqual(10);
        if (s.action.op === "end" && !g.done) expect(g.drawn).toBe(2);
        expect(items(g, goals[d.id].who).length).toBeLessThanOrEqual(5);
      }
      expect(outcome(g).win).toBe(true);
    }),
    { numRuns: 40, seed: 426 },
  );
});
it("uses level II recipes to teach collaboration without an unnecessary second manual", () => {
  const d = playable(2, 416);
  expect(d.steps.filter((s) => s.action.op === "take")).toHaveLength(1);
  expect(
    d.steps.some(
      (s) =>
        s.action.op === "play" &&
        s.action.id?.startsWith("lesson") &&
        !s.action.id.startsWith("lesson0"),
    ),
  ).toBe(true);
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
    if (step.turn === 9) break;
    perform(g, step.action);
  }
  expect(g.table.find((x) => base(x.id) === "rose")?.room).toBe(7);
  expect(items(g, 5).some((x) => base(x.id) === "rose")).toBe(false);
  for (const step of d.steps.filter((x) => x.turn === 9))
    perform(g, step.action);
  expect(outcome(g).win).toBe(true);
  expect(g.table.length).toBe(0);
});
it("lets Clara use the spare primer in the Bell story", () => {
  const d = guided(3),
    g = start(d.id, d.seed, d.guest);
  for (const step of d.steps) expect(perform(g, step.action)).toBe(true);
  expect(level(g, 2, 2, 2)).toBe(1);
  expect(outcome(g).bonuses[1]).toBe(true);
});
