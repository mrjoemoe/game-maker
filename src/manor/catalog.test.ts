import { it, expect } from "vitest";
import { plans, goals, decks, innate, skills, base } from "./catalog";
it("has 54 physical cards and six distinct personal goals", () => {
  expect(decks.map((d) => d.length)).toEqual([18, 18, 18]);
  expect(new Set(decks.flat()).size).toBe(54);
  expect(goals).toHaveLength(6);
  expect(new Set(goals.map((x) => x.product)).size).toBe(6);
  expect(new Set(goals.map((x) => x.who)).size).toBe(6);
  expect(goals.find((x) => x.who === 4)).toMatchObject({
    room: 5,
    product: "seal",
  });
});
it("has 18 unique items and 18 shared families including six two-edition manuals and gives every resident three points", () => {
  expect(plans).toHaveLength(42);
  expect(new Set(plans.map((p) => p.id)).size).toBe(42);
  const shared = plans.filter((p) => p.maker === null);
  expect(
    new Set(
      shared.map((p) => (p.id.startsWith("lesson") ? p.id.slice(0, 7) : p.id)),
    ).size,
  ).toBe(18);
  expect(shared.filter((p) => p.id.startsWith("lesson"))).toHaveLength(12);
  for (let i = 0; i < 6; i++) {
    expect(plans.filter((p) => p.maker === i)).toHaveLength(3);
    expect(innate[i]).toHaveLength(6);
    expect(innate[i].reduce((a, b) => a + b)).toBe(3);
    expect(innate[i].filter(Boolean).length).toBeGreaterThanOrEqual(2);
    expect(innate.reduce((n, row) => n + row[i], 0)).toBe(3);
  }
});
it("has no circular or unavailable inputs, and never requires more than three crafting steps", () => {
  const depth = (id: string, path: string[] = []): number => {
    const plan = plans.find((p) => p.id === id);
    if (!plan) {
      expect(decks.flat().map(base)).toContain(id);
      return 0;
    }
    expect(path).not.toContain(id);
    expect(plan.ingredients.length).toBeGreaterThan(0);
    for (const [s, n] of plan.skills) {
      expect(skills[s]).toBeTruthy();
      expect([1, 2, 3]).toContain(n);
    }
    return (
      1 +
      Math.max(
        ...[...plan.ingredients, ...plan.tools].map((k) =>
          depth(k, [...path, id]),
        ),
      )
    );
  };
  const levels = plans.map((p) => depth(p.id));
  expect(Math.max(...levels)).toBe(3);
  expect(plans.find((p) => p.id === "seal")).toMatchObject({
    maker: 4,
    skills: [
      [4, 3],
      [2, 2],
    ],
    ingredients: ["royalPaper"],
  });
});
it("indexes all levels, sources and prerequisites without double-listing manuals", () => {
  const index = handbookGroups.flatMap((g) => g.entries);
  const all = new Set([...decks.flat().map(base), ...plans.map((p) => p.id)]);
  expect(index.sort()).toEqual([...all].sort());
  for (let s = 0; s < 6; s++)
    for (let n = 1; n <= 3; n++) {
      expect(index).toContain(lesson(s, n));
      expect(supplies(lesson(s, n))).toEqual(n === 1 ? [0] : []);
      if (n > 1)
        expect(plans.find((p) => p.id === lesson(s, n))).toMatchObject({
          ingredients: ["kit"],
          skills: [[s, n - 1]],
          destination: "room",
        });
    }
});
import { handbookGroups, lesson, supplies } from "./catalog";
