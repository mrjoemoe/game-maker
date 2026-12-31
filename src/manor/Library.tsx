import { Tree, location } from "./Handbook";
import { useState } from "react";
import { Check, Search } from "lucide-react";
import { names, homes, eras, rooms, roman } from "./house";
import {
  plans,
  goals,
  base,
  colors,
  kind,
  label,
  info,
  decks,
  skills,
  goalText,
  planFor,
} from "./catalog";
import {
  era,
  items,
  level,
  odds,
  threshold,
  hasSpace,
  type Game,
} from "./rules";
import { SymbolCard, tint } from "./Art";
export function Recipe({
  pi,
  g,
  w,
  e,
}: {
  pi: number;
  g?: Game;
  w?: number;
  e?: number;
}) {
  const p = plans[pi],
    owner = w ?? p.maker ?? 0;
  const rows: [string, boolean][] = [
    ...p.skills.map(([s, n]): [string, boolean] => [
      skills[s] + " " + roman[n],
      !!g && level(g, owner, s, e) >= n,
    ]),
    ...[...p.ingredients, ...p.tools].map((k): [string, boolean] => [
      label(k),
      !!g && items(g, owner, e).some((x) => base(x.id) === k),
    ]),
  ];
  return (
    <div className="v-recipe">
      {rows.map(([n, met]) => (
        <span key={n} className={met ? "v-yes" : ""}>
          {met ? <Check size={14} /> : <i />}
          {n}
        </span>
      ))}
    </div>
  );
}
const cards = [
  ...decks.flatMap((d, e) =>
    d.map((id) => ({
      id,
      name: label(id),
      type: kind(id),
      era: eras[e],
      text: info(id),
      plan: planFor(id),
    })),
  ),
  ...plans.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.maker === null ? "Shared" : "Exclusive",
    era: "",
    text: info(p.id),
    plan: p,
  })),
  ...goals.map((m) => ({
    id: m.product,
    name: m.title,
    type: "Goal",
    era: "",
    text: goalText(m.id),
    plan: m.plan,
  })),
];
export function Library({
  g,
  select,
  initial = "",
}: {
  g?: Game;
  initial?: string;
  select?: (i: number) => void;
}) {
  const [q, search] = useState(""),
    [type, filter] = useState(initial),
    [year, when] = useState(""),
    [focus, see] = useState(-1);
  const detail = cards[focus];
  if (detail)
    return (
      <>
        <button className="v-btn" onClick={() => see(-1)}>
          ← All cards
        </button>
        <h2>{detail.name}</h2>
        <p>{detail.text}</p>
        {detail.era && (
          <small>
            {detail.era} · {location(g, base(detail.id), g ? era(g) : 0)}
          </small>
        )}
        {detail.plan && (
          <>
            <Tree key={detail.plan.id} id={detail.plan.id} g={g} />
            {select && (
              <button
                className="v-btn"
                onClick={() => select(plans.indexOf(detail.plan!))}
              >
                Open handbook
              </button>
            )}
          </>
        )}
        {plans.map(
          (p, i) =>
            [...p.ingredients, ...p.tools].includes(base(detail.id)) && (
              <button
                className="v-btn"
                key={i}
                onClick={() =>
                  see(cards.findIndex((x) => x.plan === p && x.era === ""))
                }
              >
                Makes {p.name}
              </button>
            ),
        )}
      </>
    );
  const list = cards.filter(
    (c) =>
      (!type || c.type === type) &&
      (!year || year === c.era) &&
      [c.name, c.text, ...(c.plan?.skills.map(([s]) => skills[s]) ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="v-row">
        <Search size={18} />
        <input
          type="search"
          placeholder="Search objects, skills or makers"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="v-row">
        <select
          aria-label="Card type"
          value={type}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All types</option>
          {["Object", "Player", "Resident", "Shared", "Exclusive", "Goal"].map(
            (k) => (
              <option key={k}>{k}</option>
            ),
          )}
        </select>
        <select
          aria-label="Decade"
          value={year}
          onChange={(e) => when(e.target.value)}
        >
          <option value="">All decades</option>
          {eras.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
      <small>
        {list.length} of {cards.length} · 54 deck cards · {plans.length} recipes
        · 6 goals
      </small>
      <div className="v-catalogue">
        {list.map((c) => (
          <button key={cards.indexOf(c)} onClick={() => see(cards.indexOf(c))}>
            <SymbolCard id={c.id} />
            <span>
              <small>
                {c.era} {c.type}
              </small>
              {c.name}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
export function OddsTable({
  g,
  e,
  open,
}: {
  g: Game;
  e: number;
  open: (w: number, r: number) => void;
}) {
  const [type, pick] = useState("claim");
  return (
    <>
      <div className="v-row v-wrap">
        <b>{eras[e]} · roll needed for</b>
        <select
          aria-label="Activity"
          value={type}
          onChange={(ev) => pick(ev.target.value)}
        >
          <option value="claim">Taking an object</option>
          <option value="study">Learning</option>
        </select>
      </div>
      <p>
        One die per room. ★ always passes. Choose a cell to see its modifiers.
        These are action odds, separate from movement and crafting quality.
      </p>
      <div className="v-matrix">
        <table>
          <thead>
            <tr>
              <th>Room</th>
              {names.map((name, w) => (
                <th key={w} style={{ color: colors[w] }}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rooms.map((room, r) => (
              <tr key={r}>
                <th>{room}</th>
                {names.map((name, w) => {
                  const n = odds(g, w, r, type, e);
                  return (
                    <td key={w}>
                      <button
                        title={name + " · " + room + " · " + threshold(n)}
                        style={tint(colors[w])}
                        className={n === 1 ? "v-star" : ""}
                        onClick={() => open(w, r)}
                      >
                        {hasSpace(g, w)
                          ? (homes[w] === r ? "★ " : "") + threshold(n)
                          : "Full"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
