import { mean, median, report } from "./stats";
import { probe } from "./scenarios";
type Panel = {
  planning: (boolean | null)[];
  tasks: (boolean | null)[];
  predictions: { understood: boolean }[];
  adminTurns: number;
  ratings: Record<string, number>;
  again: boolean;
  durationSeconds: number | null;
  firstActionSeconds: number | null;
  lookupSeconds: number | null;
};
type Results = ReturnType<typeof report> & {
  dependence: number;
  recovery: { delta: number };
  interventions: Record<string, number>;
  unresolved?: number;
  lateUpper?: number;
};
const cap = (x: number) => Math.min(1, Math.max(0, x));
const less = (x: number, t: number) => cap(2 - x / t);
export function qualityReport(
  summary: Results | undefined,
  panel: Panel[],
  scenarios: ReturnType<typeof probe>,
) {
  const scores: Record<string, number> = {},
    metrics: Record<string, number | null> = {};
  let unscored = 0;
  function add(group: string, name: string, max: number, value: number) {
    const valid = Number.isFinite(value);
    if (!valid) unscored += max;
    const points = valid ? cap(value) * max : 0;
    metrics[name] = valid ? +points.toFixed(3) : null;
    scores[group] = (scores[group] ?? 0) + points;
  }
  const success = (values: (boolean | null)[]) =>
    mean(values.filter((x) => typeof x === "boolean").map(Number));
  const task = (...indices: number[]) =>
    success(panel.flatMap((p) => indices.map((i) => p.tasks[i])));
  const rating = (k: string) => mean(panel.map((p) => p.ratings[k]));
  const time = (
    k: "lookupSeconds" | "firstActionSeconds" | "durationSeconds",
  ) =>
    median(
      panel
        .map((p) => p[k])
        .filter((x): x is number => typeof x === "number" && x > 0),
    );
  const predict = success(
    panel.flatMap((p) => p.predictions.map((x) => x.understood)),
  );
  const adaptive = summary?.strategies.Adaptive,
    rate = adaptive?.win ?? NaN,
    byGoal = summary?.byGoal.map((g) => g.win) ?? [NaN];
  const planning = success(panel.flatMap((p) => p.planning));
  const spread = Math.max(...byGoal) - Math.min(...byGoal);
  add("Strategy", "lift", 7, (summary?.paired.Beginner.delta ?? NaN) / 0.2);
  add("Strategy", "planning", 5, planning / 0.9);
  add("Strategy", "carry", 5, (summary?.dependence ?? NaN) / 0.8);
  add(
    "Strategy",
    "routes",
    5,
    (summary?.byGoal.filter((g) => g.routes.length >= 2).length ?? NaN) / 5,
  );
  add("Strategy", "decisions", 3, (adaptive?.turns ?? NaN) / 7);
  add("Influence", "claim", 6, scenarios.boost / 0.25);
  add("Influence", "recoveryLift", 5, (summary?.recovery.delta ?? NaN) / 0.15);
  add("Influence", "explanation", 5, predict / 0.85);
  add("Influence", "personality", 4, (rating("personality") - 1) / 3);
  add("Influence", "contested", 3, (adaptive?.contested ?? NaN) / 0.5);
  add("Influence", "opportunity", 2, (adaptive?.opportunity ?? NaN) / 0.4);
  add(
    "Fairness",
    "win",
    5,
    rate < 0.7 ? (rate - 0.4) / 0.3 : rate <= 0.85 ? 1 : (1 - rate) / 0.15,
  );
  add("Fairness", "spread", 3, less(spread, 0.15));
  add("Fairness", "recovery", 3, (summary?.interventions.delay ?? NaN) / 0.6);
  // Bounds are conservative. No credit for unproved claims of universal solvability.
  add(
    "Fairness",
    "feasibility",
    2,
    summary?.unresolved !== undefined && summary.unresolved < 0.02 ? 1 : NaN,
  );
  add(
    "Fairness",
    "late",
    2,
    summary?.lateUpper !== undefined && summary.lateUpper < 0.1 ? 1 : NaN,
  );
  for (const [k, n] of Object.entries({
    fun: 5,
    replay: 4,
    satisfaction: 4,
    curiosity: 3,
    investment: 2,
    choice: 2,
  }))
    add("Experience", k, n, (rating(k) - 1) / 4);
  add(
    "Usability",
    "first",
    3,
    (cap(success(panel.map((p) => p.planning[0])) / 0.9) +
      less(time("firstActionSeconds"), 60)) /
      2,
  );
  add(
    "Usability",
    "lookup",
    3,
    (cap(task(5, 6) / 0.9) + less(time("lookupSeconds"), 20)) / 2,
  );
  add("Usability", "review", 3, task(7, 10, 11) / 0.9);
  add("Usability", "hand", 2, task(8, 9) / 0.9);
  add("Usability", "controls", 2, task(0, 1, 2, 3, 4) / 0.9);
  const duration = time("durationSeconds");
  add(
    "Usability",
    "pacing",
    2,
    (Math.min(duration / 900, less(duration, 1800)) +
      less(median(panel.map((x) => x.adminTurns)), 2)) /
      2,
  );
  const points = Object.values(scores).reduce((a, b) => a + b, 0);
  return {
    points: +points.toFixed(2),
    unscored,
    scores,
    metrics,
    panel: panel.length,
    planning,
    predict,
    spread,
    rate,
    fun: rating("fun"),
    again: success(panel.map((p) => p.again)),
    first: time("firstActionSeconds"),
    lookup: time("lookupSeconds"),
    duration,
    admin: median(panel.map((x) => x.adminTurns)),
    taskCoverage: mean(
      panel.map(
        (p) => p.tasks.filter((v) => typeof v === "boolean").length / 12,
      ),
    ),
  };
}
