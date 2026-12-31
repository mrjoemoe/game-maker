// Headless runs use only the same legal moves as the UI. Reproduce a campaign with npm run balance -- <seed>.
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
import { homes, rooms } from "../src/content";
import { random, path } from "../src/game";
import { goals, base, kind, decks } from "../src/manor/catalog";
import { playable } from "../src/manor/guide";
import {
  start,
  goal,
  at,
  items,
  perform,
  outcome,
  roomCards,
  targets,
  steps,
  level,
  publications,
  odds,
  handLimit,
  capacity,
  contenders,
  type Action,
  type Game,
} from "../src/manor/rules";
const physical = new Set(decks.flat());
const seed = Number(process.argv[2] ?? 360);
const strategies = [
  "Random",
  "Beginner",
  "Collector",
  "Teacher",
  "Manipulator",
  "Craftsman",
  "Planner",
];
const seats = [0, 1, 2, 3, 4, 5];
function check(g: Game) {
  const ids = [
    ...g.hand,
    ...g.table.map((x) => x.id),
    ...g.items.map((x) => x.id),
    ...g.effects.map((x) => x.id),
    ...g.piles.flat(),
    ...g.players.flatMap((p) => p.abilities),
  ];
  assert.equal(new Set(ids).size, ids.length, "Duplicate physical card");
  assert.ok(g.plays >= 0 && g.doors >= 0 && g.turn <= 9);
  assert.equal(
    ids.filter((k) => physical.has(k)).length,
    90,
    "Every draw card must have one owner",
  );
  assert.ok(g.places.flat().every((i) => !!rooms[i]));
  assert.ok(rooms.every((_, i) => roomCards(g, i, 2).length <= 3));
  for (const w of seats) {
    const inv = items(g, w, 2);
    assert.ok(inv.filter((i) => i.worn).length <= 1 && inv.length <= capacity);
  }
}
function simulate(id: number, n: number) {
  const d = playable(id, seed + n * 997);
  const role = strategies[n % strategies.length];
  const g = start(id, d.seed);
  assert.equal(g.hand.length, 3);
  const { who: w, room, plan } = goal(g);
  const home = homes[w];
  let ops = 0,
    moved = 0,
    decisionTurns = 0,
    early = 10;
  const act = (a: Action) => {
    const before = g.doors;
    if (!perform(g, a)) return false;
    if (a.op !== "end") ops++;
    if (a.op === "walk") moved += before - g.doors;
    check(g);
    return true;
  };
  const walk = (r: number) => at(g) === r || act({ op: "walk", room: r });
  const play = (key: string, who = w, extra?: string) => {
    const card = g.hand.find((c) => base(c) === key);
    return (
      !!card &&
      act({
        op: "play",
        who: kind(card) === "Object" ? undefined : who,
        id: card,
        extra,
      })
    );
  };
  for (let t = 1; t <= 9; t++) {
    const initial = ops;
    const pick = <T>(list: T[], index: number) =>
      list[Math.floor(random(n + seed, t, index) * list.length)];
    const sites = () =>
      rooms
        .map((_, i) => i)
        .filter((i) => steps(g, i) <= g.doors && !g.used.includes(i));
    const suggested = d.steps.filter(
      (x) => x.turn === t && x.action.op !== "end",
    );
    if (role === "Planner") {
      for (const s of suggested) assert.ok(act(s.action));
    } else if (role === "Random") {
      for (let j = 0; j < 3; j++) {
        const r = pick(sites(), j);
        if (r === undefined) break;
        walk(r);
        const who = pick(seats, 11 + j),
          id = pick(g.hand, 21 + j);
        if (!id) break;
        act({
          op: "play",
          id,
          who: kind(id) === "Object" ? undefined : who,
          extra: targets(g, base(id), who)[0],
        });
      }
    } else if (role === "Beginner") {
      // Follows visible lesson and invitation instructions, tries a nearby
      // convenient site for tools instead of always taking the suggested walk.
      for (const s of suggested) {
        if (
          t === 8 &&
          s.action.op === "walk" &&
          suggested.some(
            (x) =>
              x.from === s.action.room && base(x.action.id ?? "") === plan.tool,
          )
        ) {
          const site = sites().find(
            (r) =>
              r !== home &&
              r !== at(g) &&
              path(r, home).length + steps(g, r) <= g.doors,
          );
          walk(site ?? s.action.room!);
        } else act(s.action);
      }
    } else {
      // Independent heuristics inspect the current state and cards, never future rolls.
      const skill = level(g, w, w);
      const collect = () => {
        const book = publications(g).find((x) => x.madeBy === w);
        if (book) act({ op: "take", id: book.id });
      };
      if (t % 3 === 1 && skill < plan.level) {
        walk(home);
        play("lesson" + w + (skill + 1));
      }
      if (t % 3 === 2 && t < 8 && skill < plan.level) {
        walk(home);
        play("kit");
      }
      if (t % 3 === 0 && t < 9) {
        walk(home);
        collect();
      }
      if (t === 4 || t === 5) {
        if (g.hand.some((x) => base(x) === "invite") && walk(room))
          play("invite");
      }
      if (role === "Manipulator" && t < 7) {
        const influence = g.hand.find(
          (x) =>
            kind(x) === "Resident" && !["invite", "ribbon"].includes(base(x)),
        );
        if (influence && sites().length) {
          walk(sites()[0]);
          play(base(influence), w, targets(g, base(influence), w)[0]);
        }
      }
      if (role === "Collector" && t < 7) {
        const extra = g.hand.find(
          (x) =>
            kind(x) === "Object" &&
            ![plan.material, plan.tool, "kit"].includes(base(x)) &&
            !x.includes(":book:"),
        );
        if (extra && sites().length) {
          walk(sites()[0]);
          play(base(extra));
        }
      }
      const place = (key: string) => {
        const id = g.hand.find((x) => base(x) === key);
        if (!id) return;
        const chance = (r: number) =>
          [1, 2, 3, 4, 5, 6].filter(
            (i) => contenders(g, r, id, i).winner?.w === w,
          ).length;
        const best = sites().sort(
          (a, b) =>
            chance(b) - chance(a) ||
            odds(g, w, a) - odds(g, w, b) ||
            steps(g, a) - steps(g, b),
        )[0];
        if (best !== undefined && walk(best)) play(key);
      };
      if (role === "Craftsman" && t === 6) place(plan.tool);
      if (t === 7) place(plan.material);
      if (t === 8) place(plan.tool);
      if (t === 9) {
        const item = items(g, w).find((x) => base(x.id) === plan.id);
        if (item) play("ribbon", w, item.id);
        if (g.hand.some((x) => base(x) === "invite") && walk(room))
          play("invite");
      }
    }
    while (g.hand.length > handLimit) {
      const spare = g.hand.find(
        (x) =>
          ![plan.material, plan.tool, "kit", "invite", "ribbon"].includes(
            base(x),
          ) && !x.includes(":book:"),
      );
      assert.ok(act({ op: "discard", id: spare ?? g.hand[0] }));
    }
    if (ops > initial) decisionTurns++;
    assert.ok(act({ op: "end" }));
    const report = g.history.at(-1)!;
    assert.ok(report.scene.hand.length <= handLimit);
    assert.equal(report.turn, t);
    assert.equal(new Set(report.order).size, 12);
    assert.equal(new Set(report.initiative).size, 6);
    assert.equal(report.order[0], report.scene.room);
    assert.deepEqual(
      report.frames.filter((f) => f.phase === "Room dice").map((f) => f.room),
      report.order,
    );
    assert.ok(
      report.rolls.length === 12 && report.rolls.every((n) => n >= 1 && n <= 6),
    );
    assert.ok(g.table.every((x) => x.madeBy !== undefined));
    if (!g.done) assert.equal(g.hand.length, report.scene.hand.length + 2);

    if (outcome(g).item && outcome(g).here) early = Math.min(early, t);
  }
  const result = outcome(g);
  if (role === "Planner") assert.ok(result.win);
  const logs = g.history.flatMap((h) => h.frames);
  const count = (phase: string) => logs.filter((f) => f.phase === phase).length;
  return {
    id,
    seed: d.seed,
    role,
    win: +result.win,
    score: result.points,
    ops,
    moved,
    empty: 9 - decisionTurns,
    early: early < 5 ? 1 : 0,
    drawn: g.history.reduce((s, h) => s + h.drawn, 0),
    played: g.history.reduce((s, h) => s + h.played, 0),
    claims: count("Claim"),
    losses: count("Loss"),
    crafts: count("Craft"),
    participants: new Set(g.contributors).size,
    perfect: +(result.item?.quality === 6),
    failure: result.win
      ? ""
      : !result.here
        ? "location"
        : level(g, w, w) < plan.level
          ? "skill"
          : !result.item
            ? "missing object"
            : "other",
  };
}
const runs = Array.from({ length: 48 * 7 * 30 }, (_, i) => simulate(i % 48, i));
function stats(rows: typeof runs) {
  const mean = (
    k:
      | "win"
      | "score"
      | "empty"
      | "ops"
      | "played"
      | "claims"
      | "losses"
      | "participants"
      | "drawn"
      | "early"
      | "crafts"
      | "perfect",
  ) => +(rows.reduce((s, x) => s + x[k], 0) / rows.length).toFixed(3);
  return {
    games: rows.length,
    win: mean("win"),
    score: mean("score"),
    empty: mean("empty"),
    actions: mean("ops"),
    drawn: mean("drawn"),
    played: mean("played"),
    claims: mean("claims"),
    losses: mean("losses"),
    people: mean("participants"),
    crafts: mean("crafts"),
    perfect: mean("perfect"),
    early: mean("early"),
  };
}
const strategiesReport = Object.fromEntries(
  strategies.map((role) => [role, stats(runs.filter((x) => x.role === role))]),
);
const goalsReport = Object.fromEntries(
  goals.map((g) => [g.title, stats(runs.filter((x) => x.id === g.id))]),
);
console.table(strategiesReport);
assert.ok(runs.length >= 10000);
mkdirSync("test-results", { recursive: true });
writeFileSync(
  "test-results/balance.json",
  JSON.stringify({ seed, strategiesReport, goalsReport, runs }),
);
console.log(
  runs.length +
    " games, " +
    goals.length +
    " goals. All ownership, movement, cleanup and planner checks passed.",
);
