import {
  decide,
  observe,
  requirements,
  type Role,
  type Restriction,
} from "./agents";
import { base, decks, goals, kind } from "../../src/manor/catalog";
import { homes } from "../../src/manor/house";
import {
  start,
  perform,
  issue,
  outcome,
  items,
  level,
  roomCards,
  type Action,
  type Game,
} from "../../src/manor/rules";
import { random } from "../../src/game";
const physical = new Set(decks.flat());
export function check(g: Game) {
  const owned = [
    ...g.hand,
    ...g.items.map((x) => x.id),
    ...g.table.map((x) => x.id),
    ...g.effects.map((x) => x.id),
    ...g.players.flatMap((p) => p.abilities),
    ...g.piles.flat(),
  ];
  if (
    new Set(owned).size !== owned.length ||
    owned.filter((x) => physical.has(x)).length !== 54
  )
    throw Error("Ownership error");
  if (
    g.actions < 0 ||
    g.actions > 5 ||
    new Set(g.layout).size !== 16 ||
    g.places.flat().some((r) => !g.layout.includes(r))
  )
    throw Error("Location or budget");
  for (const r of g.layout)
    if (roomCards(g, r, 2).length > 3) throw Error("Room capacity");
  for (let w = 0; w < 6; w++) {
    const inv = items(g, w, 2);
    if (inv.length > 5 || inv.filter((x) => x.worn).length > 1)
      throw Error("Mat capacity");
  }
}
export function replay(seed: number, id: number, actions: Action[]) {
  const g = start(id, seed);
  for (const a of actions) {
    if (!perform(g, a)) throw Error(issue(g, a));
    check(g);
  }
  return g;
}
export function simulate(
  { seed, id }: { seed: number; id: number },
  role: Role,
  rule: Restriction = "normal",
  audit = false,
) {
  const g = start(id, seed),
    goal = goals[id],
    req = requirements(id);
  const actions: Action[] = [],
    turns: string[] = [],
    route: string[] = [],
    milestones: string[] = [],
    misses: string[] = [];
  let contested = false,
    opportunity = false,
    decisions = 0,
    early = 0,
    lateRisk = false,
    loss = 0,
    crafts = 0,
    claims = 0;
  for (let t = 1; t <= 9; t++) {
    let actionIndex = 0;
    const input = decide(
      observe(g),
      role,
      () => random(seed ^ 342542, t, actionIndex++),
      rule,
    );
    if (
      (rule === "noCarry" || rule === "noBooks" || rule === "noProducts") &&
      (t === 3 || t === 6)
    ) {
      const beforeEnd = input.length - 1;
      for (const a of input.splice(0, beforeEnd)) {
        if (!perform(g, a)) throw Error("Bad intervention action");
        actions.push(a);
      }
      for (const k of g.hand)
        if (
          rule === "noCarry" ||
          (rule === "noBooks"
            ? k.startsWith("lesson") && k[7] !== "1"
            : k.includes(":made:") && !k.startsWith("lesson"))
        )
          input.unshift({ op: "discard", id: k });
    }
    let decision = false;
    for (const a of input) {
      const k = base(a.id ?? "");
      if (
        (a.op === "redraw" &&
          [a.extra, ...(a.more ?? []).map((x) => x.extra)].some((x) =>
            req.all.includes(base(x!)),
          )) ||
        (a.op === "take" && req.all.includes(k)) ||
        (a.op === "play" && (req.all.includes(k) || kind(k) !== "Object"))
      )
        decision = true;
      if (a.op === "end" && t === 9)
        lateRisk = !!outcome(g).item && outcome(g).here;
      if (!perform(g, a))
        throw Error(
          JSON.stringify({ seed, id, role, rule, t, a, reason: issue(g, a) }),
        );
      actions.push(a);
      if (audit || a.op === "end") check(g);
    }
    const h = g.history.at(-1)!;
    if (
      h.turn !== t ||
      h.scene.hand.length > 7 ||
      new Set(h.order).size !== 16 ||
      h.order[0] !== h.scene.room ||
      new Set(h.initiative).size !== 6 ||
      h.rolls.length !== 16 ||
      h.rolls.some((r) => r < 1 || r > 6) ||
      g.table.some((x) => x.madeBy === undefined) ||
      h.drawn !== 3 ||
      (!g.done && g.hand.length !== h.scene.hand.length + 3)
    )
      throw Error("Bad turn " + seed);
    if (t === 3 || t === 6) {
      if (
        g.effects.length + g.table.length + g.items.length + g.lessons.length ||
        !h.scene.hand.every((x, i) => g.hand[i] === x) ||
        g.places.some((row) => row.some((r, i) => r !== homes[i])) ||
        g.players.some((p) => p.room !== 5 || p.abilities.length)
      )
        throw Error("Reset " + seed);
    }
    if (decision) decisions++;
    const events: string[] = [];
    for (const f of h.frames) {
      const k = base(f.object ?? "");
      if (f.phase === "Claim") {
        claims++;
        if (req.all.includes(k) && (f.text.match(/✓/g) ?? []).length > 1)
          contested = true;
        if (req.all.includes(k) && f.who !== id && f.room !== homes[f.who!])
          misses.push(t + " contested " + k);
      }
      if (f.phase === "Loss") {
        loss++;
        if (req.all.includes(k) || k === goal.product)
          misses.push(t + " lost " + k);
      }
      if (f.phase === "Craft" || f.phase === "Publication") {
        crafts++;
        if (req.all.includes(k) || k === goal.product)
          route.push([Math.ceil(t / 3), f.who, k].join("."));
        if (
          !req.all.includes(k) &&
          !(k.startsWith("lesson") && req.volumes.some((x) => x[6] === k[6])) &&
          k !== goal.product &&
          f.object &&
          t % 3 !== 0 &&
          g.table.some((x) => x.id === f.object)
        )
          opportunity = true;
      }
      if (
        ["Study", "Publication", "Craft", "Loss", "Missed claim"].includes(
          f.phase,
        )
      )
        events.push([f.phase[0], f.who, k].join("."));
    }
    if (!early && outcome(g).item && outcome(g).here) early = t;
    if (t % 3 === 0)
      milestones.push(
        h.scene.hand
          .filter((x) => req.all.includes(base(x)))
          .map(base)
          .join(","),
      );
    turns.push(events.join("/"));
  }
  const result = outcome(g),
    failures: string[] = [];
  if (!result.win) {
    if (!result.here) failures.push("location");
    if (!result.item) failures.push("object");
    if (goal.plan.skills.some(([s, n]) => level(g, id, s) < n))
      failures.push("skill");
    if (!result.item && !route.some((k) => k.endsWith("." + goal.product)))
      failures.push("never made");
  }
  return {
    seed,
    id,
    role,
    actions,
    turns,
    win: +result.win,
    points: result.points,
    decisions,
    claims,
    loss,
    crafts,
    early,
    contested,
    opportunity,
    lateRisk,
    failures,
    misses,
    milestones,
    route: route.join("/"),
    carried: milestones.slice(0, 2).some(Boolean),
  };
}
export type Run = ReturnType<typeof simulate>;
