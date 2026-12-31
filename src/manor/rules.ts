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
  protected: boolean;
  requires: string[];
};
type Acquisition = { id: string; room: number; who: number; skill: number };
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
type Project = { plan: number; room: number; era: number; who: number };
type MatSnapshot = {
  items: Ownership[];
  lessons: Learning[];
  projects: Project[];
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
  changes: string[];
  drawn: number;
  played: number;
};
export type Action = {
  op:
    | "walk"
    | "play"
    | "take"
    | "project"
    | "redraw"
    | "rewrite"
    | "drop"
    | "end";
  room?: number;
  who?: number;
  id?: string;
  extra?: string;
  skill?: number;
};
export type Game = ReturnType<typeof start>;
export const era = (g: Game) => (g.turn - 1) % 3;
export const goal = (g: Game) => goals[g.goalId];
export const person = (g: Game) => goal(g).who;
export const items = (g: Game, w: number, e = era(g)) =>
  g.items.filter((x) => x.who === w && x.era <= e);
export const project = (g: Game, w: number, e = era(g)) =>
  g.projects.find((p) => p.who === w && p.era <= e);
export const level = (g: Game, w: number, s: number, e = era(g)) =>
  Math.max(
    0,
    ...g.lessons
      .filter((l) => l.who === w && l.skill === s && l.era <= e)
      .map((l) => l.level),
  );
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
export const hasSpace = (g: Game, w: number) =>
  g.items.filter((x) => x.who === w && !x.worn).length < 3;
export const roomCards = (g: Game, r: number) =>
  g.table.filter((x) => x.room === r);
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
  const hand = piles[0].splice(0, 5);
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
    drawn: 5,
    swapped: false,
    used: [] as number[],
    picked: [] as number[],
    quick: -1,
    passage: false,
    table: [] as Acquisition[],
    items: [] as Ownership[],
    lessons: [] as Learning[],
    effects: [] as Effect[],
    projects: [] as Project[],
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
export function draw(g: Game) {
  const p = g.piles[era(g)];
  while (g.hand.length < 5 && p.length) {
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
    Number(has("note")) +
    2 * Number(has("family")) -
    Number(has("music")) +
    (type === "claim"
      ? 2 * Number(has("curious")) -
        2 * Number(has("drawer")) +
        Number(ability(g, "collector"))
      : 0) +
    (type === "study"
      ? Number(has("lamp")) + Number(ability(g, "scholar"))
      : 0) -
    (type === "craft" &&
    project(g, w, e) &&
    plans[project(g, w, e)!.plan].skill === 2
      ? 2 * Number(has("fright"))
      : 0);
  return Math.max(1, Math.min(6, affinity[r][w] - offset));
}
export const percent = (n: number) => Math.round((100 * (7 - n)) / 6) + "%";
export function consequence(g: Game, id: string) {
  const l = g.lessons.find((l) => l.id === id);
  if (!l) return { lessons: [], items: [] };
  const lessons = g.lessons.filter(
    (x) => x.who === l.who && x.skill === l.skill && x.level >= l.level,
  );
  return {
    lessons,
    items: g.items.filter((i) =>
      i.requires.some((d) => lessons.some((x) => x.id === d)),
    ),
  };
}
export const publications = (g: Game) =>
  g.items.filter(
    (x) =>
      x.era <= era(g) &&
      base(x.id).startsWith("lesson") &&
      homes[x.who] === at(g) &&
      era(g) === 2,
  );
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
  if (a.op === "end") return "";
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
    if (![...publications(g), ...roomCards(g, r)].some((x) => x.id === id))
      return "Visit the correct room to collect.";
    return g.hand.length >= 5 && !g.hand.includes(extra)
      ? "Choose a card to return to its deck."
      : "";
  }
  if (a.op === "drop")
    return !items(g, w).some((x) => x.id === id) ||
      roomCards(g, r).length >= 3 ||
      g.places[era(g)][w] !== r
      ? "Meet the resident in a room with space."
      : "";
  if (!g.plays) return "No placements left.";
  if (occupied(g)) return "Already played here. Walk to another room.";
  if (a.op === "rewrite")
    return g.lessons.some(
      (l) => l.id === id && l.era === era(g) && l.room === r,
    )
      ? ""
      : "Visit the original room in its decade.";
  if (a.op === "project") {
    const previous = g.projects.find(
      (p) => p.who === w && plans[p.plan].id === id,
    );
    if (previous)
      return (
        "Already scheduled in the " +
        eras[previous.era] +
        " at the " +
        rooms[previous.room] +
        "."
      );
    return plans.some((p) => p.id === id) ? "" : "Unknown recipe.";
  }
  if (!g.hand.includes(id)) return "Missing card.";
  if (kind(k) === "Object" && roomCards(g, r).length >= 3)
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
      draw(g);
      g.swapped = true;
      return true;
    case "take":
      if (g.hand.length === 5) {
        remove(extra);
        recycle(g, extra);
      }
      g.table = g.table.filter((x) => x.id !== id);
      take(id);
      g.picked.push(r);
      return true;
    case "drop":
      g.quality[id] = g.items.find((x) => x.id === id)!.quality;
      g.items = g.items.filter((x) => x.id !== id);
      g.table.push({ room: r, who: -1, id, skill: w });
      return true;
  }
  g.plays--;
  g.used.push(r);
  g.played++;
  if (a.op === "rewrite") {
    const c = consequence(g, id);
    g.lessons = g.lessons.filter((l) => !c.lessons.includes(l));
    g.items = g.items.filter((x) => !c.items.includes(x));
    return true;
  }
  if (a.op === "project") {
    g.projects = g.projects.filter((p) => p.who !== w);
    g.projects.push({
      who: w,
      plan: plans.findIndex((p) => p.id === id),
      room: r,
      era: e,
    });
    return true;
  }
  remove(id);
  if (kind(id) === "Object") {
    g.table.push({ id, room: r, who: w, skill: a.skill ?? w });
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
    else item.protected = true;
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
    const short = ["sure", "chance", "spark"].includes(key);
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
export function interest(g: Game, w: number, key: string, e = era(g)) {
  const p = project(g, w, e);
  if (p && (plans[p.plan].tool === key || plans[p.plan].material === key))
    return 6;
  return plans.some(
    (p) => p.skill === w && (p.tool === key || p.material === key),
  )
    ? 2
    : 0;
}
export function intention(g: Game, w: number, e = era(g)) {
  const to = invite(g, w, e);
  if (to !== undefined)
    return (g.places[e][w] === to ? "Stay in " : "Visit ") + rooms[to];
  const p = project(g, w, e);
  if (p) return "Make " + plans[p.plan].name;
  const want = g.table.find(
    (x) => x.who === w || interest(g, w, base(x.id), e),
  );
  return want ? "Seek " + label(want.id) : "Explore near " + rooms[homes[w]];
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
export function resolve(g: Game) {
  if (g.done) return;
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
  const cleared = new Set<string>();
  const report = (
    phase: string,
    title: string,
    text: string,
    who?: number,
    room?: number,
    roll?: number,
    object?: string,
  ) => {
    if (object && ["Claim", "Study"].includes(phase)) cleared.add(object);
    const changed =
      !frames.length ||
      ["Study", "Publication", "Claim", "Craft", "Loss", "Cleanup"].includes(
        phase,
      );
    const mats = changed
      ? {
          items: g.items.map((i) => ({ ...i })),
          lessons: g.lessons.slice(),
          projects: g.projects.slice(),
          effects: g.effects.slice(),
          table:
            phase === "Cleanup"
              ? []
              : g.table.filter((c) => !cleared.has(c.id)),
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
  const acted = new Set<number>(),
    claimed = new Set<number>(),
    retry = new Set<number>();
  const check = (w: number, r: number, type: string) => {
    let n = rolls[r];
    if (n < odds(g, w, r, type) && effect(g, "chance", w) && !retry.has(w)) {
      retry.add(w);
      n = die(g.seed, t, 114 + w);
      report(
        "Second chance",
        names[w] + " rolled again",
        rooms[r] + " rolled " + rolls[r] + ".",
        w,
        r,
        n,
      );
    }
    return n;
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
      protected: false,
      worn,
    });
    g.contributors.push(w);
  };
  names.forEach((name, w) => {
    const n = die(g.seed, t, 21 + w),
      here = places[w],
      dest = invite(g, w);
    const nearby = neighbors(here).filter((r) => !effect(g, "avoid", w, r));
    const target = g.table.find(
      (x) => x.who === w || interest(g, w, base(x.id)),
    )?.room;
    const aim =
      dest ??
      (n === 1
        ? here
        : n === 2
          ? (nearby[die(g.seed, t, 31 + w) % nearby.length] ?? here)
          : n === 5
            ? homes[w]
            : n === 6
              ? (project(g, w)?.room ?? target ?? homes[w])
              : (target ?? homes[w]));
    const steps = dest === undefined ? 1 : ability(g, "diplomat") ? 3 : 2;
    const to = path(here, aim).slice(0, steps).at(-1) ?? here;
    for (let j = e; j < 3; j++) g.places[j][w] = to;
    report(
      "Movement",
      name + (here === to ? " stayed in " : " entered ") + rooms[to],
      dest !== undefined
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
  for (let r = 0; r < 12; r++) {
    const cards = roomCards(g, r);
    report(
      "Room dice",
      rooms[r],
      cards.length
        ? cards.map((x) => label(x.id)).join(" · ")
        : "No loose objects.",
      undefined,
      r,
      rolls[r],
    );
    for (const { id, who: w, skill: s } of cards) {
      const k = base(id),
        title = label(id);
      if (
        w >= 0 &&
        (k.startsWith("lesson") || k === "kit" || k === "notebook")
      ) {
        const teach = k.startsWith("lesson"),
          skill = teach ? +k[6] : s,
          now = level(g, w, skill);
        const n = check(w, r, "study"),
          threshold = odds(g, w, r, "study");
        const already = acted.has(w);
        const reason =
          already && (!effect(g, "spark", w) || !teach)
            ? "Already worked this turn."
            : n < threshold
              ? "Needed " + threshold + "+."
              : teach && now !== +k[7] - 1
                ? "Requires level " + (+k[7] - 1) + "."
                : !teach && (!now || now >= 3)
                  ? "Publishing requires level I or II."
                  : !teach && !hasSpace(g, w)
                    ? "Inventory full."
                    : "";
        if (reason) {
          report("Study", names[w] + " missed " + title, reason, w, r, n);
          returned.push(title);
        } else {
          acted.add(w);
          g.contributors.push(w);
          if (teach) {
            const tutor = effect(g, "tutor", w),
              next = Math.min(3, now + 1 + Number(!!tutor));
            if (tutor) {
              g.effects = g.effects.filter((x) => x !== tutor);
              recycle(g, tutor.id);
            }
            for (let l = now + 1; l <= next; l++)
              g.lessons.push({
                id: [w, t, skill, l].join("-"),
                era: e,
                who: w,
                room: r,
                turn: t,
                skill,
                level: l,
              });
            report(
              "Study",
              names[w] +
                " learned " +
                skills[skill] +
                " " +
                ["", "I", "II", "III"][next],
              threshold === 1
                ? "Guaranteed here. Knowledge stays when the room clears."
                : "Needed " + threshold + "+. Learning travels forward.",
              w,
              r,
              n,
              id,
            );
          } else {
            const book = "lesson" + skill + (now + 1) + ":book:" + w + ":" + t;
            gain(
              w,
              book,
              g.lessons
                .filter((l) => l.era <= e && l.who === w && l.skill === skill)
                .map((l) => l.id),
            );
            cleared.add(id);
            report(
              "Publication",
              names[w] + " wrote " + label(book),
              "Collect in the " + rooms[homes[w]] + " in the Future.",
              w,
              r,
              n,
              book,
            );
          }
        }
        recycle(g, id);
        continue;
      }
      const candidates = names
        .map((_, i) => {
          const roll = check(i, r, "claim"),
            need = odds(g, i, r);
          return {
            i,
            roll,
            need,
            bid:
              interest(g, i, k) +
              (w === i ? 5 : 0) +
              (effect(g, "curious", i, r) ? 7 : 0) +
              (homes[i] === r ? 1 : 0),
          };
        })
        .filter(
          (c) =>
            c.bid && c.roll >= c.need && !claimed.has(c.i) && hasSpace(g, c.i),
        )
        .sort((a, b) => b.bid - a.bid || a.i - b.i);
      const winner = candidates[0];
      if (!winner) {
        if (w >= 0)
          report(
            "Missed claim",
            names[w] + " missed " + title,
            !hasSpace(g, w)
              ? "Inventory full."
              : claimed.has(w)
                ? "Already claimed an object this phase."
                : rooms[r] + " needed " + odds(g, w, r) + "+.",
            w,
            r,
            rolls[r],
            id,
          );
        returned.push(title);
        recycle(g, id);
        continue;
      }
      const { i, roll, need } = winner;
      claimed.add(i);
      const wearable = plans.some((p) => p.wear && p.id === k);
      const worn = wearable && !g.items.some((x) => x.who === i && x.worn);
      gain(i, id, [], g.quality[id] ?? 4, worn);
      report(
        "Claim",
        names[i] + " claimed " + title,
        rooms[r] +
          " · " +
          (need === 1 ? "guaranteed" : need + "+ needed") +
          ". " +
          (i === w
            ? "Your nomination counted. "
            : "Their interests drew them here. ") +
          (candidates.length > 1
            ? "Also eligible: " +
              candidates
                .slice(1)
                .map((c) => names[c.i])
                .join(", ") +
              "."
            : ""),
        i,
        r,
        roll,
        id,
      );
    }
  }
  for (const p of [...g.projects]) {
    const w = p.who,
      r = p.room;
    if (p.era > e || acted.has(w)) continue;
    const plan = plans[p.plan];
    const { tool, material, learned } = needs(g, p.plan, w);
    const repair = items(g, w).find(
      (x) => base(x.id) === plan.id && x.quality < 4,
    );
    const spare = items(g, w).find(
      (x) =>
        !isMaterial(base(x.id)) && !isTool(base(x.id)) && source(x.id) !== -1,
    );
    if (!learned || !tool || (!material && !spare && !repair)) {
      report(
        "Project",
        names[w] + " needs more for " + plan.name,
        [
          !learned && skills[plan.skill] + " " + plan.level,
          !tool && label(plan.tool),
          !material && !spare && label(plan.material),
        ]
          .filter(Boolean)
          .join(" · "),
        w,
        r,
      );
      continue;
    }
    const n = check(w, r, "craft"),
      need = odds(g, w, r, "craft");
    if (n < need) {
      report(
        "Project",
        plan.name + " delayed",
        "Room check needed " + need + "+. The project stays assigned.",
        w,
        r,
        n,
      );
      continue;
    }
    const roll = die(g.seed, t, 45 + w),
      q = Math.min(
        6,
        roll + Number(ability(g, "engineer")) + Number(!!effect(g, "care", w)),
      );
    if (q === 1) {
      report(
        "Craft",
        names[w] + " will retry " + plan.name,
        "Quality roll failed. Materials kept.",
        w,
        r,
        roll,
      );
      continue;
    }
    if (repair) {
      repair.quality = Math.max(4, q);
      g.projects = g.projects.filter((x) => x !== p);
      report(
        "Craft",
        names[w] + " repaired " + plan.name,
        quality(repair.quality) + " finish. No new material used.",
        w,
        r,
        roll,
        repair.id,
      );
      continue;
    }
    const spent = (material ?? spare)!;
    g.items = g.items.filter((x) => x !== spent);
    recycle(g, spent.id);
    if (plan.wear)
      g.items.filter((x) => x.who === w).forEach((x) => (x.worn = false));
    const deps = g.lessons
      .filter(
        (l) =>
          l.who === w &&
          l.skill === plan.skill &&
          l.level <= plan.level &&
          l.era <= e,
      )
      .map((l) => l.id);
    const id = plan.id + ":made:" + w + ":" + t;
    gain(w, id, [...deps, ...tool.requires, ...spent.requires], q, plan.wear);
    if (tool.who !== w) g.contributors.push(tool.who);
    g.projects = g.projects.filter((x) => x !== p);
    report(
      "Craft",
      names[w] + " made " + plan.name,
      quality(q) +
        " quality · " +
        label(spent.id) +
        " spent. " +
        label(tool.id) +
        " kept.",
      w,
      r,
      roll,
      id,
    );
  }
  names.forEach((name, w) => {
    const held = items(g, w),
      risk = held.filter((i) => !i.protected);
    if (!held.length) return;
    const roll = die(g.seed, t, 60 + w);
    if (roll <= (effect(g, "forget", w) ? 2 : 1) && risk.length) {
      const item = risk[Math.floor(random(g.seed, t, 79 + w) * risk.length)];
      g.items = g.items.filter((x) => x !== item);
      report(
        "Loss",
        name + " lost " + label(item.id),
        "Dropped in the " +
          rooms[places[w]] +
          ". Protect important items with a ribbon.",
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
  if (returned.length)
    report(
      "Cleanup",
      "Returned to supply",
      returned.join(", ") + ". Unclaimed cards leave every decade.",
    );
  g.effects = g.effects.filter((x) => {
    if (x.until <= t) {
      recycle(g, x.id);
      return false;
    }
    return true;
  });
  g.table = [];
  g.unused += Math.max(0, 3 - g.used.length);
  g.history.push({
    scene,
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
