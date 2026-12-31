import { names, homes, rooms, eras } from "./house";
import {
  goals,
  base,
  guides,
  label,
  lesson,
  innate,
  planFor,
  source,
} from "./catalog";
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
    part = planFor(goal.plan.ingredients[0]),
    author = part
      ? innate.findIndex((row) => part.skills.every(([s, n]) => row[s] >= n))
      : w,
    desk = homes[author];
  const material = part?.ingredients[0] ?? goal.plan.ingredients[0],
    tool = royal ? lesson(2, 2) : goal.plan.tools[0],
    book = lesson(w, 3);
  const keep = [
    material,
    tool,
    book,
    "invite",
    ...(part ? [part.id, ...part.ingredients, ...part.tools] : []),
  ];
  let ok = true;
  const act = (action: Action, title: string, why: string) => {
    if (!ok) return;
    if (
      action.id &&
      source(action.id) >= 0 &&
      g.hand.some((x) => x !== action.id && base(x) === base(action.id!))
    )
      title += " · " + eras[source(action.id)] + " copy";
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
    if (ok && g.hand.length > handLimit) {
      const extras = g.hand
        .filter((x) => !keep.includes(base(x)) || find(base(x)) !== x)
        .slice(0, g.hand.length - handLimit);
      if (extras.length < g.hand.length - handLimit) {
        ok = false;
        return;
      }
      act(
        { op: "discard", id: extras[0], discard: extras.slice(1) },
        "Trim hand · Tap " + label(extras[0]),
        "Keep seven. Discard these spare cards together for free.",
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
  if (part || innate[w][w] === 2) {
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
  if (part) {
    const other = [...part.ingredients, ...part.tools][1];
    get(other);
    walk(desk);
    play(
      material,
      names[author] + " already has the skills to make " + part.name + ".",
    );
    play(
      other,
      "These supplies let " +
        names[author] +
        " make " +
        part.name +
        " in the " +
        rooms[desk] +
        ".",
    );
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
  collect(desk, part?.id ?? book);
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
  } else if (part) {
    get("kit");
    walk(home);
    play(
      "kit",
      names[w] + " will write the next " + label(lesson(w, 1)) + " volume.",
    );
    end(
      innate[w][w] === 2
        ? "Collect the master volume."
        : "Leave volume II so the author can read it before writing again.",
    );
    if (innate[w][w] === 2) {
      collect(home, book);
      get(tool);
    } else {
      get("kit");
      play(
        "kit",
        "The author can read volume II and write volume III in the same phase.",
      );
    }
    end(
      "Your skill book, crafted part and tool must all reach the last cycle.",
    );
    if (innate[w][w] === 1) {
      collect(home, book);
      if (!find(tool) && !find("invite")) {
        const pairs = [tool, "invite"].map((k, i) => ({
          id: g.hand.filter((c) => !keep.includes(base(c)))[i],
          extra: g.piles[era(g)].find((x) => base(x) === k)!,
        }));
        if (pairs.some((x) => !x.id || !x.extra)) return;
        act(
          { op: "redraw", ...pairs[0], more: [pairs[1]] },
          "Exchange two spare cards",
          "Collect both " +
            label(tool) +
            " and a Formal invitation for one action.",
        );
      } else get(tool);
    }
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
    part?.id ?? material,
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
