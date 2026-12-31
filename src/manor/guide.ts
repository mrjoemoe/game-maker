import { names, homes, rooms } from "./house";
import { goals, base, guides, label, lesson, innate } from "./catalog";
import {
  at,
  shuffle,
  perform,
  start,
  era,
  roomCards,
  outcome,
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
export function offer(seed: number): Deal[] {
  return shuffle(goals, seed, 951)
    .slice(0, 3)
    .map(({ id }) => ({ id, seed, guest: -1, steps: [] }));
}
export function actionMatches(a: Action, b: Action) {
  return (
    a.op === b.op &&
    JSON.stringify(a.discard ?? []) === JSON.stringify(b.discard ?? []) &&
    a.id === b.id &&
    a.room === b.room &&
    a.who === b.who &&
    a.extra === b.extra &&
    JSON.stringify(a.more ?? []) === JSON.stringify(b.more ?? [])
  );
}
function practice(id: number, seed: number): Deal | undefined {
  const g = start(id, seed),
    steps: Step[] = [];
  const goal = goals[id],
    w = goal.who,
    royal = w === 4,
    home = homes[w],
    author = royal ? 5 : w,
    desk = homes[author];
  const material = royal ? "paper" : goal.plan.ingredients[0],
    tool = royal ? lesson(2, 2) : goal.plan.tools[0],
    book = lesson(w, 3);
  const keep = [
    material,
    tool,
    book,
    "invite",
    ...(royal ? ["reed", "royalPaper"] : []),
  ];
  let ok = true;
  const act = (action: Action, title: string, why: string) => {
    if (!ok) return;
    steps.push({ action, title, why, turn: g.turn, from: at(g) });
    ok = perform(g, action);
  };
  const find = (key: string) => g.hand.find((x) => base(x) === key);
  const spare = () =>
    g.hand.find((x) => !keep.includes(base(x))) ??
    g.hand.find((x) => find(base(x)) !== x);
  function get(key: string) {
    if (find(key)) return;
    const extra = g.piles[era(g)].find((x) => base(x) === key),
      card = spare();
    if (!extra || !card) {
      ok = false;
      return;
    }
    act(
      { op: "redraw", id: card, extra },
      "Swap " + label(card) + " for " + label(key),
      "Spend one action to exchange a spare card. This decade supplies " +
        label(key) +
        ".",
    );
  }
  function walk(room: number) {
    if (room !== at(g))
      act(
        { op: "walk", room },
        "Walk to the " + rooms[room],
        "The gold YOU marker is your traveller. Each move covers up to three spaces.",
      );
  }
  const play = (k: string, why: string, who?: number) =>
    act({ op: "play", id: find(k), who }, "Place " + label(k), why);
  function end(why: string) {
    while (ok && g.hand.length > handLimit) {
      const card = spare();
      if (!card) {
        ok = false;
        break;
      }
      act(
        { op: "discard", id: card },
        "Discard " + label(card),
        "Keep seven cards at turn end. Discards cost no actions.",
      );
    }
    act({ op: "end" }, "End turn", why);
  }
  function collect(room: number, key: string) {
    const result = roomCards(g, room).find((x) => base(x.id) === key);
    if (!result) {
      ok = false;
      return;
    }
    walk(room);
    act(
      { op: "take", id: result.id },
      "Collect " + label(result.id),
      "Only cards in your hand will survive the rewind.",
    );
  }
  if (royal || innate[w][w] === 2) {
    get(material);
    end("Keep " + label(material) + " in your hand until it is needed.");
  } else {
    get("kit");
    walk(desk);
    play(
      "kit",
      names[w] +
        " starts with level I. The kit lets them write " +
        label(lesson(w, 2)) +
        ".",
    );
    end("Leave the new book in the room for its author to read next turn.");
  }
  if (royal) {
    get("reed");
    walk(desk);
    play("paper", "Henry knows Botany II and Carpentry I.");
    play("reed", "Henry makes Royal paper in the Conservatory.");
  } else {
    get("kit");
    walk(desk);
    play(
      "kit",
      innate[w][w] === 2
        ? names[w] +
            " already knows level II. A kit lets them write " +
            label(book) +
            "."
        : "The author claims both cards, reads the level II book and writes " +
            label(book) +
            " with the new kit.",
    );
  }
  end("Look in the favourite room for the new creation.");
  collect(desk, royal ? "royalPaper" : book);
  end(
    "Carry the creation back to the Past. Everyone returns to their starting skills.",
  );
  if (royal) {
    get("kit");
    walk(home);
    play(
      "kit",
      "Margaret starts with Diplomacy II, so she writes Diplomacy III.",
    );
    end("Collect the manual before the next resident phase.");
    collect(home, book);
    get("kit");
    walk(homes[2]);
    play(
      "kit",
      "Clara starts with Performance I. Let her write the level II book Margaret needs.",
    );
    end("Look for Performance II in the Ballroom.");
    collect(homes[2], tool);
  } else {
    get(material);
    end("Save the " + label(material) + " for the final cycle.");
    get(tool);
    end("Hold onto " + label(tool) + " for the final cycle.");
  }
  get("invite");
  end("Rewind again with the requirements in hand. Your five actions refill.");
  if (!ok) return;
  walk(home);
  play(book, "Teach " + names[w] + " directly to level III.");
  play(
    tool,
    royal
      ? "Margaret also needs Performance II."
      : "Leave the reusable tool with the book.",
  );
  play(
    royal ? "royalPaper" : material,
    "The favourite has first claim. Crafting is automatic.",
  );
  end("Check the result on the mat or in the favourite room.");
  walk(goal.room);
  play(
    "invite",
    "The invitation attracts " +
      names[w] +
      " here on a 2+. It is a different card from the Royal invitation.",
    w,
  );
  end("Leave any finished object on its tile for the next claim.");
  end("Check the final room and possession together after the last decade.");
  if (ok && outcome(g).win) return { id, seed, steps, guest: -1 };
}
export function playable(id: number, seed: number) {
  for (let i = 0; i < 2000; i++) {
    const d = practice(id, seed + i);
    if (d) return d;
  }
  throw Error("Missing practice route " + id);
}
export const guided = (i: number) => playable(guides[i].id, 416);
