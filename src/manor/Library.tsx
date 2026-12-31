import { useState } from "react";
import { Search, ChevronRight, Check, Target } from "lucide-react";
import { homes, names, rooms, eras, roman } from "../content";
import {
  base,
  label,
  info,
  skillCards,
  kind,
  decks,
  plans,
  goals,
  skills,
  goalText,
  colors,
} from "./catalog";
import { goal, needs, odds, percent, type Game } from "./rules";
import { SymbolCard, tint } from "./Art";
const collection = [
  ...decks.flatMap((deck, e) =>
    deck.map((k) => ({
      name: label(k),
      id: k,
      type: kind(k),
      text: info(k),
      era: eras[e],
      pi: plans.findIndex((p) => p.id === base(k)),
      w: -1,
    })),
  ),
  ...plans.map((p, i) => ({
    name: p.name,
    id: p.id,
    type: "Project",
    text:
      skills[p.skill] +
      " " +
      roman[p.level] +
      " · " +
      label(p.material) +
      " + " +
      label(p.tool),
    era: "",
    pi: i,
    w: p.skill,
  })),
  ...skillCards.map((c) => ({
    name: c.name,
    id: "lesson" + c.skill + c.level,
    type: "Skill",
    text:
      "Earned on the resident mat. " +
      (c.level === 1
        ? "Start with a primer."
        : "Read a manual after learning level " + roman[c.level - 1] + "."),
    era: "",
    pi: -1,
    w: c.skill,
  })),
  ...goals.map((g) => ({
    name: g.title,
    id: g.product,
    type: "Goal",
    text: goalText(g.id) + " " + g.story,
    era: "Future",
    pi: plans.indexOf(g.plan),
    w: g.who,
  })),
];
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
    reader = w ?? p.skill;
  const n = g ? needs(g, pi, reader, e) : null;
  return (
    <div className="v-recipe">
      {[
        [skills[p.skill] + " " + roman[p.level], n?.learned],
        [label(p.material), !!n?.material],
        [label(p.tool), !!n?.tool],
      ].map(([name, met], i) => (
        <span key={i} className={met ? "v-yes" : ""}>
          {met ? <Check size={14} /> : <i />}
          {name}
        </span>
      ))}
      {g?.table
        .filter(
          (x) =>
            x.who === reader &&
            [p.material, p.tool].some((k) => k === base(x.id)),
        )
        .map((x) => (
          <span key={x.id}>
            {label(x.id)} awaiting {rooms[x.room]} roll ·{" "}
            {percent(odds(g, reader, x.room))}
          </span>
        ))}
    </div>
  );
}
export function Library({
  g,
  initial = "",
  select,
}: {
  g?: Game;
  initial?: string;
  select?: (pi: number) => void;
}) {
  const [filter, set] = useState(initial),
    [q, search] = useState(""),
    [focus, see] = useState(-1),
    [relevant, relate] = useState(false);
  const [year, changeYear] = useState(""),
    [who, changeWho] = useState("");
  const match = g ? goal(g) : undefined;
  const list = collection
    .map((c, index) => ({ ...c, index }))
    .filter((c) => {
      const p = plans[c.pi];
      const useful =
        match &&
        (c.pi === plans.indexOf(match.plan) ||
          [
            match.plan.material,
            match.plan.tool,
            "invite",
            "kit",
            "ribbon",
          ].includes(base(c.id)) ||
          c.id.startsWith("lesson" + match.who));
      return (
        (!relevant || useful) &&
        (!filter || filter === c.type) &&
        (!year || c.era === year) &&
        (!who || names[c.w] === who || c.text.includes(who)) &&
        [c.text, c.name, c.era, c.type, skills[p?.skill], names[c.w]]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase())
      );
    });
  const detail = collection[focus];
  if (detail)
    return (
      <div className="v-stack">
        <button className="v-btn" onClick={() => see(-1)}>
          ← All cards
        </button>
        <div className="v-hero">
          <SymbolCard id={detail.id} size={44} />
          <span>
            <small>
              {detail.era} {detail.type}
            </small>
            <h2>{detail.name}</h2>
          </span>
        </div>
        <p>{detail.text}</p>
        {detail.type === "Object" && (
          <p>
            {detail.pi >= 0 ? "Draw or craft" : "Draw from " + detail.era} ·{" "}
            {g
              ? g.hand.includes(detail.id)
                ? "In hand"
                : g.piles.flat().includes(detail.id)
                  ? "In draw pile"
                  : "In play"
              : "Available in the deck"}
          </p>
        )}
        {detail.pi >= 0 && (
          <>
            <b>
              {plans[detail.pi].name} ·{" "}
              {decks.flat().some((i) => base(i) === plans[detail.pi].id)
                ? "Draw or craft"
                : "Craft only"}
            </b>
            <Recipe pi={detail.pi} g={g} />
            {select && (
              <button
                className="v-btn v-bright"
                onClick={() => select(detail.pi)}
              >
                View project
              </button>
            )}
          </>
        )}
        {detail.type === "Object" &&
          plans.map(
            (p, i) =>
              [p.material, p.tool].some((k) => k === base(detail.id)) && (
                <button
                  className="v-btn"
                  key={p.id}
                  onClick={() => see(90 + i)}
                >
                  Makes {p.name}
                  <ChevronRight size={16} />
                </button>
              ),
          )}
      </div>
    );
  return (
    <div className="v-stack">
      <div className="v-row">
        <Search size={18} />
        <input
          type="search"
          placeholder="Try silk, Clocktower or Botany"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="v-row v-wrap">
        <select
          aria-label="Card type"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All types</option>
          {["Object", "Player", "Resident", "Project", "Skill", "Goal"].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </select>
        <select
          aria-label="Decade"
          value={year}
          onChange={(e) => changeYear(e.target.value)}
        >
          <option value="">All eras</option>
          {eras.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Resident"
          value={who}
          onChange={(e) => changeWho(e.target.value)}
        >
          <option value="">Everyone</option>
          {names.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        {g && (
          <button
            className={"v-btn " + (relevant ? "v-lit" : "")}
            onClick={() => relate(!relevant)}
          >
            <Target size={16} />
            My goal
          </button>
        )}
      </div>
      <small>
        {list.length} of {collection.length} cards · Includes copies in the
        three decks
      </small>
      <div className="v-catalogue">
        {list.map((c) => (
          <button key={c.index} onClick={() => see(c.index)} title={c.text}>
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
    </div>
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
        <b>{eras[e]} · chance of</b>
        <select
          aria-label="Activity"
          value={type}
          onChange={(ev) => pick(ev.target.value)}
        >
          <option value="claim">Taking an object</option>
          <option value="study">Learning</option>
          <option value="craft">Project check</option>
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
                        title={name + " · " + room + " · " + percent(n)}
                        style={tint(colors[w])}
                        className={n === 1 ? "v-star" : ""}
                        onClick={() => open(w, r)}
                      >
                        {homes[w] === r ? "★" : n + "+"}
                        <small>{percent(n)}</small>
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
