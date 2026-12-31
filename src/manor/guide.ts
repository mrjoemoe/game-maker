import { names, rooms, homes } from "../content";
import { path, die } from "../game";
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
  roomCards,
  odds,
  contenders,
  type Game,
  handLimit,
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
function neutralRoom(g: Game, turn: 5 | 7) {
  const { who: w, room: dest } = goals[g.goalId],
    home = homes[w];
  const nearby =
    turn === 5
      ? rooms
          .map((_, i) => i)
          .filter((r) => path(r, dest).length <= 2 && path(r, home).length <= 3)
      : neighbors(home);
  return nearby
    .filter((r) => !homes.includes(r))
    .sort((a, b) => odds(g, w, a) - odds(g, w, b))[0];
}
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
  function play(key: string, why: string, who?: number, extra?: string) {
    const card = g.hand.find((i) => base(i) === key);
    if (!card) {
      ok = false;
      return;
    }
    doIt(
      { op: "play", id: card, who, extra },
      "Play " + label(key) + (who !== undefined ? " · " + names[who] : ""),
      why,
    );
  }
  function end(why: string) {
    while (ok && g.hand.length > handLimit) {
      const spare =
        g.hand.find(
          (x) =>
            !x.includes(":book:") &&
            ![plan.material, plan.tool, "ribbon", "invite", "kit"].some(
              (k) => base(x) === k,
            ),
        ) ??
        g.hand.find(
          (x) =>
            base(x) === "kit" ||
            g.hand.filter((i) => base(i) === base(x)).length > 1,
        );
      if (!spare) {
        ok = false;
        return;
      }
      doIt(
        { op: "discard", id: spare },
        "Discard " + label(spare),
        "You can draw past seven. Return a spare card without spending a play before ending the turn.",
      );
    }
    doIt({ op: "end" }, "End turn", why);
  }
  function read(n: number) {
    walk(
      home,
      "The star marks " +
        name +
        "’s favourite room. Its owner takes priority, even from a distance.",
    );
    play(
      "lesson" + w + n,
      "Leave the book for anyone to find. " +
        name +
        " has room and first claim here.",
    );
  }
  function write() {
    play(
      "kit",
      "A writing kit plus a skill at I or II lets a resident write the next volume automatically.",
    );
    end("Look for the manual left in the " + rooms[home] + " after cleanup.");
  }
  function collect(n: number) {
    walk(home, "Visit the author’s favourite room to collect the new manual.");
    const book = publications(g).find((x) => base(x.id) === "lesson" + w + n);
    if (!book) {
      ok = false;
      return;
    }
    doIt(
      { op: "take", id: book.id },
      "Collect " + label(book.id),
      "Tap the room with your hourglass. Only your hand can carry this discovery into the Past.",
    );
  }
  function inviteResident(target: number) {
    walk(
      dest,
      "An invitation influences movement towards the room where you play it.",
    );
    play(
      "invite",
      "On a 2+ the guest follows the invitation. Arrival matters in the final Future.",
      target,
    );
  }
  read(1);
  end(
    "Compare the six claim checks. Watch " + name + " learn " + subject + " I.",
  );
  write();
  if (!ok) return;
  collect(2);
  if (!road.length) inviteResident(w);
  end("Keep the manual in your hand for the jump back.");
  read(2);
  if (road.length && road.length <= 3) inviteResident(w);
  if (road.length > 3)
    walk(road[2], "Get within one door of the final room for your next turn.");
  if (
    guest >= 0 &&
    plan.level === 2 &&
    g.hand.some((x) => base(x) === "lesson" + guest + "1")
  ) {
    walk(
      homes[guest],
      "Make the spare primer count toward the teamwork bonus.",
    );
    play(
      "lesson" + guest + "1",
      "Leave the primer in " +
        names[guest] +
        "’s favourite room to help a third resident take part.",
    );
  }
  end("Check the resident mat for " + subject + " II.");
  if (!ok) return;
  if (plan.level === 3) {
    if (road.length > 3) {
      inviteResident(w);
      const side = neutralRoom(g, 5);
      walk(
        side,
        "Use a neutral room with no favourite. Initiative breaks a tie.",
      );
    } else walk(home, "A second writing kit can unlock the master edition.");
    write();
    if (!ok) return;
    collect(3);
  } else {
    const other = g.hand.find(
      (x) => x.startsWith("lesson") && base(x).endsWith("1"),
    );
    if (!other) return;
    const friend = +other[6];
    walk(
      homes[friend],
      "This recipe needs only level II. Help a neighbour earn the teamwork bonus.",
    );
    play(base(other), "Leave this primer at a different favourite room.");
    end("Watch another resident win the book and learn.");
    walk(home, "Return in time for the final cycle.");
  }
  if (guest >= 0) {
    inviteResident(guest);
    walk(home, "Return to the supplies before the next cycle.");
  }
  end(
    "Preserve your ingredients. The next Past is your last chance to change the earliest decade.",
  );
  if (!ok) return;
  if (plan.level === 3) {
    read(3);
    const neutral = neutralRoom(g, 7);
    walk(
      neutral,
      "No favourite here. Check the turn order and thresholds before placing the material.",
    );
  }
  play(
    plan.material,
    "The room die determines who qualifies. The earliest eligible resident gets the material.",
  );
  end(
    "Check the winner and the retention roll. A resident can claim more than once in this phase.",
  );
  if (!ok || !items(g, w).some((x) => base(x.id) === plan.material)) return;
  walk(home, "Place the tool where " + name + " has priority.");
  play(
    plan.tool,
    "The handbook lists the ingredients. Residents make things themselves after cleanup.",
  );
  end(
    plan.destination === null
      ? "Watch the maker keep the finished item."
      : "Look for the new object in the " +
          rooms[plan.destination!] +
          ". It will be available next turn.",
  );
  if (!ok) return;
  if (plan.destination !== null) {
    if (!roomCards(g, plan.destination).some((x) => base(x.id) === plan.id))
      return;
    walk(
      plan.destination,
      "Inspect the finished object here. Leave it for the next claim roll.",
    );
  } else {
    const item = items(g, w).find((x) => base(x.id) === plan.id);
    if (!item) return;
    if (path(at(g), dest).length <= 3)
      walk(dest, "Check the destination before the final phase.");
    play(
      "ribbon",
      "Protect the finished object from the last retention roll.",
      w,
      item.id,
    );
  }
  end(
    "The last roll decides possession. Check location and object together in the final Future.",
  );
  if (ok && outcome(g).win) return { id, seed, guest, steps };
}
export function playable(id: number, seed: number, guest = -1): Deal {
  // The guide uses neutral rooms before it plays any claim modifiers. Avoid replaying
  // every event of a candidate that already loses one of those mandatory contests.
  const preview = start(id, seed, guest);
  const { who, room, plan } = goals[id];
  const checks: { turn: number; place: number; key: string }[] = [];
  if (plan.level === 3) {
    if (path(homes[who], room).length > 3)
      checks.push({ turn: 5, place: neutralRoom(preview, 5), key: "kit" });
    checks.push({
      turn: 7,
      place: neutralRoom(preview, 7),
      key: plan.material,
    });
  }
  for (let i = 0; i < 4000; i++) {
    preview.seed = seed + i;
    if (
      checks.some(({ turn, place, key }) => {
        preview.turn = turn;
        return (
          contenders(preview, place, key, die(preview.seed, turn, place)).winner
            ?.w !== who
        );
      })
    )
      continue;
    const deal = route(id, seed + i, guest);
    if (deal) return deal;
  }
  // A particularly unlucky starting seed can exhaust the search budget. Every
  // standard goal has a verified deal in the practice range.
  if (seed !== 416) return playable(id, 416, guest);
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
    a.extra === b.extra
  );
}
export function guided(i: number) {
  return playable([0, 9, 41, 11][i], 416, [-1, -1, 4, 2][i]);
}
