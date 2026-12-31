import { rooms, names, homes, affinity, eras } from "./house";
import { path, random, die } from "../game";
import {
  base,
  kind,
  decks,
  plans,
  innate,
  skills,
  goals,
  encores,
  abilities,
  source,
  label,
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
  protectedFrom?: number;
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
  actions: number;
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
  discard?: string[];
  more?: { id: string; extra: string }[];
};
export type Game = ReturnType<typeof start>;
export const era = (g: Game) => (g.turn - 1) % 3;
export const goal = (g: Game) => goals[g.goalId];
export const person = (g: Game) => goal(g).who;
export const items = (g: Game, w: number, e = era(g)) =>
  g.items.filter((x) => x.who === w && x.era <= e);
export const level = (g: Game, w: number, s: number, e = era(g)) =>
  Math.max(
    innate[w][s],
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

export const capacity = 5;
export const handLimit = 7;
export const hasSpace = (g: Game, w: number) =>
  g.items.filter((x) => x.who === w).length < capacity;
export const roomCards = (g: Game, r: number, e = era(g)) =>
  g.table.filter((x) => x.room === r && x.era <= e);
export const at = (g: Game) => g.players[g.active].room;
export const routeBetween = (g: Game, a: number, b: number) =>
  path(g.layout.indexOf(a), g.layout.indexOf(b)).map((i) => g.layout[i]);
export const steps = (g: Game, r: number) => routeBetween(g, at(g), r).length;
export const walkCost = (g: Game, r: number) => Math.ceil(steps(g, r) / 3);
const neighbors = (g: Game, r: number) =>
  g.layout.filter((n) => routeBetween(g, r, n).length === 1);
export const portable = (g: Game, r: number, e = era(g)) =>
  g.items.filter(
    (i) => i.era <= e && i.id.includes(":made:") && g.places[e][i.who] === r,
  );
function shuffledPiles(seed: number, cycle: number, hand: string[]) {
  return decks.map((deck, i) =>
    shuffle(
      deck.filter((id) => !hand.includes(id)),
      seed,
      28 + i + cycle * 7,
    ),
  );
}
export function shuffle<T>(list: T[], seed: number, t: number) {
  const result = list.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random(seed, t, i) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function start(goalId = 0, seed = 416, guest = -1) {
  const piles = shuffledPiles(seed, 0, []);
  const hand = piles[0].splice(0, 3);
  return {
    edition: 3,
    goalId,
    seed,
    guest,
    turn: 1,
    done: false,
    players: [{ room: 5, abilities: [] as string[] }],
    active: 0,
    hand,
    layout: shuffle(
      rooms.map((_, i) => i),
      seed,
      118,
    ),
    actions: 5,
    piles,
    drawn: 3,
    swapped: false,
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

    played: 0,
  };
}
function draw(g: Game, count = 3) {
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
    Number(has("note")) -
    Number(has("music")) +
    2 * Number(has("curious")) -
    2 * Number(has("drawer")) +
    Number(ability(g, "collector")) +
    Number(type === "study" && has("lamp"));
  return Math.max(1, Math.min(6, affinity[r][w] - offset));
}
export const threshold = (n: number) => n + "+";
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
export const targets = (g: Game, k: string, w: number) =>
  k === "ribbon"
    ? [
        ...roomCards(g, at(g)).filter((x) => !x.id.startsWith("lesson")),
        ...items(g, w),
      ].map((x) => x.id)
    : [];
export function issue(g: Game, a: Action) {
  const r = at(g),
    w = a.who ?? person(g),
    id = a.id ?? "",
    k = base(id);
  if (g.done) return "This story has ended.";
  if (a.op === "end")
    return g.hand.length > handLimit ? "Play or discard down to seven." : "";
  if (a.op === "discard") {
    const group = [id, ...(a.discard ?? [])];
    return group.every((k) => g.hand.includes(k)) &&
      new Set(group).size === group.length
      ? ""
      : "Missing or repeated card.";
  }
  if (a.op === "redraw") {
    if (g.swapped) return "Already exchanged this turn.";
    if (g.actions <= 0) return "No actions left.";
    const ids = [id, ...(a.more ?? []).map((x) => x.id)],
      picks = [a.extra ?? "", ...(a.more ?? []).map((x) => x.extra)];
    if (
      ids.length > 3 ||
      new Set(ids).size !== ids.length ||
      new Set(picks).size !== picks.length
    )
      return "Choose up to three distinct cards on each side.";
    return ids.every((x) => g.hand.includes(x)) &&
      picks.every((x) => g.piles[era(g)].includes(x))
      ? ""
      : "Choose replacements from the current deck.";
  }
  if (!["walk", "play", "take", "rewrite"].includes(a.op))
    return "Residents choose their own work.";
  if (g.actions <= 0) return "No actions left.";
  if (a.op === "walk")
    return a.room === undefined ||
      !rooms[a.room] ||
      r === a.room ||
      walkCost(g, a.room) > g.actions
      ? "Out of reach this turn."
      : "";
  if (a.op === "take")
    return [...roomCards(g, r), ...portable(g, r)].some((x) => x.id === id)
      ? ""
      : "Visit the room to collect.";
  if (a.op === "rewrite")
    return g.lessons.some(
      (x) => x.id === id && x.room === r && x.era === era(g),
    )
      ? ""
      : "Return to the original lesson.";
  if (!g.hand.includes(id)) return "Missing card.";
  if (!names[w]) return "Unknown resident.";
  if (kind(k) === "Object") {
    if (a.who !== undefined) return "All residents compete for objects.";
    if (roomCards(g, r).length >= 3)
      return "The room already holds three objects.";
  }
  if (k === "ribbon" && !targets(g, k, w).includes(a.extra ?? ""))
    return "Choose a possession or a loose object in this room.";
  return "";
}
export function perform(g: Game, a: Action) {
  if (issue(g, a)) return false;
  const id = a.id ?? "",
    k = base(id),
    room = at(g),
    e = era(g),
    who = a.who ?? person(g);
  const remove = () => g.hand.splice(g.hand.indexOf(id), 1);
  if (a.op === "end") {
    resolve(g);
    return true;
  }
  if (a.op === "discard") {
    for (const card of [id, ...(a.discard ?? [])]) {
      g.hand.splice(g.hand.indexOf(card), 1);
      recycle(g, card);
    }
    return true;
  }
  if (a.op === "redraw") {
    const pile = g.piles[e];
    for (const pair of [{ id, extra: a.extra! }, ...(a.more ?? [])]) {
      g.hand.splice(g.hand.indexOf(pair.id), 1);
      pile.splice(pile.indexOf(pair.extra), 1);
      recycle(g, pair.id);
      g.hand.push(pair.extra);
    }
    g.actions--;
    g.swapped = true;
    return true;
  }
  if (a.op === "walk") {
    g.actions -= walkCost(g, a.room!);
    g.players[g.active].room = a.room!;
    return true;
  }
  g.actions--;
  if (a.op === "take") {
    const owned = g.items.find((x) => x.id === id);
    if (owned) g.quality[id] = owned.quality;
    g.items = g.items.filter((x) => x.id !== id);
    g.table = g.table.filter((x) => x.id !== id);
    g.hand.push(id);
    return true;
  }
  if (a.op === "rewrite") {
    const c = consequence(g, id);
    g.lessons = g.lessons.filter((l) => !c.lessons.includes(l));
    g.items = g.items.filter((i) => !c.items.includes(i));
    g.table = g.table.filter((i) => !c.table.includes(i));
    for (const x of [...c.items, ...c.table]) recycle(g, x.id);
    return true;
  }
  g.played++;
  remove();
  if (kind(id) === "Object") g.table.push({ id, room, era: e, requires: [] });
  else if (abilities.includes(k)) g.players[g.active].abilities.push(id);
  else if (k === "ribbon") {
    const card = [...g.items, ...roomCards(g, room)].find(
      (i) => i.id === a.extra,
    )!;
    card.protectedFrom = e;
    recycle(g, id);
  } else {
    if (k === "invite")
      g.effects = g.effects.filter((x) => {
        if (x.who !== who || base(x.id) !== "invite") return true;
        recycle(g, x.id);
        return false;
      });
    if (k === "sure") g.assisted = true;
    g.effects.push({ id, who, room, era: e, until: k === "sure" ? g.turn : 9 });
  }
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
  const ring = (r: number) =>
    (g.layout.indexOf(r) + rooms.length - first) % rooms.length;
  return rooms
    .map((_, r) => r)
    .sort(
      (a, b) =>
        routeBetween(g, origin, a).length - routeBetween(g, origin, b).length ||
        ring(a) - ring(b),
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
      (base(x.id).startsWith("lesson" + w) ||
        plans.some(
          (p) =>
            p.maker === w &&
            [...p.ingredients, ...p.tools].includes(base(x.id)),
        )),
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
  const item = items(g, who, 2)
    .sort((a, b) => b.quality - a.quality)
    .find((i) => base(i.id) === plan.id && (!plan.wear || i.worn));
  const here = g.places[2][who] === room,
    guest = g.guest < 0 || g.places[2][g.guest] === room;
  const win = !!item && here && guest && g.done;
  const partner = encores[who].guest;
  const bonuses = [
    item?.quality === 6,
    new Set(g.contributors).size >= 3,
    !g.assisted,
    win && g.places[2][partner] === room && level(g, partner, who, 2) >= 2,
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
export const quality = (n: number) =>
  n <= 2 ? "Imperfect" : n === 6 ? "Perfect" : "Standard";
// A saved game from before the workshop update can still finish its original recipe.
export function legacyInput(g: Game, id: string) {
  return g.edition
    ? undefined
    : (
        { bird: "brass", violin: "wood", rose: "seeds" } as Record<
          string,
          string
        >
      )[id];
}
export function needs(g: Game, pi: number, w: number, e = era(g)) {
  const plan = plans[pi],
    held = items(g, w, e);
  const find = (k: string) => held.find((x) => base(x.id) === k);
  const ingredients = plan.ingredients.map(
      (k) => find(k) ?? find(legacyInput(g, plan.id) ?? ""),
    ),
    tools = plan.tools.map(find);
  const learned = plan.skills.every(([s, n]) => level(g, w, s, e) >= n);
  const eligible = plan.maker === null || plan.maker === w;
  return {
    ingredients,
    tools,
    learned,
    eligible,
    ready:
      eligible && learned && ingredients.every(Boolean) && tools.every(Boolean),
  };
}
export function readyRecipes(
  g: Game,
  w: number,
  e = era(g),
  subject = w,
  studiedLevel?: number,
) {
  const held = items(g, w, e);
  if (!held.length) return [];
  return plans
    .flatMap((p, i) =>
      held.some(
        (x) =>
          base(x.id) === p.ingredients[0] ||
          base(x.id) === legacyInput(g, p.id),
      ) && needs(g, i, w, e).ready
        ? [i]
        : [],
    )
    .sort((a, b) => {
      const rank = (i: number) =>
        plans[i].id.startsWith("lesson") && plans[i].skills[0][0] === subject
          ? plans[i].skills[0][1] === studiedLevel
            ? -2
            : -1
          : i;
      return rank(a) - rank(b);
    });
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
    actions: g.actions,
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
      [
        "Inspiration",
        "Study",
        "Publication",
        "Claim",
        "Craft",
        "Loss",
        "Cleanup",
      ].includes(phase);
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
    if (!(g.edition >= 3)) g.contributors.push(w);
  };
  queue.forEach((w) => {
    const name = names[w];
    const n = die(g.seed, t, 21 + w),
      here = places[w],
      dest = invite(g, w);
    const note = dest !== undefined && !!effect(g, "note", w, dest);
    const inspired =
      dest !== undefined &&
      n >= 4 &&
      (items(g, w).some((i) => i.id.includes(":made:")) ||
        g.lessons.some((l) => l.who === w && l.level >= 2 && l.era <= e));
    const nearby = neighbors(g, here);
    const target = interest(g, w)?.room;
    const aim =
      n === 1 && !note
        ? here
        : (dest ??
          (n === 2
            ? (nearby[die(g.seed, t, 31 + w) % nearby.length] ?? here)
            : n === 5
              ? homes[w]
              : (target ?? homes[w])));
    const steps = dest === undefined ? 1 : inspired ? 3 : 2;
    const to = routeBetween(g, here, aim).slice(0, steps).at(-1) ?? here;
    for (let j = e; j < 3; j++) g.places[j][w] = to;
    report(
      "Movement",
      name + (here === to ? " stayed in " : " entered ") + rooms[to],
      dest !== undefined && (n !== 1 || note)
        ? (n === 1
            ? "A personal note prevented a rest. "
            : inspired
              ? "Inspired by a creation or advanced lesson, up to three doors. "
              : "") +
            "Following an invitation to the " +
            rooms[dest] +
            "."
        : n === 1
          ? dest !== undefined
            ? "Rolled 1 and rested. A Personal note at the destination prevents this."
            : "Resting this phase."
          : n === 2
            ? "Exploring a nearby room."
            : "Drawn to the " + rooms[aim] + ".",
      w,
      to,
      n,
    );
  });
  const firstCollection = new Set<string>();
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
      if (c.madeBy === w) firstCollection.add(c.id);
      gain(w, c.id, c.requires, g.quality[c.id] ?? 4, wearable);
      if (c.protectedFrom !== undefined)
        g.items.at(-1)!.protectedFrom = c.protectedFrom;
      g.table = g.table.filter((x) => x !== c);
      report(
        "Claim",
        names[w] + " claimed " + label(c.id),
        (homes[w] === r
          ? "Favourite room wins. "
          : "First eligible in turn order. ") +
          (c.madeBy === w
            ? "Maker’s first collection is safe this phase. "
            : "") +
          reasons,
        w,
        r,
        rolls[r],
        c.id,
      );
    }
  }
  // Clear failed bids before creating new objects. Study and craft before loss checks.
  for (const card of g.table) {
    returned.push(label(card.id));
    recycle(g, card.id);
  }
  g.table = [];
  if (returned.length)
    report("Cleanup", "Unclaimed cards returned", returned.join(", "));
  // In the middle cycle a resident may find the unclaimed kit in this decade's supply.
  // Household priority breaks equal rolls. No extra cards, special skills or duplicate kit.
  let writer: number | undefined;
  if (g.edition && (t === 4 || t === 5)) {
    const kit = g.piles[e].findIndex((id) => base(id) === "kit");
    if (kit >= 0) {
      writer = queue
        .filter(
          (w) =>
            rolls[homes[w]] >= 4 &&
            hasSpace(g, w) &&
            level(g, w, w) < 3 &&
            !items(g, w).some(
              (i) => base(i.id) === "kit" || i.id.startsWith("lesson"),
            ),
        )
        .sort((a, b) => rolls[homes[b]] - rolls[homes[a]])[0];
      if (writer !== undefined) {
        const w = writer,
          id = g.piles[e].splice(kit, 1)[0];
        g.items.push({
          id,
          who: w,
          era: e,
          requires: [],
          quality: 4,
          worn: false,
        });
        report(
          "Inspiration",
          names[w] + " found a spare writing kit",
          "Highest eligible favourite-room roll (4+). The kit came from the " +
            eras[e] +
            " deck.",
          w,
          homes[w],
          rolls[homes[w]],
          id,
        );
      }
    }
  }
  const fresh = new Set<string>();
  for (const w of queue) {
    let subject = w;
    let studiedLevel: number | undefined;
    for (const book of items(g, w).filter((i) =>
      base(i.id).startsWith("lesson"),
    )) {
      const skill = +base(book.id)[6],
        target = +base(book.id)[7],
        before = level(g, w, skill);
      subject = skill;
      studiedLevel = target;
      const room =
        frames.find((f) => f.phase === "Claim" && f.object === book.id)?.room ??
        homes[w];
      g.items = g.items.filter((x) => x !== book);
      recycle(g, book.id);
      if (target > before && g.edition >= 3) g.contributors.push(w);
      if (target > before)
        g.lessons.push({
          id: [w, t, skill, target].join("-"),
          who: w,
          era: e,
          turn: t,
          room,
          skill,
          level: target,
        });
      report(
        "Study",
        names[w] +
          (target > before ? " learned " : " already knows ") +
          label(book.id),
        skills[skill] +
          " · " +
          before +
          " → " +
          Math.max(before, target) +
          " this decade.",
        w,
        room,
        undefined,
        book.id,
      );
    }
    // Every recipe consumes at least one input. The recipe graph is acyclic.
    while (true) {
      const pi = readyRecipes(g, w, e, subject, studiedLevel)[0];
      if (pi === undefined) break;
      const p = plans[pi],
        r = homes[w],
        { ingredients, tools } = needs(g, pi, w);
      const requires = [
        ...g.lessons
          .filter(
            (x) =>
              x.who === w &&
              x.era <= e &&
              p.skills.some(([s, n]) => s === x.skill && innate[w][s] < n),
          )
          .map((l) => l.id),
        ...[...ingredients, ...tools].flatMap((x) => x!.requires),
      ];
      for (const m of ingredients) {
        g.items = g.items.filter((x) => x !== m);
        recycle(g, m!.id);
      }
      const id = p.id + ":made:" + w + ":" + t + ":" + fresh.size;
      const q = die(g.seed, t, 140 + w + fresh.size * 6);
      fresh.add(id);
      const toRoom = p.destination === "room" && roomCards(g, r).length < 3;
      if (toRoom) {
        g.table.push({ id, room: r, era: e, madeBy: w, requires });
        g.quality[id] = q;
      } else {
        if (p.wear) items(g, w).forEach((x) => (x.worn = false));
        gain(w, id, requires, q, p.wear);
      }
      const writing = p.id.startsWith("lesson");
      if (!writing || w !== writer) g.contributors.push(w);
      report(
        writing ? "Publication" : "Craft",
        names[w] + (writing ? " wrote " : " made ") + p.name,
        quality(q) +
          " · " +
          (toRoom
            ? "Collect in the " + rooms[r] + "."
            : p.wear
              ? "Worn by the maker."
              : "Kept by the maker."),
        w,
        r,
        q,
        id,
      );
    }
  }

  queue.forEach((w) => {
    const name = names[w];
    const held = items(g, w),
      risk = held.filter(
        (i) =>
          !fresh.has(i.id) && !firstCollection.has(i.id) && !isProtected(i, e),
      );
    if (!held.length) return;
    const roll = die(g.seed, t, 60 + w);
    if (roll === 1 && risk.length) {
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

  g.effects = g.effects.filter((x) => {
    if (x.until <= t) {
      recycle(g, x.id);
      return false;
    }
    return true;
  });

  g.unused += g.actions;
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
    g.effects = [];
    g.lessons = [];
    g.table = [];
    g.items = [];
    g.places = [0, 1, 2].map(() => homes.slice());
    g.players.forEach((p) => {
      p.room = 5;
      p.abilities = [];
    });
    g.quality = Object.fromEntries(
      Object.entries(g.quality).filter(([id]) => g.hand.includes(id)),
    );
    g.piles = shuffledPiles(g.seed, t / 3, g.hand);
  }
  g.turn++;
  g.actions = 5;
  g.swapped = false;
  g.played = 0;
  g.drawn = 0;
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
    actions: scene.actions,
    piles: scene.piles,
  };
}
