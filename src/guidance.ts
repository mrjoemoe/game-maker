import { card, missions, rooms, names, homes, roman } from "./content";
import {
  burnt,
  era,
  goals,
  has,
  level,
  movementSteps,
  path,
  player,
  supplyHint,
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
  const projectRoom = projectSite(g);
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

const projectSite = (g: Game) =>
  g.mission === 1 ? 3 : g.mission === 2 ? 11 : 9;
const materials = (g: Game) =>
  g.mission === 1 ? ["lens"] : g.mission === 2 ? ["seed"] : ["loom", "silk"];
const targetRank = (g: Game) => (g.mission === 1 ? 2 : 3);

export function blockedProject(g: Game, key?: string) {
  const site = projectSite(g);
  const room = g.placed.filter((x) => x.room === site);
  const missing = materials(g).filter((k) => !room.some((x) => x.key === k));
  if (
    !missing.length ||
    (key && !missing.includes(key)) ||
    room.length + missing.length <= 3
  )
    return;
  const kit = room.find((x) => x.key === "notes");
  if (kit && g.protected.includes("vol" + targetRank(g))) {
    const when = kit.era > era(g) ? " in the Present" : "";
    return (
      "Take the writing kit from the " +
      rooms[site] +
      when +
      " to make space for " +
      missing.map((k) => card(k, g.mission).name).join(" and ") +
      ". Your book is protected."
    );
  }
  return (
    "The " +
    rooms[site] +
    " needs " +
    (room.length + missing.length - 3) +
    " more free slot" +
    (room.length + missing.length === 4 ? "" : "s") +
    ". Keep the lessons in place and move other items."
  );
}

export function retryTip(g: Game) {
  const m = missions[g.mission];
  const rank = level(g, m.author, 2);
  if (!rank)
    return (
      "Start with the " +
      m.skill +
      " primer in the " +
      rooms[homes[m.author]] +
      " on turn 1. " +
      names[m.author] +
      " always learns there."
    );
  if (rank < targetRank(g))
    return (
      "Use the writing kit in the Present, then bring " +
      card("vol" + (rank + 1), g.mission).name +
      " back from the Future. Each lesson needs its own turn."
    );
  if (g.mission === 1 && burnt(g, 2))
    return "Collect Practical Optics before removing the flame, or protect the Library with a fireguard.";
  const project = g.mission === 1 ? "cold" : g.mission === 2 ? "rose" : "dress";
  if (!has(g, project, 2))
    return (
      blockedProject(g) ||
      "Place " +
        materials(g)
          .map((k) => card(k, g.mission).name)
          .join(" and ") +
        " in the " +
        rooms[projectSite(g)] +
        ". Finish the last lesson a turn before crafting."
    );
  if (g.mission === 3 && !has(g, "bell", 2))
    return "Save two actions in the Grand Hall to repair the bell.";
  return (
    "Send the invitation by turn 7 so everyone has time to reach the " +
    rooms[m.target] +
    "."
  );
}

export function reminder(g: Game) {
  const m = missions[g.mission],
    p = player(g);
  if (g.done) return;
  if (g.turn === 9 && goals(g).every(Boolean) && (g.invited || g.mission === 1))
    return "All goals met. End the turn to check the final Future.";
  if (g.turn === 9 || g.ap === 0) return;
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
    p.hand.includes("vol" + targetRank(g)) &&
    kit.room === homes[m.author]
  ) {
    return (
      "Take the writing kit from the " +
      rooms[kit.room] +
      " to free a slot for the Past."
    );
  }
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
  const invite =
    !g.invited && p.hand.includes("invite") && g.mission !== 1
      ? "Send the invitation so your guests start walking."
      : "";
  if (goals(g, 2).every(Boolean)) {
    if (g.mission === 1)
      return "The Future Library is safe and the lens is finished. Keep the lessons and the lens in place. Bank your remaining actions.";
    if (invite)
      return "Send the invitation to keep guests at the celebration through the final roll.";
    return "Your Future goals are met. Keep the project in place and check that guests will stay at the celebration.";
  }
  const target = targetRank(g);
  // Use the most advanced era as a lower bound. Future lessons might
  // already exist even when they have not yet happened in the current Past.
  const needed = target - level(g, m.author, 2) + 1;
  const remaining = 10 - g.turn;
  if (needed > remaining)
    return (
      "The remaining lessons and project need at least " +
      needed +
      " turns. You have " +
      remaining +
      " left. On a retry, " +
      retryTip(g).replace(/^./, (c) => c.toLowerCase())
    );
  const finalVolume = "vol" + target;
  if (g.turn >= 7 && !g.protected.includes(finalVolume))
    return (
      card(finalVolume, g.mission).name +
      " can only be collected on turn 9 now. Crafting needs another turn after the lesson. On a retry, bring the book back by turn 6."
    );
  if (g.turn === 9 && g.mission !== 1) {
    const steps = movementSteps(g, true);
    for (const i of m.invite) {
      const distance = path(g.locations[e][i], m.target).length;
      if (distance > steps)
        return (
          names[i] +
          " is " +
          distance +
          " doors from the " +
          rooms[m.target] +
          ". Even with an invitation only " +
          steps +
          " steps remain. Send it by turn 7 on your next attempt."
        );
    }
  }
  const tip = reminder(g);
  if (tip) return tip;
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
          plan.text +
          (rank === 2 && invite && plan.cost < g.ap ? " " + invite : "") +
          extra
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
        (rank === 2 && invite ? " " + invite : "")
      );
    }
    if (g.supply.includes(key)) return supplyHint(g, key);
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
  const blocked = blockedProject(g);
  if (blocked) return blocked;
  const away = materials(g).find((k) => g.supply.includes(k));
  if (away) return supplyHint(g, away);
  if (g.mission === 1)
    return "Place the crystal lens in the Observatory and keep the Library safe from the flame.";
  if (g.mission === 3 && !has(g, "bell", 2) && !g.boost.repair)
    return invite || "Repair the Grand Hall mechanism before midnight.";
  const project = g.mission === 2 ? "rose" : "dress";
  if (has(g, project, 2))
    return (
      invite ||
      "Check your guests’ locations. They move up to two doors per turn towards the " +
        rooms[m.target] +
        "."
    );
  const r = projectSite(g);
  const missing = materials(g).filter(
    (k) => !g.placed.some((x) => x.key === k && x.era <= e),
  );
  const ready = threshold(g, r, m.author) === 1;
  const cost = path(p.room, r).length + missing.length + (invite ? 1 : 0);
  if (cost > g.ap)
    return (
      invite ||
      "You need " +
        cost +
        " actions to reach the " +
        rooms[r] +
        " and finish setting up. Move closer or undo an action."
    );
  const extra = ready
    ? "The room check is guaranteed."
    : cost + 2 <= g.ap
      ? "Prepare " + who + " in the " + rooms[r] + " to guarantee the check."
      : g.turn < 9
        ? "If the roll misses, prepare " + who + " here next turn."
        : "You may need to undo a move for a guaranteed check.";
  return (
    (invite ? invite + " " : "") +
    (missing.length
      ? "Place " +
        missing.map((k) => card(k, g.mission).name).join(" and ") +
        " in the " +
        rooms[r] +
        ". "
      : "The project is ready. ") +
    extra
  );
}
