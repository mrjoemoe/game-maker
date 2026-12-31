// Find legal supply routes for items the goal-driven policies seldom make.
// This searches for existence. These games never enter win-rate or scoring cohorts.
import { writeFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { base, innate, lesson, planFor, plans } from "../src/manor/catalog";
import { homes } from "../src/manor/house";
import { offer } from "../src/manor/guide";
import { start, at, perform, era, type Action } from "../src/manor/rules";
import { replay, check } from "./assessment/simulate";
import { simulate } from "./assessment/simulate";
const dir = process.argv[2];
const evidence = JSON.parse(readFileSync(dir + "/evidence.json", "utf-8"));
const verification = plans.map((recipe) => {
  const first = evidence.craft.find(
    (c: { id: string }) => c.id === recipe.id,
  ).first;
  const verify = (
    id: number,
    seed: number,
    actions: Action[],
    method: string,
  ) => {
    const game = replay(seed, id, actions);
    assert(offer(seed).some((o) => o.id === id));
    check(game);
    const h = game.history.find((h) =>
      h.frames.some(
        (f) =>
          ["Craft", "Publication"].includes(f.phase) &&
          base(f.object ?? "") === recipe.id,
      ),
    );
    assert(h);
    return { recipe: recipe.id, seed, id, method, turn: h.turn, actions };
  };
  if (first) {
    const { seed, goal: id, role } = first;
    return verify(id, seed, simulate({ seed, id }, role).actions, role);
  }
  const part = planFor(recipe.ingredients[0]);
  const w = recipe.maker ?? (recipe.id === "inlay" ? 3 : recipe.skills[0][0]);
  const need = recipe.id.startsWith("lesson")
    ? +recipe.id[7]
    : Math.max(...recipe.skills.filter(([s]) => s === w).map(([, n]) => n));
  const print = need > innate[w][w];
  const book = lesson(w, need);
  const payload = part ? [...part.ingredients, ...part.tools] : [];
  const stock = [
    ...new Set(
      [...payload, ...recipe.ingredients, ...recipe.tools].filter(
        (k) => !planFor(k),
      ),
    ),
  ];
  for (let seed = 1; seed <= 300; seed++) {
    const id = offer(seed)[0].id,
      g = start(id, seed),
      actions: Action[] = [];
    const held = (k: string) => g.hand.find((x) => base(x) === k);
    const act = (a: Action) => {
      if (!perform(g, a)) return false;
      check(g);
      actions.push(a);
      return true;
    };
    const walk = () =>
      at(g) === homes[w] || act({ op: "walk", room: homes[w] });
    const place = (k: string) =>
      !!held(k) && walk() && act({ op: "play", id: held(k) });
    const take = (k: string) => {
      const c = g.table.find((c) => base(c.id) === k);
      return c && walk() && act({ op: "take", id: c.id });
    };
    const extra = () =>
      g.hand.filter(
        (x) =>
          (!stock.includes(base(x)) &&
            !x.includes(":made:") &&
            base(x) !== "kit") ||
          held(base(x)) !== x,
      );
    const exchange = (keys: string[]) => {
      const free = extra();
      const swaps = keys
        .filter((k) => !held(k))
        .map((k) => g.piles[era(g)].find((x) => base(x) === k))
        .filter((x): x is string => !!x)
        .slice(0, Math.min(3, free.length))
        .map((x, i) => ({ id: free[i], extra: x }));
      if (swaps.length)
        act({ op: "redraw", ...swaps[0], more: swaps.slice(1) });
    };
    let ok = true;
    for (let t = 1; t <= 9 && ok; t++) {
      if (t <= 3) exchange(stock);
      if (t === 2 && recipe.id === "cabinet")
        ok = place("wire") && place("tools");
      if (t === 3 && recipe.id === "cabinet") ok = !!take("filigree");
      if (print && t >= 4 && t < 4 + need - innate[w][w]) {
        exchange(["kit"]);
        ok = !!place("kit");
      }
      if (print && t === 4 + need - innate[w][w]) ok = !!take(book);
      if (t === 7) {
        if (print) place(book);
        if (recipe.id === "cabinet") {
          place("filigree");
          place("wood");
        } else for (const k of stock) place(k);
      }
      if (t === 8) {
        if (recipe.id === "cabinet") place("tools");
        else for (const k of stock) place(k);
      }
      while (g.hand.length > 7)
        act({ op: "discard", id: extra()[0] ?? g.hand[0] });
      if (ok) ok = act({ op: "end" });
    }
    if (
      ok &&
      g.history.some((h) =>
        h.frames.some(
          (f) => f.phase === "Craft" && base(f.object ?? "") === recipe.id,
        ),
      )
    )
      return verify(id, seed, actions, "targeted");
  }
  return { recipe: recipe.id, method: "unresolved" };
});
console.log(
  "Recipes",
  verification.length,
  "targeted",
  verification.filter((x) => x.method === "targeted").length,
  "unresolved",
  verification.filter((x) => x.method === "unresolved"),
);
writeFileSync(dir + "/recipes.json", JSON.stringify(verification, null, 2));
