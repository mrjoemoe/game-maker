import assert from "node:assert/strict";
import {
  start,
  resolve,
  contenders,
  odds,
  initiative,
  items,
} from "../../src/manor/rules";
import { names, rooms, homes } from "../../src/manor/house";
import {
  plans,
  base,
  lesson,
  skills,
  innate,
  label,
  supplies,
  goals,
} from "../../src/manor/catalog";
import { mean } from "./stats";
export function probe() {
  const boosts: number[] = [],
    byResident = [];
  let claims = 0;
  const chances = (
    g: ReturnType<typeof start>,
    w: number,
    r: number,
    k: string,
  ) => {
    let n = 0;
    for (let roll = 1; roll <= 6; roll++) {
      const actual = contenders(g, r, k, roll),
        order = initiative(g);
      const valid = (i: number) =>
        items(g, i).length < 5 &&
        roll >= odds(g, i, r, k.startsWith("lesson") ? "study" : "claim");
      const winner =
        order.find((i) => homes[i] === r && valid(i)) ?? order.find(valid);
      assert.equal(actual.winner?.w, winner);
      if (winner === w) n++;
      claims++;
    }
    return n / 6;
  };
  for (let w = 0; w < 6; w++) {
    const natural: number[] = [],
      fav: number[] = [],
      modified: number[] = [],
      full: number[] = [];
    for (let i = 0; i < 3; i++)
      for (let r = 0; r < rooms.length; r++)
        for (const k of ["wood", lesson(w, 1)]) {
          const g = start(w, 569 + i);
          natural.push(chances(g, w, r, k));
          fav.push(chances(g, w, homes[w], k));
          g.effects.push({
            id: k === "wood" ? "curious" : "lamp",
            who: w,
            room: r,
            era: 0,
            until: 3,
          });
          modified.push(chances(g, w, r, k));
          for (let j = 0; j < 5; j++)
            g.items.push({
              id: "slot" + j,
              who: w,
              quality: 4,
              era: 0,
              requires: [],
              worn: false,
            });
          full.push(chances(g, w, homes[w], k));
        }
    boosts.push(mean(fav) - mean(natural));
    byResident.push({
      name: names[w],
      ordinary: mean(natural),
      favourite: mean(fav),
      modifier: mean(modified),
      whenFull: mean(full),
    });
  }
  const catalogue = plans.map((p, index) => {
    // Use minimum prerequisites on a controlled mat. Publication selection uses the studied subject.
    const w = p.maker ?? p.skills[0][0],
      g = start(w);
    for (const [s, n] of p.skills)
      g.lessons.push({
        id: "study" + s,
        turn: 1,
        skill: s,
        level: n,
        who: w,
        room: homes[w],
        era: 0,
      });
    let stock = [...p.ingredients, ...p.tools];
    if (p.id.startsWith("lesson")) stock = [lesson(w, +p.id[7] - 1), ...stock];
    for (const k of stock)
      g.items.push({
        id: k + ":probe",
        who: w,
        quality: 3,
        era: 0,
        worn: false,
        requires: [],
      });
    resolve(g);
    const made = g.history[0].frames.some(
      (f) =>
        ["Publication", "Craft"].includes(f.phase) &&
        base(f.object ?? "") === p.id,
    );
    const use = plans.filter(
      (x) =>
        [...x.ingredients, ...x.tools].includes(p.id) ||
        (p.id.startsWith("lesson") &&
          x.skills.some(([s, n]) => s === w && n === +p.id[7])),
    );
    return {
      id: p.id,
      name: p.name,
      by: p.maker === null ? "Anyone" : names[w],
      created: made,
      skills: p.skills.map(([s, n]) => skills[s] + " " + n),
      ingredients: p.ingredients.map(label),
      tools: p.tools.map(label),
      inputs: [...p.ingredients, ...p.tools].map((k) => ({
        key: k,
        draw: supplies(k),
      })),
      used: use.map((x) => x.name),
      goal: goals.some((x) => x.product === p.id),
      earlierCompetition: plans
        .slice(0, index)
        .filter(
          (other) =>
            other.ingredients.some((k) => p.ingredients.includes(k)) &&
            (other.maker === null || other.maker === w),
        )
        .map((x) => x.name),
      initial: names.filter(
        (_, i) =>
          (p.maker === null || p.maker === i) &&
          p.skills.every(([s, n]) => innate[i][s] >= n),
      ),
    };
  });
  return { claims, boost: mean(boosts), byResident, catalogue };
}
