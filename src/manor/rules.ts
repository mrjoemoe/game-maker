import { rooms, names, homes, affinity, eras } from "../content";
import { path, random, die } from "../game";
import {
  base,
  kind,
  decks,
  plans,
  skills,
  goals,
  abilities,
  source,
  label,
  npcEffects,
} from "./catalog";
export type Item = {
  id: string;
  quality: number;
  protectedFrom?: number;
  requires: string[];
};
type Acquisition = {
  id: string;
  room: number;
  era: number;
  requires: string[];
  madeBy?: number;
};
type Effect = {
  id: string;
  who: number;
  room: number;
  era: number;
  until: number;
};
type Learning = {
  id: string;
  era: number;
  who: number;
  skill: number;
  level: number;
  room: number;
  turn: number;
};
type Ownership = Item & { who: number; era: number; worn: boolean };

type MatSnapshot = {
  items: Ownership[];
  lessons: Learning[];

  effects: Effect[];
  table: Acquisition[];
};
type Scene = {
  room: number;
  hand: string[];
  doors: number;
  plays: number;
  abilities: string[];
  piles: string[][];
};
export type Frame = {
  mats?: MatSnapshot;
  title: string;
  text: string;
  room?: number;
  who?: number;
  roll?: number;
  places: number[];
  object?: string;
  phase: string;
};
export type Report = {
  scene: Scene;
  turn: number;
  frames: Frame[];
  rolls: number[];
  initiative: number[];
  order: number[];
  changes: string[];
  drawn: number;
  played: number;
};
export type Action = {
  op: "walk" | "play" | "take" | "discard" | "redraw" | "rewrite" | "end";
  room?: number;
  who?: number;
  id?: string;
  extra?: string;
};
export type Game = ReturnType<typeof start>;
export const era = (g: Game) => (g.turn - 1) % 3;
export const goal = (g: Game) => goals[g.goalId];
export const person = (g: Game) => goal(g).who;
export const items = (g: Game, w: number, e = era(g)) =>
  g.items.filter((x) => x.who === w && x.era <= e);
export const level = (g: Game, w: number, s: number, e = era(g)) =>
  Math.max(
    0,
    ...g.lessons
      .filter((l) => l.who === w && l.skill === s && l.era <= e)
      .map((l) => l.level),
  );
export const isProtected = (item: Item, e: number) =>
  item.protectedFrom !== undefined && item.protectedFrom <= e;
export const effect = (
  g: Game,
  id: string,
  w: number,
  r?: number,
  e = era(g),
) =>
  g.effects.find(
    (x) =>
      base(x.id) === id &&
      x.era <= e &&
      x.who === w &&
      (r === undefined || r === x.room),
  );
export const invite = (g: Game, w: number, e = era(g)) =>
  effect(g, "invite", w, undefined, e)?.room;
export const ability = (g: Game, k: string) =>
  g.players[g.active].abilities.some((x) => base(x) === k);
export const isTool = (k: string) => plans.some((p) => p.tool === k);
export const isMaterial = (k: string) => plans.some((p) => p.material === k);
export const capacity = 5;
export const handLimit = 7;
export const hasSpace = (g: Game, w: number) =>
  g.items.filter((x) => x.who === w).length < capacity;
export const roomCards = (g: Game, r: number, e = era(g)) =>
  g.table.filter((x) => x.room === r && x.era <= e);
export const at = (g: Game) => g.players[g.active].room;
export const occupied = (g: Game) =>
  g.used.includes(at(g)) && g.quick !== at(g);
export const steps = (g: Game, r: number) =>
  g.passage ? 0 : path(at(g), r).length;
export const neighbors = (r: number) =>
  rooms.map((_, i) => i).filter((n) => path(r, n).length === 1);
export const recommended = (g: Game) => [
  goal(g).plan.material,
  goal(g).plan.tool,
  "lesson" + person(g) + "1",
  "kit",
  "invite",
  "ribbon",
];
export function shuffle<T>(list: T[], seed: number, t: number) {
  const result = list.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random(seed, t, i) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function start(goalId = 0, seed = 416, guest = -1) {
  const goal = goals[goalId],
    { material, tool } = goal.plan;
  const friends = homes
    .map((_, i) => i)
    .filter((i) => i !== goal.who)
    .sort(
      (a, b) =>
        path(homes[a], homes[goal.who]).length -
        path(homes[b], homes[goal.who]).length,
    );
  const primers =
    goal.plan.level === 2
      ? friends.slice(0, 2).map((i) => "lesson" + i + "1")
      : [];
  const piles = decks.map((deck, i) => {
    const pool = shuffle(deck, seed, i + 28),
      top: string[] = [];
    const featured = [
      ["lesson" + goal.who + "1", material, "invite", ...primers],
      ["kit", "kit", tool, "ribbon"],
      [tool, "ribbon", "invite"],
    ][i];
    for (const key of featured) {
      const j = pool.findIndex((k) => base(k) === key);
      if (j >= 0) top.push(...pool.splice(j, 1));
    }
    return top.concat(pool);
  });
  const hand = piles[0].splice(0, 3);
  return {
    goalId,
    seed,
    guest,
    turn: 1,
    done: false,
    players: [{ room: 5, abilities: [] as string[] }],
    active: 0,
    hand,
    doors: 3,
    plays: 3,
    piles,
    drawn: 3,
    swapped: false,
    used: [] as number[],
    picked: [] as number[],
    quick: -1,
    passage: false,
    table: [] as Acquisition[],
    items: [] as Ownership[],
    lessons: [] as Learning[],
    effects: [] as Effect[],

    places: [0, 1, 2].map(() => homes.slice()),
    history: [] as Report[],
    quality: {} as Record<string, number>,
    assisted: false,
    contributors: [] as number[],
    unused: 0,
    last: "",
    played: 0,
  };
}
function draw(g: Game, count = 2) {
  const p = g.piles[era(g)];
  while (count-- > 0 && p.length) {
    g.hand.push(p.shift()!);
    g.drawn++;
  }
}
export function recycle(g: Game, id: string) {
  const e = source(id);
  if (e >= 0) g.piles[e].push(id);
  delete g.quality[id];
}
export function odds(
  g: Game,
  w: number,
  r: number,
  type = "claim",
  e = era(g),
) {
  const has = (k: string) => !!effect(g, k, w, r, e);
  if (homes[w] === r || effect(g, "sure", w, undefined, e)) return 1;
  const offset =
    Number(!!effect(g, "chance", w, undefined, e)) +
    Number(has("note")) +
    2 * Number(has("family")) -
    Number(has("music")) +
    2 * Number(has("curious")) -
    2 * Number(has("drawer")) +
    Number(ability(g, "collector")) +
    (type === "study"
      ? Number(has("lamp")) + Number(ability(g, "scholar"))
      : 0);
  return Math.max(1, Math.min(6, affinity[r][w] - offset));
}
export const percent = (n: number) => Math.round((100 * (7 - n)) / 6) + "%";
export function consequence(g: Game, id: string) {
  const l = g.lessons.find((l) => l.id === id);
  if (!l) return { lessons: [], items: [], table: [] };
  const lessons = g.lessons.filter(
    (x) => x.who === l.who && x.skill === l.skill && x.level >= l.level,
  );
  return {
    lessons,
    table: g.table.filter((x) =>
      x.requires.some((d) => lessons.some((l) => l.id === d)),
    ),
    items: g.items.filter((i) =>
      i.requires.some((d) => lessons.some((x) => x.id === d)),
    ),
  };
}
export const publications = (g: Game) =>
  roomCards(g, at(g)).filter((x) => x.id.includes(":book:"));
export function targets(g: Game, k: string, w: number) {
  if (k === "resource")
    return g.piles.flat().filter((x) => isMaterial(base(x)));
  if (k === "unlock") return g.piles[era(g)].filter((x) => isTool(base(x)));
  if (k === "foresight") return g.piles[era(g)].slice(0, 3);
  if (["steal", "ribbon", "anchor", "attachment", "case"].includes(k))
    return items(g, w).map((x) => x.id);
  return [];
}
export function issue(g: Game, a: Action): string {
  const r = at(g),
    w = a.who ?? person(g),
    id = a.id ?? "",
    k = base(id),
    extra = a.extra ?? "";
  if (g.done) return "This story has ended.";
  if (a.op === "end")
    return g.hand.length > handLimit
      ? "Play or discard " +
          (g.hand.length - handLimit) +
          " more before ending."
      : "";
  if (a.op === "discard") return g.hand.includes(id) ? "" : "Missing card.";
  if (a.who !== undefined && !names[a.who]) return "Unknown resident.";

  if (a.op === "walk")
    return a.room === undefined ||
      !rooms[a.room] ||
      a.room === r ||
      steps(g, a.room) > g.doors
      ? "Out of reach this turn."
      : "";
  if (a.op === "redraw")
    return g.swapped || g.used.length || g.picked.length || !g.hand.includes(id)
      ? "Exchange once before playing or collecting."
      : "";
  if (a.op === "take") {
    if (g.picked.includes(r)) return "Already collected here this turn.";
    return roomCards(g, r).some((x) => x.id === id)
      ? ""
      : "Visit the correct room to collect.";
  }
  if (!["play", "rewrite"].includes(a.op))
    return "Residents choose their own work.";
  if (!g.plays) return "No placements left.";
  if (occupied(g)) return "Already played here. Walk to another room.";
  if (a.op === "rewrite")
    return g.lessons.some(
      (l) => l.id === id && l.era === era(g) && l.room === r,
    )
      ? ""
      : "Visit the original room in its decade.";
  if (kind(id) === "Object" && a.who !== undefined)
    return "Place the object in a room. All residents compete for it.";
  if (!g.hand.includes(id)) return "Missing card.";
  if (kind(k) === "Object" && roomCards(g, r, 2).length >= 3)
    return "The three object slots are full.";
  if (k === "echo" && !g.last) return "Play a resident modifier first.";
  if (
    [
      "resource",
      "unlock",
      "foresight",
      "steal",
      "ribbon",
      "anchor",
      "attachment",
      "case",
    ].includes(k) &&
    !targets(g, k, w).includes(extra)
  )
    return "Choose an available object first.";
  if (k === "resource" && g.hand.length < 2) return "Requires a second card.";
  if (
    (kind(k) === "Resident" || k === "echo") &&
    !["attachment", "case"].includes(k) &&
    g.effects.filter(
      (x) =>
        x.room === r &&
        x.who === w &&
        base(x.id) in npcEffects &&
        !(
          base(x.id) === "invite" &&
          (k === "invite" || (k === "echo" && g.last === "invite"))
        ),
    ).length >= 2
  )
    return "Two modifiers already occupy this cell.";
  return "";
}
// Mutates only the supplied working copy. UI commits immutable snapshots for undo.
export function perform(g: Game, a: Action): boolean {
  if (issue(g, a)) return false;
  const r = at(g),
    w = a.who ?? person(g),
    id = a.id ?? "",
    k = base(id),
    extra = a.extra ?? "",
    e = era(g);
  const remove = (id: string) => g.hand.splice(g.hand.indexOf(id), 1);
  const take = (id: string) => {
    const item = g.items.find((x) => x.id === id);
    if (item) g.quality[id] = item.quality;
    g.items = g.items.filter((x) => x.id !== id);
    g.hand.push(id);
  };
  switch (a.op) {
    case "end":
      resolve(g);
      return true;
    case "walk":
      g.doors -= steps(g, a.room!);
      g.passage = false;
      g.players[g.active].room = a.room!;
      return true;
    case "redraw":
      remove(id);
      recycle(g, id);
      draw(g, 1);
      g.swapped = true;
      return true;
    case "take":
      g.table = g.table.filter((x) => x.id !== id);
      take(id);
      g.picked.push(r);
      return true;
    case "discard":
      remove(id);
      recycle(g, id);
      return true;
  }
  g.plays--;
  g.used.push(r);
  g.played++;
  if (a.op === "rewrite") {
    const c = consequence(g, id);
    g.lessons = g.lessons.filter((l) => !c.lessons.includes(l));
    g.items = g.items.filter((x) => !c.items.includes(x));
    g.table = g.table.filter((x) => !c.table.includes(x));
    for (const x of [...c.items, ...c.table]) recycle(g, x.id);
    return true;
  }
  remove(id);
  if (kind(id) === "Object") {
    g.table.push({ id, room: r, era: e, requires: [] });
    return true;
  }
  const owner = g.players[g.active];
  if (abilities.includes(k)) {
    if (owner.abilities.length === 2) recycle(g, owner.abilities.shift()!);
    owner.abilities.push(id);
    return true;
  }
  if (k === "hour") {
    g.doors++;
    g.plays += 2;
  } else if (k === "quick") {
    g.quick = r;
    g.plays += 2;
  } else if (k === "passage") g.passage = true;
  else if (k === "steal") take(extra);
  else if (k === "foresight") {
    const p = g.piles[e];
    p.splice(p.indexOf(extra), 1);
    g.hand.push(extra);
    g.drawn++;
  } else if (k === "resource" || k === "unlock") {
    if (k === "resource") recycle(g, g.hand.pop()!);
    const pile = g.piles[source(extra)];
    pile.splice(pile.indexOf(extra), 1);
    g.hand.push(extra);
  } else if (["ribbon", "attachment", "case", "anchor"].includes(k)) {
    const item = g.items.find((x) => x.id === extra)!;
    if (k === "anchor") item.requires = [];
    else item.protectedFrom = Math.min(item.protectedFrom ?? e, e);
  } else {
    const key = k === "echo" ? g.last : k;
    if (key === "invite")
      g.effects = g.effects.filter((x) => {
        if (x.who === w && base(x.id) === "invite") {
          recycle(g, x.id);
          return false;
        }
        return true;
      });
    if (k in npcEffects) g.last = k;
    const short = ["sure", "chance", "spark", "fright"].includes(key);
    g.effects.push({
      id: k === "echo" ? key + ":echo:" + g.turn + ":" + g.played : id,
      who: w,
      room: r,
      era: e,
      until: short ? g.turn : 9,
    });
    if (k === "sure") g.assisted = true;
    if (k !== "echo") return true;
  }
  recycle(g, id);
  return true;
}
export function initiative(g: Game) {
  const seats = shuffle(
    names.map((_, i) => i),
    g.seed,
    202,
  );
  const first = (g.turn - 1) % seats.length;
  return seats.slice(first).concat(seats.slice(0, first));
}
// Door distance breaks the manor into rings. Rotate the first room in a ring each turn.
export function roomOrder(g: Game) {
  const origin = at(g),
    first = (g.turn - 1) % rooms.length;
  const ring = (r: number) => (r + rooms.length - first) % rooms.length;
  return rooms
    .map((_, r) => r)
    .sort(
      (a, b) =>
        path(origin, a).length - path(origin, b).length || ring(a) - ring(b),
    );
}
export function contenders(g: Game, r: number, id: string, roll: number) {
  const study = base(id).startsWith("lesson");
  const eligible = initiative(g).map((w) => {
    const need = odds(g, w, r, study ? "study" : "claim");
    const full = !hasSpace(g, w);
    return { w, need, full, passed: !full && roll >= need };
  });
  const winner =
    eligible.find((c) => c.passed && homes[c.w] === r) ??
    eligible.find((c) => c.passed);
  return { eligible, winner };
}
function interest(g: Game, w: number, e = era(g)) {
  return g.table.find(
    (x) =>
      x.era <= e &&
      plans.some(
        (p) =>
          p.skill === w &&
          (base(x.id) === p.material ||
            base(x.id) === p.tool ||
            base(x.id).startsWith("lesson" + w)),
      ),
  );
}
export function intention(g: Game, w: number, e = era(g)) {
  const to = invite(g, w, e);
  if (to !== undefined)
    return (g.places[e][w] === to ? "Stay in " : "Drawn to ") + rooms[to];
  const ready = readyRecipes(g, w, e)[0];
  if (ready !== undefined) return "Ready to make " + plans[ready].name;
  const want = interest(g, w, e);
  return want
    ? "Interested in " + label(want.id)
    : "Explore near " + rooms[homes[w]];
}
export function outcome(g: Game) {
  const { plan, room, who } = goal(g);
  const item = items(g, who, 2).find(
    (i) => base(i.id) === plan.id && (!plan.wear || i.worn),
  );
  const here = g.places[2][who] === room,
    guest = g.guest < 0 || g.places[2][g.guest] === room;
  const win = !!item && here && guest && g.done;
  const bonuses = [
    item?.quality === 6,
    new Set(g.contributors).size >= 3,
    !g.assisted,
  ];
  return {
    item,
    here,
    guest,
    win,
    bonuses,
    points: (win ? 100 : 0) + bonuses.filter(Boolean).length * 20 + g.unused,
  };
}
export function needs(g: Game, pi: number, w: number, e = era(g)) {
  const p = plans[pi],
    held = items(g, w, e);
  const assist = effect(g, "assist", w, undefined, e);
  const tool =
    held.find((i) => base(i.id) === p.tool) ??
    (assist
      ? g.items.find((i) => i.era <= e && base(i.id) === p.tool)
      : undefined);
  const material = held.find((i) => base(i.id) === p.material);
  return { tool, material, learned: level(g, w, p.skill, e) >= p.level };
}
export const quality = (n: number) =>
  n === 1 ? "Failed" : n <= 3 ? "Imperfect" : n === 6 ? "Perfect" : "Standard";
export function readyRecipes(g: Game, w: number, e = era(g)) {
  return plans.flatMap((_, i) => {
    const { tool, material, learned } = needs(g, i, w, e);
    return learned && tool && material ? [i] : [];
  });
}
export function subject(g: Game, w: number, e = era(g)) {
  return skills
    .map((_, i) => i)
    .filter((s) => [1, 2].includes(level(g, w, s, e)))
    .sort(
      (a, b) =>
        level(g, w, b, e) - level(g, w, a, e) ||
        Number(b === w) - Number(a === w) ||
        a - b,
    )[0];
}
function lossText(id: string, turn: number) {
  const pile = source(id);
  if (pile < 0)
    return "This creation is gone. Its maker needs supplies to make another.";
  const next = turn + 1 + ((pile - (turn % 3) + 3) % 3);
  return (
    "Returned to the " +
    eras[pile] +
    " deck. " +
    (next <= 9
      ? "Next draw from this deck on turn " + next + "."
      : "No regular draws from this deck remain.")
  );
}
export function resolve(g: Game) {
  if (g.done || g.hand.length > handLimit) return;
  const order = roomOrder(g),
    queue = initiative(g);

  const e = era(g),
    t = g.turn,
    places = g.places[e],
    rolls = rooms.map((_, i) => die(g.seed, t, i)),
    frames: Frame[] = [],
    changes: string[] = [];
  const scene = {
    room: at(g),
    hand: g.hand.slice(),
    doors: g.doors,
    plays: g.plays,
    abilities: g.players[g.active].abilities.slice(),
    piles: g.piles.map((p) => p.slice()),
  };

  const report = (
    phase: string,
    title: string,
    text: string,
    who?: number,
    room?: number,
    roll?: number,
    object?: string,
  ) => {
    const changed =
      !frames.length ||
      ["Study", "Publication", "Claim", "Craft", "Loss", "Cleanup"].includes(
        phase,
      );
    const mats = changed
      ? {
          items: g.items.map((i) => ({ ...i })),
          lessons: g.lessons.slice(),

          effects: g.effects.slice(),
          table: g.table.slice(),
        }
      : undefined;
    frames.push({
      phase,
      title,
      text,
      who,
      room,
      roll,
      object,
      places: [...places],
      mats,
    });
    if (phase !== "Movement" && phase !== "Room dice" && phase !== "Kept")
      changes.push(title);
  };
  const gain = (
    w: number,
    id: string,
    requires: string[] = [],
    q = 4,
    worn = false,
  ) => {
    g.items.push({
      who: w,
      era: e,
      id,
      requires,
      quality: q,

      worn,
    });
    g.contributors.push(w);
  };
  queue.forEach((w) => {
    const name = names[w];
    const n = die(g.seed, t, 21 + w),
      here = places[w],
      dest = invite(g, w);
    const nearby = neighbors(here).filter((r) => !effect(g, "avoid", w, r));
    const target = interest(g, w)?.room;
    const aim =
      n === 1
        ? here
        : (dest ??
          (n === 2
            ? (nearby[die(g.seed, t, 31 + w) % nearby.length] ?? here)
            : n === 5
              ? homes[w]
              : (target ?? homes[w])));
    const steps = dest === undefined ? 1 : ability(g, "diplomat") ? 3 : 2;
    const to = path(here, aim).slice(0, steps).at(-1) ?? here;
    for (let j = e; j < 3; j++) g.places[j][w] = to;
    report(
      "Movement",
      name + (here === to ? " stayed in " : " entered ") + rooms[to],
      dest !== undefined && n !== 1
        ? "Following an invitation to the " + rooms[dest] + "."
        : n === 1
          ? "Resting this phase."
          : n === 2
            ? "Exploring a nearby room."
            : "Drawn to the " + rooms[aim] + ".",
      w,
      to,
      n,
    );
  });
  const returned: string[] = [];
  for (const r of order) {
    const cards = roomCards(g, r);
    report(
      "Room dice",
      rooms[r],
      cards.length
        ? cards.map((c) => label(c.id)).join(" · ")
        : "No loose objects.",
      undefined,
      r,
      rolls[r],
    );
    for (const c of cards) {
      const { eligible, winner } = contenders(g, r, c.id, rolls[r]);
      const reasons = eligible
        .slice()
        .sort((a, b) => Number(b === winner) - Number(a === winner))
        .map(
          ({ w, need, passed, full }) =>
            names[w] +
            " " +
            (full
              ? "full"
              : (need === 1 ? "★" : need + "+") + (passed ? " ✓" : " ×")),
        )
        .join(" · ");
      if (!winner) {
        report(
          "Missed claim",
          "Nobody claimed " + label(c.id),
          reasons,
          undefined,
          r,
          rolls[r],
          c.id,
        );
        continue;
      }
      const w = winner.w;
      const wearable = plans.some((p) => p.wear && p.id === base(c.id));
      if (wearable)
        g.items.filter((i) => i.who === w).forEach((i) => (i.worn = false));
      gain(w, c.id, c.requires, g.quality[c.id] ?? 4, wearable);
      g.table = g.table.filter((x) => x !== c);
      report(
        "Claim",
        names[w] + " claimed " + label(c.id),
        (homes[w] === r
          ? "Favourite room wins. "
          : "First eligible in turn order. ") + reasons,
        w,
        r,
        rolls[r],
        c.id,
      );
    }
  }
  // Study usable books after all claims. Unread books stay in the inventory.
  for (const w of queue) {
    for (let count = 0; count < (effect(g, "spark", w) ? 2 : 1); count++) {
      const book = items(g, w).find((i) => {
        const k = base(i.id);
        return k.startsWith("lesson") && level(g, w, +k[6]) + 1 === +k[7];
      });
      if (!book) break;
      const skill = +base(book.id)[6],
        now = level(g, w, skill),
        tutor = effect(g, "tutor", w);
      const next = Math.min(3, now + 1 + Number(!!tutor));
      if (tutor) {
        g.effects = g.effects.filter((x) => x !== tutor);
        recycle(g, tutor.id);
      }
      const r =
        frames.find((f) => f.object === book.id && f.phase === "Claim")?.room ??
        homes[w];
      for (let n = now + 1; n <= next; n++)
        g.lessons.push({
          id: [w, t, skill, n].join("-"),
          era: e,
          room: r,
          who: w,
          skill,
          level: n,
          turn: t,
        });
      g.items = g.items.filter((x) => x !== book);
      recycle(g, book.id);
      g.contributors.push(w);
      report(
        "Study",
        names[w] +
          " learned " +
          skills[skill] +
          " " +
          ["", "I", "II", "III"][next],
        "Read " + label(book.id) + ". Knowledge flows forward.",
        w,
        r,
        undefined,
        book.id,
      );
    }
  }
  queue.forEach((w) => {
    const name = names[w];
    const held = items(g, w),
      risk = held.filter((i) => !isProtected(i, e));
    if (!held.length) return;
    const roll = die(g.seed, t, 60 + w);
    if (roll <= (effect(g, "forget", w) ? 2 : 1) && risk.length) {
      const item = risk[Math.floor(random(g.seed, t, 79 + w) * risk.length)];
      g.items = g.items.filter((x) => x !== item);
      report(
        "Loss",
        name + " lost " + label(item.id),
        lossText(item.id, t),
        w,
        places[w],
        roll,
        item.id,
      );
      returned.push(label(item.id));
      recycle(g, item.id);
    } else
      report(
        "Kept",
        name + " kept " + held.map((x) => label(x.id)).join(", "),
        risk.length ? "No unprotected item lost." : "Protected from loss.",
        w,
        places[w],
        roll,
      );
  });
  const loose = g.table.filter((c) => c.era <= e);
  for (const c of loose) {
    returned.push(label(c.id));
    recycle(g, c.id);
  }
  g.table = g.table.filter((c) => c.era > e);
  if (returned.length)
    report(
      "Cleanup",
      "Returned to supply",
      returned.join(", ") + ". Unclaimed objects leave the house.",
    );
  // Work happens last. The traveller gets first access to anything left on a tile.
  for (const w of queue) {
    const held = items(g, w);
    const kit = held.find((x) => ["kit", "notebook"].includes(base(x.id)));
    const s = subject(g, w);
    if (kit && s !== undefined) {
      const r = homes[w];
      if (roomCards(g, r, 2).length >= 3) {
        report(
          "Publication",
          "No space in " + rooms[r],
          names[w] + " kept the writing supplies.",
          w,
          r,
        );
        continue;
      }
      const id = "lesson" + s + (level(g, w, s) + 1) + ":book:" + w + ":" + t;
      const requires = g.lessons
        .filter((l) => l.era <= e && l.who === w && l.skill === s)
        .map((l) => l.id);
      g.table.push({ id, era: e, room: r, requires, madeBy: w });
      g.items = g.items.filter((x) => x !== kit);
      recycle(g, kit.id);
      g.contributors.push(w);
      report(
        "Publication",
        names[w] + " wrote " + label(id),
        "Left in the " +
          rooms[r] +
          ". Walk there to collect it before the next claims.",
        w,
        r,
        undefined,
        id,
      );
      continue;
    }
    const pi = readyRecipes(g, w)[0];
    const repair = held.find(
      (x) =>
        x.quality < 4 &&
        plans.some(
          (p, i) =>
            p.id === base(x.id) &&
            needs(g, i, w).tool &&
            needs(g, i, w).learned,
        ),
    );
    if (pi === undefined && !repair) continue;
    const index = pi ?? plans.findIndex((p) => p.id === base(repair!.id)),
      p = plans[index];
    const r = p.destination ?? homes[w];
    if (
      pi !== undefined &&
      p.destination !== null &&
      roomCards(g, r, 2).length >= 3
    ) {
      report(
        "Craft",
        "No space in " + rooms[r],
        names[w] + " kept the supplies.",
        w,
        r,
      );
      continue;
    }
    const roll = die(g.seed, t, 45 + w);
    const q = Math.max(
      1,
      Math.min(
        6,
        roll +
          Number(ability(g, "engineer")) +
          Number(!!effect(g, "care", w)) -
          (p.skill === 2 && effect(g, "fright", w) ? 2 : 0),
      ),
    );
    if (q === 1) {
      report(
        "Craft",
        names[w] + " could not finish " + p.name,
        "Supplies kept. They can retry automatically.",
        w,
        r,
        roll,
      );
      continue;
    }
    if (pi === undefined && repair) {
      repair.quality = Math.max(4, q);
      report(
        "Craft",
        names[w] + " repaired " + p.name,
        quality(repair.quality) + " finish.",
        w,
        r,
        roll,
        repair.id,
      );
      continue;
    }
    const { tool, material } = needs(g, index, w);
    if (!tool || !material) continue;
    const id = p.id + ":made:" + w + ":" + t;
    const requires = [
      ...g.lessons
        .filter(
          (l) =>
            l.era <= e &&
            l.who === w &&
            l.skill === p.skill &&
            l.level <= p.level,
        )
        .map((l) => l.id),
      ...material.requires,
      ...tool.requires,
    ];
    g.items = g.items.filter((x) => x !== material);
    recycle(g, material.id);
    if (p.destination !== null) {
      g.table.push({ id, era: e, room: r, requires, madeBy: w });
      g.quality[id] = q;
    } else {
      if (p.wear)
        g.items.filter((x) => x.who === w).forEach((x) => (x.worn = false));
      gain(w, id, requires, q, p.wear);
    }
    g.contributors.push(w, tool.who);
    report(
      "Craft",
      names[w] + " made " + p.name,
      quality(q) +
        " · " +
        (p.destination !== null
          ? "Left in the " + rooms[r] + " for collection."
          : p.wear
            ? "Worn immediately."
            : "Kept in inventory."),
      w,
      r,
      roll,
      id,
    );
  }
  g.effects = g.effects.filter((x) => {
    if (x.until <= t) {
      recycle(g, x.id);
      return false;
    }
    return true;
  });

  g.unused += Math.max(0, 3 - g.used.length);
  g.history.push({
    scene,
    order,
    initiative: queue,
    turn: t,
    frames,
    rolls,
    changes,
    drawn: g.drawn,
    played: g.played,
  });
  if (t === 9) {
    g.done = true;
    return;
  }
  if (e === 2) {
    g.last = "";
    for (const id of g.players[g.active].abilities) recycle(g, id);
    g.players[g.active].abilities = [];
  }
  g.turn++;
  g.used = [];
  g.picked = [];
  g.passage = false;
  g.quick = -1;
  g.plays = g.doors = 3;
  g.swapped = false;
  g.drawn = g.played = 0;
  draw(g);
}
export function replayState(g: Game, turn: number, index: number): Game {
  const report = g.history[turn - 1];
  if (!report?.scene || !report.frames[index]) return g;
  const { scene, frames } = report;
  const mats = frames.slice(0, index + 1).findLast((f) => f.mats)?.mats;
  const players = g.players.map((p, i) =>
    i === g.active ? { room: scene.room, abilities: scene.abilities } : p,
  );
  const places = g.places.map((p, e) =>
    e === (turn - 1) % 3 ? frames[index].places : p,
  );
  return {
    ...g,
    ...mats,
    turn,
    players,
    places,
    hand: scene.hand,
    doors: scene.doors,
    plays: scene.plays,
    piles: scene.piles,
  };
}
