import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { qualityReport } from "./assessment/score";
import { probe } from "./assessment/scenarios";
import type { Run } from "./assessment/simulate";
const [dir, ...files] = process.argv.slice(2);
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const { runs, ...summary } = read(dir + "/balance.json");
const deals: Run[] = runs;
const risks = deals.filter((r) => r.role === "Adaptive" && r.lateRisk);
summary.lateUpper = risks.filter((r) => !r.win).length / risks.length;
summary.unresolved =
  1 -
  new Set(deals.filter((r) => r.win).map((r) => r.seed)).size /
    new Set(deals.map((r) => r.seed)).size;
const rawUnresolved = summary.unresolved;
if (existsSync(dir + "/evidence.json")) {
  const evidence = read(dir + "/evidence.json");
  if (
    evidence.n !== deals.length ||
    evidence.verified !== new Set(deals.map((r) => r.seed)).size
  )
    throw Error("Mismatched replay cohort");
  summary.unresolved = evidence.unresolved.length / evidence.verified;
}
const panel = files.map(read);
const scenarios = probe();
const quality = qualityReport(summary, panel, scenarios);
console.log(quality, summary.unresolved, summary.lateUpper, risks.length);
writeFileSync(
  dir + "/assessment.json",
  JSON.stringify(
    {
      quality,
      rawUnresolved,
      unresolved: summary.unresolved,
      lateUpper: summary.lateUpper,
      atRisk: risks.length,
      scenarios,
      panel,
    },
    null,
    2,
  ),
);
