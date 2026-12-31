import { base, label, lesson, planFor, source } from "./catalog";
import { homes, names, rooms } from "./house";
import { era, goal, outcome, handLimit, type Game } from "./rules";

export function handoff(g: Game) {
  const m = goal(g),
    made = (id: string) => base(id) === m.product;
  if (outcome(g).item) return;
  const drop = rooms[homes[m.who]];
  if (g.hand.some(made))
    return g.turn <= 6
      ? label(m.product) + " in hand · Keep through rewind."
      : label(m.product) +
          " in hand · Leave in the " +
          drop +
          " and add a ribbon before claims.";
  const other = g.items.find((c) => made(c.id));
  if (other)
    return (
      "Collect " +
      label(m.product) +
      " from " +
      names[other.who] +
      " in the " +
      rooms[g.places[era(g)][other.who]] +
      "."
    );
  const placed = g.table.find((c) => made(c.id));
  if (placed && placed.room !== homes[m.who])
    return (
      label(m.product) +
      " in the " +
      rooms[placed.room] +
      " · First claim is safer in the " +
      drop +
      "."
    );
}

// Suggestions are editable. Never move a card without a separate confirmation.
export function trimSuggestion(g: Game) {
  const m = goal(g),
    needed = new Set(["invite", "ribbon", "kit", "note", m.product]);
  const collect = (k: string) => {
    const plan = planFor(k);
    if (!plan) return;
    for (const key of [...plan.tools, ...plan.ingredients]) {
      needed.add(key);
      collect(key);
    }
    for (const [s, n] of plan.skills)
      for (let i = 1; i <= n; i++) needed.add(lesson(s, i));
  };
  collect(m.product);
  const value = (id: string) =>
    source(id) < 0 ? 100 + (g.quality[id] ?? 0) : needed.has(base(id)) ? 20 : 0;
  return g.hand
    .slice()
    .reverse()
    .sort((a, b) => value(a) - value(b))
    .slice(0, Math.max(0, g.hand.length - handLimit));
}
