import { names, rooms, homes } from "../content";
import { path } from "../game";
import { base, label, goals, skills } from "./catalog";
import {
  at,
  perform,
  neighbors,
  outcome,
  shuffle,
  start,
  publications,
  items,
  type Action,
} from "./rules";
export type Step = {
  turn: number;
  action: Action;
  title: string;
  why: string;
  from: number;
};
export type Deal = { id: number; seed: number; guest: number; steps: Step[] };
export function route(id: number, seed: number, guest = -1): Deal | undefined {
  const g = start(id, seed, guest),
    steps: Step[] = [];
  const { who: w, room: dest, plan } = goals[id],
    home = homes[w],
    name = names[w],
    subject = skills[w],
    road = path(home, dest);
  let ok = true;
  function doIt(action: Action, title: string, why: string) {
    if (!ok) return;
    steps.push({ turn: g.turn, action, title, why, from: at(g) });
    ok = perform(g, action);
  }
  function walk(room: number, why: string) {
    if (at(g) !== room)
      doIt({ op: "walk", room }, "Walk to the " + rooms[room], why);
  }
  function play(key: string, why: string, who = w, extra?: string) {
    const card = g.hand.find((i) => base(i) === key);
    doIt(
      { op: "play", id: card, who, extra },
      "Play " + label(key) + " for " + names[who],
      why,
    );
  }
  function end(why: string) {
    doIt({ op: "end" }, "End turn", why);
  }
  function collect(n: number) {
    walk(
      home,
      "The author’s favourite room is the pickup point for new editions.",
    );
    const book = publications(g).find((x) => base(x.id) === "lesson" + w + n);
    const extra =
      g.hand.length < 5
        ? undefined
        : g.hand.find(
            (k) =>
              ![plan.material, plan.tool, "invite", "ribbon"].some(
                (x) => base(k) === x,
              ),
          );
    if (!book) {
      ok = false;
      return;
    }
    doIt(
      { op: "take", id: book.id, extra },
      "Collect " + label(book.id),
      "Bring this copy back in your hand." +
        (extra ? " Return " + label(extra) + " to make space." : ""),
    );
  }
  walk(
    home,
    name + " always succeeds at ordinary checks here, even from a distance.",
  );
  play(
    "lesson" + w + "1",
    "Start with level I. Only your chosen reader studies this lesson.",
  );
  end(
    "Watch " + name + " learn. The room clears, but knowledge travels forward.",
  );
  for (const n of [2, 3]) {
    if (n === 3 && plan.level === 2) {
      const other = g.hand.find((x) => x.startsWith("lesson"))!;
      const friend = +other[6];
      walk(
        homes[friend],
        "Use the spare time to help a third resident in their favourite room.",
      );
      play(
        base(other),
        "Complete the three-resident bonus without needing a second book.",
        friend,
      );
      if (guest >= 0)
        walk(
          path(at(g), home)[0],
          "Make the return trip easier before the gathering.",
        );
      end("The lesson stays in the Present and flows to the Future.");
      walk(home, "Return to prepare for the final cycle.");
      if (guest >= 0) {
        walk(dest, "Arrange the meeting in the final decade.");
        play("invite", "Bring the second guest to the celebration.", guest);
        walk(home, "Start the next cycle near the materials.");
      }
      end("Keep both the material and the invitation for the last cycle.");
      break;
    }
    if (w === 0)
      walk(
        8,
        "A writer can work anywhere. Alice has an 83% chance in the Study.",
      );
    play(
      "kit",
      "Publish a level " + n + " manual using " + name + "’s knowledge.",
    );
    end("Look for the book on " + name + "’s mat after the retention roll.");
    if (!ok) return;
    if (n === 2 && plan.level === 2) {
      const other = g.hand.find((x) => x.startsWith("lesson"))!;
      const friend = +other[6];
      walk(
        homes[friend],
        "This recipe only needs one book. Teach a neighbour for the bonus.",
      );
      play(
        base(other),
        "Clear a space for the book while involving another resident.",
        friend,
      );
    }
    collect(n);
    if (n === 3 && guest >= 0) {
      walk(dest, "Arrange the meeting in the final decade.");
      play("invite", "Bring a second guest to the celebration.", guest);
      walk(home, "Return to the lesson room before the next cycle.");
    }
    end("Only your hand crosses back into the Past. Keep the book.");
    if (!ok) return;
    walk(home, "The favourite room guarantees this lesson.");
    play(
      "lesson" + w + n,
      "Use the discovery early. " +
        name +
        " will reach " +
        subject +
        " " +
        ["", "I", "II", "III"][n] +
        ".",
    );
    if (n === 2) end("Look for the new level on the resident mat.");
  }
  const material =
    road.length > 1 ? road[0] : neighbors(home).find((r) => r !== dest)!;
  walk(material, "A different room gives you a fresh placement.");
  play(
    plan.material,
    "Nominate " + name + ". A successful room roll lets them take it remotely.",
  );
  if (road.length && road.length <= 3) {
    walk(dest, "The invitation needs to be placed at the destination.");
    play("invite", "Attract " + name + " here and keep them here.");
  } else if (road.length > 3)
    walk(road[2], "Get within one door of the destination.");
  end(
    "Check the material was claimed. Anything left on the board goes back in its deck.",
  );
  if (!ok) return;
  if (!road.length || road.length > 3) {
    walk(dest, "Invite " + name + " to the final gathering.");
    play("invite", "Guests keep walking towards their invitation.");
  }
  const tool =
    road.length > 1
      ? path(dest, home)[0]
      : neighbors(home).find((r) => r !== dest)!;
  walk(tool, "Leave the tool in a room within reach of the project.");
  play(
    plan.tool,
    "The tool can be claimed before crafting during the same phase.",
  );
  const site =
    road.length === 0
      ? neighbors(tool).find((r) => r !== home)!
      : road.length === 4
        ? path(tool, home)[0]
        : home;
  walk(site, "Assign the recipe from a separate room.");
  doIt(
    { op: "project", who: w, id: plan.id },
    "Assign " + plan.name + " to " + name,
    "Open Projects. The resident needs the skill, material and tool. Quality has a separate die.",
  );
  end("Watch the crafting roll and the possession check.");
  const item = items(g, w).find((i) => base(i.id) === plan.id);
  if (!ok || !item) return;
  if (path(at(g), dest).length <= 3)
    walk(dest, "Meet your guest where the final goal is checked.");
  play(
    "ribbon",
    "Protect " + label(item.id) + " from the last loss roll.",
    w,
    item.id,
  );
  end(
    "Only the final Future counts. Check possession and location after the last roll.",
  );
  if (ok && outcome(g).win) return { id, seed, guest, steps };
}
export function playable(id: number, seed: number, guest = -1) {
  for (let i = 0; i < 4000; i++) {
    const deal = route(id, seed + i, guest);
    if (deal) return deal;
  }
  throw new Error("No supported deal for " + goals[id].title);
}
export function offer(seed: number) {
  return shuffle([0, 1, 2, 3, 4, 5], seed, 951)
    .slice(0, 3)
    .map((w, i) =>
      playable(
        w * 8 + shuffle([0, 1, 2, 3, 4, 5, 6, 7], seed, 32 + i)[0],
        seed + i * 6000,
      ),
    );
}
export function actionMatches(a: Action, b: Action) {
  return (
    a.op === b.op &&
    a.id === b.id &&
    a.room === b.room &&
    a.who === b.who &&
    a.extra === b.extra &&
    (a.skill ?? a.who) === (b.skill ?? b.who)
  );
}
export function guided(i: number) {
  return playable([0, 9, 41, 11][i], 416, [-1, -1, 4, 2][i]);
}
