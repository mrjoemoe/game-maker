// Headless runs use only the same legal moves as the UI. Reproduce a campaign with npm run balance -- <seed>.
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
import { homes, rooms } from "../src/manor/house";
import { random } from "../src/game";
import { goals, base, kind, decks, lesson, innate } from "../src/manor/catalog";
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
  level,
  era,
  walkCost,
  handLimit,
  capacity,
  type Action,
  type Game,
} from "../src/manor/rules";
const physical = new Set(decks.flat());
const quick = process.argv.includes("--quick");
const seed = Number(
  process.argv.slice(2).find((x) => !x.startsWith("--")) ?? 360,
);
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
  assert.ok(g.actions >= 0 && g.actions <= 5 && g.turn <= 9);
  assert.equal(
    ids.filter((k) => physical.has(k)).length,
    physical.size,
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
  const dealSeed = seed + n * 997;
  const role = strategies[n % strategies.length];
  const d =
    role === "Planner" ? playable(id, dealSeed) : { seed: dealSeed, steps: [] };
  const g = start(id, d.seed);
  assert.equal(g.hand.length, 3);
  const { who: w, room, plan } = goal(g);
  const home = homes[w],
    royal = w === 4,
    author = royal ? 5 : w,
    desk = homes[author];
  const material = royal ? "paper" : plan.ingredients[0],
    tool = royal ? lesson(2, 2) : plan.tools[0],
    book = lesson(w, 3);
  const keep = [
    material,
    tool,
    book,
    "invite",
    "ribbon",
    ...(royal ? ["reed", "royalPaper"] : []),
  ];
  const held = (key: string) => g.hand.find((x) => base(x) === key);
  const spare = () =>
    g.hand.find((x) => !keep.includes(base(x)) || held(base(x)) !== x);
  const fetchCard = (k: string) => {
    const id = spare(),
      extra = g.piles[era(g)].find((x) => base(x) === k);
    if (id && extra && !held(k)) act({ op: "redraw", id, extra });
  };
  let ops = 0,
    moved = 0,
    decisionTurns = 0,
    early = 10;
  const act = (a: Action) => {
    const before = g.actions;
    if (!perform(g, a)) return false;
    if (a.op !== "end") ops++;
    if (a.op === "walk") moved += before - g.actions;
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
        .filter(
          (i) => walkCost(g, i) <= g.actions && roomCards(g, i).length < 3,
        );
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
    } else {
      // Standard deals use only public information. Only the Planner runs a selected practice seed.
      const publish = (r: number) => {
        if (role !== "Beginner") fetchCard("kit");
        if (held("kit") && walk(r)) play("kit");
      };
      const collect = (k: string) => {
        const obj = g.table.find((x) => base(x.id) === k);
        if (obj && walk(obj.room)) act({ op: "take", id: obj.id });
      };
      if (t === 1) {
        if (royal || innate[w][w] > 1) {
          if (role !== "Beginner") fetchCard(material);
        } else publish(home);
      }
      if (t === 2) {
        if (royal) {
          if (role !== "Beginner") fetchCard("reed");
          if (walk(desk)) {
            play("paper");
            play("reed");
          }
        } else publish(home);
      }
      if (t === 3) collect(royal ? "royalPaper" : book);
      if (t === 4) {
        if (royal) publish(home);
        else if (role !== "Beginner") fetchCard(material);
      }
      if (t === 5) {
        if (royal) {
          collect(book);
          publish(homes[2]);
        } else if (role !== "Beginner") fetchCard(tool);
      }
      if (t === 6) {
        if (royal) collect(tool);
        if (role !== "Beginner") fetchCard("invite");
      }
      if (t < 7) {
        const extra = g.hand.find(
          (x) =>
            !keep.includes(base(x)) &&
            (role === "Teacher"
              ? x.startsWith("lesson")
              : role === "Collector"
                ? kind(x) === "Object"
                : role === "Manipulator"
                  ? kind(x) === "Resident"
                  : false),
        );
        if (extra && walk(role === "Teacher" ? homes[+extra[6]] : home))
          play(base(extra));
      }
      if (t === 7 && walk(home)) {
        play(book);
        play(tool);
        play(royal ? "royalPaper" : material);
      }
      if (t === 8 && walk(room)) play("invite");
      if (t === 9) {
        const item = items(g, w).find((x) => base(x.id) === plan.id);
        if (item) play("ribbon", w, item.id);
      }
    }
    while (g.hand.length > handLimit)
      assert.ok(act({ op: "discard", id: spare() ?? g.hand[0] }));
    if (ops > initial) decisionTurns++;
    assert.ok(act({ op: "end" }));
    const report = g.history.at(-1)!;
    assert.ok(report.scene.hand.length <= handLimit);
    assert.equal(report.turn, t);
    assert.equal(new Set(report.order).size, rooms.length);
    assert.equal(new Set(report.initiative).size, 6);
    assert.equal(report.order[0], report.scene.room);
    assert.deepEqual(
      report.frames.filter((f) => f.phase === "Room dice").map((f) => f.room),
      report.order,
    );
    assert.ok(
      report.rolls.length === rooms.length &&
        report.rolls.every((n) => n >= 1 && n <= 6),
    );
    assert.ok(g.table.every((x) => x.madeBy !== undefined));
    if (!g.done) assert.equal(g.hand.length, report.scene.hand.length + 3);

    if (t === 3 || t === 6) {
      assert.equal(
        g.items.length + g.effects.length + g.table.length + g.lessons.length,
        0,
      );
      assert.deepEqual(g.hand.slice(0, -3), report.scene.hand);
      assert.deepEqual(g.places[0], homes);
      assert.ok(
        seats.every((w) => innate[w].every((x, i) => level(g, w, i) === x)),
      );
    }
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
        : plan.skills.some(([s, n]) => level(g, w, s) < n)
          ? "skill"
          : !result.item
            ? "missing object"
            : "other",
  };
}
const runs = Array.from(
  { length: goals.length * strategies.length * (quick ? 1 : 240) },
  (_, i) => simulate(i % goals.length, i),
);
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
if (!quick) assert.ok(runs.length >= 10000);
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
