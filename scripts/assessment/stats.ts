import type { Run } from "./simulate";
import { roles } from "./agents";
import { goals } from "../../src/manor/catalog";
type Summary = Omit<Run, "actions" | "turns">;
export const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;
export const median = (ns: number[]) =>
  ns.slice().sort((a, b) => a - b)[Math.floor(ns.length / 2)];
export function interval(ns: number[]) {
  const p = mean(ns),
    z = 1.96,
    n = ns.length,
    a = (z * z) / n,
    center = (p + a / 2) / (1 + a),
    d = (z * Math.sqrt((p * (1 - p) + a / 4) / n)) / (1 + a);
  return [center - d, center + d];
}
export function contrast(a: number[], b: number[]) {
  if (a.length !== b.length) throw Error("Unmatched cohorts");
  const diff = a.map((n, i) => n - b[i]),
    delta = mean(diff),
    d =
      1.96 *
      Math.sqrt(mean(diff.map((x) => (x - delta) ** 2)) / (diff.length - 1));
  return { delta, ci: [delta - d, delta + d] };
}
export function report(rows: Summary[]) {
  const stats = (rs: Summary[]) => ({
    n: rs.length,
    win: mean(rs.map((x) => x.win)),
    ci: interval(rs.map((x) => x.win)),
    score: mean(rs.map((x) => x.points)),
    turns: median(rs.map((x) => x.decisions)),
    contested: mean(rs.map((x) => +x.contested)),
    opportunity: mean(rs.map((x) => +x.opportunity)),
    losses: mean(rs.map((x) => x.loss)),
    failures: Object.fromEntries(
      ["location", "object", "skill", "never made"].map((k) => [
        k,
        rs.filter((x) => x.failures.includes(k)).length,
      ]),
    ),
  });
  const groups = Object.fromEntries(
    roles.map((role) => [role, rows.filter((r) => r.role === role)]),
  );
  const adaptive = groups.Adaptive;
  const strategies = Object.fromEntries(
    roles.map((role) => [role, stats(groups[role])]),
  );
  const byGoal = goals.map((g) => {
    const set = rows.filter((x) => x.id === g.id);
    const routes = new Map<string, number>();
    for (const run of set)
      if (run.win && run.route)
        routes.set(run.route, (routes.get(run.route) ?? 0) + 1);
    const alternatives = [...routes].sort((a, b) => b[1] - a[1]);
    return {
      title: g.title,
      ...stats(set.filter((x) => x.role === "Adaptive")),
      routes: alternatives
        .filter(([, n]) => n >= Math.max(2, set.length / 1200))
        .slice(0, 6),
      rates: Object.fromEntries(
        roles.map((k) => [
          k,
          mean(set.filter((x) => x.role === k).map((x) => x.win)),
        ]),
      ),
    };
  });
  const paired = Object.fromEntries(
    roles.map((role) => [
      role,
      contrast(
        adaptive.map((r) => r.win),
        groups[role].map((r) => r.win),
      ),
    ]),
  );
  return { strategies, byGoal, paired };
}
