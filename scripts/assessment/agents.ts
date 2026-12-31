import {
  base,
  kind,
  innate,
  lesson,
  goals,
  planFor,
  supplies,
} from "../../src/manor/catalog";
import { homes } from "../../src/manor/house";
import {
  at,
  era,
  items,
  level,
  roomCards,
  routeBetween,
  odds,
  type Game,
  type Action,
} from "../../src/manor/rules";
import { offer } from "../../src/manor/guide";

export const roles = [
  "Random",
  "Beginner",
  "Collector",
  "Librarian",
  "Engineer",
  "Social",
  "Traveller",
  "Opportunist",
  "Cautious",
  "Speedrunner",
  "Fixed",
  "Adaptive",
] as const;
export type Role = (typeof roles)[number];
export const sizes = {
  quick: 120,
  development: 1200,
  full: 10080,
  holdout: 3000,
};
export type Mode = keyof typeof sizes;
export function population(mode: Mode, n: number) {
  const result: { id: number; seed: number }[] = [];
  // A permutation of a million integer keys. Inspect only the three public offers.
  let i = mode === "holdout" ? 500000 : 0;
  while (result.length < sizes[mode]) {
    const seed = 1 + ((i++ * 7919 + n) % 999983),
      id = result.length % goals.length;
    if (offer(seed).some((o) => o.id === id)) result.push({ id, seed });
  }
  return result;
}

export function observe(g: Game) {
  const e = era(g),
    w = g.goalId;
  return {
    id: w,
    turn: g.turn,
    year: e,
    actions: g.actions,
    swapped: g.swapped,
    here: at(g),
    hand: [...g.hand],
    supply: [...g.piles[e]].sort(),
    layout: g.layout.slice(),
    table: g.table.map((x) => ({ room: x.room, id: x.id })),
    mats: homes.map((_, i) => ({
      place: g.places[e][i],
      held: items(g, i).map((x) => x.id),
      levels: homes.map((_, s) => level(g, i, s)),
    })),
    thresholds: g.layout.map((r) => odds(g, w, r)),
    dist: g.layout.map((r) => routeBetween(g, at(g), r).length),
    free: g.layout.map((r) => 3 - roomCards(g, r).length),
  };
}
export type View = ReturnType<typeof observe>;
export type Restriction =
  | "normal"
  | "noCarry"
  | "noBooks"
  | "noProducts"
  | "noExchange"
  | "skipFirst"
  | "skipSecond"
  | "delay"
  | "lateInvite"
  | "noInvite"
  | "noShield"
  | "single"
  | "noMods";

export function requirements(w: number) {
  const p = goals[w].plan;
  const volumes = p.skills
    .filter(([s, n]) => innate[w][s] < n)
    .map(([s, n]) => lesson(s, n));
  const stock = [...p.ingredients, ...p.tools];
  const jobs = stock.map((k) => planFor(k)).filter((p) => !!p);
  const inputs = jobs.flatMap((p) => [...p.ingredients, ...p.tools]);
  return {
    volumes,
    stock,
    jobs,
    inputs,
    all: [...volumes, ...stock, ...inputs, "kit", "invite", "ribbon"],
  };
}
// Compose one legal turn using only the public hand, supply membership and board.
export function decide(
  v: View,
  role: Role,
  random: () => number,
  rule: Restriction = "normal",
) {
  const out: Action[] = [],
    { id: w, turn: t, year: e, layout, mats } = v;
  const { room, plan } = goals[w],
    home = homes[w],
    { stock, volumes, jobs, inputs, all } = requirements(w);
  let ap = v.actions,
    here = v.here,
    traded = false;
  const hand = v.hand.slice(),
    table = v.table.slice(),
    me = mats[w];
  const held = (key: string) => hand.find((x) => base(x) === key);
  const saved = (id: string) => all.includes(base(id)) || id.includes(":made:");
  const distance = (a: number, b: number) =>
    Math.abs((layout.indexOf(a) % 4) - (layout.indexOf(b) % 4)) +
    Math.abs(
      Math.floor(layout.indexOf(a) / 4) - Math.floor(layout.indexOf(b) / 4),
    );
  const price = (r: number) => Math.ceil(distance(here, r) / 3);
  function walk(r: number, budget = 0) {
    if (here === r) return ap >= budget;
    const cost = price(r);
    if (ap < cost + budget) return false;
    ap -= cost;
    here = r;
    out.push({ op: "walk", room: r });
    return true;
  }
  function spend(k: string, r: number, who = w, extra?: string) {
    const id = held(k);
    if (
      !id ||
      !ap ||
      (rule === "noInvite" && k === "invite") ||
      (rule === "noShield" && k === "ribbon") ||
      (rule === "noMods" && kind(id) !== "Object") ||
      (k === "ribbon" && !extra)
    )
      return false;
    if (kind(id) === "Object" && table.filter((x) => x.room === r).length >= 3)
      return false;
    if (!walk(r, 1)) return false;
    hand.splice(hand.indexOf(id), 1);
    ap--;
    if (kind(id) === "Object") table.push({ id, room: r });
    out.push({
      op: "play",
      id,
      who: kind(id) === "Object" ? undefined : who,
      extra,
    });
    return true;
  }
  function trade(keys: string[], limit = 3) {
    if (!ap || traded || rule === "noExchange" || role === "Beginner") return;
    const wanted = [...new Set(keys)].filter((k) => !held(k));
    const spares = hand
      .filter((x) => !saved(x) || held(base(x)) !== x)
      .concat(
        hand.filter(
          (x) =>
            ["ribbon", "invite", "kit"].includes(base(x)) &&
            !keys.includes(base(x)) &&
            held(base(x)) === x,
        ),
      );
    const changes = wanted
      .map((k) => v.supply.find((x) => base(x) === k))
      .filter((x): x is string => !!x)
      .slice(0, Math.min(spares.length, rule === "single" ? 1 : limit))
      .map((extra, i) => ({ id: spares[i], extra }));
    if (!changes.length) return;
    for (const { id, extra } of changes)
      hand.splice(hand.indexOf(id), 1, extra);
    out.push({ op: "redraw", ...changes[0], more: changes.slice(1) });
    traded = true;
    ap--;
  }
  function take(k: string) {
    const item = table.find((x) => base(x.id) === k);
    if (!item || !walk(item.room, 1)) return false;
    hand.push(item.id);
    out.push({ op: "take", id: item.id });
    ap--;
    table.splice(table.indexOf(item), 1);
    return true;
  }
  const pick = <T>(a: T[]) => a[Math.floor(random() * a.length)];
  const gap = (k: string) =>
    !held(k) &&
    !me.held.some((i) => base(i) === k) &&
    !table.some((o) => base(o.id) === k);
  const finish = () => {
    while (hand.length > 7) {
      const id =
        hand.find((x) => !saved(x) || held(base(x)) !== x) ??
        hand.find(
          (x) => !stock.includes(base(x)) && !volumes.includes(base(x)),
        ) ??
        hand[0];
      out.push({ op: "discard", id });
      hand.splice(hand.indexOf(id), 1);
    }
    return [...out, { op: "end" } as Action];
  };
  if (
    (rule === "skipFirst" && t <= 3) ||
    (rule === "skipSecond" && t >= 4 && t <= 6) ||
    (rule === "delay" && t === 2)
  )
    return finish();
  if (role === "Random") {
    for (let j = 0; j < 5 && ap && hand.length; j++) {
      const id = pick(hand),
        who = Math.floor(random() * 6);
      if (random() < 0.4) walk(pick(layout));
      else spend(base(id), here, who, mats[who].held[0]);
    }
    return finish();
  }
  if (role === "Beginner" || role === "Collector") {
    // The novice acts on visible needs. The collector stockpiles finished inputs and trades.
    if (role === "Collector") trade([...stock, ...inputs, "kit", "invite"]);
    for (const key of [...stock, ...volumes]) take(key);
    if (e < 2 && me.levels[w] < 3) spend("kit", home);
    if (role === "Beginner" || t > 6)
      for (const k of [...volumes, ...stock]) spend(k, home);
    if (e > 0) spend("invite", room);
    return finish();
  }
  const fixed = role === "Fixed",
    speed = role === "Speedrunner",
    safe = role === "Cautious",
    social = role === "Social",
    teacher = role === "Librarian";
  const active = role === "Adaptive" || role === "Opportunist" || safe;
  const main = volumes[0],
    second = volumes[1],
    job = jobs[0];
  const aux = job
    ? innate.findIndex((row) => job.skills.every(([s, n]) => row[s] >= n))
    : -1;
  const factory = homes[job?.maker ?? (aux < 0 ? w : aux)];
  const requested = [
    ...stock.filter((k) => supplies(k).length),
    ...inputs,
    "invite",
  ];
  const backup = active ? ["ribbon"] : [];
  if (t < 7) {
    const specialist = +main[6],
      partner = innate.findIndex(
        (levels, i) => i !== specialist && levels[specialist] === 1,
      );
    const collaborate =
      (teacher || role === "Traveller") &&
      partner >= 0 &&
      innate[specialist][specialist] === 1 &&
      !job;
    const desk = homes[collaborate ? partner : specialist];
    const makePart =
      !!job && (t <= 3 || (active && !held(job.id) && held(main)));
    const learn =
      !makePart &&
      (t <= 3 || !!job || (active && !held(main)) || (teacher && !held(main)));
    const before = v.turn <= 3;
    const carry = active || role === "Traveller" || role === "Engineer";
    const needed = makePart
      ? inputs
      : learn
        ? ["kit", ...(collaborate ? [lesson(specialist, 1)] : [])]
        : [];
    if (fixed) {
      const target = makePart
        ? e === 0
          ? inputs[0]
          : inputs[1]
        : learn
          ? "kit"
          : e === 0
            ? stock[0]
            : stock[1];
      if (
        e !== 2 &&
        target &&
        (e === 1 || makePart || !learn || innate[w][w] === 1)
      )
        trade([target], 1);
      if (t === 6) trade(["invite"], 1);
    } else {
      const priorities =
        role === "Traveller" ? ["invite", "ribbon", ...requested] : requested;
      trade([...needed, ...(carry || !before ? priorities : []), ...backup]);
    }
    if (makePart && job) {
      if (!take(job.id) && !held(job.id) && e === 1)
        for (const k of inputs) spend(k, factory);
    } else if (learn) {
      const made = take(main);
      if (second) take(second);
      if (!made && !held(main) && e < 2) {
        if (collaborate && e === 0) spend(lesson(specialist, 1), desk);
        if (innate[specialist][specialist] === 1 || e === (job ? 0 : 1))
          spend("kit", desk);
      } else if (second && !held(second) && e < 2)
        spend("kit", homes[+second[6]]);
    }
    if (!fixed && t === 6) trade(["invite", ...requested, ...backup]);
    if (
      role === "Opportunist" &&
      e === 1 &&
      me.levels[w] >= 2 &&
      stock.every(held)
    ) {
      for (const k of stock) spend(k, home);
    }
    if (role === "Opportunist" && e === 2) take(plan.id);
    if (teacher && ap > 1) {
      const b = hand.find((x) => x.startsWith("lesson") && !saved(x));
      if (b) spend(base(b), homes[+b[6]]);
    }
    if (social && ap > 1) {
      for (const k of ["note", "lamp", "curious", "collector"])
        if (spend(k, here)) break;
    }
    if (role === "Opportunist")
      for (const item of table.slice())
        if (
          item.id.includes(":made:") &&
          (!item.id.startsWith("lesson") || base(item.id) === main)
        )
          take(base(item.id));
  } else {
    const distanceLeft = distance(me.place, room);
    const deliver = [...volumes, ...stock];
    const protect = me.held.find((x) => base(x) === plan.id);
    const ready = !!protect || table.some((x) => base(x.id) === plan.id);
    if (!fixed)
      trade([
        ...(ready ? [] : deliver.filter(gap)),
        ...(t <= 8 ? ["invite"] : []),
        ...backup,
      ]);
    if (protect && (safe || active)) spend("ribbon", here, w, protect);
    if (
      t === 7 &&
      (social || (active && distanceLeft > 4) || (safe && distanceLeft > 2)) &&
      rule !== "lateInvite"
    )
      spend("invite", room);
    if (
      (t === 8 && rule !== "lateInvite") ||
      (t === 9 && rule === "lateInvite")
    )
      spend("invite", room);
    if (held(plan.id)) spend(plan.id, home);
    else if (!ready && (t === 7 || active)) {
      const closest = layout
        .filter((r) => !homes.includes(r))
        .sort(
          (a, b) =>
            v.thresholds[layout.indexOf(a)] - v.thresholds[layout.indexOf(b)] ||
            price(a) - price(b),
        )[0];
      const target =
        speed && price(home) > 1
          ? here
          : social && price(closest) < price(home)
            ? closest
            : home;
      if (social && target !== home)
        for (const k of ["sure", "curious", "note"])
          if (spend(k, target)) break;
      for (const k of deliver) {
        if (
          (k.startsWith("lesson") && me.levels[+k[6]] >= +k[7]) ||
          me.held.some((x) => base(x) === k)
        )
          continue;
        spend(k, target);
      }
      if (active && me.levels[w] < 3 && gap(main) && t < 9) {
        trade(["kit"]);
        spend("kit", home);
      }
    }
    if (
      role === "Opportunist" &&
      !protect &&
      t === 9 &&
      table.some((x) => base(x.id) === plan.id && x.room !== home) &&
      take(plan.id)
    )
      spend(plan.id, home);
  }
  return finish();
}
