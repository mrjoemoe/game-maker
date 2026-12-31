// Run with npm run balance -- --quick. All policies play every offered goal/seed pair.
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import {
  createWriteStream,
  readFileSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import {
  population,
  roles,
  sizes,
  type Mode,
  type Restriction,
  type Role,
} from "./assessment/agents";
import { report, contrast, mean } from "./assessment/stats";
import { simulate, replay } from "./assessment/simulate";
import { outcome } from "../src/manor/rules";
const args = process.argv.slice(2),
  get = (k: string) =>
    args.includes(k) ? args[args.indexOf(k) + 1] : undefined;
const seed = Number(
  get("--seed") ?? (args[0] && /^\d+$/.test(args[0]) ? args[0] : 360),
);
const mode =
  (Object.keys(sizes) as Mode[]).find((m) => args.includes("--" + m)) ?? "full";
const dir = resolve(get("--output") ?? "test-results"),
  rev = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    encoding: "utf-8",
  }).trim();
const save = (key: string, value: unknown) =>
  writeFileSync(dir + "/" + key + ".json", JSON.stringify(value));
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const policies: Restriction[] = [
  "noCarry",
  "noBooks",
  "noProducts",
  "noExchange",
  "skipFirst",
  "skipSecond",
  "delay",
  "lateInvite",
  "noInvite",
  "noShield",
  "single",
  "noMods",
];
const chunks = Number(process.env.BELL_WORKERS ?? 6);
async function batch(i: number) {
  const cases = population(mode, seed).filter((_, j) => j % chunks === i),
    rows = [],
    probes = [];
  const zip = createGzip({ level: 1 }),
    done = pipeline(zip, createWriteStream(dir + "/trace-" + i + ".ndjson.gz"));
  for (const deal of cases) {
    for (const role of roles) {
      const run = simulate(deal, role, "normal", true);
      const { actions, turns, ...row } = run;
      rows.push(row);
      if (!zip.write(JSON.stringify(run) + "\n")) await once(zip, "drain");
      if (role === "Adaptive") {
        const matched = Object.fromEntries(
          policies.map((rule) => [rule, simulate(deal, role, rule).win]),
        );
        const fixed = simulate(deal, "Fixed", "delay").win;
        probes.push({ ...deal, win: run.win, matched, fixed });
      }
    }
  }
  zip.end();
  await done;
  save("part-" + i, { rows, probes });
}
async function main() {
  mkdirSync(dir, { recursive: true });
  if (args.includes("--replay")) {
    const raw = get("--replay")!.split(","),
      role = (raw[2] ?? "Adaptive") as Role;
    if (!roles.includes(role)) throw Error("Unknown strategy");
    const r = simulate({ id: +raw[0], seed: +raw[1] }, role);
    const g = replay(r.seed, r.id, r.actions);
    if (+outcome(g).win !== r.win) throw Error("Replay divergence");
    console.log(
      JSON.stringify(
        {
          ...r,
          history: g.history.map((h) => ({
            turn: h.turn,
            rolls: h.rolls,
            changes: h.changes,
          })),
        },
        null,
        2,
      ),
    );
    return;
  }
  if (get("--compare")) {
    const a = read(get("--compare")!),
      b = read(get("--with")!);
    if (a.mode !== b.mode || a.seed !== b.seed || a.count !== b.count)
      throw Error("Different populations");
    for (const r of roles) {
      const one = a.runs.filter((x: any) => x.role === r),
        two = b.runs.filter((x: any) => x.role === r);
      if (
        one.some(
          (x: any, i: number) => x.seed !== two[i].seed || x.id !== two[i].id,
        )
      )
        throw Error("Unpaired");
      console.log(
        r,
        contrast(
          two.map((x: any) => x.win),
          one.map((x: any) => x.win),
        ),
      );
    }
    return;
  }
  if (get("--worker")) {
    await batch(+get("--worker")!);
    return;
  }
  await Promise.all(
    Array.from({ length: chunks }, (_, i) =>
      promisify(execFile)(process.execPath, [
        "--import",
        "tsx",
        "scripts/balance.ts",
        ...args,
        "--worker",
        String(i),
      ]),
    ),
  );
  const parts = Array.from({ length: chunks }, (_, i) =>
    read(dir + "/part-" + i + ".json"),
  );
  const runs = parts.flatMap((x) => x.rows).sort((a, b) => a.seed - b.seed),
    probes = parts.flatMap((x) => x.probes);
  if (
    runs.length !== sizes[mode] * 12 ||
    new Set(runs.map((x) => x.seed)).size !== sizes[mode]
  )
    throw Error("Coverage");
  const stats = report(runs);
  const interventions = Object.fromEntries(
    policies.map((k) => [k, mean(probes.map((x) => x.matched[k]))]),
  );
  const carry = probes.filter((x) => x.win);
  const dependence = mean(carry.map((x) => 1 - x.matched.noCarry));
  const recovery = contrast(
    probes.map((x) => x.matched.delay),
    probes.map((x) => x.fixed),
  );
  const summary = {
    mode,
    seed,
    rev,
    count: runs.length,
    ...stats,
    interventions,
    dependence,
    recovery,
  };
  save("balance", { ...summary, runs });
  save("summary", summary);
  console.table(
    Object.fromEntries(
      roles.map((k) => [
        k,
        {
          games: stats.strategies[k].n,
          win: stats.strategies[k].win.toFixed(3),
          points: stats.strategies[k].score.toFixed(2),
        },
      ]),
    ),
  );
  console.log(
    "Adaptive wins by goal",
    stats.byGoal.map((x) => [x.title, x.win, x.routes.length]),
    "\nInterventions",
    interventions,
    "\nNo-carry dependence",
    dependence,
    "\nRecovery",
    recovery,
  );
  console.log(
    rev,
    mode,
    probes.length,
    "unique deals",
    runs.length,
    "ordinary games plus",
    probes.length * (policies.length + 1),
    "matched interventions. Ownership, turns, actions, capacities and resets passed.",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
