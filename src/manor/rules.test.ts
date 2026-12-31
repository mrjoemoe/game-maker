import { it, expect } from "vitest";
import { start } from "./rules";
it("separates an opening three card hand, three doors and three plays", () => {
  const g = start();
  expect([g.doors, g.plays, g.hand.length]).toEqual([3, 3, 3]);
});
import { perform, at } from "./rules";
it("plays at the origin, cannot repeat it and refuses a fourth door", () => {
  const g = start();
  expect(perform(g, { op: "play", id: g.hand[0] })).toBe(true);
  expect(perform(g, { op: "walk", room: 4 })).toBe(true);
  expect(perform(g, { op: "walk", room: 5 })).toBe(true);
  expect(perform(g, { op: "play", id: g.hand[0] })).toBe(false);
  expect(perform(g, { op: "walk", room: 2 })).toBe(false);
  expect([at(g), g.plays, g.doors]).toEqual([5, 2, 1]);
});
import { resolve, level } from "./rules";
it("teaches one reader at a distance, resolves twelve rooms and clears all loose objects", () => {
  const g = start();
  g.places[0][0] = 11;
  perform(g, { op: "walk", room: 4 });
  perform(g, { op: "play", id: g.hand[0] });
  resolve(g);
  expect(level(g, 0, 0)).toBe(1);
  expect(level(g, 1, 0)).toBe(0);
  expect(g.history[0].rolls).toHaveLength(12);
  expect(g.table.length).toBe(0);
  expect(g.hand).toHaveLength(4);
});
import { guided } from "./guide";
import { base } from "./catalog";
import { issue, roomOrder, initiative, contenders } from "./rules";
it("never lets a stale task command schedule work in a different decade", () => {
  const g = start();
  resolve(g);
  resolve(g);
  const prior = JSON.stringify(g);
  const obsolete = JSON.parse('{"op":"project","who":0,"id":"dress"}');
  expect(issue(g, obsolete)).toContain("choose their own work");
  expect(perform(g, obsolete)).toBe(false);
  expect(JSON.stringify(g)).toBe(prior);
  expect(g).not.toHaveProperty("projects");
});
it("uses all six thresholds, favourite priority and a rotating tie break", () => {
  const g = start();
  const queue = initiative(g),
    order = roomOrder(g);
  const result = contenders(g, 0, "paper", 6);
  expect(result.eligible.filter((x) => x.passed)).toHaveLength(6);
  expect(result.winner?.w).toBe(queue[0]);
  expect(contenders(g, 4, "paper", 6).winner?.w).toBe(0);
  expect(contenders(g, 0, "paper", 1).winner).toBeUndefined();
  expect(order[0]).toBe(5);
  expect(new Set(order).size).toBe(12);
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
});
it("returns an unclaimed item, drops it on a one and passes a kept item forward only", () => {
  const found = new Set<string>();
  for (let i = 1; i <= 60; i++) {
    const g = start(0, i),
      id = g.hand[1];
    perform(g, { op: "walk", room: 4 });
    perform(g, { op: "play", id });
    resolve(g);
    const report = g.history[0];
    if (report.frames.some((f) => f.phase === "Loss")) {
      expect(g.piles[0]).toContain(id);
      found.add("loss");
    } else if (g.items.some((x) => x.id === id)) {
      expect(g.piles[0]).not.toContain(id);
      found.add("kept");
    }
    expect(g.table).toHaveLength(0);
  }
  const g = start();
  const id = g.hand[0];
  perform(g, { op: "walk", room: 4 });
  perform(g, { op: "play", id });
  resolve(g);
  expect(g.piles[0]).toContain(id);
  expect(level(g, 0, 0)).toEqual(1);
  expect(found.size).toBe(2);
});
it("provides a way to improve an imperfect crafted object without spending ingredients again", () => {
  const d = guided(0),
    g = start(d.id, d.seed);
  for (const s of d.steps) {
    if (s.turn === 9) break;
    perform(g, s.action);
  }
  const dress = g.items.find((x) => base(x.id) === "dress")!;
  dress.quality = 2;
  dress.protectedFrom = 0;
  // Protect the tool from the loss check that now precedes work, and finish discarding.
  g.items.find((i) => base(i.id) === "loom")!.protectedFrom = 0;
  while (g.hand.length > 7)
    expect(perform(g, { op: "discard", id: g.hand[0] })).toBe(true);
  expect(g.table).toHaveLength(0);
  resolve(g);
  expect(dress.quality).toBeGreaterThan(3);
  expect(g.items.filter((x) => base(x.id) === "dress")).toHaveLength(1);
});
import { replayState } from "./rules";
it("replays the pre-claim board and updates the mat at the event, without changing the saved Future", () => {
  const d = guided(0),
    g = start(d.id, d.seed);
  d.steps.forEach((s) => perform(g, s.action));
  const before = JSON.stringify(g);
  const first = replayState(g, 1, 0);
  expect(level(first, 0, 0)).toBe(0);
  expect(first.table).toHaveLength(1);
  const learned = replayState(
    g,
    1,
    g.history[0].frames.findIndex((f) => f.phase === "Study"),
  );
  expect(level(learned, 0, 0)).toBe(1);
  expect(learned.table).toHaveLength(0);
  expect(JSON.stringify(g)).toEqual(before);
});
it("lets Foresight replace itself immediately even on the last visit to a decade", () => {
  const g = start();
  const pile = g.piles[1];
  const id = pile.splice(
    pile.findIndex((k) => base(k) === "foresight"),
    1,
  )[0];
  g.hand.push(id);
  g.hand.push(...g.piles[0].splice(0, 2));
  g.piles[0].push(g.hand.shift()!);
  const card = g.piles[0][2];
  expect(perform(g, { op: "play", id, extra: card })).toBe(true);
  expect(g.hand).toContain(card);
  expect(g.hand.length).toBe(5);
});
