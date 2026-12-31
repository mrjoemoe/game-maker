import { it, expect } from "vitest";
import {
  start,
  perform,
  resolve,
  level,
  items,
  issue,
  initiative,
  contenders,
  roomOrder,
  at,
  replayState,
  steps,
  readyRecipes,
  era,
} from "./rules";
import { base, decks, innate } from "./catalog";
import { homes } from "../content";
it("shuffles sixteen rooms reproducibly and charges one for 1–3 steps or two for 4–6", () => {
  const g = start();
  expect(g.layout).toHaveLength(16);
  expect(new Set(g.layout).size).toBe(16);
  expect(start(5, g.seed).layout).toEqual(g.layout);
  expect(start(0, g.seed + 1).layout).not.toEqual(g.layout);
  g.players[0].room = g.layout[0];
  expect(steps(g, g.layout[3])).toBe(3);
  expect(steps(g, g.layout[15])).toBe(6);
  expect(perform(g, { op: "walk", room: g.layout[3] })).toBe(true);
  expect(g.actions).toBe(4);
  expect(perform(g, { op: "walk", room: g.layout[12] })).toBe(true);
  expect(g.actions).toBe(2);
  expect(at(g)).toBe(g.layout[12]);
  g.actions = 1;
  expect(perform(g, { op: "walk", room: g.layout[3] })).toBe(false);
  expect(g.actions).toBe(1);
});
it("spends all five actions on any mix, keeps room limits and supports revisits", () => {
  const g = start();
  g.hand.push(...g.piles[0].splice(0, 5));
  const cards = g.hand.filter(
    (c) => !["ribbon", "invite", "note"].includes(base(c)),
  );
  for (const id of cards.slice(0, 3))
    expect(perform(g, { op: "play", id })).toBe(true);
  expect(perform(g, { op: "play", id: cards[3] })).toBe(false);
  expect(perform(g, { op: "take", id: cards[0] })).toBe(true);
  expect(perform(g, { op: "play", id: cards[0] })).toBe(true);
  expect(g.actions).toBe(0);
  expect(perform(g, { op: "take", id: cards[0] })).toBe(false);
  expect(perform(g, { op: "walk", room: 4 })).toBe(false);
});
it("blocks assigned tasks and object recipients", () => {
  const g = start(),
    before = JSON.stringify(g);
  expect(
    issue(g, JSON.parse('{"op":"project","who":0,"id":"dress"}')),
  ).toContain("choose their own work");
  expect(perform(g, { op: "play", id: g.hand[0], who: 1 })).toBe(false);
  expect(JSON.stringify(g)).toBe(before);
  expect(g).not.toHaveProperty("projects");
});
it("uses all thresholds and rotates priority independently of favourites", () => {
  const g = start(),
    queue = initiative(g),
    order = roomOrder(g);
  expect(
    contenders(g, 0, "paper", 6).eligible.filter((x) => x.passed),
  ).toHaveLength(6);
  expect(contenders(g, 0, "paper", 6).winner?.w).toBe(queue[0]);
  expect(contenders(g, 4, "paper", 6).winner?.w).toBe(0);
  expect(contenders(g, 0, "paper", 1).winner).toBeUndefined();
  expect(order[0]).toBe(5);
  resolve(g);
  expect(initiative(g)).toEqual([...queue.slice(1), queue[0]]);
  expect(contenders(g, 0, "paper", 6).winner?.w).toBe(queue[1]);
  perform(g, { op: "walk", room: 4 });
  expect(roomOrder(g)[0]).toBe(4);
  expect(
    g.history[0].frames
      .filter((f) => f.phase === "Room dice")
      .map((f) => f.room),
  ).toEqual(order);
  expect(g.history[0].rolls).toHaveLength(16);
});
it("jumps straight to III, crafts multiple objects without failure and keeps a faithful replay", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const g = start(0, seed);
    for (const id of ["lesson03", "silk", "loom", "lace", "machine"])
      g.items.push({
        who: 0,
        id,
        era: 0,
        quality: 4,
        worn: false,
        requires: [],
      });
    resolve(g);
    expect(level(g, 0, 0)).toBe(3);
    expect(items(g, 0).some((x) => base(x.id) === "dress" && x.worn)).toBe(
      true,
    );
    expect(g.table.some((x) => base(x.id) === "veil")).toBe(true);
    expect(g.history[0].frames.filter((f) => f.phase === "Craft")).toHaveLength(
      2,
    );
    const before = JSON.stringify(g);
    expect(level(replayState(g, 1, 0), 0, 0)).toBe(1);
    expect(
      level(
        replayState(
          g,
          1,
          g.history[0].frames.findIndex((f) => f.phase === "Study"),
        ),
        0,
        0,
      ),
    ).toBe(3);
    expect(JSON.stringify(g)).toEqual(before);
  }
});
it("respects exclusive makers, but lets a visitor collect worn work and transfer it to another resident", () => {
  const g = start();
  for (const w of [0, 1]) {
    g.lessons.push({
      id: "test" + w,
      turn: 1,
      era: 0,
      who: w,
      skill: 0,
      level: 3,
      room: 4,
    });
    for (const id of ["silk", "loom"])
      g.items.push({
        who: w,
        id: id + ":fixture:" + w,
        era: 0,
        quality: 4,
        worn: false,
        requires: [],
      });
  }
  expect(readyRecipes(g, 0)).toContain(0);
  expect(readyRecipes(g, 1)).not.toContain(0);
  resolve(g);
  const id = items(g, 0).find((x) => base(x.id) === "dress")!.id;
  g.players[0].room = g.places[era(g)][0];
  expect(perform(g, { op: "take", id })).toBe(true);
  expect(perform(g, { op: "walk", room: homes[2] }) || at(g) === homes[2]).toBe(
    true,
  );
  expect(perform(g, { op: "play", id })).toBe(true);
  resolve(g);
  expect(
    g.history[1].frames.some(
      (f) => f.phase === "Claim" && f.who === 2 && f.object === id,
    ),
  ).toBe(true);
});
it("resets the whole house twice while keeping the exact hand and no duplicate cards", () => {
  const g = start();
  for (let t = 1; t <= 6; t++) {
    while (g.hand.length > 7) perform(g, { op: "discard", id: g.hand[0] });
    if (t % 3 === 0) {
      g.players[0].room = 9;
      g.places[0][1] = 2;
      g.lessons.push({
        skill: 0,
        level: 3,
        id: "learned",
        room: 4,
        who: 0,
        turn: t,
        era: 0,
      });
      g.effects.push({ id: "invite:test", room: 0, who: 3, era: 0, until: 9 });
      g.items.push({
        id: "silk:fixture",
        era: 0,
        who: 0,
        quality: 4,
        worn: false,
        requires: [],
      });
    }
    const hand = [...g.hand];
    resolve(g);
    expect(g.hand.slice(0, -3)).toEqual(hand);
    if (t % 3 === 0) {
      expect(g.places).toEqual([homes, homes, homes]);
      expect(at(g)).toBe(5);
      expect([
        g.items,
        g.lessons,
        g.effects,
        g.table,
        g.players[0].abilities,
      ]).toEqual([[], [], [], [], []]);
      for (let w = 0; w < 6; w++)
        expect(innate[w].map((_, s) => level(g, w, s))).toEqual(innate[w]);
      expect([...g.hand, ...g.piles.flat()].sort()).toEqual(
        decks.flat().sort(),
      );
      expect(g.history).toHaveLength(t);
    }
  }
});
it("exchanges three physical cards after walking for one action, once a turn, with atomic validation", () => {
  const g = start();
  expect(perform(g, { op: "walk", room: 4 })).toBe(true);
  const budget = g.actions,
    picks = g.piles[0].slice(0, 3),
    swap = {
      op: "redraw" as const,
      id: g.hand[0],
      extra: picks[0],
      more: g.hand.slice(1).map((id, i) => ({ id, extra: picks[i + 1] })),
    };
  const before = JSON.stringify(g);
  expect(perform(g, { ...swap, extra: g.piles[1][0] })).toBe(false);
  expect(perform(g, { ...swap, extra: picks[1] })).toBe(false);
  expect(perform(g, { ...swap, id: g.hand[1] })).toBe(false);
  expect(perform(g, { ...swap, more: [...swap.more, ...swap.more] })).toBe(
    false,
  );
  expect(JSON.stringify(g)).toEqual(before);
  expect(perform(g, swap)).toBe(true);
  expect(g.hand).toEqual(picks);
  expect(g.actions).toBe(budget - 1);
  expect(perform(g, { op: "redraw", id: picks[0], extra: g.piles[0][0] })).toBe(
    false,
  );
  expect(perform(g, { op: "end" })).toBe(true);
  expect(g.swapped).toBe(false);
  const pair = {
    op: "redraw" as const,
    id: g.hand[0],
    extra: g.piles[1][0],
    more: [{ id: g.hand[1], extra: g.piles[1][1] }],
  };
  expect(perform(g, pair)).toBe(true);
  expect(g.actions).toBe(4);
});
it("Thomas writes II from I then reads it and writes III with a second kit", () => {
  const g = start(3);
  for (let n = 1; n <= 2; n++) {
    const kit = g.hand.find((k) => base(k) === "kit");
    if (!kit)
      expect(
        perform(g, {
          op: "redraw",
          id: g.hand[0],
          extra: g.piles[n - 1].find((k) => base(k) === "kit"),
        }),
      ).toBe(true);
    if (at(g) !== 9) expect(perform(g, { op: "walk", room: 9 })).toBe(true);
    expect(
      perform(g, { op: "play", id: g.hand.find((k) => base(k) === "kit") }),
    ).toBe(true);
    expect(perform(g, { op: "end" })).toBe(true);
    expect(level(g, 3, 3)).toBe(n);
    expect(g.table.map((x) => base(x.id))).toEqual(["lesson3" + (n + 1)]);
  }
});
it("every resident can learn all six skills and publish both editions outside their speciality", () => {
  for (let w = 0; w < 6; w++)
    for (let s = 0; s < 6; s++) {
      const g = start();
      g.turn = 7;
      const add = (id: string) =>
        g.table.push({ room: homes[w], era: era(g), id, requires: [] });
      add("lesson" + s + "1");
      for (const tier of [1, 2, 3]) {
        if (tier < 3) add("kit:fixture:" + tier);
        while (g.hand.length > 7)
          expect(perform(g, { op: "discard", id: g.hand[0] })).toBe(true);
        expect(perform(g, { op: "end" })).toBe(true);
        expect(level(g, w, s)).toBe(Math.max(innate[w][s], tier));
        if (tier < 3)
          expect(
            g.table.some(
              (x) => base(x.id) === "lesson" + s + (tier + 1) && x.madeBy === w,
            ),
          ).toBe(true);
      }
    }
});
