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
import { qualityReport } from "../../scripts/assessment/score";
import { probe } from "../../scripts/assessment/scenarios";
it("uses real evidence and withholds missing credits", () => {
  const results = probe();
  expect(results.claims).toBeGreaterThan(100);
  expect(results.catalogue).toHaveLength(42);
  expect(results.catalogue.every((x) => x.created)).toBe(true);
  const r = qualityReport(undefined, [], results);
  expect(r.points).toBeLessThanOrEqual(6);
  expect(r.unscored).toBeGreaterThanOrEqual(94);
});

import { perform } from "./rules";
it("discards a group for free and rejects duplicate or missing cards atomically", () => {
  const g = start(0, 51),
    [id, b, c] = g.hand;
  const snapshot = structuredClone(g);
  for (const discard of [[b, b], [id], [b, "absent"]]) {
    expect(perform(g, { op: "discard", id, discard })).toBe(false);
    expect(g).toEqual(snapshot);
  }
  expect(perform(g, { op: "discard", id, discard: [b] })).toBe(true);
  expect(g.hand).toEqual([c]);
  expect(g.actions).toBe(5);
});
import { goals, planFor } from "./catalog";
import { homes } from "./house";
import { resolve } from "./rules";
it("makes four goals span an intermediate creation and a master volume", () => {
  const routes = goals.map((x) => planFor(x.plan.ingredients[0])?.id);
  expect(routes).toEqual([
    undefined,
    "chime",
    "filigree",
    undefined,
    "royalPaper",
    "herbarium",
  ]);
});
it("residents can publish independently with a spare physical kit in the second cycle", () => {
  let opportunities = 0;
  for (let seed = 1; seed <= 50; seed++) {
    const g = start(0, seed);
    for (let i = 0; i < 3; i++) {
      while (g.hand.length > 7) perform(g, { op: "discard", id: g.hand[0] });
      resolve(g);
    }
    const available = g.piles[0].some((x) => x.startsWith("kit:"));
    while (g.hand.length > 7)
      perform(g, {
        op: "discard",
        id: g.hand.find((x) => !x.startsWith("kit:")),
      });
    resolve(g);
    const event = g.history[3].frames.find((x) => x.phase === "Publication");
    if (event) {
      opportunities++;
      expect(available).toBe(true);
      expect(event.room).toBe(homes[event.who!]);
      expect(g.history[3].frames.some((f) => f.phase === "Inspiration")).toBe(
        true,
      );
    }
  }
  expect(opportunities).toBeGreaterThan(5);
});
import { outcome } from "./rules";
it("awards the optional ending only when the winning guest arrives with the second skill", () => {
  const g = start(2);
  g.done = true;
  g.turn = 9;
  g.places[2][2] = g.places[2][0] = goals[2].room;
  g.items.push({
    id: "violin:made:2:8:0",
    era: 2,
    quality: 4,
    who: 2,
    requires: [],
    worn: false,
  });
  const simple = outcome(g);
  expect(simple.win).toBe(true);
  g.lessons.push({
    era: 2,
    id: "encore",
    skill: 2,
    level: 2,
    turn: 8,
    who: 0,
    room: 4,
  });
  expect(outcome(g).points).toBe(simple.points + 20);
  g.places[2][2] = homes[2];
  expect(outcome(g).bonuses[3]).toBe(false);
});

it("the maker safely collects a fresh room craft and it is exposed again the following decade", () => {
  let exposed = false,
    ones = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const g = start(1, seed),
      id = "bird:made:1:0:0";
    g.table.push({ id, madeBy: 1, requires: [], room: homes[1], era: 0 });
    resolve(g);
    if (
      g.history[0].frames.some(
        (f) => f.who === 1 && f.phase === "Kept" && f.roll === 1,
      )
    )
      ones++;
    expect(g.items.some((x) => x.id === id)).toBe(true);
    resolve(g);
    if (g.history[1].frames.some((f) => f.object === id && f.phase === "Loss"))
      exposed = true;
  }
  expect(ones).toBeGreaterThan(1);
  expect(exposed).toBe(true);
});
import { routeBetween } from "./rules";
it("a handmade item rewards planning on long journeys and a note can rescue a rest", () => {
  let helped = 0,
    rests = 0;
  for (let seed = 1; seed < 100; seed++) {
    const g = start(1, seed);
    const far = g.layout.find((r) => routeBetween(g, homes[1], r).length >= 3)!;
    g.effects.push({ id: "invite", era: 0, who: 1, room: far, until: 3 });
    const plain = structuredClone(g);
    g.effects.push({ id: "note", era: 0, who: 1, room: far, until: 3 });
    g.items.push({
      id: "prism:made:0:0",
      era: 0,
      who: 1,
      quality: 4,
      worn: false,
      requires: [],
    });
    resolve(g);
    resolve(plain);
    const n = g.history[0].frames.find(
      (f) => f.phase === "Movement" && f.who === 1,
    )!.roll!;
    if (n === 1) rests++;
    if (n >= 4) helped++;
    expect(routeBetween(plain, homes[1], plain.places[0][1])).toHaveLength(
      n === 1 ? 0 : 2,
    );
    expect(routeBetween(g, homes[1], g.places[0][1])).toHaveLength(
      n >= 4 ? 3 : 2,
    );
  }
  expect(helped * rests).toBeGreaterThan(0);
});
import { isProtected, targets } from "./rules";
it("lets a traveller protect a loose creation but never designate the winner", () => {
  const g = start(5);
  g.players[0].room = homes[1];
  const id = "rose:made:5:4:0",
    ribbon = "ribbon:0:17";
  g.hand.push(id, ribbon);
  expect(perform(g, { op: "play", id })).toBe(true);
  expect(targets(g, "ribbon", 5)).toContain(id);
  expect(perform(g, { op: "play", id: ribbon, extra: id })).toBe(true);
  resolve(g);
  const item = g.items.find((i) => i.id === id)!;
  expect(item.who).toBe(1);
  expect(isProtected(item, 0)).toBe(true);
});
it("an incidental gift cannot earn a household contribution on a new deal", () => {
  const g = start(0, 5);
  g.table.push({ id: "tools:loose", room: homes[4], requires: [], era: 0 });
  resolve(g);
  expect(g.contributors).not.toContain(4);
  g.table.push({ id: "lesson31:loose", room: homes[4], requires: [], era: 1 });
  resolve(g);
  expect(g.contributors).toContain(4);
});

import { handoff, trimSuggestion } from "./planning";
it("points to the finished bird in the traveller's hand before suggesting crafting and keeps it during trim", () => {
  const g = start(1, 72);
  const bird = "bird:made:1:5:0";
  g.turn = 8;
  g.hand = [
    bird,
    "chime:made:0:2:0",
    "gears:1:10",
    "invite:1:15",
    "ribbon:2:13",
    "lesson13:made:1:1:0",
    "ink:2:10",
    "wood:1:3",
    "paper:0:6",
  ];
  expect(handoff(g)).toContain("Observatory");
  expect(trimSuggestion(g).sort()).toEqual(["paper:0:6", "wood:1:3"]);
  g.hand.shift();
  expect(handoff(g)).toBeUndefined();
});

import * as fc from "fast-check";
import { check, replay } from "../../scripts/assessment/simulate";
it("replays generated legal sessions, including capacity and rewind checks, and rejects out-of-turn actions atomically", () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 999999 }),
      fc.integer({ min: 0, max: 2 }),
      fc.constantFrom(...roles),
      (seed, choice, role) => {
        const deal = offer(seed)[choice];
        const r = simulate(deal, role, "normal", true);
        const g = replay(seed, deal.id, r.actions);
        check(g);
        expect(+outcome(g).win).toBe(r.win);
        expect(outcome(g).points).toBe(r.points);
        const before = JSON.stringify(g);
        for (const op of [
          "walk",
          "play",
          "take",
          "end",
          "discard",
          "redraw",
        ] as const)
          expect(perform(g, { op, id: g.hand[0], room: 5 })).toBe(false);
        expect(JSON.stringify(g)).toBe(before);
      },
    ),
    { seed: 92582, numRuns: 64 },
  );
});
