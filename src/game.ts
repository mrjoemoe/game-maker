import {
  affinity,
  eras,
  card,
  cards,
  events,
  homes,
  missions,
  names,
  rooms,
  roman,
  searches,
} from "./content";
type Player = { room: number; hand: string[] };
type Placement = { key: string; room: number; era: number; turn: number };
type Fact = {
  id: string;
  turn: number;
  room: number;
  era: number;
  requires: string[];
  text: string;
};
export type Log = {
  board: Omit<Game, "logs">;
  turn: number;
  rolls: number[];
  lines: string[][];
  before: number[];
  after: number[];
  levels: number[];
  result: number[];
  event: string;
  actions: string[];
  checks: number[][];
};
export type Game = {
  seed: number;
  mission: number;
  turn: number;
  ap: number;
  done: boolean;
  unused: number;
  players: Player[];
  active: number;
  locations: number[][];
  placed: Placement[];
  facts: Fact[];
  protected: string[];
  published: Placement[];
  invited: boolean;
  boost: Record<string, number>;
  logs: Log[];
  supply: string[];
  spent: string[];
  actions: string[];
};
export const era = (g: Game) => (g.turn - 1) % 3;
export const player = (g: Game) => g.players[g.active];
export function random(seed: number, t: number, r: number) {
  let h = seed ^ Math.imul(t, 0x45d9f3b) ^ Math.imul(r, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const die = (s: number, t: number, r: number) =>
  1 + Math.floor(random(s, t, r) * 6);
export function start(mission = 0, seed = 1): Game {
  const supply = Object.keys(cards)
    .filter(
      (k) => cards[k].power || ["watch", "echo", "shield", "blank"].includes(k),
    )
    .filter((k) => !missions[mission].hand.includes(k));
  for (let i = supply.length - 1; i; i--) {
    const j = Math.floor(random(seed, 0, i) * (i + 1));
    [supply[i], supply[j]] = [supply[j], supply[i]];
  }
  const placed =
    mission === 1
      ? [{ key: "fire", room: 3, era: 0, turn: 0 }]
      : mission === 3
        ? [{ key: "gears", room: 5, era: 0, turn: 0 }]
        : [];
  return {
    mission,
    seed,
    turn: 1,
    ap: 4,
    unused: 0,
    done: false,
    players: [{ room: 5, hand: [...missions[mission].hand] }],
    active: 0,
    locations: [0, 1, 2].map(() => [0, 3, 6, 9, 1, 7]),
    placed,
    supply,
    spent: [],
    logs: [],
    boost: {},
    protected: [],
    published: [],
    facts: [],
    invited: false,
    actions: [],
  };
}
export function path(a: number, b: number) {
  const route: number[] = [];
  while (a % 4 !== b % 4) {
    a += Math.sign((b % 4) - (a % 4));
    route.push(a);
  }
  while (a !== b) {
    a += 4 * Math.sign(b - a);
    route.push(a);
  }
  return route;
}
export const has = (g: Game, id: string, e = era(g)) =>
  g.facts.some((f) => f.id === id && f.era <= e);
export function level(g: Game, who: number, e = era(g)) {
  return [1, 2, 3].filter((n) => has(g, "skill" + who + n, e)).length;
}
export const items = (g: Game, r: number, e = era(g)) =>
  [...g.placed, ...g.published]
    .filter((p) => p.room === r && p.era <= e)
    .map((p) => p.key);
export function reservations(g: Game, r: number, e = era(g)) {
  return g.placed
    .filter((x) => x.room === r && x.era > e)
    .map((x) => card(x.key, g.mission).name + " (" + eras[x.era] + ")");
}
export function eventId(g: Game, t = g.turn) {
  return t % 3 === 0 ? die(g.seed, t, 87) - 1 : -1;
}
export const burnt = (g: Game, e = era(g)) =>
  e > 0 &&
  items(g, 3, e).includes("fire") &&
  !items(g, 4, e).includes("shield");
export function threshold(g: Game, r: number, i: number, e = era(g)) {
  const active = e === era(g),
    event = active ? eventId(g) : -1;
  if (homes[i] === r || (event === 5 && r === 4)) return 1;
  const power = items(g, r, e).reduce((v, k) => {
    const c = cards[k];
    return v + (c.who === undefined || c.who === i ? c.power || 0 : 0);
  }, 0);
  const weather = event === 0 ? 1 : event === 1 && [7, 11].includes(r) ? -1 : 0;
  return Math.max(
    1,
    Math.min(
      6,
      affinity[r][i] -
        power -
        weather -
        (active ? g.boost[r + "-" + i] || 0 : 0),
    ),
  );
}
export function goals(g: Game, e = era(g)) {
  const loc = g.locations[e];
  switch (g.mission) {
    case 1:
      return [level(g, 1, e) >= 2, has(g, "cold", e), !burnt(g, e)];
    case 2:
      return [
        level(g, 5, e) === 3,
        has(g, "rose", e),
        loc[5] === 6 && loc[4] === 6,
      ];
    case 3:
      return [
        loc[0] === 2 && has(g, "dress", e),
        has(g, "bell", e),
        loc[2] === 2,
      ];
    default:
      return [level(g, 0, e) === 3, has(g, "dress", e), loc[0] === 2];
  }
}
export const bonuses = (g: Game) =>
  [
    [
      "Teach three residents",
      names.filter((_, i) => level(g, i, 2) > 0).length >= 3,
    ],
    ["Save six actions", g.unused >= 6],
    [
      "Win without preparation",
      !g.logs.some((l) => l.actions.some((a) => a.startsWith("Prepare"))) &&
        goals(g).every(Boolean),
    ],
  ] as const;
export const score = (g: Game) =>
  g.done
    ? (goals(g).every(Boolean) ? 100 : 0) +
      20 * bonuses(g).filter((b) => b[1]).length +
      g.unused
    : 0;

// Facts refer to an intervention or a previous fact. Rewriting removes only
// the unsupported descendants. A time-carried publication has its own identity.
function erase(g: Game, k: string) {
  const gone = new Set([k]);
  let size = 0;
  while (gone.size !== size) {
    size = gone.size;
    for (const f of g.facts)
      if (f.requires.some((d) => gone.has(d))) gone.add(f.id);
  }
  g.facts = g.facts.filter((f) => !gone.has(f.id));
  g.published = g.published.filter((p) => !gone.has("print" + p.key));
}
export type Option = {
  id: string;
  label: string;
  cost: number;
  reason: string;
  detail: string;
};
export function supplyHint(g: Game, key: string) {
  const position = g.supply.indexOf(key);
  if (position < 0) return "";
  const name = card(key, g.mission).name;
  if (position >= 4)
    return name + " is in the Courtyard deck. Collect supplies to reveal it.";
  return (
    name +
    " is in the Courtyard. " +
    (player(g).hand.length >= 5
      ? "Free a hand slot before collecting it."
      : "Collect it for one action.")
  );
}
export function options(g: Game): Option[] {
  if (g.done) return [];
  const p = player(g),
    r = p.room,
    e = era(g),
    m = missions[g.mission],
    local = items(g, r);
  const out: Option[] = [];
  const add = (
    id: string,
    label: string,
    cost: number,
    detail: string,
    block = "",
  ) =>
    out.push({
      id,
      label,
      cost,
      detail,
      reason: block || (cost > g.ap ? "Needs " + cost + " actions." : ""),
    });
  rooms.forEach((name, i) => {
    if (i !== r) {
      const steps = path(r, i);
      add(
        "go:" + i,
        "Walk to " + name,
        steps.length,
        steps.map((n) => rooms[n]).join(" → "),
      );
    }
  });
  const full =
    p.hand.length >= 5 ? "Your hand is full. Place a card first." : "";
  const owned = (k: string) =>
    p.hand.includes(k) ||
    g.placed.some((x) => x.key === k) ||
    g.spent.includes(k);
  for (const k of p.hand) {
    const c = card(k, g.mission);
    if (k === "blank") continue;
    const special = ["invite", "watch", "echo"].includes(k);
    const site: Record<string, number> = {
      loom: 9,
      silk: 9,
      seed: 11,
      lens: 3,
      shield: 4,
      fire: 3,
      gears: 5,
    };
    const block =
      k === "notes" && e !== 1
        ? "Set up the writing kit in the Present."
        : k === "invite" && g.invited
          ? "Guests already invited."
          : site[k] !== undefined && site[k] !== r
            ? "Requires the " + rooms[site[k]] + "."
            : !special && g.placed.filter((x) => x.room === r).length >= 3
              ? "All three slots are full. " +
                (reservations(g, r).length
                  ? "Reserved for " + reservations(g, r).join(", ") + "."
                  : "Choose another room or retract a placement.")
              : "";
    add(
      "put:" + k,
      (special ? "Use " : "Place ") + c.name,
      k === "watch" ? 0 : 1,
      c.info,
      block,
    );
  }
  local.forEach((k) => {
    const book = g.published.some((x) => x.key === k);
    const send = full && !book;
    add(
      "take:" + k,
      (send ? "Send to Courtyard · " : "Take ") + card(k, g.mission).name,
      1,
      book
        ? "Carry this edition back through time."
        : "Retract the placement and its historical effects." +
            (send ? " Hand full. Retrieve it at the Courtyard." : ""),
      book ? full : "",
    );
  });
  const s = searches[r];
  if (!owned(s))
    add("search:" + s, "Search · " + cards[s].name, 1, cards[s].info, full);
  for (const k of g.supply.slice(0, 4))
    add(
      "buy:" + k,
      "Collect " + card(k, g.mission).name,
      1,
      card(k, g.mission).info,
      r !== 11 ? "Collect at the Courtyard." : full,
    );
  names.forEach((name, i) => {
    if (threshold(g, r, i) > 1) {
      add(
        "boost:" + i,
        "Help " + name,
        1,
        "Lower the required roll by one for this room this turn.",
      );
      add(
        "prep:" + i,
        "Prepare " + name,
        2,
        "Guarantee this room’s check this turn. Prerequisites still apply.",
      );
    }
  });
  if (local.includes("gears") && !has(g, "bell") && !g.boost.repair)
    add(
      "repair",
      "Repair mechanism",
      2,
      "Edmund will finish the bell in the Grand Hall.",
    );
  if (e === 2 && p.hand.includes("blank") && r === homes[m.author]) {
    const n = level(g, m.author) + 1;
    if (n === 2 || n === 3)
      add(
        "copy:vol" + n,
        "Transcribe " + m.skill + " " + roman[n],
        2,
        "Replace your notebook with a protected edition.",
        supplyHint(g, "vol" + n) ||
          (owned("vol" + n)
            ? "Already collected."
            : g.mission === 1 && !local.includes("fire")
              ? "Requires the volatile flame."
              : ""),
      );
  }
  return out;
}
export function act(old: Game, id: string): Game {
  const op = options(old).find((o) => o.id === id);
  if (!op || op.reason) return old;
  const g = structuredClone(old),
    p = player(g),
    r = p.room,
    e = era(g);
  const [kind, k] = id.split(":");
  g.ap -= op.cost;
  g.actions.push(op.label + " · " + rooms[r]);
  const remove = (key: string) => p.hand.splice(p.hand.indexOf(key), 1);
  const spend = (key: string) => {
    remove(key);
    g.spent.push(key);
  };
  if (kind === "go") p.room = Number(k);
  if (kind === "put") {
    if (k === "invite") {
      spend(k);
      g.invited = true;
    } else if (k === "watch") {
      spend(k);
      g.ap++;
    } else if (k === "echo") {
      spend(k);
      g.boost["echo" + r] = 1;
    } else {
      remove(k);
      g.placed.push({ key: k, room: r, era: e, turn: g.turn });
    }
  }
  if (kind === "take" || kind === "copy") {
    if (kind === "copy") spend("blank");
    if (g.published.some((x) => x.key === k) || kind === "copy") {
      g.published = g.published.filter((x) => x.key !== k);
      if (!g.protected.includes(k)) g.protected.push(k);
    } else {
      g.placed = g.placed.filter((x) => x.key !== k);
      erase(g, k);
    }
    if (p.hand.length === 5) g.supply.unshift(k);
    else p.hand.push(k);
  }
  if (kind === "buy" || kind === "search") {
    p.hand.push(k);
    g.supply = g.supply.filter((x) => x !== k);
  }
  if (kind === "prep" || kind === "boost") {
    const a = r + "-" + k;
    g.boost[a] = (g.boost[a] || 0) + (kind === "prep" ? 6 : 1);
  }
  if (kind === "repair") {
    g.boost.repair = 1;
    g.boost["5-1"] = 6;
  }
  return g;
}

export function destination(g: Game, i: number) {
  const m = missions[g.mission];
  if (g.invited && m.invite.includes(i)) return m.target;
  if (eventId(g) === 3) return 10;
  return g.placed.find((x) => x.era <= era(g) && cards[x.key].who === i)?.room;
}
export const movementSteps = (g: Game, invited: boolean) =>
  (invited ? 2 : 1) + (eventId(g) === 4 ? 1 : 0);
function wander(g: Game, i: number, r: number) {
  const target = destination(g, i),
    steps = movementSteps(
      g,
      g.invited && missions[g.mission].invite.includes(i),
    );
  if (target !== undefined) return path(r, target).slice(0, steps).at(-1) ?? r;
  for (let j = 0; j < steps; j++) {
    const choices = rooms.flatMap((_, a) =>
      path(r, a).length <= 1
        ? Array(a === homes[i] ? 12 : 7 - affinity[a][i]).fill(a)
        : [],
    );
    r =
      choices[
        Math.floor(random(g.seed, g.turn, 30 + i + j * 10) * choices.length)
      ];
  }
  return r;
}
export function finish(old: Game): Game {
  if (old.done) return old;
  const g = structuredClone(old),
    m = missions[g.mission],
    a = m.author,
    e = era(g),
    t = g.turn;
  const before = g.locations[e],
    after = before.map((r, i) => wander(g, i, r));
  const levels = names.map((_, i) => level(old, i));
  const rolls = rooms.map((_, r) =>
    Math.max(
      die(g.seed, t, r),
      g.boost["echo" + r] ? die(g.seed, t, r + 100) : 0,
    ),
  );
  const checks = rooms.map((_, r) => names.map((_, i) => threshold(old, r, i)));
  const lines = rooms.map((): string[] => []);
  const pass = (r: number, i: number) => rolls[r] >= checks[r][i];
  for (let r = 0; r < 12; r++) {
    const here = items(old, r);
    const note = (text: string) => lines[r].push(text);
    function fact(id: string, requires: string[], text: string, from = e) {
      if (has(g, id, from)) return false;
      g.facts = g.facts.filter((f) => f.id !== id);
      g.facts.push({ id, requires, text, era: from, turn: t, room: r });
      note(text);
      return true;
    }
    if (burnt(old) && r === 4) {
      note("Fire closed the Library. Remove the flame or install a fireguard.");
      continue;
    }
    for (const key of here) {
      if (old.published.some((p) => p.key === key)) continue;
      const n = ["primer", "vol2", "vol3"].indexOf(key) + 1;
      if (!n) continue;
      names.forEach((name, i) => {
        if (levels[i] !== n - 1) return;
        if (!pass(r, i)) {
          note(name + " missed the lesson (" + checks[r][i] + "+).");
          return;
        }
        fact(
          "skill" + i + n,
          n === 1 ? [key] : [key, "skill" + i + (n - 1)],
          name + " learned " + m.skill + " " + roman[n] + ".",
        );
      });
    }
    if (here.includes("notes") && e === 1) {
      const n = levels[a] + 1,
        k = "vol" + n;
      if (n === 1) note("Research needs a lesson from an earlier turn.");
      else if (g.mission === 1 && !here.includes("fire"))
        note("Optical research needs the volatile flame.");
      else if (n <= 3 && !g.protected.includes(k)) {
        if (!pass(r, a)) note(names[a] + " missed the writing session.");
        else if (
          fact(
            "print" + k,
            [
              "notes",
              "skill" + a + (n - 1),
              ...(g.mission === 1 ? ["fire"] : []),
            ],
            names[a] +
              " wrote " +
              card(k, g.mission).name +
              ". Collect it here in the Future.",
            1,
          )
        ) {
          g.published.push({ key: k, room: r, era: 2, turn: t });
        }
      }
    }
    function craft(id: string, materials: string[], n: number, text: string) {
      if (!materials.every((k) => here.includes(k)) || has(old, id)) return;
      if (levels[a] < n)
        note("Need " + m.skill + " " + roman[n] + " before this turn.");
      else if (!pass(r, a))
        note(names[a] + " missed the project. Prepare a guaranteed check.");
      else fact(id, [...materials, "skill" + a + n], text);
    }
    if (r === 9)
      craft(
        "dress",
        ["loom", "silk"],
        3,
        "Alice sewed and put on the blue dress.",
      );
    if (r === 3) craft("cold", ["lens"], 2, "Edmund invented cold light.");
    if (r === 11) craft("rose", ["seed"], 3, "Henry grew the white rose.");
    if (r === 5 && here.includes("gears") && g.boost.repair)
      fact("bell", ["gears"], "Edmund restored the midnight bell.");
    if (r === m.target && m.invite.every((i) => after[i] === r)) {
      note(
        m.invite.map((i) => names[i]).join(" and ") +
          " arrived at the " +
          rooms[r] +
          ".",
      );
      if (g.mission === 2 && has(g, "rose"))
        note("Henry gave Margaret the white rose.");
      if (g.mission === 3 && has(g, "bell"))
        note("Clara danced to the sound of the restored bell.");
    }
  }
  g.locations[e] = after;
  if (e < 2) g.locations[e + 1] = [...after];
  const event = eventId(g);
  if (event === 2) g.supply.push(...g.supply.splice(0, 4));
  const { logs: _, ...board } = old;
  g.logs.push({
    board,
    turn: t,
    rolls,
    checks,
    lines,
    before,
    after,
    levels,
    result: names.map((_, i) => level(g, i)),
    event: events[event]?.[0] || "",
    actions: g.actions,
  });
  g.unused += Math.min(4, g.ap);
  g.boost = {};
  g.actions = [];
  if (t === 9) {
    g.done = true;
    g.ap = 0;
  } else {
    g.turn++;
    g.ap = 4;
  }
  return g;
}
