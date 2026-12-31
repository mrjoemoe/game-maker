import { it, expect } from "vitest";
import { start, perform, resolve, items, era, isProtected } from "./rules";
import { guided } from "./guide";
import { base, kind } from "./catalog";
it("starts with three, draws three on every later turn and only caps the hand on ending", () => {
  const g = start();
  expect(g.hand.length).toBe(3);
  for (const n of [6, 9]) {
    const expected = g.piles[(era(g) + 1) % 3].slice(0, 3);
    expect(perform(g, { op: "end" })).toBe(true);
    expect(g.hand.length).toBe(n);
    expect(g.hand.slice(-3)).toEqual(expected);
  }
  expect(perform(g, { op: "end" })).toBe(false);
  expect(g.turn).toBe(3);
  expect(
    perform(g, { op: "play", id: g.hand.find((c) => kind(c) === "Object") }),
  ).toBe(true);
  expect(perform(g, { op: "discard", id: g.hand[0] })).toBe(true);
  expect(g.actions).toBe(4);
  expect(perform(g, { op: "end" })).toBe(true);
});
it("rejects an instruction attached to an object", () => {
  const g = start();
  expect(
    perform(g, {
      op: "play",
      id: g.hand.find((c) => kind(c) === "Object"),
      who: 0,
    }),
  ).toBe(false);
});
it("resolves all claimable objects for the favourite and caps possessions at five, including worn", () => {
  const g = start();
  for (let i = 0; i < 4; i++)
    g.items.push({
      id: "test" + i,
      who: 0,
      era: 0,
      quality: 4,
      worn: i === 0,
      protectedFrom: 0,
      requires: [],
    });
  for (const id of g.hand.filter((k) => kind(k) === "Object").slice(0, 2))
    g.table.push({ id, room: 4, era: 0, requires: [] });
  resolve(g);
  const claims = g.history[0].frames.filter((x) => x.phase === "Claim");
  expect(claims[0]?.who).toBe(0);
  expect(claims.filter((x) => x.who === 0)).toHaveLength(1);
  expect(items(g, 0).length).toBeLessThanOrEqual(5);
});
it("does not remove a winner from subsequent contests", () => {
  const g = start();
  for (const id of g.hand.filter((k) => kind(k) === "Object").slice(0, 2))
    g.table.push({ id, room: 4, era: 0, requires: [] });
  resolve(g);
  expect(
    g.history[0].frames.filter((x) => x.phase === "Claim").map((x) => x.who),
  ).toEqual([0, 0]);
});
it("can collect an authored book only by visiting the room before the next claim phase", () => {
  const d = guided(0),
    g = start(d.id, d.seed);
  for (const s of d.steps)
    if (s.turn < 3) expect(perform(g, s.action)).toBe(true);
  const book = g.table.find((x) => base(x.id) === "lesson03")!;
  expect(book.room).toBe(4);
  expect(perform(g, { op: "walk", room: 5 })).toBe(true);
  expect(perform(g, { op: "take", id: book.id })).toBe(false);
  expect(perform(g, { op: "walk", room: 4 })).toBe(true);
  expect(perform(g, { op: "take", id: book.id })).toBe(true);
  expect(g.table).toHaveLength(0);
  while (g.hand.length > 7)
    expect(perform(g, { op: "discard", id: g.hand[0] })).toBe(true);
  expect(perform(g, { op: "end" })).toBe(true);
  expect(g.hand).toContain(book.id);
});
it("a ribbon protects only from this decade until the mansion resets", () => {
  const g = start();
  resolve(g);
  resolve(g);
  const id = g.hand.splice(
    g.hand.findIndex((x) => kind(x) === "Object"),
    1,
  )[0];
  g.items.push({ id, era: 0, who: 0, quality: 4, worn: false, requires: [] });
  const ribbon =
    g.hand.find((c) => base(c) === "ribbon") ??
    g.piles[2].find((c) => base(c) === "ribbon")!;
  if (!g.hand.includes(ribbon))
    expect(perform(g, { op: "redraw", id: g.hand[0], extra: ribbon })).toBe(
      true,
    );
  expect(perform(g, { op: "play", who: 0, id: ribbon, extra: id })).toBe(true);
  expect(isProtected(items(g, 0, 2)[0], 2)).toBe(true);
  expect(isProtected(items(g, 0, 1)[0], 1)).toBe(false);
  resolve(g);
  expect(g.items).toHaveLength(0);
});
it("records the return pile for lost materials and keeps the original roll", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = start(0, seed);
    perform(g, { op: "walk", room: 4 });
    perform(g, {
      op: "play",
      id: g.hand.find((x) => kind(x) === "Object" && !x.startsWith("lesson")),
    });
    resolve(g);
    const loss = g.history[0].frames.find((f) => f.phase === "Loss");
    if (loss) {
      expect(loss.roll).toBe(1);
      expect(loss.text).toContain("Past deck");
      return;
    }
  }
  throw Error("No material loss in sample");
});
