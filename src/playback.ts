import { type Game, type Log, era, finish } from "./game";
import { missions, names, roman, rooms } from "./content";

// Reconstruct just the visible frame from the recorded board. Never apply the
// reconstructed state to the session or use the current hand to replay history.
export function frame(current: Game, log: Log | undefined, step: number): Game {
  if (!log) return current;
  const base = { ...log.board, logs: current.logs };
  if (step < 0) return base;
  const resolved = finish({ ...log.board, logs: [] });
  const visible = (x: { turn: number; room: number }) =>
    x.turn !== log.turn || x.room <= step;
  const facts = resolved.facts.filter(visible);
  const ids = new Set(facts.map((f) => f.id));
  // Until a room is shown keep the older version of a newly advanced skill.
  for (const f of base.facts) if (!ids.has(f.id)) facts.push(f);
  const locations = base.locations.map((loc, i) =>
    i === era(base) || i === era(base) + 1 ? log.after : loc,
  );
  return {
    ...base,
    locations,
    facts,
    published: resolved.published.filter(visible),
  };
}
export function summary(log: Log) {
  const m = missions[log.board.mission];
  const highlights: string[] = [];
  const groups = new Map<number, string[]>();
  log.result.forEach((n, i) => {
    if (n <= log.levels[i]) return;
    const group = groups.get(n) ?? [];
    group.push(names[i]);
    groups.set(n, group);
  });
  for (const [n, people] of groups)
    highlights.push(
      people.join(", ") + " learned " + m.skill + " " + roman[n] + ".",
    );
  const other = log.lines.flat().filter((t) => !t.includes(" learned "));
  const misses = other.filter((t) => t.includes(" missed the lesson"));
  highlights.push(...other.filter((t) => !misses.includes(t)));
  if (misses.length) highlights.push(misses.length + " missed the lesson.");
  if (!highlights.length) {
    const moves = log.after.flatMap((r, i) =>
      log.before[i] === r ? [] : [names[i] + " → " + rooms[r]],
    );
    highlights.push(
      moves.length ? moves.join(" · ") : "Nobody moved or made a discovery.",
    );
  }
  return highlights.join(" ");
}
