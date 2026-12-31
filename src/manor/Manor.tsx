import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Compass,
  Dices,
  Flag,
  Footprints,
  History,
  Hourglass,
  Layers,
  LibraryBig,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Star,
  StepForward,
  Sun,
  Sunset,
  Target,
  Undo2,
  Users,
  X,
  ArrowRight,
  ChevronsRight,
} from "lucide-react";
import {
  names,
  rooms,
  eras,
  years,
  homes,
  traits,
  affinity,
  roman,
} from "../content";
import { path } from "../game";
import { Face } from "../art";
import {
  base,
  colors,
  epilogues,
  goals,
  goalText,
  guides,
  skills,
  plans,
  kind,
  info,
  label,
  source,
  abilities,
} from "./catalog";
import {
  at,
  goal,
  person,
  start,
  ability,
  invite,
  replayState,
  perform,
  items,
  isProtected,
  handLimit,
  initiative,
  roomOrder,
  contenders,
  readyRecipes,
  hasSpace,
  level,
  issue,
  steps,
  era,
  occupied,
  roomCards,
  percent,
  odds,
  outcome,
  targets,
  intention,
  quality,
  consequence,
  type Game,
  type Action,
} from "./rules";
import { guided, offer, actionMatches, type Deal } from "./guide";
import { SymbolCard, Vignette, tint, roomColor } from "./Art";
import { Library, OddsTable, Recipe } from "./Library";
type Save = {
  showHints?: boolean;
  deal: Deal;
  g: Game;
  moves: Action[];
  undo: Game[];
};
function begin(deal: Deal): Save {
  return {
    deal,
    g: start(deal.id, deal.seed, deal.guest),
    moves: [],
    undo: [],
  };
}
const practiceKey = (p: number) => "blackwood-goals-v2-" + p;
function resume(p: number): Save | null {
  try {
    const saved = JSON.parse(localStorage.getItem(practiceKey(p)) ?? "null");
    if (saved?.deal?.steps && saved.g?.players) return saved;
  } catch {}
  return p < 0 ? null : begin(guided(p));
}
const newOffers = () => offer(1 + Math.floor(Math.random() * 999999));
const guideURL = (i: number) => "#walkthrough/" + guides[i].slug;

function Sheet({
  title,
  wide,
  close,
  children,
}: {
  title: string;
  wide: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={"v-sheet " + (wide ? "v-wide" : "")}
      aria-label={title}
      onCancel={close}
      onClick={(ev) => {
        if (ev.target === ref.current) close();
      }}
    >
      <div>
        <div className="v-head">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X size={21} />
          </button>
        </div>
        <div className="v-inside">{children}</div>
      </div>
    </dialog>
  );
}
function Resident({ w }: { w: number }) {
  return (
    <span className="v-portrait" style={tint(colors[w])}>
      <Face i={w} />
    </span>
  );
}
function Pips({ n }: { n: number }) {
  return (
    <span className="v-pips">
      {[1, 2, 3].map((i) => (
        <i key={i} className={i <= n ? "v-on" : ""} />
      ))}
      {n > 3 && "+" + (n - 3)}
    </span>
  );
}
function Pitch({ deal, pick }: { deal: Deal; pick: () => void }) {
  const m = goals[deal.id],
    w = m.who;
  return (
    <button className="v-offer" style={tint(colors[w])} onClick={pick}>
      <div className="v-offer-art">
        <span className="v-etch">
          <SymbolCard id={m.product} size={60} />
        </span>
        <Resident w={w} />
      </div>
      <div className="v-paper">
        <div className="v-kicker">
          {names[w]} · {rooms[m.room]}
        </div>
        <h2>{m.title}</h2>
        <p>{m.story}</p>
        <div className="v-line" />
        <b>{goalText(m.id)}</b>
        <Recipe pi={plans.indexOf(m.plan)} />
        <span className="v-choose">
          Choose this goal <ArrowRight size={16} />
        </span>
      </div>
    </button>
  );
}
const tips = [
  [
    "Your goal",
    "Finish the ninth resident phase with the named resident carrying or wearing the object in the target room. Your traveller cannot win by holding it.",
  ],
  [
    "Your turn",
    "Tap a room to walk up to three doors in total. Play one card in each of up to three rooms, including your starting room. Walk to a room to collect one object there for free. Tap any room to inspect its contents.",
  ],
  [
    "The draw pile",
    "Start with three Past cards. Draw two each following turn from that decade. Exchange once before playing or collecting. Hold as many as you like until you end your turn, then keep up to seven. Discarding is free. Only your hand travels back from the Future.",
  ],
  [
    "The residents",
    "Residents move on their own. An invitation draws a guest up to two doors on a 2+. All six can then claim from anywhere. Your last room resolves first, then the nearest rooms. Ties between equally distant rooms rotate each turn.",
  ],
  [
    "Who gets an object?",
    "One die per room. Residents who meet their threshold compete for every card there. A ★ favourite has first claim. Otherwise the first eligible resident in the rotating order wins. A full resident skips claims. Five objects fit, including worn pieces.",
  ],
  [
    "Lessons & books",
    "Use a primer at a favourite room to teach level I. Play a writing kit in the Present. Pick up the published book from the author’s favourite room in the Future, bring it back and teach level II. Repeat for III. Use Rewrite at the original scene to remove an earlier lesson. Carried books survive.",
  ],
  [
    "Making objects",
    "The Resident handbook shows the skill, material and tool for each recipe. After losses, residents write, make or repair one item automatically. Some creations stay with the maker and others appear in a specific room for you to collect or leave for the next claims.",
  ],
  [
    "Loss & cleanup",
    "A 1 costs the owner one unprotected possession. A ribbon protects an object. Loose cards return to their decks before residents make new objects. Skills, possessions and ongoing effects flow forward. Traveller abilities clear at the jump back.",
  ],
  [
    "Score",
    "100 for the goal, 20 each for a perfect item, involving three residents and avoiding Good Fortune. Bank one point per unused standard placement. Only wins set a best.",
  ],
];
const titles: Record<string, string> = {
  cards: "Card library",
  guide: "Walkthroughs",
  rules: "How to play",
  menu: "Game menu",
  history: "House history",
  map: "Shared mat",
  player: "Traveller mat",
  deck: "Draw pile",
  handbook: "Resident handbook",
  order: "Claim order",
  goal: "Your goal",
  end: "The final Future",
  steps: "Walkthrough",
  summary: "The house responds",
  rewrite: "Rewrite history?",
  cell: "Room odds",
  roster: "Residents",
  choices: "Choose a new story",
};
function readBest(id: number) {
  try {
    return Number(localStorage.getItem("manor-best-" + id)) || 0;
  } catch {
    return 0;
  }
}
export function Manor({ practice }: { practice: number }) {
  const [save, saveGame] = useState(() => resume(practice)),
    [offers, dealMore] = useState(newOffers),
    [panel, show] = useState(""),
    [blocked, warn] = useState(false);
  const [who, select] = useState(0),
    [room, locate] = useState(0),
    [card, choose] = useState(""),
    [pi, pick] = useState(0),
    [extra, option] = useState(""),
    hand = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const [look, inspect] = useState(-1),
    [pin, follow] = useState(-1),
    [trace, watch] = useState(-1),
    [offset, seek] = useState(0),
    [paused, pause] = useState(false),
    [fast, speed] = useState(false);
  const [book, read] = useState(""),
    [assist, help] = useState(practice >= 0 || !!save?.showHints);
  const { g: live, deal, moves, undo } = save ?? begin(offers[0]);
  const g = trace >= 0 ? replayState(live, trace + 1, offset) : live;
  const active = era(g),
    m = goal(g),
    hero = person(g),
    here = at(g),
    self = g.players[g.active],
    result = outcome(g),
    guidedMode = practice >= 0;
  const now = trace >= 0 ? trace % 3 : look < 0 ? active : look,
    writing = now === active && trace < 0 && !g.done;
  const script = deal.steps,
    matched = moves.every(
      (a, i) => script[i] && actionMatches(a, script[i].action),
    );
  const step = matched ? script[moves.length] : undefined,
    next = assist && trace < 0 ? step?.action : undefined;
  const report = g.history[trace],
    frame = report?.frames[offset],
    places = frame?.places ?? g.places[now];
  const queue = report?.initiative ?? initiative(g),
    ordered = report?.order ?? roomOrder(g);
  const excess = Math.max(0, g.hand.length - handLimit);
  const inRoom = roomCards(g, room, now);
  const occupants = (r: number) =>
    names.filter((_, i) => places[i] === r).join(", ") || "No residents";
  useEffect(() => {
    const row = hand.current;
    if (!row) return;
    const update = () =>
      setEdges({
        left: row.scrollLeft > 2,
        right: row.scrollLeft + row.clientWidth + 2 < row.scrollWidth,
      });
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", update);
    const focus = row.querySelector<HTMLElement>("[aria-current=step]");
    if (focus)
      row.scrollLeft +=
        focus.getBoundingClientRect().left -
        row.getBoundingClientRect().left -
        (row.clientWidth - focus.clientWidth) / 2;
    else if (!assist) row.scrollLeft = row.scrollWidth;
    update();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [next, assist, g.turn, g.hand.length, !!save]);
  function handArrow(direction: -1 | 1) {
    const left = direction === -1;
    if (!(left ? edges.left : edges.right)) return null;
    return (
      <button
        className={"v-hand-arrow " + (left ? "v-prev" : "v-next")}
        aria-label={left ? "Earlier cards" : "Later cards"}
        onClick={() => {
          const row = hand.current!;
          row.scrollBy({
            left: direction * row.clientWidth * 0.9,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          });
        }}
      >
        <ChevronRight size={20} />
      </button>
    );
  }
  function rollList(entry: Game["history"][number]) {
    return (
      <div className="v-roll-list">
        {entry.order.map((r) => (
          <span key={r} style={tint(roomColor(r))}>
            <strong>{entry.rolls[r]}</strong> {rooms[r]}
          </span>
        ))}
      </div>
    );
  }

  const title =
    panel === "room"
      ? rooms[room]
      : panel === "resident"
        ? names[who]
        : panel === "play"
          ? label(card)
          : titles[panel];
  const close = () => {
    if (["map", "resident", "cell", "deck"].includes(panel)) inspect(-1);
    show("");
  };
  const [last, remember] = useState(-1);
  useEffect(() => {
    if (!save) return;
    try {
      localStorage.setItem(
        practiceKey(practice),
        JSON.stringify({ ...save, showHints: assist }),
      );
      const final = outcome(live);
      if (!guidedMode && final.win && final.points > readBest(m.id))
        localStorage.setItem("manor-best-" + m.id, String(final.points));
    } catch {
      warn(true);
    }
  }, [save, assist]);
  function launch(d: Deal) {
    saveGame(begin(d));
    close();
    inspect(-1);
    follow(-1);
    watch(-1);
    help(guidedMode);
    window.scrollTo(0, 0);
  }
  function guide(i: number) {
    if (practice === i) launch(guided(i));
    else location.hash = guideURL(i);
  }
  function replay(i: number) {
    close();
    watch(i);
    seek(0);
    pause(false);
    inspect(-1);
  }
  function finish() {
    remember(trace);
    watch(-1);
    show(g.done && trace === 8 ? "end" : "summary");
  }
  function advance() {
    const i = offset + 1;
    if (i >= report.frames.length) finish();
    else seek(i);
  }
  useEffect(() => {
    if (!frame || paused || panel) return;
    const duration =
      frame.phase === "Room dice" && frame.text === "No loose objects."
        ? 850
        : frame.phase === "Movement" || frame.phase === "Kept"
          ? 1500
          : 3500;
    const timer = setTimeout(advance, fast ? duration / 4 : duration);
    return () => clearTimeout(timer);
  }, [trace, offset, fast, paused, panel]);
  const allowed = (a: Action) =>
    !guidedMode || (!!next && actionMatches(next, a));
  function act(a: Action) {
    if (!writing || !allowed(a) || issue(g, a)) return;
    const copy = {
      ...structuredClone({ ...g, history: [] }),
      history: [...g.history],
    };
    if (!perform(copy, a)) return;
    saveGame({
      g: copy,
      deal,
      moves: [...moves, a],
      undo: a.op === "end" ? [] : [...undo, { ...g, history: [] }],
    });
    close();
    inspect(-1);
    if (a.op === "end") replay(g.turn - 1);
  }
  function back() {
    if (undo.length) {
      saveGame({
        deal,
        g: { ...undo.at(-1)!, history: g.history },
        moves: moves.slice(0, -1),
        undo: undo.slice(0, -1),
      });
      inspect(-1);
      close();
    }
  }
  function openHandbook(index = plans.indexOf(m.plan)) {
    pick(index);
    select(hero);
    show("handbook");
  }
  function openResident(w: number) {
    select(w);
    show("resident");
  }
  function openRoom(r: number) {
    locate(r);
    option(next?.op === "take" ? (next.extra ?? "") : "");
    show("room");
  }
  function playCard(id: string) {
    choose(id);
    const w = next?.op === "play" && id === next.id ? (next.who ?? hero) : hero;
    select(w);

    option(
      next?.id === id && next.extra
        ? next.extra
        : (targets(g, base(id), w)[0] ?? ""),
    );
    show("play");
  }
  function call(a: Action, text: string) {
    const reason = issue(g, a);
    return (
      <button
        className={a.op === "discard" ? "v-btn" : "v-btn v-bright"}
        aria-current={next && actionMatches(next, a) ? "step" : undefined}
        disabled={!writing || !!reason || !allowed(a)}
        title={reason}
        onClick={() => act(a)}
      >
        {text}
      </button>
    );
  }
  function residents(onPick: (w: number) => void = select) {
    return (
      <div className="v-select">
        {names.map((n, w) => (
          <button
            key={w}
            onClick={() => onPick(w)}
            aria-pressed={w === who}
            style={tint(colors[w])}
          >
            <Resident w={w} />
            {n}
          </button>
        ))}
      </div>
    );
  }
  function eraButtons() {
    return (
      <div className="v-eras">
        {eras.map((n, i) => {
          const Icon = [Sunset, Sun, Moon][i];
          return (
            <button
              key={i}
              className={"v-era " + (i === now ? "v-current" : "")}
              title={"Inspect " + n + " · " + years[i]}
              style={{ backgroundPosition: "center " + i * 50 + "%" }}
              onClick={() => inspect(i === active ? -1 : i)}
              disabled={trace >= 0}
            >
              <Icon />
              <span>
                <strong>{n}</strong>
                <small>
                  {years[i]}
                  {active === i ? " · Now" : ""}
                </small>
              </span>
            </button>
          );
        })}
      </div>
    );
  }
  function roster() {
    return (
      <div className="v-list">
        {queue.map((w, i) => {
          const n = names[w];
          const owned = items(g, w, now),
            rank = level(g, w, w, now);
          return (
            <button
              key={n}
              onClick={() => openResident(w)}
              style={tint(colors[w])}
              title={intention(g, w, now) + " · View skills and odds"}
            >
              <Resident w={w} />
              <span className="v-grow">
                <b>
                  {i + 1} · {n}
                </b>
                <small>{rooms[places[w]]}</small>
                <span className="v-skill">
                  {skills[w]} <Pips n={rank} />
                </span>
              </span>
              <small title="Objects held, including worn pieces">
                {owned.length}/5
              </small>
            </button>
          );
        })}
      </div>
    );
  }
  function quest() {
    return (
      <div className="v-stack">
        <div className="v-row" style={tint(colors[hero])}>
          <Resident w={hero} />
          <span>
            <small>Final Future · 1905</small>
            <h2>{m.title}</h2>
          </span>
        </div>
        <p>{goalText(m.id)}</p>

        <div className="v-checks">
          <div>
            {result.item ? "✓" : "○"} {m.plan.wear ? "Wearing" : "Carrying"}{" "}
            {m.plan.name}
          </div>
          <div>
            {result.here ? "✓" : "○"} {names[hero]} in the {rooms[m.room]}
          </div>
          {g.guest >= 0 && (
            <div>
              {result.guest ? "✓" : "○"} {names[g.guest]} joins them
            </div>
          )}
        </div>
        {result.item ? (
          <small>Final Future · {quality(result.item.quality)} finish</small>
        ) : (
          <>
            <small>{eras[now]} · Recipe progress</small>
            <Recipe pi={plans.indexOf(m.plan)} g={g} w={hero} e={now} />
          </>
        )}
      </div>
    );
  }
  function board() {
    return (
      <div className="v-board">
        {rooms.map((n, r) => {
          const home = homes.indexOf(r),
            hereNow = here === r,
            showing = frame?.room === r,
            people = names.map((_, i) => i).filter((w) => places[w] === r);
          const cards = roomCards(g, r, now),
            published = cards.some((x) => x.id.includes(":book:"));
          const target =
            (next?.op === "walk" && next.room === r) ||
            (next?.op === "take" && hereNow);
          const cost = steps(g, r);
          return (
            <button
              key={n}
              data-room={r}
              className={
                "v-room " +
                (hereNow ? "v-here " : "") +
                (showing ? "v-lit " : "") +
                (writing && cost > g.doors ? "v-far " : "") +
                (g.used.includes(r) && writing ? "v-used" : "")
              }
              aria-current={target ? "step" : undefined}
              onClick={() => openRoom(r)}
              style={tint(roomColor(r))}
              aria-label={[
                n,
                occupants(r),
                hereNow ? "You are here" : cost + " doors",
                home >= 0 ? names[home] + " has priority" : "",
                r === m.room ? "Goal room" : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            >
              <span role="tooltip" className="v-occupants">
                {occupants(r)}
                <small>
                  {hereNow
                    ? "You are here"
                    : cost + " door" + (cost === 1 ? "" : "s")}{" "}
                  · Room {ordered.indexOf(r) + 1} of 12
                </small>
                {home >= 0 && <small>★ {names[home]} has priority</small>}
              </span>
              <span className="v-room-name">{n}</span>
              <Vignette r={r} />
              {published && <BookOpen className="v-publication" size={19} />}
              {r === m.room && (
                <Flag className="v-flag" size={15} fill="currentColor" />
              )}
              {home >= 0 && (
                <Star className="v-fav" size={12} fill="currentColor" />
              )}
              <span className="v-slots">
                {[0, 1, 2].map((j) =>
                  cards[j] ? (
                    <SymbolCard key={j} id={cards[j].id} size={16} />
                  ) : (
                    <i key={j} />
                  ),
                )}
              </span>
              <span className="v-people">
                {people.map((w) => (
                  <Resident w={w} key={w} />
                ))}
              </span>
              {hereNow && (
                <span className="v-token">
                  <Hourglass size={19} />
                </span>
              )}
              {!report && pin >= 0 && (
                <span className="v-pct">
                  {percent(odds(g, pin, r, "claim", now))}
                </span>
              )}
              {report && (
                <span className="v-die" data-roll={report.rolls[r]}>
                  {report.rolls[r]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
  const key = base(card),
    current = plans[pi],
    stats = items(g, who, now),
    ready = readyRecipes(g, who, now);
  const destination = invite(g, who, now);
  const guestDistance =
    destination === undefined ? 0 : path(places[who], destination).length;
  const travel = Math.ceil(guestDistance / (ability(g, "diplomat") ? 3 : 2));
  const lostIngredient = g.history
    .flatMap((h) => h.frames)
    .findLast(
      (f) =>
        f.phase === "Loss" &&
        f.who === hero &&
        f.object &&
        [m.plan.material, m.plan.tool, m.product].includes(
          base(f.object) as typeof m.product,
        ),
    );
  const lastCraft = g.history
    .flatMap((h) => h.frames)
    .findLast((f) => f.phase === "Craft" && f.who === hero);
  const participants = Array.from(new Set(g.contributors)).map((w) => names[w]);
  const movesToHere = Math.ceil(
    path(places[who], here).length / (ability(g, "diplomat") ? 3 : 2),
  );
  const bonusHelp = (
    <small>
      Three-resident bonus · {participants.length}/3. Count residents who learn,
      publish, claim, craft or lend a tool. Playing a modifier alone earns no
      credit. {participants.join(" · ")}
    </small>
  );
  const play: Action = {
    op: "play",
    id: card,
    who: kind(card) === "Object" ? undefined : who,
    extra: extra || undefined,
  };
  const walk: Action = { op: "walk", room };
  const choices = targets(g, key, who);
  const reset = () => {
    dealMore(newOffers());
    show("choices");
  };
  const nav = (
    <div className="v-top">
      <div className="v-brand">
        <div className="v-logo">
          <Bell size={23} />
        </div>
        <div>
          <h1>The Thirteenth Bell</h1>
          <small>Blackwood Manor</small>
        </div>
      </div>
      {save && (
        <div className="v-time">
          <span>
            Turn <b>{trace >= 0 ? trace + 1 : g.turn}</b> / 9
          </span>
          <div>
            {Array.from({ length: 9 }, (_, i) => (
              <i
                key={i}
                className={
                  i + 1 < g.turn ? "v-past" : i + 1 === g.turn ? "v-now" : ""
                }
              />
            ))}
          </div>
        </div>
      )}
      <div className="v-tools">
        <button
          title="Pick a guided story to learn the game"
          onClick={() => show("guide")}
        >
          <BookOpen size={18} />
          Walkthrough
        </button>
        <button
          onClick={() => {
            read("");
            show("cards");
          }}
        >
          <LibraryBig size={18} />
          Card library
        </button>
        {save && (
          <button
            aria-label="History"
            title="Review dice and replay previous turns"
            onClick={() => show("history")}
          >
            <History size={19} />
          </button>
        )}
        <button aria-label="Game menu" onClick={() => show("menu")}>
          <Menu size={22} />
        </button>
      </div>
    </div>
  );
  const offerCards = (
    <div className="v-offers">
      {offers.map((d) => (
        <Pitch key={d.id} deal={d} pick={() => launch(d)} />
      ))}
    </div>
  );
  return (
    <div className="manor">
      {nav}
      {blocked && (
        <small>Storage is full. This session may not resume on reload.</small>
      )}
      {!save ? (
        <div className="v-home">
          <div className="v-intro">
            <div className="v-kicker">
              Solo adventure &nbsp; ✦ &nbsp; Nine turns
            </div>
            <h1>Choose your story</h1>
            <p>
              Travel through three decades. Shape the lives of six residents.
              <br />
              Can you bring one of these moments to life?
            </p>
          </div>
          <button className="v-learn" onClick={() => guide(0)}>
            <BookOpen size={18} />
            Tutorial · Alice’s Midnight Dress <ChevronRight size={16} />
          </button>
          {offerCards}
          <div className="v-row v-center">
            <button className="v-btn" onClick={() => dealMore(newOffers())}>
              <RotateCcw size={15} />
              Deal three more
            </button>
            <button className="v-btn" onClick={() => show("rules")}>
              How to play
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="v-layout">
            <div className="v-left v-side">
              <button
                className="v-kicker"
                title="See first claim and room order"
                onClick={() => show("order")}
              >
                <Users size={17} />
                Claim order <ChevronRight size={15} />
              </button>
              {roster()}
              <button className="v-btn" onClick={() => show("map")}>
                <Dices size={17} />
                Shared mat
              </button>
            </div>
            <div className="v-centre">
              {eraButtons()}
              {board()}
              {frame ? (
                <div className="v-playback">
                  <div className="v-row">
                    {frame.who !== undefined && <Resident w={frame.who} />}
                    {frame.object && <SymbolCard id={frame.object} />}
                    <span className="v-grow">
                      <small>
                        {frame.phase} · {offset + 1} / {report.frames.length}
                      </small>
                      <b>{frame.title}</b>
                      <small>{frame.text}</small>
                    </span>
                    {frame.roll && (
                      <span className="v-dice">{"⚀⚁⚂⚃⚄⚅"[frame.roll - 1]}</span>
                    )}
                  </div>
                  <div className="v-row v-center">
                    <button
                      className="v-btn"
                      aria-label={paused ? "Play" : "Pause"}
                      onClick={() => pause(!paused)}
                    >
                      {paused ? <Play size={17} /> : <Pause size={17} />}
                    </button>
                    <button
                      className="v-btn"
                      aria-label="Step"
                      onClick={() => {
                        pause(true);
                        advance();
                      }}
                    >
                      <StepForward size={17} />
                    </button>
                    <button className="v-btn" onClick={() => speed(!fast)}>
                      {fast ? "4×" : "1×"}
                      <ChevronsRight size={16} />
                    </button>
                    <button className="v-btn" onClick={finish}>
                      Skip
                      <SkipForward size={16} />
                    </button>
                  </div>
                </div>
              ) : now !== active ? (
                <button className="v-guide" onClick={() => inspect(-1)}>
                  Viewing {eras[now]} · Return to {eras[active]}{" "}
                  <ArrowRight size={16} />
                </button>
              ) : pin >= 0 ? (
                <button className="v-guide" onClick={() => follow(-1)}>
                  {names[pin]} · Object acquisition odds <X size={16} />
                </button>
              ) : (
                <button
                  className="v-guide"
                  onClick={() => show(g.done ? "end" : "steps")}
                >
                  <Compass size={20} />
                  <span className="v-grow">
                    {g.done ? (
                      <b>
                        {result.win ? "History restored" : "History unsettled"}{" "}
                        · {result.points} points
                      </b>
                    ) : assist && step ? (
                      <>
                        <b>
                          Step {moves.length + 1} · {step.title}
                        </b>
                        <small>
                          {moves.length === 0
                            ? goalText(m.id) +
                              (g.guest >= 0
                                ? " " + names[g.guest] + " must join them."
                                : "")
                            : step.why}
                        </small>
                      </>
                    ) : (
                      <>
                        <b>
                          {m.title} · {names[hero]}
                        </b>
                        <small>{goalText(m.id)} Tap for a walkthrough.</small>
                      </>
                    )}
                  </span>
                  <ChevronRight size={17} />
                </button>
              )}
            </div>
            <div className="v-right v-side">
              <button className="v-kicker" onClick={() => show("goal")}>
                <Target size={17} />
                Your goal
                <ChevronRight size={15} />
              </button>
              {quest()}
              <button className="v-btn" onClick={() => openHandbook()}>
                <BookOpen size={16} />
                Resident handbook
              </button>
              <button className="v-deck" onClick={() => show("deck")}>
                <i />
                <span>
                  <strong>{eras[now]} deck</strong>
                  <small>{g.piles[now].length} cards · Draw pile</small>
                </span>
              </button>
            </div>
          </div>
          <div className="v-bottom">
            <div className="v-budget">
              <button onClick={() => show("player")}>
                <Hourglass size={18} />
                Traveller
                <ChevronRight size={14} />
              </button>
              <div title="Doors you can still cross">
                <Footprints size={15} />
                Doors
                <Pips n={g.doors} />
              </div>
              <div title="Cards you can still play">
                <Layers size={15} />
                Plays
                <Pips n={g.plays} />
              </div>
              <div
                className={excess ? "v-excess" : "v-count"}
                title="Keep up to seven at turn end"
              >
                Hand {g.hand.length}/{handLimit}
              </div>
            </div>
            <div className="v-hand">
              {handArrow(-1)}
              <div className="v-cards" ref={hand}>
                {!g.hand.length && (
                  <small>Empty hand · Draw two next turn</small>
                )}
                {g.hand.map((id) => (
                  <button
                    key={id}
                    data-card={id}
                    onClick={() => playCard(id)}
                    className="v-card"
                    style={tint(
                      kind(id) === "Object"
                        ? "#a35925"
                        : kind(id) === "Resident"
                          ? "#217c66"
                          : "#71498c",
                    )}
                    aria-current={
                      (next?.op === "play" || next?.op === "discard") &&
                      next.id === id
                        ? "step"
                        : undefined
                    }
                    title={info(id)}
                  >
                    <small>{kind(id)}</small>
                    <SymbolCard id={id} size={30} />
                    <b>{label(id)}</b>
                    <small>
                      {source(id) >= 0
                        ? eras[source(id)]
                        : id.includes(":book:")
                          ? "Published"
                          : "Crafted"}
                    </small>
                  </button>
                ))}
              </div>
              {handArrow(1)}
            </div>
            <div className="v-commit">
              <button
                className="v-btn"
                onClick={back}
                disabled={!writing || !undo.length}
              >
                <Undo2 size={16} />
                Undo
              </button>
              <button
                className="v-btn v-bright"
                aria-current={next?.op === "end" ? "step" : undefined}
                onClick={() => (g.done ? show("end") : act({ op: "end" }))}
                disabled={
                  !!frame ||
                  (!g.done && (!writing || !allowed({ op: "end" }) || !!excess))
                }
              >
                {g.done
                  ? "Results"
                  : excess
                    ? "Play or discard " + excess
                    : "End turn"}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="v-tabs">
            {(
              [
                ["roster", Users, "Residents"],
                ["player", Hourglass, "Player"],
                ["handbook", BookOpen, "Handbook"],
                ["deck", Layers, "Cards"],
                ["goal", Flag, "Goal"],
              ] as const
            ).map(([p, Icon, text]) => (
              <button
                key={p}
                onClick={() => (p === "handbook" ? openHandbook() : show(p))}
              >
                <Icon size={19} />
                {text}
              </button>
            ))}
          </div>
        </>
      )}
      {panel && (
        <Sheet
          key={panel}
          title={title}
          close={close}
          wide={["map", "cards", "choices"].includes(panel)}
        >
          {look >= 0 && trace === -1 && (
            <button className="v-btn" onClick={() => inspect(-1)}>
              Viewing {eras[now]} · Return to {eras[active]}
            </button>
          )}
          {panel === "choices" && (
            <>
              <p>Choosing a goal replaces the current normal game.</p>
              {offerCards}
            </>
          )}
          {panel === "menu" && (
            <>
              <small>
                {save ? "Deal " + g.seed + " · " + m.title : "Solo edition"}
              </small>
              {guidedMode ? (
                <button
                  className="v-btn v-bright"
                  onClick={() => (location.hash = "")}
                >
                  Return to my game
                </button>
              ) : (
                <button
                  className="v-btn v-bright"
                  onClick={() => (save ? reset() : guide(0))}
                >
                  {save ? "New game" : "Play tutorial"}
                </button>
              )}
              {save && (
                <button
                  className="v-btn"
                  onClick={() => {
                    if (g.done || confirm("Restart this deal from turn one?"))
                      launch(deal);
                  }}
                >
                  Restart deal
                </button>
              )}
              {[
                ["guide", "Walkthroughs"],
                ["cards", "Card library"],
                ["rules", "How to play"],
                ...(save
                  ? [
                      ["history", "History"],
                      ["steps", "Step-by-step guide"],
                    ]
                  : []),
              ].map(([k, n]) => (
                <button
                  className="v-btn"
                  key={k}
                  onClick={() => {
                    read("");
                    show(k);
                  }}
                >
                  {n}
                </button>
              ))}
              <a href="?classic">Open the classic edition and old saves</a>
            </>
          )}
          {panel === "rules" &&
            tips.map(([h, p]) => (
              <div key={h}>
                <strong>{h}</strong>
                <p>{p}</p>
              </div>
            ))}
          {panel === "guide" && (
            <>
              <p>
                Play a guided nine-turn story with a separate practice save.
                Follow the gold outline. Tap the step bar for the full route.
              </p>
              {guides.map((s, i) => (
                <button key={i} className="v-choice" onClick={() => guide(i)}>
                  <Resident w={goals[s.id].who} />
                  <span className="v-grow">
                    <strong>{goals[s.id].title}</strong>
                    <small>{s.focus}</small>
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
            </>
          )}
          {panel === "steps" && (
            <>
              <strong>{m.title}</strong>
              <p>
                {goalText(g.goalId)}{" "}
                {g.guest >= 0 && names[g.guest] + " must join them."}
              </p>
              {guidedMode ? (
                <button className="v-btn" onClick={() => (location.hash = "")}>
                  Return to my game
                </button>
              ) : matched && !g.done ? (
                <button
                  className="v-btn v-bright"
                  onClick={() => {
                    help(!assist);
                    close();
                  }}
                >
                  {assist ? "Hide highlights" : "Highlight next move"}
                </button>
              ) : (
                <p>
                  {g.done
                    ? "Review the suggested route."
                    : "Your moves differ from this route. Undo this turn or replay the deal to follow the exact steps."}
                </p>
              )}
              {script.map((s, i) => (
                <div
                  key={i}
                  className={"v-step " + (step === s ? "v-lit" : "")}
                >
                  <small>
                    Turn {s.turn} · {eras[(s.turn - 1) % 3]}{" "}
                    {step === s ? " · Up next" : ""}
                  </small>
                  <b>
                    {i + 1}. {s.title}
                  </b>
                  <p>{s.why}</p>
                </div>
              ))}
            </>
          )}
          {panel === "cards" && (
            <Library
              g={save ? g : undefined}
              initial={book}
              select={save ? openHandbook : undefined}
            />
          )}
          {panel === "deck" && (
            <>
              {eraButtons()}
              <div className="v-row">
                <span className="v-back" />
                <div>
                  <h2>
                    {eras[now]} · {g.piles[now].length} left
                  </h2>
                  <p>
                    Start with three, then draw two each turn. {g.drawn} drawn
                    this turn.
                  </p>
                </div>
              </div>
              <p>
                Keep cards to take them through time. Exchange once before
                playing or collecting. Unclaimed cards return to their native
                piles.
              </p>
              {writing &&
                g.hand.map((id) => (
                  <button
                    key={id}
                    className="v-btn"
                    disabled={!!issue(g, { op: "redraw", id }) || guidedMode}
                    onClick={() => act({ op: "redraw", id })}
                  >
                    Exchange {label(id)}
                  </button>
                ))}
              <button
                className="v-btn"
                onClick={() => {
                  read("");
                  show("cards");
                }}
              >
                Card library · 180 cards
              </button>
              <details>
                <summary>In this draw pile</summary>
                <p>{g.piles[now].map(label).sort().join(" · ")}</p>
              </details>
            </>
          )}
          {panel === "goal" && (
            <>
              {quest()}
              <p>{m.story}</p>
              <b>Bonus opportunities · 20 points each</b>
              <small>Perfect finish · Avoid Good Fortune</small>
              {bonusHelp}
              <button className="v-btn v-bright" onClick={() => openHandbook()}>
                View recipe
              </button>
              <button className="v-btn" onClick={() => show("steps")}>
                Step-by-step guide
              </button>
              <button className="v-btn" onClick={() => openResident(hero)}>
                Inspect {names[hero]}
              </button>
            </>
          )}
          {panel === "player" && (
            <>
              <div className="v-hero">
                <Hourglass size={36} />
                <span>
                  <h2>Time traveller</h2>
                  <small>
                    {rooms[here]} · {g.unused} banked points
                  </small>
                </span>
              </div>
              <p>
                {g.doors} doors · {g.plays} plays · {g.hand.length}/{handLimit}{" "}
                cards at turn end. Discard for free.
              </p>
              <b>Abilities · {self.abilities.length}/2</b>
              {self.abilities.map((id) => (
                <p key={id}>
                  {label(id)} · {info(id)}
                </p>
              ))}
              <small>
                Active abilities expire after the Future. Everything in your
                hand travels back with you.
              </small>
              {g.hand.map((id) => (
                <button
                  className="v-choice"
                  key={id}
                  onClick={() => playCard(id)}
                >
                  <SymbolCard id={id} />
                  <span>
                    <b>{label(id)}</b>
                    <small>{info(id)}</small>
                  </span>
                </button>
              ))}
              {bonusHelp}
              <button className="v-btn" onClick={() => show("deck")}>
                Draw pile & exchange
              </button>
            </>
          )}
          {panel === "roster" && (
            <>
              <button className="v-btn" onClick={() => show("order")}>
                Claim order
              </button>
              <button className="v-btn" onClick={() => show("map")}>
                Shared mat
              </button>
              {roster()}
            </>
          )}
          {panel === "map" && (
            <>
              {eraButtons()}
              <OddsTable
                g={g}
                e={now}
                open={(w, r) => {
                  select(w);
                  locate(r);
                  show("cell");
                }}
              />
            </>
          )}
          {panel === "cell" && (
            <>
              <div className="v-row">
                <Resident w={who} />
                <h2>
                  {names[who]} · {rooms[room]}
                </h2>
              </div>
              <p>
                Base {percent(affinity[room][who])} ·{" "}
                {homes[who] === room
                  ? "Favourite room"
                  : affinity[room][who] + "+ required"}
              </p>
              {["claim", "study"].map((k) => (
                <b key={k}>
                  {k} · {percent(odds(g, who, room, k, now))}
                </b>
              ))}
              {g.effects
                .filter((x) => x.room === room && x.who === who && x.era <= now)
                .map((x) => (
                  <p key={x.id}>
                    {label(x.id)} · {info(x.id)}
                  </p>
                ))}
              <small>
                Last roll here ·{" "}
                {g.history.filter((h) => (h.turn - 1) % 3 === now).at(-1)
                  ?.rolls[room] ?? "No roll yet"}
              </small>
              <button className="v-btn" onClick={() => show("map")}>
                Back to shared mat
              </button>
              {writing &&
                here === room &&
                g.hand
                  .filter((x) => kind(x) === "Resident")
                  .map((id) => (
                    <button
                      className="v-btn"
                      key={id}
                      onClick={() => {
                        playCard(id);
                        select(who);
                      }}
                    >
                      Apply {label(id)}
                    </button>
                  ))}
            </>
          )}
          {panel === "resident" && (
            <>
              {eraButtons()}
              <div className="v-row">
                <Resident w={who} />
                <div>
                  <strong>{traits[who]}</strong>
                  <small>
                    {rooms[places[who]]} · ★ {rooms[homes[who]]}
                  </small>
                </div>
              </div>
              <p>{intention(g, who, now)}</p>
              {destination !== undefined && (
                <small>
                  {travel
                    ? "From this position, allow at least " +
                      travel +
                      " successful move" +
                      (travel === 1 ? "" : "s") +
                      " to reach the " +
                      rooms[destination] +
                      ". Earlier movement can change this."
                    : "At the destination. An earlier decade can still change this."}
                </small>
              )}
              <div className="v-grid">
                {skills.map((s, i) => (
                  <span key={s}>
                    {s} <Pips n={level(g, who, i, now)} />
                  </span>
                ))}
              </div>
              <b>Inventory · {stats.length}/5 including worn</b>
              {stats.map((x) => (
                <div key={x.id} className="v-row">
                  <SymbolCard id={x.id} />
                  <span className="v-grow">
                    {label(x.id)} {x.worn ? "· worn" : ""}
                    <small>
                      {quality(x.quality)} ·{" "}
                      {isProtected(x, now) ? "Protected" : "Loss on 1"}
                    </small>
                  </span>
                </div>
              ))}
              {g.effects
                .filter((x) => x.who === who && x.era <= now)
                .map((x) => (
                  <p key={x.id}>
                    {label(x.id)} · {rooms[x.room]} · {info(x.id)}{" "}
                    {x.until === 9 ? "Through final Future" : "This phase"}
                  </p>
                ))}
              <b>
                {ready.length
                  ? "Ready to make " + plans[ready[0]].name
                  : "No complete recipe yet"}
              </b>
              <button
                className="v-btn"
                onClick={() => {
                  openHandbook(ready[0]);
                  select(who);
                }}
              >
                Resident handbook
              </button>
              <button
                className="v-btn"
                onClick={() => {
                  follow(who);
                  close();
                }}
              >
                Show claim odds on the board
              </button>
              <button className="v-btn" onClick={() => show("map")}>
                Shared mat
              </button>
              <details>
                <summary>Personal history</summary>
                {g.history.flatMap((h) =>
                  h.frames
                    .filter((f) => f.who === who)
                    .map((f, i) => (
                      <p key={h.turn + "-" + i}>
                        T{h.turn} · {f.title}
                      </p>
                    )),
                )}
              </details>
            </>
          )}
          {panel === "room" && (
            <>
              <div className="v-hero" style={tint(roomColor(room))}>
                <Vignette r={room} />
                <span>
                  {here === room
                    ? "You are here"
                    : steps(g, room) +
                      (steps(g, room) === 1 ? " door away" : " doors away")}
                  <small>
                    {homes.includes(room)
                      ? "★ " +
                        names[homes.indexOf(room)] +
                        " has first claim here"
                      : "One shared die for everyone"}
                  </small>
                </span>
              </div>
              {writing && here !== room && (
                <>
                  {call(walk, "Walk to " + rooms[room])}
                  <small>
                    {issue(g, walk) ||
                      [here, ...path(here, room)]
                        .map((r) => rooms[r])
                        .join(" → ")}
                  </small>
                </>
              )}
              <b>Here now · {occupants(room)}</b>
              <button className="v-btn" onClick={() => show("order")}>
                Room {ordered.indexOf(room) + 1} of 12 · Claim order{" "}
                {report && " · Rolled " + report.rolls[room]}
              </button>
              <div className="v-room-objects v-stack">
                <b>Objects · {inRoom.length}/3</b>
                {!inRoom.length && <small>No objects here.</small>}
                {inRoom.map((x) => (
                  <div className="v-stack" key={x.id}>
                    <div className="v-row">
                      <SymbolCard id={x.id} />
                      <div>
                        <b>{label(x.id)}</b>
                        <small>
                          {x.madeBy !== undefined
                            ? "Made by " + names[x.madeBy] + " · "
                            : ""}
                          {info(x.id)}
                        </small>
                      </div>
                    </div>
                    {writing &&
                      here === room &&
                      call({ op: "take", id: x.id }, "Collect " + label(x.id))}
                  </div>
                ))}
              </div>
              {writing && here === room && (
                <>
                  <p>
                    {occupied(g)
                      ? "You have played here. Walk to another room for a fresh placement."
                      : "Tap a card in your hand to leave it here."}
                  </p>
                  {g.lessons
                    .filter((l) => l.room === room && l.era === now)
                    .map((l) => (
                      <button
                        key={l.id}
                        className="v-btn"
                        onClick={() => {
                          choose(l.id);
                          show("rewrite");
                        }}
                      >
                        Rewrite {names[l.who]}’s {skills[l.skill]}{" "}
                        {roman[l.level]} lesson
                      </button>
                    ))}
                </>
              )}
              <b>Claim checks · in priority order</b>
              {[...queue]
                .sort(
                  (a, b) =>
                    Number(homes[b] === room) - Number(homes[a] === room),
                )
                .map((w) => (
                  <button
                    className="v-choice"
                    key={w}
                    onClick={() => openResident(w)}
                  >
                    <Resident w={w} />
                    <span className="v-grow">
                      {homes[w] === room ? "★ " : ""}
                      {names[w]} {places[w] === room ? "· here" : ""}
                    </span>
                    {hasSpace(g, w)
                      ? percent(odds(g, w, room, "claim", now))
                      : "Full"}
                  </button>
                ))}
            </>
          )}
          {panel === "rewrite" && (
            <>
              <p>
                Erase this event and dependent outcomes. Books you already
                brought back stay in your hand.
              </p>
              {consequence(g, card).lessons.map((l) => (
                <b key={l.id}>
                  Remove {names[l.who]}’s {skills[l.skill]} {roman[l.level]}
                </b>
              ))}
              {[
                ...consequence(g, card).items,
                ...consequence(g, card).table,
              ].map((x) => (
                <b key={x.id}>Remove {label(x.id)}</b>
              ))}
              {call({ op: "rewrite", id: card }, "Confirm rewrite")}
              <button className="v-btn" onClick={close}>
                Cancel
              </button>
            </>
          )}
          {panel === "order" && (
            <>
              <b>{queue.map((w) => names[w]).join(" → ")}</b>
              <p>
                The first resident moves to the back next turn. Each shared die
                applies to all objects in a room. A favourite wins first.
                Otherwise follow the order above, skipping full inventories and
                missed rolls.
              </p>
              <b>From your last room outwards</b>
              <p>{ordered.map((r) => rooms[r]).join(" → ")}</p>
              <small>
                Walk to change the starting room. Equally distant rooms rotate
                each turn. Resolve cards in placement order.
              </small>
              {roster()}
            </>
          )}
          {panel === "handbook" && (
            <>
              <select
                aria-label="Browse recipes"
                value={pi}
                onChange={(ev) => pick(+ev.target.value)}
              >
                {plans.map((p, i) => (
                  <option key={i} value={i}>
                    {p.name}
                    {p === m.plan ? " · Your goal" : ""}
                  </option>
                ))}
              </select>
              <div className="v-hero">
                <SymbolCard id={current.id} size={42} />
                <div>
                  <h2>{current.name}</h2>
                  <small>
                    {current.destination !== null
                      ? "When made, appears in the " +
                        rooms[current.destination] +
                        " for the next turn"
                      : current.wear
                        ? "Worn by the maker"
                        : "Kept in the maker’s inventory"}
                  </small>
                </div>
              </div>
              <b>
                Check supplies · {names[who]} · {eras[now]}
              </b>
              {residents()}
              <Recipe pi={pi} g={g} w={who} e={now} />
              <p>
                {ready.includes(pi)
                  ? "Requirements met."
                  : "Missing the unchecked requirements."}{" "}
                Residents work independently after losses. They write first,
                then try the first complete recipe in book order, or repair an
                imperfect item. One creation per resident each turn.
              </p>
              <small>
                1 retry · 2–3 imperfect · 4–5 standard · 6 perfect. Keep the
                tool, use the material. Repairs only need the tool and skill.
              </small>
              <b>Writing a manual</b>
              <p>
                Writing kit or Research notebook + a skill at I or II. The
                author writes the next level of their strongest eligible skill
                and leaves the manual in their favourite room. Walk there to
                collect it before the next claims.
              </p>
            </>
          )}
          {panel === "play" && (
            <>
              <div className="v-hero">
                <SymbolCard id={card} size={40} />
                <span>
                  <b>
                    {kind(card)} ·{" "}
                    {source(card) < 0 ? "Crafted" : eras[source(card)]}
                  </b>
                  <small>{info(card)}</small>
                </span>
              </div>
              {kind(card) !== "Object" &&
                !abilities.includes(key) &&
                ![
                  "hour",
                  "quick",
                  "passage",
                  "foresight",
                  "resource",
                  "unlock",
                ].includes(key) && (
                  <>
                    <small>Influence a resident · {rooms[here]}</small>
                    {residents((w) => {
                      select(w);

                      option(targets(g, key, w)[0] ?? "");
                    })}
                  </>
                )}

              {choices.length > 0 && (
                <select
                  aria-label="Select object"
                  value={extra}
                  onChange={(ev) => option(ev.target.value)}
                >
                  {choices.map((x) => (
                    <option key={x} value={x}>
                      {label(x)}
                    </option>
                  ))}
                </select>
              )}
              {kind(card) === "Object" && (
                <>
                  <b>First claim · {rooms[here]}</b>
                  <div className="v-forecast">
                    {[1, 2, 3, 4, 5, 6].map((roll) => {
                      const c = contenders(g, here, card, roll).winner;
                      return (
                        <span key={roll}>
                          <strong>{roll}</strong>
                          {c ? names[c.w] : "None"}
                        </span>
                      );
                    })}
                  </div>
                  <small>
                    One die for the whole room. These are the winners at current
                    capacity. Earlier claims can fill a resident’s five slots.
                  </small>
                  <button className="v-btn" onClick={() => show("order")}>
                    View claim order
                  </button>
                </>
              )}
              {key === "invite" && (
                <small>
                  {places[who] === here
                    ? "Already here."
                    : "From the " +
                      rooms[places[who]] +
                      ", allow at least " +
                      movesToHere +
                      " successful move" +
                      (movesToHere === 1 ? "." : "s.")}{" "}
                  Applies in the {eras[active]}
                  {active < 2 ? " and later decades" : ""}. An earlier visit can
                  change where the guest starts.
                </small>
              )}
              {key === "sure" && (
                <small>
                  Using this forfeits the 20-point bonus for solving without a
                  guaranteed check.
                </small>
              )}
              {kind(card) === "Resident" && (
                <p>
                  {names[who]} · {rooms[here]} ·{" "}
                  {["spark", "sure", "chance", "fright"].includes(key)
                    ? "This phase"
                    : "Applies forward through the final Future"}
                </p>
              )}
              {key === "resource" && (
                <small>
                  Also return{" "}
                  {label(g.hand.filter((i) => i !== card).at(-1) ?? "")}.
                </small>
              )}
              {abilities.includes(key) && (
                <small>
                  Lasts until the next jump back. Replaces your oldest ability
                  if full.
                </small>
              )}
              {kind(card) === "Resident" &&
                [
                  "note",
                  "music",
                  "curious",
                  "family",
                  "drawer",
                  "lamp",
                ].includes(key) &&
                (() => {
                  const type = key === "lamp" ? "study" : "claim",
                    preview = structuredClone(g);
                  if (!perform(preview, play)) return null;
                  return (
                    <b>
                      {type === "study" ? "Learning" : "Claim"} chance ·{" "}
                      {percent(odds(g, who, here, type))} →{" "}
                      {percent(odds(preview, who, here, type))}
                    </b>
                  );
                })()}
              {issue(g, play) && <p>{issue(g, play)}</p>}
              {call(play, "Play in " + rooms[here])}
              {call({ op: "discard", id: card }, "Discard card")}
              <small>
                Discarding is free. Keep up to seven when you end your turn.
              </small>
              {!guidedMode && (
                <button
                  className="v-btn"
                  disabled={!writing || !!issue(g, { op: "redraw", id: card })}
                  onClick={() => act({ op: "redraw", id: card })}
                >
                  Exchange with {eras[active]} deck
                </button>
              )}
            </>
          )}
          {panel === "history" && (
            <>
              {!g.history.length && (
                <p>
                  End your first turn to see the residents’ decisions and rolls.
                </p>
              )}
              {g.history
                .slice()
                .reverse()
                .map((h) => (
                  <div className="v-step" key={h.turn}>
                    <strong>
                      Turn {h.turn} · {eras[(h.turn - 1) % 3]}
                    </strong>
                    <p>
                      {h.changes.join(" · ") || "Residents explored the manor."}
                    </p>
                    <button
                      className="v-btn"
                      onClick={() => replay(h.turn - 1)}
                    >
                      Replay turn
                    </button>
                    <details>
                      <summary>Full roll log</summary>
                      {rollList(h)}
                      {h.frames.map((f, i) => (
                        <p key={i}>
                          {f.roll && "⚀⚁⚂⚃⚄⚅"[f.roll - 1]} {f.title} · {f.text}
                        </p>
                      ))}
                    </details>
                  </div>
                ))}
            </>
          )}
          {panel === "summary" && last >= 0 && (
            <>
              <strong>
                Turn {last + 1} · {eras[last % 3]}
              </strong>
              {rollList(g.history[last])}
              {g.history[last].frames
                .filter((f) => !["Room dice", "Movement"].includes(f.phase))
                .map((f, i) => (
                  <div className="v-row" key={i}>
                    {f.object ? (
                      <SymbolCard id={f.object} />
                    ) : f.who !== undefined ? (
                      <Resident w={f.who} />
                    ) : (
                      <Layers size={20} />
                    )}
                    <span className="v-grow">
                      <b>{f.title}</b>
                      <small>{f.text}</small>
                    </span>
                    {f.roll && (
                      <span className="v-dice">{"⚀⚁⚂⚃⚄⚅"[f.roll - 1]}</span>
                    )}
                  </div>
                ))}
              {!g.history[last].changes.length && (
                <p>Residents moved. No discoveries this turn.</p>
              )}
              {last % 3 === 2 && last === g.turn - 2 && (
                <p>
                  Carried back ·{" "}
                  {g.hand
                    .slice(0, g.hand.length - g.drawn)
                    .map(label)
                    .join(", ") || "Empty hand"}
                </p>
              )}
              <button className="v-btn v-bright" onClick={close}>
                Continue · {eras[active]} {years[active]}{" "}
                <ArrowRight size={16} />
              </button>
              <button className="v-btn" onClick={() => show("history")}>
                Review rolls
              </button>
            </>
          )}
          {panel === "end" && (
            <>
              <div className="v-finale" style={tint(colors[hero])}>
                <Resident w={hero} />
                <SymbolCard id={m.product} size={35} />
                <Vignette r={m.room} />
              </div>
              <h2>
                {result.win ? "History restored" : "History unsettled"} ·{" "}
                {result.points} points
              </h2>
              <p>
                {result.win
                  ? epilogues[plans.indexOf(m.plan)]
                  : !result.item
                    ? lastCraft?.object &&
                      base(lastCraft.object) === m.product &&
                      g.table.some((c) => c.id === lastCraft.object)
                      ? "The " +
                        m.plan.name +
                        " is still in the " +
                        rooms[lastCraft.room!] +
                        ". Make it before the final turn so it can be claimed."
                      : lostIngredient?.object &&
                          !items(g, hero, 2).some(
                            (x) => base(x.id) === base(lostIngredient.object!),
                          )
                        ? lostIngredient.title +
                          ". Try changing when you leave the supplies, or protect an item already held with a ribbon."
                        : "Try leaving the skill books, material and tool in the favourite room across separate turns."
                    : "Play an invitation at the destination early enough to reach it."}
              </p>
              {result.item && (
                <b>
                  {names[hero]} · {rooms[g.places[2][hero]]} ·{" "}
                  {quality(result.item.quality)} {m.plan.name}
                </b>
              )}
              {readBest(m.id) > 0 && !guidedMode && (
                <small>
                  Best for this story ·{" "}
                  {Math.max(readBest(m.id), result.win ? result.points : 0)}
                </small>
              )}
              <b>
                {result.win ? "+100" : "0"} · {m.title}
              </b>
              {result.bonuses.map((b, i) => (
                <span key={i}>
                  {b ? "+20" : "0"} ·{" "}
                  {
                    [
                      "Perfect quality",
                      "Three residents involved",
                      "Without Good Fortune",
                    ][i]
                  }
                </span>
              ))}
              <span>+{g.unused} · Unused placements</span>
              {bonusHelp}
              <small>
                Good Fortune guarantees ordinary room checks for a phase. Using
                it costs the 20-point bonus.
              </small>
              <button
                className="v-btn v-bright"
                onClick={() => (guidedMode ? (location.hash = "") : reset())}
              >
                {guidedMode ? "Return to my game" : "Choose another story"}
              </button>
              <button className="v-btn" onClick={() => launch(deal)}>
                Replay this deal
              </button>
              <button className="v-btn" onClick={() => show("history")}>
                Review history
              </button>
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
