// Standalone local comparison and browsable legal routes. No game save access.
import { readFileSync, writeFileSync } from "node:fs";
import {
  base,
  goals,
  label,
  plans,
  skills,
  supplies,
} from "../src/manor/catalog";
import { eras, rooms, names } from "../src/manor/house";
import { start, perform, at, type Action } from "../src/manor/rules";
import assert from "node:assert/strict";
const [before, after, file] = process.argv.slice(2);
const load = (dir: string, k: string) =>
  JSON.parse(readFileSync(dir + "/" + k + ".json", "utf8"));
const first = load(before, "summary"),
  last = load(after, "summary"),
  audit = load(after, "evidence"),
  routes = load(after, "recipes");
const pct = (p: number) => (p * 100).toFixed(1) + "%";
const row = (title: string, a: number, b: number) =>
  `<div class="row"><strong>${title}</strong><div class="bars"><i style="width:${pct(a)}"></i><i style="width:${pct(b)}"></i></div><span>${pct(a)}</span><b>${pct(b)}</b></div>`;
const story = goals.map((m, i) => {
  const d = audit.byGoal[i];
  return `<article class="goal" id="s${i}"><small>${names[i]} · ${rooms[m.room]}</small><h2>${m.title}</h2><p>${last.byGoal[i].n} ordinary deals. ${d.needsTravel} ended in the wrong room. ${d.missing} lacked the item, including ${d.lateCraft} with the item still on a tile. Categories can overlap.</p>
 <p>Wins by distance from the resident’s favourite room</p>
 <div class="dist">${d.walkDistance.map((total: number, j: number) => (total ? `<div>${j} doors<b>${pct(d.winsByDistance[j] / total)}</b><small>${d.winsByDistance[j]} / ${total}</small></div>` : "")).join("")}</div>
 <button data-go="${m.product}">Explore ${label(m.product)} →</button></article>`;
});
function route(r: {
  id: number;
  seed: number;
  actions: Action[];
  turn: number;
  recipe: string;
  method: string;
}) {
  const g = start(r.id, r.seed),
    turns: string[] = [];
  let moves: string[] = [];
  for (const a of r.actions) {
    const t = g.turn;
    if (t > r.turn) break;
    if (a.op === "walk") moves.push("Walk to " + rooms[a.room!]);
    if (a.op === "play")
      moves.push(
        "Leave " +
          label(a.id!) +
          " in " +
          rooms[at(g)] +
          (a.who === undefined ? "" : " · " + names[a.who]),
      );
    if (a.op === "take")
      moves.push("Collect " + label(a.id!) + " in " + rooms[at(g)]);
    if (a.op === "discard") moves.push("Discard " + label(a.id!));
    if (a.op === "redraw")
      moves.push(
        "Exchange " +
          [a, ...(a.more ?? [])]
            .map((p) => label(p.id!) + " → " + label(p.extra!))
            .join(", "),
      );
    assert(perform(g, a));
    if (a.op === "end") {
      const discoveries = g.history
        .at(-1)!
        .frames.filter((f) =>
          ["Craft", "Publication", "Study", "Loss"].includes(f.phase),
        )
        .map((f) => f.title);
      turns.push(
        `<li><b>${t} · ${eras[(t - 1) % 3]}</b><p>${moves.join(" · ") || "Pass"}</p><em>${discoveries.join(" · ")}</em></li>`,
      );
      moves = [];
    }
  }
  return `<details><summary>See a verified route · Turn ${r.turn} · Deal ${r.seed}</summary><p>Offered story · ${goals[r.id].title} · ${r.method === "targeted" ? "Dedicated recipe test" : r.method + " policy"}. One legal example through creation. Other deals have different cards, rolls and distances.</p><ol>${turns.join("")}</ol></details>`;
}
const routeMap = Object.fromEntries(routes.map((r: any) => [r.recipe, r]));
function link(id: string) {
  if (routeMap[id]) return `<button data-go="${id}">${label(id)} ↗</button>`;
  return `<span class="pill">${label(id)} · ${supplies(id)
    .map((e) => eras[e])
    .join(" / ")}</span>`;
}
const catalogue = plans.map((p, i) => {
  const freq = audit.craft[i].times.reduce((a: number, b: number) => a + b, 0);
  return `<article class="item" id="i${p.id}"><small>${p.maker === null ? "Any skilled resident" : names[p.maker] + " only"} · ${p.destination === "room" ? "Favourite room" : p.wear ? "Worn" : "Inventory"}</small><h2>${p.name}</h2>
 <h3>Skills</h3>${p.skills.map(([s, n]) => link("lesson" + s + n)).join("")}
 <h3>Consumed</h3>${p.ingredients.map(link).join("")}
 ${p.tools.length ? "<h3>Reusable tools</h3>" + p.tools.map(link).join("") : ""}
 <p>${freq.toLocaleString("en-US")} creations in ${audit.n.toLocaleString("en-US")} policy runs.</p>${route(routeMap[p.id])}</article>`;
});
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Blackwood Manor · Playtest atlas</title>
<style>
*{box-sizing:border-box}body{background:#f6f2e6;color:#122e2e;font:16px/1.5 system-ui;margin:0}header{color:#fbf7e7;background:#143b38;border-bottom:5px solid #ce994e}main,header>div{width:min(880px,92%);margin:auto;padding:36px 0}h1,h2{font:normal clamp(30px,5vw,54px)/1.1 Georgia;margin:.2em 0}h2{font-size:30px}header b,header small{color:#ffd78a}small,h3{letter-spacing:.09em;font-size:12px;text-transform:uppercase}h3{margin-bottom:3px}nav{display:flex;flex-wrap:wrap;gap:18px}a{color:inherit}section{margin-bottom:34px}article{background:white;border-radius:16px;margin:12px 0;padding:clamp(14px,3vw,26px);box-shadow:0 5px 15px #4127000a}button,select,.pill{background:#e3ede5;border-radius:10px;border:0;display:inline-block;padding:10px;margin:3px 4px 3px 0;color:#164544;font:inherit;max-width:100%}button,select,summary{cursor:pointer;font-weight:650}button:hover,select{background:#1f5b55;color:white}.pill{background:#f7eaca}select{min-height:46px}summary{color:#1b584e;padding:14px 0;border-top:1px solid #ddd}.row{font-variant-numeric:tabular-nums;display:grid;grid-template-columns:32% 1fr 60px 60px;gap:10px;padding:7px 0;align-items:center;border-bottom:1px solid #dedcd4}.row span{color:#765426}.row b{color:#1d6356}.row b,.row span{text-align:right}.bars i{display:block;height:7px;border-radius:3px;background:#b6823b}.bars i+i{background:#25715f;margin-top:3px;height:10px}.dist{display:grid;grid-template-columns:repeat(auto-fit,minmax(94px,1fr));gap:8px;margin-bottom:18px}.dist div,li{background:#f5f6ef;border-radius:10px;padding:12px}.dist b{display:block;font-size:22px}ol{list-style:none;padding:0}li{margin:8px 0}li p{margin:5px 0}em{color:#20685c}li:nth-child(3n){border-bottom:3px solid #d5af61}@media(max-width:550px){.row{grid-template-columns:35% 1fr 47px 47px;font-size:13px;gap:6px}.row strong{font-weight:550}}
</style><header><div><small>The Thirteenth Bell · Solo assessment</small><h1>Blackwood Manor</h1><p>The adaptive player won <b>${pct(last.strategies.Adaptive.win)}</b> across ${audit.verified.toLocaleString("en-US")} deals, up from ${pct(first.strategies.Adaptive.win)}. The same offers and seeds were used for both editions.</p><nav><a href="#stories">Stories</a><a href="#workshop">42 recipes</a><a href="#styles">12 strategies</a><a href="#experiments">Rule experiments</a></nav></div></header>
<main><section id="stories"><h2>Six stories</h2><p>Gold shows the original. Green shows the final build. Rates describe a simulated player.</p>
${goals.map((m, i) => row(m.title, first.byGoal[i].win, last.byGoal[i].win)).join("")}
<h3>Inspect a story</h3><select aria-label="Story" id="story">${goals.map((m) => `<option value="${m.id}">${m.title}</option>`).join("")}</select>${story.join("")}</section>
<section id="workshop"><h2>The workshop</h2><p>Choose a creation. Follow linked ingredients back to a deck or expand the steps of a verified playthrough.</p>
<select aria-label="Recipe" id="recipe">${plans
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((p) => `<option value="${p.id}">${p.name}</option>`)
  .join("")}</select>${catalogue.join("")}</section>
<section id="styles"><h2>Twelve ways to play</h2><p>Each strategy saw the same deals. The beginner is a deliberately short-sighted heuristic. Human win rates remain unknown.</p>${Object.keys(
  last.strategies,
)
  .map((k) => row(k, first.strategies[k].win, last.strategies[k].win))
  .join("")}</section>
<section id="experiments"><h2>What changes the outcome?</h2><p>Win rates for the adaptive strategy with one restriction at a time. The agent keeps its usual priorities, so these tests capture its own dependencies.</p>${Object.entries(
  {
    noCarry: "No carry",
    noBooks: "No carried books",
    noProducts: "No carried creations",
    noExchange: "No exchange",
    skipFirst: "Pass first cycle",
    skipSecond: "Pass middle cycle",
    delay: "Pass turn two",
    lateInvite: "Invite on turn nine",
    noInvite: "No invitation",
    noShield: "No ribbon",
    single: "Trade one card",
    noMods: "Objects only",
  },
)
  .map(([key, title]) =>
    row(title, first.interventions[key], last.interventions[key]),
  )
  .join("")}</section>
</main><script>
const story=document.querySelector('#story'),recipe=document.querySelector('#recipe')
function show(){document.querySelectorAll('.goal').forEach(el=>el.hidden=el.id!=='s'+story.value);document.querySelectorAll('.item').forEach(el=>el.hidden=el.id!=='i'+recipe.value)}
story.onchange=recipe.onchange=show;recipe.value='seal';show()
document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>{recipe.value=el.dataset.go;show();document.querySelector('#workshop').scrollIntoView();recipe.focus({preventScroll:true})})
</script></html>`;
writeFileSync(file, html);
