// Post-game audit. A successful rescue provides a legal witness only, never a policy win.
import {
  createReadStream,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createGunzip } from "node:zlib";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { check, replay, type Run } from "./assessment/simulate";
import { requirements } from "./assessment/agents";
import { base, decks, goals, plans, label } from "../src/manor/catalog";
import { homes, rooms } from "../src/manor/house";
import {
  at,
  era,
  invite,
  items,
  level,
  perform,
  outcome,
  routeBetween,
  start,
  type Action,
  type Game,
} from "../src/manor/rules";
const [dir] = process.argv.slice(2);
const read = (file: string) =>
  JSON.parse(readFileSync(dir + "/" + file, "utf8"));
const runs: Run[] = read("balance.json").runs;
const unresolved = new Set(runs.map((r) => r.seed));
for (const r of runs) if (r.win) unresolved.delete(r.seed);
const original = unresolved.size;
const counts = () => Array.from({ length: 9 }, () => 0);
const craft = plans.map((p) => ({
  id: p.id,
  name: p.name,
  times: counts(),
  authors: new Set<number>(),
  first: undefined as
    undefined | { turn: number; seed: number; role: string; goal: number },
}));
const cards = decks
  .flat()
  .map((id) => ({
    id,
    name: label(id),
    drawn: 0,
    received: 0,
    returned: 0,
    played: 0,
    discarded: 0,
  }));
const find = (id: string) => cards.find((c) => c.id === id);
const byTurn = counts().map(() => ({
  exchanges: 0,
  discards: 0,
  bank: 0,
  walks: 0,
  plays: 0,
  visits: 0,
  admin: 0,
  claims: 0,
  publications: 0,
  crafts: 0,
  losses: 0,
}));
const witnesses: { id: number; seed: number; actions: Action[] }[] = [];
const byGoal = goals.map((m) => ({
  title: m.title,
  later: 0,
  needsTravel: 0,
  missing: 0,
  lateCraft: 0,
  rest: 0,
  readyLost: 0,
  rescued: 0,
  walkDistance: [0, 0, 0, 0, 0, 0, 0],
  winsByDistance: [0, 0, 0, 0, 0, 0, 0],
}));
function rescue(r: Run, first: Action[]) {
  const w = r.id,
    { room, product } = goals[w],
    home = homes[w],
    required = requirements(w);
  const prep = replay(r.seed, w, first);
  const keys = [...required.volumes, ...required.stock];
  for (const lead of [7, 8, 9])
    for (const note of [true, false])
      for (const firstStep of [true, false])
        for (const reverse of [false, true]) {
          const g: Game = {
            ...structuredClone({ ...prep, history: [] }),
            history: [...prep.history],
          };
          const actions = [...first];
          const act = (a: Action) => {
            if (!perform(g, a)) return false;
            actions.push(a);
            return true;
          };
          const held = (k: string) => g.hand.find((id) => base(id) === k);
          const delivered = (k: string) =>
            items(g, w).some((i) => base(i.id) === k) ||
            g.table.some((c) => base(c.id) === k) ||
            (k.startsWith("lesson") && level(g, w, +k[6]) >= +k[7]);
          const walk = (room: number) =>
            at(g) === room || act({ op: "walk", room });
          const play = (
            k: string,
            where: number,
            who?: number,
            extra?: string,
          ) => {
            const id = held(k);
            if (id && g.actions && walk(where))
              act({ op: "play", id, who, extra });
          };
          for (let t = 7; t <= 9; t++) {
            const ready = delivered(product);
            const needed = ready ? [] : keys.filter((k) => !delivered(k));
            const inviteNeeded = invite(g, w) !== room;
            const priority = [
              ...needed,
              ...(inviteNeeded ? ["invite"] : []),
              ...(note ? ["note"] : []),
              ...(ready ? ["ribbon"] : []),
            ];
            const spares = g.hand.filter(
              (x) => !priority.includes(base(x)) || held(base(x)) !== x,
            );
            const swaps = priority
              .filter((k) => !held(k))
              .map((k) => g.piles[era(g)].find((id) => base(id) === k))
              .filter((id): id is string => !!id)
              .slice(0, Math.min(3, spares.length))
              .map((extra, i) => ({ id: spares[i], extra }));
            if (swaps.length)
              act({ op: "redraw", ...swaps[0], more: swaps.slice(1) });
            const travel = () => {
              if (t >= lead && inviteNeeded) play("invite", room, w);
              if (note && t >= lead && g.places[era(g)][w] !== room)
                play("note", room, w);
            };
            if (firstStep) travel();
            for (const key of reverse ? needed.reverse() : needed)
              play(key, home);
            if (!firstStep) travel();
            const goalItem = items(g, w).find((i) => base(i.id) === product);
            if (goalItem) play("ribbon", at(g), w, goalItem.id);
            while (g.hand.length > 7)
              assert(
                act({
                  op: "discard",
                  id:
                    g.hand.find((x) => !priority.includes(base(x))) ??
                    g.hand[0],
                }),
              );
            assert(act({ op: "end" }));
          }
          if (outcome(g).win) {
            const verified = replay(r.seed, w, actions);
            check(verified);
            assert(outcome(verified).win);
            witnesses.push({ id: w, seed: r.seed, actions });
            return true;
          }
        }
  return false;
}
let n = 0,
  verified = 0;
for (const file of readdirSync(dir).filter((x) =>
  /^trace-\d+\.ndjson\.gz$/.test(x),
)) {
  const input = createReadStream(dir + "/" + file).pipe(createGunzip());
  for await (const line of createInterface({ input })) {
    const r: Run = JSON.parse(line);
    n++;
    const g = start(r.id, r.seed);
    let prefix = 0;
    const adaptive = r.role === "Adaptive";
    const trackDraw = () => {
      for (const id of g.hand.slice(-3)) {
        const card = find(id);
        if (card) card.drawn++;
      }
    };
    if (adaptive) trackDraw();
    for (let j = 0; j < r.actions.length; j++) {
      const a = r.actions[j],
        t = g.turn,
        b = byTurn[t - 1];
      if (adaptive) {
        if (a.op === "redraw") {
          b.exchanges++;
          for (const p of [a, ...(a.more ?? [])]) {
            const old = find(p.id!),
              got = find(p.extra!);
            if (old) old.returned++;
            if (got) got.received++;
          }
        }
        if (a.op === "walk") b.walks++;
        if (a.op === "take") b.visits++;
        if (a.op === "discard") {
          b.discards++;
          const c = find(a.id!);
          if (c) c.discarded++;
        }
        if (a.op === "play") {
          b.plays++;
          const c = find(a.id!);
          if (c) c.played++;
        }
        if (a.op === "end") {
          b.bank += g.actions;
          if (g.actions === 5) b.admin++;
        }
      }
      assert(perform(g, a));
      if (a.op !== "end") continue;
      if (t === 6) prefix = j + 1;
      if (adaptive && !g.done) trackDraw();
      const h = g.history.at(-1)!;
      for (const f of h.frames) {
        if (adaptive) {
          if (f.phase === "Craft") b.crafts++;
          if (f.phase === "Publication") b.publications++;
          if (f.phase === "Claim") b.claims++;
          if (f.phase === "Loss") b.losses++;
        }
        if (f.phase !== "Craft" && f.phase !== "Publication") continue;
        const c = craft.find((c) => c.id === base(f.object!))!;
        c.times[t - 1]++;
        c.authors.add(f.who!);
        if (!c.first || c.first.turn > t)
          c.first = { turn: t, role: r.role, seed: r.seed, goal: r.id };
      }
    }
    assert.equal(+outcome(g).win, r.win);
    if (!adaptive) continue;
    verified++;
    const b = byGoal[r.id],
      m = goals[r.id],
      d = routeBetween(g, homes[r.id], m.room).length;
    b.walkDistance[d]++;
    if (r.win) b.winsByDistance[d]++;
    if (!r.win) {
      if (!outcome(g).here) {
        b.needsTravel++;
        if (
          g.history[8].frames.some(
            (f) => f.phase === "Movement" && f.who === r.id && f.roll === 1,
          )
        )
          b.rest++;
      }
      if (!outcome(g).item) b.missing++;
      if (r.lateRisk) b.readyLost++;
      if (g.table.some((c) => base(c.id) === m.product)) b.lateCraft++;
      if (unresolved.has(r.seed) && rescue(r, r.actions.slice(0, prefix))) {
        b.rescued++;
        unresolved.delete(r.seed);
      }
    }
  }
}
assert.equal(n, runs.length);
const summary = {
  n,
  verified,
  original,
  rescued: witnesses.length,
  unresolved: [...unresolved],
  byTurn,
  byGoal,
  cards,
  craft: craft.map((c) => ({ ...c, authors: [...c.authors] })),
};
writeFileSync(dir + "/evidence.json", JSON.stringify(summary, null, 2));
writeFileSync(dir + "/witnesses.json", JSON.stringify(witnesses));
console.log({
  replayed: n,
  verified,
  original,
  rescued: witnesses.length,
  unresolved: unresolved.size,
  recipes: craft.filter((c) => c.first).length,
});
