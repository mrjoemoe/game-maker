import { card, missions, rooms, names, homes, roman } from "./content";
import {
  burnt,
  era,
  goals,
  has,
  level,
  path,
  player,
  threshold,
  type Game,
} from "./game";

// Include walking and preparing the room in the recommendation. A guaranteed
// check never compensates for a missing book, a full room or a closed Library.
export function lessonPlan(g: Game, key: string) {
  const n = ["primer", "vol2", "vol3"].indexOf(key) + 1;
  const m = missions[g.mission],
    p = player(g);
  if (!n || !p.hand.includes(key) || level(g, m.author) !== n - 1) return;
  const projectRoom = g.mission === 1 ? 3 : g.mission === 2 ? 11 : 9;
  const choices = rooms
    .flatMap((_, r) => {
      if (
        (r === 4 && burnt(g)) ||
        g.placed.filter((x) => x.room === r).length >= 3
      )
        return [];
      const help = Math.min(2, threshold(g, r, m.author) - 1);
      const walk = path(p.room, r).length;
      const cost = walk + help + 1;
      return cost <= g.ap ? [{ room: r, cost, help, walk }] : [];
    })
    .sort(
      (a, b) =>
        a.cost - b.cost ||
        path(a.room, projectRoom).length - path(b.room, projectRoom).length ||
        a.help - b.help,
    );
  const best = choices.find((x) => x.room === homes[m.author]) ?? choices[0];
  if (!best) return;
  const prepare =
    best.help === 0
      ? ""
      : best.help === 1
        ? " Choose Help " + names[m.author] + " (+1) there."
        : " Prepare " + names[m.author] + " there.";
  return {
    ...best,
    text:
      "Place " +
      card(key, g.mission).name +
      " in the " +
      rooms[best.room] +
      "." +
      prepare +
      " Guaranteed for " +
      best.cost +
      " action" +
      (best.cost === 1 ? "" : "s") +
      " including movement.",
  };
}

export function reminder(g: Game) {
  const m = missions[g.mission],
    p = player(g);
  if (g.done) return;
  const kit = g.placed.find((x) => x.key === "notes");
  const publication = g.published.find((x) => x.era <= era(g));
  if (publication)
    return (
      "Collect " +
      card(publication.key, g.mission).name +
      " in the " +
      rooms[publication.room] +
      " before leaving the Future."
    );
  if (
    era(g) === 2 &&
    kit &&
    p.hand.includes(m.skill === "Optics" ? "vol2" : "vol3") &&
    kit.room === homes[m.author]
  ) {
    return (
      "Take the writing kit from the " +
      rooms[kit.room] +
      " to free a slot for the Past."
    );
  }
  if (g.turn === 9 && goals(g).every(Boolean))
    return "All goals met. End the turn to check the final Future.";
  if (g.ap === 0) return;
  if (g.turn === 5 && kit && level(g, m.author) === 2 && g.mission !== 1)
    return (
      "Writing kit ready in the " +
      rooms[kit.room] +
      ". End the turn to resolve research."
    );
}

export function clue(g: Game) {
  const m = missions[g.mission],
    p = player(g),
    e = era(g),
    site = homes[m.author];
  const who = names[m.author],
    rank = level(g, m.author);
  if (g.done) return "Review the rolls in History, or try the same deal again.";
  if (!g.ap)
    return "End your turn to see the house respond, or undo your last action.";
  if (goals(g, 2).every(Boolean)) {
    if (g.mission === 1)
      return "The Future Library is safe and the lens is finished. Keep the lessons and the lens in place. Bank your remaining actions.";
    return "Your Future goals are met. Keep the project in place and check that guests will stay at the celebration.";
  }
  const tip = reminder(g);
  if (tip) return tip;
  const target = g.mission === 1 ? 2 : 3;
  const invite =
    !g.invited && p.hand.includes("invite") && g.mission !== 1
      ? " Send the invitation so your guests start walking."
      : "";
  if (g.mission === 1 && g.protected.includes("vol2") && burnt(g, 2)) {
    return "You have a protected copy. Take the volatile flame from the Observatory to save the Library.";
  }
  if (rank < target) {
    const key = ["primer", "vol2", "vol3"][rank];
    if (p.hand.includes(key)) {
      const plan = lessonPlan(g, key);
      const extra =
        g.mission === 3 && rank === 1 && !has(g, "bell")
          ? " Repair the mechanism in the Grand Hall when you have two actions there."
          : "";
      if (plan)
        return (
          plan.text + (rank === 2 && plan.cost < g.ap ? invite : "") + extra
        );
      return (
        "You cannot guarantee this lesson with your remaining actions. Check " +
        who +
        "’s odds in an open room or undo an action."
      );
    }
    const lesson = g.placed.find((x) => x.key === key);
    if (lesson) {
      if (lesson.era > e)
        return (
          "The next lesson is in the " +
          rooms[lesson.room] +
          " in a later era. Check the era previews."
        );
      const required = threshold(g, lesson.room, m.author);
      return (
        who +
        " can learn " +
        m.skill +
        " " +
        roman[rank + 1] +
        " in the " +
        rooms[lesson.room] +
        (required === 1
          ? " automatically when you end this turn."
          : " on " +
            required +
            "+. Help or prepare there to improve the odds.") +
        (rank === 2 ? invite : "")
      );
    }
    if (!rank)
      return "Find the primer in the Courtyard supplies or undo its removal.";
    if (e === 2) {
      if (p.hand.includes("blank"))
        return (
          "Visit the " +
          rooms[site] +
          " and open the blank notebook to transcribe the next level for two actions."
        );
      return (
        "No book is waiting. Check the Library for a blank notebook and transcribe in the " +
        rooms[site] +
        ", or retry research in the next Present."
      );
    }
    if (g.placed.some((x) => x.key === "notes"))
      return "The writing kit is in place. It resolves in the Present using the skill at the start of that resolution.";
    return (
      "Place the writing kit in the " +
      rooms[site] +
      " in the Present. " +
      who +
      " will write the next manual there."
    );
  }
  if (g.mission === 1)
    return "Place the crystal lens in the Observatory and keep the Library safe from the flame.";
  if (g.mission === 3 && !has(g, "bell", 2) && !g.boost.repair)
    return "Repair the Grand Hall mechanism before midnight." + invite;
  const project = g.mission === 2 ? "rose" : "dress";
  if (has(g, project, 2))
    return (
      invite.trim() ||
      "Check your guests’ locations. They move up to two doors per turn towards the " +
        rooms[m.target] +
        "."
    );
  const r = project === "rose" ? 11 : 9;
  const missing = (project === "rose" ? ["seed"] : ["loom", "silk"]).filter(
    (k) => !g.placed.some((x) => x.key === k && x.era <= e),
  );
  const ready = threshold(g, r, m.author) === 1;
  const cost = path(p.room, r).length + missing.length;
  const extra = ready
    ? "The room check is guaranteed."
    : cost + 2 <= g.ap
      ? "Prepare " + who + " in the " + rooms[r] + " to guarantee the check."
      : g.turn < 9
        ? "If the roll misses, prepare " + who + " here next turn."
        : "You may need to undo a move for a guaranteed check.";
  return (
    (missing.length
      ? "Place " +
        missing.map((k) => card(k, g.mission).name).join(" and ") +
        " in the " +
        rooms[r] +
        ". "
      : "The project is ready. ") +
    extra +
    invite
  );
}
