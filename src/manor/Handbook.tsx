import { useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  BookOpen,
  GitFork,
} from "lucide-react";
import { names, homes, eras, rooms, roman } from "./house";
import {
  plans,
  base,
  colors,
  kind,
  label,
  info,
  skills,
  lesson,
  planFor,
  supplies,
  innate,
  type Plan,
} from "./catalog";
import { era, items, level, type Game } from "./rules";
import { SymbolCard, tint } from "./Art";

const book = (id: string) => id.startsWith("lesson");
export const entryName = (id: string) =>
  book(id) ? skills[+id[6]] + " " + roman[+id[7]] : label(id);
const rank = (g: Game | undefined, w: number, s: number, e: number) =>
  g ? level(g, w, s, e) : innate[w][s];
const qualifies = (p: Plan, g: Game | undefined, e: number) =>
  names.flatMap((_, w) =>
    (p.maker === null || p.maker === w) &&
    p.skills.every(([s, n]) => rank(g, w, s, e) >= n)
      ? [w]
      : [],
  );
export function suggested(
  p: Plan | undefined,
  g: Game | undefined,
  e: number,
  fallback: number,
) {
  if (!p) return fallback;
  const ready = qualifies(p, g, e);
  const specialist = book(p.id) ? +p.id[6] : fallback;
  if (book(p.id)) return specialist;
  return (
    p.maker ??
    (ready.includes(specialist) ? specialist : (ready[0] ?? specialist))
  );
}

function places(g: Game | undefined, id: string, e: number) {
  if (!g) return [];
  const matches = (k: string) => base(k) === id;
  return [
    ...(g.hand.some(matches) ? ["In your hand"] : []),
    ...g.table
      .filter((c) => matches(c.id) && c.era <= e)
      .map((c) => "Pick up in " + rooms[c.room]),
    ...g.items
      .filter((c) => matches(c.id) && c.era <= e)
      .map(
        (c) =>
          (c.id.includes(":made:") ? "Collect from " : "Held by ") +
          names[c.who] +
          " · " +
          rooms[g.places[e][c.who]],
      ),
    ...g.effects
      .filter((c) => matches(c.id) && c.era <= e)
      .map((c) => "Active · " + names[c.who]),
    ...g.players
      .filter((player) => player.abilities.some(matches))
      .map(() => "Active on your mat"),
  ];
}
const sourceLine = (id: string, g?: Game) =>
  supplies(id)
    .map(
      (a) =>
        eras[a] +
        " deck" +
        (g && !g.piles[a].some((x) => base(x) === id) ? " (out)" : ""),
    )
    .join(" · ");
export function location(g: Game | undefined, id: string, e: number) {
  return (
    [...places(g, id, e), sourceLine(id, g)].filter(Boolean).join(" · ") ||
    "Craft only"
  );
}
type Context = {
  freePlay: boolean;
  g?: Game;
  e: number;
  all: boolean;
  pin?: (i: number) => void;
  pinned?: number;
};
function Branch({
  title,
  tag,
  summary,
  icon,
  done,
  all,
  children,
}: {
  title: string;
  tag: string;
  summary: string;
  icon: ReactNode;
  done?: boolean;
  all: boolean;
  children: ReactNode;
}) {
  const [open, toggle] = useState(all);
  return (
    <li className="v-branch">
      <button
        type="button"
        className="v-node"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <span className="v-node-icon">{done ? <Check size={17} /> : icon}</span>
        <span>
          <span className="v-node-name">
            {title} <em>{tag}</em>
          </span>
          <small>{summary}</small>
        </span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {open && children}
    </li>
  );
}
function DeckRoute({
  id,
  ctx,
  maker,
}: {
  id: string;
  ctx: Context;
  maker: number;
}) {
  const { g, e } = ctx;
  const found = places(g, id, e);
  const sources = supplies(id);
  const trade =
    ctx.freePlay &&
    g &&
    !g.done &&
    g.actions > 0 &&
    !g.swapped &&
    g.hand.length > 0 &&
    sources.includes(era(g)) &&
    g.piles[era(g)].some((x) => base(x) === id);
  return (
    <div className="v-route">
      {found.length > 0 && <strong>{found.join(" · ")}</strong>}
      {sources.length > 0 && (
        <>
          <b>{sourceLine(id, g)}</b>
          <small>
            Draw {label(id)} on{" "}
            {sources
              .map(
                (a) =>
                  eras[a] + " turns " + [1, 4, 7].map((n) => n + a).join(", "),
              )
              .join(" or ")}
            .{" "}
            {trade
              ? "Spend one action on Exchange and choose " +
                label(id) +
                " from the active deck."
              : "In free play, exchange up to three cards for one action, once per turn, if this card is in the active deck."}
          </small>
          {kind(id) !== "Object" ? (
            <small>{info(id)}</small>
          ) : (
            <small>
              Place {label(id)} in the {rooms[homes[maker]]} for {names[maker]}{" "}
              to get first claim with space on their mat.{" "}
              {book(id) &&
                "Reading takes one resident phase and skips all earlier levels."}
            </small>
          )}
        </>
      )}
    </div>
  );
}
export function bookSource(s: number, n: number) {
  return n === 1
    ? "Past deck · " + label(lesson(s, 1))
    : skills[s] + " " + roman[n - 1] + " + Writing kit";
}
function Skill({
  s,
  n,
  maker,
  ctx,
  selectLevel,
  preview,
}: {
  s: number;
  n: number;
  maker: number;
  ctx: Context;
  preview?: ReactNode;
  selectLevel?: (n: number) => void;
}) {
  const { g, e } = ctx;
  const qualified = names.filter((_, w) => rank(g, w, s, e) >= n);
  const starters = names.filter((_, w) => innate[w][s] >= n);
  const id = lesson(s, n);
  const author = selectLevel ? maker : suggested(planFor(id), g, e, maker);
  return (
    <div className="v-learning">
      <div className="v-book-source">
        <small>
          {n === 1
            ? "Draw the primer"
            : "Craft only · Level " + roman[n] + " book"}
        </small>
        <b>{bookSource(s, n)}</b>
      </div>
      {selectLevel && (
        <div className="v-levels">
          {[1, 2, 3].map((t) => (
            <button
              key={t}
              aria-pressed={n === t}
              onClick={() => selectLevel(t)}
            >
              {roman[t]} · {t === 1 ? "Draw" : "Craft"}
            </button>
          ))}
        </div>
      )}
      {preview}
      {n === 1 ? (
        <DeckRoute id={id} ctx={ctx} maker={maker} />
      ) : (
        <>
          <Craft p={planFor(id)!} maker={author} ctx={ctx} />
          <small>
            To teach {names[maker]}, leave the finished book in the{" "}
            {rooms[homes[maker]]}.{" "}
            {author === maker
              ? "It can stay there for the next resident phase."
              : "Collect it from the " + rooms[homes[author]] + " first."}{" "}
            Take it into your hand before a rewind to keep it.
          </small>
        </>
      )}
      <small>
        Starts at {roman[n]} or higher · {starters.join(", ") || "Nobody"}
      </small>
      {g && (
        <small>Knows it now · {qualified.join(", ") || "Nobody yet"}</small>
      )}
    </div>
  );
}
function Craft({ p, maker, ctx }: { p: Plan; maker: number; ctx: Context }) {
  const { g, e, all, pin, pinned } = ctx;
  const skilled = qualifies(p, g, e),
    index = plans.indexOf(p);
  const where = rooms[homes[maker]],
    name = names[maker];
  const live = places(g, p.id, e);
  return (
    <div className="v-craft" style={tint(colors[maker])}>
      <div className="v-row">
        <b className="v-grow">
          {p.maker === null
            ? "Any resident · " + name + " shown"
            : name + " only"}{" "}
        </b>
        {pin && (
          <button
            className="v-btn"
            aria-label={(pinned === index ? "Unpin " : "Pin ") + p.name}
            onClick={() => pin(index)}
          >
            {pinned === index ? "Unpin" : "Pin"}
          </button>
        )}
      </div>
      {live.length > 0 && <strong>{live.join(" · ")}</strong>}
      {p.maker === null && (
        <small>
          Skilled {g ? "now" : "at start"} ·{" "}
          {skilled.map((w) => names[w]).join(", ") || "Nobody yet"}
        </small>
      )}
      <small>
        Leave supplies in the {where} for {name}’s first claim.{" "}
        {p.destination === "room"
          ? "Collect the result there after crafting. If the room fills, the maker keeps it."
          : name +
            (p.wear ? " wears" : " carries") +
            " the result. Visit their room to collect it."}
      </small>
      {book(p.id) && (
        <small>
          {p.skills[0][0] !== maker
            ? "Leave the previous book with the kit to steer " +
              name +
              " toward " +
              skills[p.skills[0][0]] +
              ". "
            : ""}
          With a kit, the author writes the next volume of the last book studied
          this decade. Without a book they write about their speciality.
        </small>
      )}
      <ul className="v-branches">
        {p.skills.map(([s, n]) => {
          const score = rank(g, maker, s, e);
          return (
            <Branch
              key={s}
              all={all}
              title={skills[s] + " " + roman[n]}
              tag={name + " " + score + "/3"}
              done={score >= n}
              icon={<BookOpen size={17} />}
              summary={(score >= n ? "Met · " : "") + bookSource(s, n)}
            >
              <Skill s={s} n={n} maker={maker} ctx={ctx} />
            </Branch>
          );
        })}
        {[...p.ingredients, ...p.tools].map((id) => {
          const child = planFor(id),
            w = suggested(child, g, e, maker);
          const origin = child
            ? "Craft · " +
              (child.maker === null ? "Any resident" : names[w]) +
              " · " +
              [...child.ingredients, ...child.tools].map(label).join(" + ")
            : sourceLine(id, g);
          return (
            <Branch
              key={id}
              all={all}
              title={label(id)}
              tag={p.tools.includes(id) ? "Keep tool" : "Consumed"}
              done={g && items(g, maker, e).some((i) => base(i.id) === id)}
              icon={<SymbolCard id={id} size={17} />}
              summary={[...places(g, id, e), origin].join(" · ")}
            >
              {child ? (
                <>
                  <Craft p={child} maker={w} ctx={ctx} />
                  <small>
                    To use {child.name}, collect it and leave it in the {where}{" "}
                    for {name} if they don’t already hold it.
                  </small>
                </>
              ) : (
                <DeckRoute id={id} ctx={ctx} maker={maker} />
              )}
            </Branch>
          );
        })}
      </ul>
    </div>
  );
}
export function Tree({
  id,
  g,
  freePlay = false,
  preview,
  e = g ? era(g) : 0,
  who,
  pin,
  pinned,
  go,
}: {
  id: string;
  freePlay?: boolean;
  preview?: ReactNode;
  g?: Game;
  e?: number;
  who?: number;
  pin?: (i: number) => void;
  pinned?: number;
  go?: (k: string) => void;
}) {
  const [all, expand] = useState(false);
  const p = planFor(id),
    maker = p?.maker ?? who ?? suggested(p, g, e, 0);
  const ctx = { g, e, all, pin, pinned, freePlay };
  const used = plans.filter(
    (other) =>
      [...other.ingredients, ...other.tools].includes(id) ||
      (book(id) &&
        (!book(other.id) || +other.id[7] > +id[7]) &&
        other.skills.some(([s, n]) => s === +id[6] && n <= +id[7])),
  );
  return (
    <div className="v-tree" style={tint(colors[maker])}>
      <div className="v-row">
        <SymbolCard id={id} />
        <b className="v-grow">{entryName(id)}</b>
        {p && (
          <button className="v-btn" onClick={() => expand(!all)}>
            <GitFork size={15} />
            {all ? "Fold tree" : "Expand all"}
          </button>
        )}
      </div>
      {!book(id) && preview}
      <div key={id + all}>
        {book(id) ? (
          <Skill
            key={id}
            preview={preview}
            s={+id[6]}
            n={+id[7]}
            ctx={ctx}
            maker={maker}
            selectLevel={go ? (t) => go(lesson(+id[6], t)) : undefined}
          />
        ) : p ? (
          <Craft p={p} maker={maker} ctx={ctx} />
        ) : (
          <DeckRoute id={id} ctx={ctx} maker={maker} />
        )}
      </div>
      {go && used.length > 0 && (
        <div className="v-uses">
          <small>Used in</small>
          {used.map((x) => (
            <button key={x.id} className="v-btn" onClick={() => go(x.id)}>
              {x.name} ›
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
