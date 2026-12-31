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
} from "./house";

import { Face } from "../art";
import {
  base,
  colors,
  innate,
  handbookGroups,
  planFor,
  goals,
  encores,
  encoreText,
  lesson,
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
  invite,
  replayState,
  perform,
  items,
  isProtected,
  handLimit,
  initiative,
  roomOrder,
  legacyInput,
  contenders,
  readyRecipes,
  hasSpace,
  level,
  issue,
  steps,
  era,
  portable,
  routeBetween,
  walkCost,
  roomCards,
  threshold,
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
import { handoff, trimSuggestion } from "./planning";
import { Exchange, Trim } from "./Exchange";
import { Tree, entryName, suggested } from "./Handbook";
type Save = {
  checkpoint?: Save;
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
const practiceKey = (p: number) => "blackwood-decades-v4-" + p;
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
        <small>
          Optional · {encores[w].title} (+20) · {encoreText(w)}
        </small>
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
    "After nine turns, the named resident must be in the right room with the required item. Open the handbook to trace ingredients backwards and pin a recipe.",
  ],
  [
    "Five actions",
    "Find the gold YOU marker. Walk up to three spaces per action. Placing or picking up one card costs one action. A room can hold three objects. Undo any move before ending.",
  ],
  [
    "Your hand",
    "Draw three random cards from the active deck each turn. Once each turn, spend one action to exchange up to three cards with the active deck. Discard for free to finish with seven or fewer.",
  ],
  [
    "Ten years pass",
    "Residents move, then compete for every loose object. Your final room goes first. A 4+ means a roll of four or higher. The ★ favourite takes priority, then rotating claim order. Full residents skip claims.",
  ],
  [
    "Crafting",
    "Any resident can learn any skill. Draw level I primers only. Add a Writing kit to skill I for book II or skill II for book III. A book teaches its full level in one turn. Residents immediately make everything their skills and supplies allow. The first matching recipe consumes shared ingredients. Dice determine quality, never failure. Only the named maker can craft an exclusive object. Anyone can carry it.",
  ],
  [
    "Collecting",
    "Visit a tile to collect a creation there, including one carried by a resident in that room. A 1 can cost a possession. New creations are safe for their first decade.",
  ],
  [
    "Rewind",
    "After turns 3 and 6 everyone returns home with their three innate points. The house resets. Only cards in your hand travel back. Every new game shuffles all 16 rooms.",
  ],
  [
    "Score",
    "100 for success. Earn 20 each for a perfect item, three contributors, avoiding Good Fortune and a second ending. Each unused action adds one point.",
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
  exchange: "Exchange cards",
  trim: "Choose cards to discard",
  finish: "Review the final turn",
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
    return Number(localStorage.getItem("manuals-best-" + id)) || 0;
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
    [entry, pick] = useState(""),
    [extra, option] = useState(""),
    hand = useRef<HTMLDivElement>(null);

  const [pinned, pinRecipe] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(practiceKey(practice) + "-pin") ?? -1);
    } catch {
      return -1;
    }
  });
  const [edges, setEdges] = useState({ left: false, right: false });
  const [look, inspect] = useState(-1),
    [pin, follow] = useState(-1),
    [trace, watch] = useState(-1),
    [offset, seek] = useState(0),
    [paused, pause] = useState(false),
    [highlights, setHighlights] = useState(true),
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
    guidedMode = practice >= 0,
    following = guidedMode && !save?.checkpoint;
  const now = trace >= 0 ? trace % 3 : look < 0 ? active : look,
    writing = now === active && trace < 0 && !g.done;
  const script = deal.steps,
    matched = moves.every(
      (a, i) => script[i] && actionMatches(a, script[i].action),
    );
  const step = matched ? script[moves.length] : undefined,
    next = following && assist && trace < 0 ? step?.action : undefined;
  const report = g.history[trace],
    frame = report?.frames[offset],
    places = frame?.places ?? g.places[now];
  const queue = report?.initiative ?? initiative(g),
    ordered = report?.order ?? roomOrder(g);
  const excess = Math.max(0, g.hand.length - handLimit);
  const finishing = g.turn === 9 && !following && excess > 0 && !g.done;
  const lastDiscards = finishing ? trimSuggestion(g) : [];
  const waitingProduct = g.table.find((c) => base(c.id) === m.product);
  const inRoom = roomCards(g, room, now);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const entry = document
      .querySelector<HTMLScriptElement>('script[type="module"][src]')
      ?.getAttribute("src");
    if (!entry?.includes("/assets/") || location.protocol !== "https:") return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const page = await fetch(location.pathname, { cache: "no-store" });
        const html = await page.text();
        if (page.ok && html.includes("/assets/") && !html.includes(entry)) {
          clearInterval(timer);
          setAvailable(true);
        }
      } catch {}
    }, 10000);
    return () => clearInterval(timer);
  }, []);
  function isNewDeal() {
    try {
      return !localStorage.getItem(practiceKey(practice));
    } catch {
      return true;
    }
  }
  const pendingDeal = useRef(!!save && moves.length === 0 && isNewDeal());
  useEffect(() => {
    if (!pendingDeal.current || !save || panel || trace >= 0 || g.done) return;
    pendingDeal.current = false;
    const row = hand.current;
    if (!row) return;
    row.scrollLeft = row.scrollWidth;
    row.scrollTop = row.scrollHeight;
    const origin = Array.from(
      document.querySelectorAll<HTMLElement>(".v-draw-source"),
    )
      .find((el) => el.offsetWidth > 0)
      ?.getBoundingClientRect();
    if (!origin || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const cards = Array.from(
      row.querySelectorAll<HTMLElement>(".v-card"),
    ).slice(-3);
    cards.forEach((el, i) => {
      const box = el.getBoundingClientRect(),
        dx = origin.left + origin.width / 2 - box.left - box.width / 2,
        dy = origin.top + origin.height / 2 - box.top - box.height / 2;
      const back = document.createElement("i");
      back.className = "v-flying v-back v-era-" + active;
      Object.assign(back.style, {
        left: box.left + "px",
        top: box.top + "px",
        width: box.width + "px",
        height: box.height + "px",
      });
      document.body.appendChild(back);
      const anim = back.animate(
        [
          {
            transform:
              "translate(" + dx + "px," + dy + "px) scale(.46) rotate(-8deg)",
          },
          { transform: "rotateY(90deg)" },
        ],
        { duration: 440, delay: 165 * i, fill: "both", easing: "ease-in-out" },
      );
      anim.onfinish = () => back.remove();
      el.animate(
        [
          { opacity: 0, transform: "rotateY(-90deg)" },
          { opacity: 1, transform: "rotateY(0)" },
        ],
        { delay: 165 * i + 415, duration: 240, fill: "backwards" },
      );
    });
  }, [save, panel, trace]);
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
    if (focus) {
      // Guided cards may be in an overflow row which becomes visible after the recap closes.
      focus.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
      row.scrollTop +=
        focus.getBoundingClientRect().top -
        row.getBoundingClientRect().top -
        (row.clientHeight - focus.clientHeight) / 2;
      row.scrollLeft +=
        focus.getBoundingClientRect().left -
        row.getBoundingClientRect().left -
        (row.clientWidth - focus.clientWidth) / 2;
    } else if (!assist) row.scrollLeft = row.scrollWidth;
    update();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [next, assist, g.turn, g.hand.length, !!save, panel]);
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
        localStorage.setItem("manuals-best-" + m.id, String(final.points));
    } catch {
      warn(true);
    }
  }, [save, assist]);
  function launch(d: Deal) {
    pendingDeal.current = true;
    pinRecipe(-1);
    try {
      localStorage.removeItem(practiceKey(practice) + "-pin");
    } catch {
      warn(true);
    }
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
    requestAnimationFrame(() =>
      document
        .querySelector(".v-playback")
        ?.scrollIntoView({ block: "nearest" }),
    );
    pause(false);
    inspect(-1);
  }
  function finish() {
    remember(trace);
    watch(-1);
    show(g.done && trace === 8 ? "end" : "summary");
  }
  function advance(auto = false) {
    let i = offset + 1;
    if (auto && highlights) {
      while (i < report.frames.length) {
        const f = report.frames[i];
        if (
          f.phase === "Movement"
            ? f.who === hero
            : !["Room dice", "Kept"].includes(f.phase)
        )
          break;
        i++;
      }
    }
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
    const timer = setTimeout(
      () => advance(true),
      (fast ? 0.25 : 1) * (highlights ? Math.min(duration, 2100) : duration),
    );
    return () => clearTimeout(timer);
  }, [trace, offset, fast, paused, panel, highlights]);
  const allowed = (a: Action) =>
    !following || (!!next && actionMatches(next, a));
  function togglePractice() {
    if (!save || !guidedMode) return;
    const checkpoint = save.checkpoint;
    saveGame(checkpoint ?? { ...save, checkpoint: save });
    help(!!checkpoint);
    close();
    inspect(-1);
    follow(-1);
    watch(-1);
  }
  function act(a: Action, finishTurn = false) {
    if (!writing || !allowed(a) || issue(g, a)) return;
    const copy = {
      ...structuredClone({ ...g, history: [] }),
      history: [...g.history],
    };
    if (!perform(copy, a)) return;
    const movesThisStep = [a];
    if (finishTurn) {
      const end: Action = { op: "end" };
      if (!finishing || a.op !== "discard" || !perform(copy, end)) return;
      movesThisStep.push(end);
    }
    const ends = a.op === "end" || finishTurn;
    saveGame({
      checkpoint: save?.checkpoint,
      g: copy,
      deal,
      moves: [...moves, ...movesThisStep],
      undo: ends ? [] : [...undo, { ...g, history: [] }],
    });
    close();
    inspect(-1);
    if (ends) {
      pendingDeal.current = !copy.done;
      replay(g.turn - 1);
    }
  }
  function back() {
    if (undo.length) {
      saveGame({
        checkpoint: save?.checkpoint,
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
    openEntry(plans[index].id);
  }
  function openEntry(id: string, preview?: number) {
    const index = document.querySelector<HTMLDetailsElement>(".v-skills-index");
    if (index) index.open = false;
    pick(id);
    select(preview ?? suggested(planFor(id), g, now, hero));
    document.querySelector(".v-sheet")?.scrollTo(0, 0);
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
  const canTrade =
    writing && !g.swapped && g.actions > 0 && g.hand.length > 0 && !following;
  function openTrade(id = "") {
    choose(id);
    show("exchange");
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
        className={
          a.op === "discard" || a.op === "redraw" ? "v-btn" : "v-btn v-bright"
        }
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
        ) : waitingProduct ? (
          <small>
            {m.plan.name} · {rooms[waitingProduct.room]} ·{" "}
            {g.done ? "Unclaimed" : "Awaiting claim"}
          </small>
        ) : handoff(g) ? (
          <small>{handoff(g)}</small>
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
        {g.layout.map((r) => {
          const n = rooms[r];
          const home = homes.indexOf(r),
            hereNow = here === r,
            showing = frame?.room === r,
            people = names.map((_, i) => i).filter((w) => places[w] === r);
          const cards = roomCards(g, r, now),
            published = cards.some((x) => x.id.startsWith("lesson"));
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
                (writing && walkCost(g, r) > g.actions ? "v-far " : "") +
                ""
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
                  · Room {ordered.indexOf(r) + 1} of 16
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
                  <Hourglass size={15} />
                  YOU
                </span>
              )}
              {!report && pin >= 0 && (
                <span className="v-pct">
                  {threshold(odds(g, pin, r, "claim", now))}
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
    current = planFor(entry),
    stats = items(g, who, now),
    ready = readyRecipes(g, who, now);
  const destination = invite(g, who, now);
  const guestDistance =
    destination === undefined
      ? 0
      : routeBetween(g, places[who], destination).length;
  const travel = Math.ceil(guestDistance / 2);
  const lostIngredient = g.history
    .flatMap((h) => h.frames)
    .findLast(
      (f) =>
        f.phase === "Loss" &&
        f.who === hero &&
        f.object &&
        [...m.plan.ingredients, ...m.plan.tools, m.product].includes(
          base(f.object) as typeof m.product,
        ),
    );
  const lastCraft = g.history
    .flatMap((h) => h.frames)
    .findLast((f) => f.phase === "Craft" && f.who === hero);
  const participants = Array.from(new Set(g.contributors)).map((w) => names[w]);
  const movesToHere = Math.ceil(routeBetween(g, places[who], here).length / 2);
  const routeHelp = () => {
    const need = m.plan;
    const required = [
      ...need.skills.map(([s, n]) => lesson(s, n)),
      ...need.ingredients,
      ...need.tools,
    ];
    const waiting = g.table.find(
      (c) => required.includes(base(c.id)) || base(c.id) === m.product,
    );
    const distance = routeBetween(g, places[hero], m.room).length;
    const travel =
      distance === 0
        ? "At destination"
        : distance +
          (distance === 1 ? " door" : " doors") +
          " to " +
          rooms[m.room];
    const delivery = handoff(g);
    if (delivery) return delivery;
    if (g.turn === 1)
      return "Open the recipe here. Exchange finds exact cards from this decade.";
    if (active === 2 && g.turn < 9)
      return waiting
        ? "Collect " +
            label(waiting.id) +
            " in the " +
            rooms[waiting.room] +
            " before rewind."
        : "Rewind after this turn. Only your hand travels back.";
    if (g.turn >= 7) {
      if (result.item)
        return (
          "✓ " +
          m.plan.name +
          " · " +
          travel +
          " · " +
          (isProtected(result.item, now) ? "Protected" : "Check loss risk")
        );
      if (g.turn === 8 && need.destination === "room" && !waiting)
        return "Make " + need.name + " now for a final claim. " + travel + ".";
      if (waiting && base(waiting.id) === m.product)
        return (
          "Leave " +
          need.name +
          " in the " +
          rooms[waiting.room] +
          " for a claim. " +
          travel +
          "."
        );
      return names[hero] + " needs " + need.name + " · " + travel + ".";
    }
    if (waiting)
      return (
        label(waiting.id) +
        " in the " +
        rooms[waiting.room] +
        " · Collect or leave for a claim."
      );
    return g.turn === 4 || g.turn === 5
      ? "A spare kit in this deck can spark a publication on a favourite-room 4+."
      : goalText(m.id);
  };
  const partner = encores[hero].guest;
  const partnerCheck = (
    <small>
      {places[partner] === m.room ? "✓" : "○"} {names[partner]} ·{" "}
      {rooms[places[partner]]} · {level(g, partner, hero, now) >= 2 ? "✓" : "○"}{" "}
      {skills[hero]} {level(g, partner, hero, now)}/3 ·{" "}
      {level(g, partner, hero, now) >= 2 ? "Met" : "Needs II"}
    </small>
  );
  const bonusHelp = (
    <small>
      Three-resident bonus ·{" "}
      {participants.length >= 3 ? "✓ Earned" : participants.length + " of 3"}.{" "}
      {g.edition >= 3
        ? "Help residents learn a new level, publish with your kit or craft an object. Claims alone do not count."
        : "Learn, publish, claim or craft."}{" "}
      {participants.join(" · ")}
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
      {available && (
        <button
          className="v-refresh v-btn v-bright"
          onClick={() => location.reload()}
        >
          Update ready · Refresh
        </button>
      )}
      {blocked && (
        <small>Storage is full. This session may not resume on reload.</small>
      )}
      {!save ? (
        <div className="v-home">
          <div className="v-intro">
            <div className="v-kicker">
              16 rooms &nbsp; ✦ &nbsp; Five actions &nbsp; ✦ &nbsp; Nine turns
            </div>
            <h1>Choose your story</h1>
            <p>
              Explore a newly shuffled mansion across three decades.
              <br />
              Only your hand survives a rewind.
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
          <div className="v-tabletop">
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
                        <span className="v-dice">
                          {"⚀⚁⚂⚃⚄⚅"[frame.roll - 1]}
                        </span>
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
                      <button
                        className="v-btn v-speed"
                        title="Highlights skips empty rooms, safe checks and other residents’ walks. Pause and Step always advances one event."
                        aria-pressed={highlights}
                        onClick={() => setHighlights(!highlights)}
                      >
                        {highlights ? "Highlights" : "All events"}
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
                ) : save?.checkpoint && now === active ? (
                  <button className="v-guide" onClick={togglePractice}>
                    <RotateCcw size={16} />
                    <span>
                      <b>
                        Resume guided step {save.checkpoint.moves.length + 1}
                      </b>
                      <small>
                        Free practice · Return to the saved position
                      </small>
                    </span>
                  </button>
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
                    onClick={() =>
                      g.done
                        ? show("end")
                        : following
                          ? show("steps")
                          : openHandbook(pinned >= 0 ? pinned : undefined)
                    }
                  >
                    <Compass size={20} />
                    <span className="v-grow">
                      {g.done ? (
                        <b>
                          {result.win
                            ? "History restored"
                            : "History unsettled"}{" "}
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
                            {pinned >= 0
                              ? "Pinned · " + plans[pinned].name
                              : m.title + " · " + names[hero]}
                          </b>
                          <small>{routeHelp()}</small>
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
                  <i className={"v-draw-source v-era-" + now} />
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
                <div className="v-location">
                  <Footprints size={16} />
                  {rooms[here]}
                </div>
                <div
                  className="v-actions"
                  title="One action moves up to three spaces, places or collects one card."
                >
                  Actions {g.actions}/5
                  <span className="v-pips">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <i key={i} className={g.actions >= i ? "v-on" : ""} />
                    ))}
                  </span>
                </div>
                {excess && !following && writing ? (
                  <button
                    className="v-excess"
                    title="Select cards to discard together"
                    onClick={() => show("trim")}
                  >
                    Trim {g.hand.length}/7
                  </button>
                ) : (
                  <div
                    className={excess ? "v-excess" : "v-count"}
                    title="Keep up to seven at turn end"
                  >
                    Hand {g.hand.length}/{handLimit}
                  </div>
                )}
              </div>
              <div className="v-hand">
                <button
                  className="v-draw-mobile"
                  aria-label="Draw pile"
                  onClick={() => show("deck")}
                >
                  <i className={"v-draw-source v-back v-era-" + now} />
                  <small>{g.piles[now].length}</small>
                </button>
                {handArrow(-1)}
                <div className="v-cards" data-size={g.hand.length} ref={hand}>
                  {!g.hand.length && (
                    <small>Empty hand · Draw three next turn</small>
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
                        (next?.op === "play" ||
                          next?.op === "discard" ||
                          next?.op === "redraw") &&
                        next.id === id
                          ? "step"
                          : undefined
                      }
                      title={info(id)}
                    >
                      <small className="v-rank">{kind(id)}</small>
                      <span className="v-medallion">
                        <SymbolCard id={id} size={30} />
                      </span>
                      <b>{label(id)}</b>
                      <small>
                        {source(id) >= 0
                          ? eras[source(id)]
                          : quality(g.quality[id])}
                      </small>
                    </button>
                  ))}
                </div>
                {handArrow(1)}
              </div>
              <div className="v-commit">
                <button
                  className="v-btn"
                  aria-label="Undo"
                  title="Undo last move"
                  onClick={back}
                  disabled={!writing || !undo.length}
                >
                  <Undo2 size={16} />
                  Undo
                </button>
                {!following && (
                  <button
                    className="v-btn v-exchange"
                    title="Once per turn, spend one action to trade up to three cards with the current deck."
                    disabled={!canTrade}
                    onClick={() => openTrade()}
                  >
                    {g.swapped ? "Exchanged" : "Exchange"}
                  </button>
                )}
                <button
                  className="v-btn v-bright"
                  aria-current={next?.op === "end" ? "step" : undefined}
                  onClick={() =>
                    g.done
                      ? show("end")
                      : finishing
                        ? show("finish")
                        : act({ op: "end" })
                  }
                  disabled={
                    !!frame ||
                    (!g.done &&
                      (!writing ||
                        !allowed({ op: "end" }) ||
                        (!!excess && !finishing)))
                  }
                >
                  {g.done
                    ? "Results"
                    : finishing
                      ? "Review finish"
                      : excess
                        ? "Play or discard " + excess
                        : "End turn"}
                  <ArrowRight size={17} />
                </button>
              </div>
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
          {guidedMode &&
            save &&
            trace < 0 &&
            (save.checkpoint
              ? ["menu", "steps", "end"].includes(panel)
              : writing &&
                ["room", "play", "steps", "menu"].includes(panel)) && (
              <div className="v-practice">
                <small>
                  {save.checkpoint
                    ? "Resume restores your original guided position."
                    : "Guided play follows the gold step. Try a different route and return to this step at any time."}
                </small>
                <button className="v-btn" onClick={togglePractice}>
                  {save.checkpoint
                    ? "Resume guided step " + (save.checkpoint.moves.length + 1)
                    : "Try my own moves"}
                </button>
              </div>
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
              ) : (
                <button
                  className="v-btn"
                  onClick={() => guide(guides.findIndex((x) => x.id === m.id))}
                >
                  Practice this goal in a separate game
                </button>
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
          {panel === "finish" && finishing && (
            <>
              <strong>{goalText(m.id)}</strong>
              <p>
                After the last resident phase, the cards in your hand score
                nothing. To stay within seven, discard{" "}
                {lastDiscards.map(label).join(" · ")}.
              </p>
              <small>
                {g.actions} unused actions will be banked. Ending the turn
                cannot be undone.
              </small>
              <button
                className="v-btn v-bright"
                onClick={() =>
                  act(
                    {
                      op: "discard",
                      id: lastDiscards[0],
                      discard: lastDiscards.slice(1),
                    },
                    true,
                  )
                }
              >
                Discard {excess} and end turn
              </button>
              <button className="v-btn" onClick={() => show("trim")}>
                Choose other discards
              </button>
              <button className="v-btn" onClick={close}>
                Keep playing
              </button>
            </>
          )}
          {panel === "trim" && <Trim g={g} commit={act} />}
          {panel === "exchange" && (
            <Exchange g={g} first={card || undefined} commit={act} />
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
                    Three random cards each turn. {g.drawn} drawn this turn.
                  </p>
                </div>
              </div>
              <p>
                Exchange up to three cards once per turn for one action. Keep up
                to seven when you end.
              </p>
              {canTrade && (
                <button className="v-btn" onClick={() => openTrade()}>
                  Exchange cards
                </button>
              )}
              <button
                className="v-btn"
                onClick={() => {
                  read("");
                  show("cards");
                }}
              >
                Card library · {54 + plans.length + goals.length} cards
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
              {legacyInput(g, m.product) && (
                <p>
                  Original deal · {label(legacyInput(g, m.product)!)} can still
                  replace {label(m.plan.ingredients[0])}.
                </p>
              )}
              <small>
                On turns 4 and 5 a spare Writing kit in the deck goes to the
                eligible resident with the highest favourite-room roll of 4+.
                Watch for a new book in their favourite room.
              </small>
              <button
                className="v-choice"
                onClick={() => openEntry(lesson(hero, 2), encores[hero].guest)}
              >
                <Star size={18} />
                <span>
                  <b>Optional · {encores[hero].title} · +20</b>
                  <small>{encoreText(hero)} Tap for the book.</small>
                  {partnerCheck}
                </span>
              </button>
              <b>Bonus opportunities · 20 points each</b>
              <small>
                Perfect finish on a 6 · Standard on 3–5 · Imperfect on 1–2. All
                qualities count. Avoid Good Fortune for another 20 points.
              </small>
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
                {g.actions}/5 actions · {g.hand.length}/{handLimit} cards at
                turn end. Discard for free.
              </p>
              <b>Active abilities · {self.abilities.length}</b>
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
                Base {threshold(affinity[room][who])} ·{" "}
                {homes[who] === room
                  ? "Favourite room"
                  : affinity[room][who] + "+ required"}
              </p>
              {["claim", "study"].map((k) => (
                <b key={k}>
                  {k} · {threshold(odds(g, who, room, k, now))}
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
                    Now in {rooms[places[who]]} · ★ Favourite ·{" "}
                    {rooms[homes[who]]}
                  </small>
                </div>
              </div>
              <div className="v-theme" style={tint(colors[who])}>
                <b>
                  {names[who]} · {rooms[homes[who]]}
                </b>
                <p>{intention(g, who, now)}</p>
                <small>
                  Innate ·{" "}
                  {innate[who]
                    .map((v, i) => (v ? skills[i] + " " + roman[v] : ""))
                    .filter(Boolean)
                    .join(" · ")}
                </small>
                <b>Only {names[who]} can craft</b>
                {plans.map(
                  (p, i) =>
                    p.maker === who && (
                      <button
                        key={p.id}
                        className="v-choice"
                        onClick={() => openHandbook(i)}
                      >
                        <SymbolCard id={p.id} />
                        <span className="v-grow">
                          {p.name}
                          <Recipe g={g} pi={i} w={who} e={now} />
                        </span>
                        <ChevronRight size={15} />
                      </button>
                    ),
                )}
              </div>
              {destination !== undefined && (
                <small>
                  {travel
                    ? "At two doors a phase, allow " +
                      travel +
                      " successful move" +
                      (travel === 1 ? "" : "s") +
                      " to reach the " +
                      rooms[destination] +
                      ". A creation or an advanced lesson adds a door on 4+. A Personal note there prevents rests."
                    : "At the destination. Check again after the next resident phase."}
                </small>
              )}
              <div className="v-grid">
                {skills.map((s, i) => (
                  <button
                    key={s}
                    onClick={() =>
                      openEntry(
                        "lesson" + i + Math.min(3, level(g, who, i, now) + 1),
                        who,
                      )
                    }
                    title={"See how to learn " + s}
                  >
                    {s} <Pips n={level(g, who, i, now)} /> ›
                  </button>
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
                    {x.until === 9 ? "Until rewind" : "This phase"}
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
                  <b>
                    {walkCost(g, room)} action
                    {walkCost(g, room) === 1 ? "" : "s"} · {steps(g, room)}{" "}
                    spaces
                  </b>
                  <small>
                    {issue(g, walk) ||
                      [here, ...routeBetween(g, here, room)]
                        .map((r) => rooms[r])
                        .join(" → ")}
                  </small>
                </>
              )}
              <b>Here now · {occupants(room)}</b>
              <button className="v-btn" onClick={() => show("order")}>
                Room {ordered.indexOf(room) + 1} of 16 · Claim order{" "}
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
              {portable(g, room, now).map((x) => (
                <div className="v-stack" key={x.id}>
                  <b>
                    {names[x.who]} carries {label(x.id)}
                  </b>
                  {writing &&
                    here === room &&
                    call({ op: "take", id: x.id }, "Collect " + label(x.id))}
                </div>
              ))}
              {writing && here === room && (
                <>
                  <p>
                    Tap a card in your hand to leave it here. Each pickup or
                    placement uses one action.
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
                      ? threshold(odds(g, w, room, "claim", now))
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
              <div className="v-row">
                <button className="v-btn" onClick={() => openHandbook()}>
                  Your goal
                </button>
                {pinned >= 0 && (
                  <button
                    className="v-btn"
                    onClick={() => openHandbook(pinned)}
                  >
                    Pinned · {plans[pinned].name}
                  </button>
                )}
              </div>
              <select
                aria-label="Browse recipes"
                value={entry}
                onChange={(ev) => openEntry(ev.target.value)}
              >
                {handbookGroups.map((group) => (
                  <optgroup key={group.title} label={group.title}>
                    {group.entries.map((id) => {
                      const w = planFor(id)?.maker;
                      return (
                        <option key={id} value={id}>
                          {entryName(id)}
                          {w != null
                            ? " · " + names[w]
                            : id.startsWith("lesson")
                              ? id[7] === "1"
                                ? " · Past deck"
                                : " · Craft only"
                              : ""}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
              <details className="v-skills-index">
                <summary>All skills · Levels I, II and III</summary>
                <small>
                  Every resident can learn every skill. Only level I primers are
                  drawn. Each higher book takes the previous skill level and a
                  Writing kit.
                </small>
                {skills.map((skill, s) => (
                  <div className="v-levels" key={s}>
                    <b>{skill}</b>
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        aria-label={skill + " " + roman[n]}
                        aria-pressed={entry === "lesson" + s + n}
                        onClick={() => openEntry("lesson" + s + n)}
                      >
                        {roman[n]}
                      </button>
                    ))}
                  </div>
                ))}
              </details>
              <Tree
                key={entry}
                id={entry}
                preview={
                  current?.maker == null && kind(entry) === "Object" ? (
                    <>
                      <small>
                        Any resident can learn any skill. Preview their
                        progress.
                      </small>
                      {residents()}
                    </>
                  ) : null
                }
                freePlay={writing && !following}
                g={g}
                e={now}
                who={who}
                go={(id) =>
                  openEntry(
                    id,
                    entry.startsWith("lesson") && id.startsWith("lesson")
                      ? who
                      : undefined,
                  )
                }
                pinned={pinned}
                pin={(i) => {
                  const value = i === pinned ? -1 : i;
                  pinRecipe(value);
                  try {
                    localStorage.setItem(
                      practiceKey(practice) + "-pin",
                      String(value),
                    );
                  } catch {
                    warn(true);
                  }
                }}
              />
              <button
                className="v-btn"
                onClick={() => {
                  read("");
                  show("cards");
                }}
              >
                Browse all cards
              </button>
            </>
          )}
          {panel === "play" && (
            <>
              <div className="v-hero">
                <SymbolCard id={card} size={40} />
                <span>
                  <b>
                    {kind(card)} ·{" "}
                    {source(card) < 0
                      ? quality(g.quality[card]) + " · Crafted"
                      : eras[source(card)]}
                  </b>
                  <small>{info(card)}</small>
                </span>
              </div>
              {kind(card) !== "Object" && !abilities.includes(key) && (
                <>
                  <small>
                    {key === "ribbon"
                      ? "Browse possessions or choose a loose object below"
                      : "Influence a resident"}{" "}
                    · {rooms[here]}
                  </small>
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
                      {g.table.some((c) => c.id === x)
                        ? "Room · "
                        : names[who] + " · "}
                      {label(x)}
                      {[...g.items, ...g.table].some(
                        (i) => i.id === x && i.protectedFrom !== undefined,
                      )
                        ? " (protected)"
                        : ""}{" "}
                      {source(x) < 0
                        ? quality(
                            g.items.find((i) => i.id === x)?.quality ??
                              g.quality[x],
                          )
                        : ""}
                    </option>
                  ))}
                </select>
              )}
              {kind(card) === "Object" && (
                <>
                  {key === m.product && m.plan.wear && (
                    <small>
                      The winning resident wears this automatically, even after
                      a rewind.
                    </small>
                  )}
                  <b>First claim · {rooms[here]}</b>
                  {card.includes(":made:") && !card.startsWith("lesson") && (
                    <small>
                      Loss risk on a 1 after the claim. Play a Keeper’s Ribbon
                      on the object here before ending this turn to protect it.
                    </small>
                  )}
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
                    Claims work from anywhere. A resident can read multiple
                    books in one phase. One die for the whole room. These are
                    the winners at current capacity. Earlier claims can fill a
                    resident’s five slots.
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
                      ", at two doors per phase allow " +
                      movesToHere +
                      " successful move" +
                      (movesToHere === 1 ? "." : "s.")}{" "}
                  Good Fortune only affects room checks. Applies in the{" "}
                  {eras[active]}
                  {active < 2 ? " and later decades" : ""}. The next reset
                  clears this invitation.
                </small>
              )}
              {key === "sure" && (
                <small>
                  Using this forfeits the 20-point bonus for solving without a
                  guaranteed check.
                </small>
              )}
              {key === "ribbon" && g.table.some((c) => c.id === extra) ? (
                <p>Protects the winning claimant, whoever that is.</p>
              ) : (
                kind(card) === "Resident" && (
                  <p>
                    {names[who]} · {rooms[here]} · Until the end of this cycle
                  </p>
                )
              )}
              {abilities.includes(key) && (
                <small>Lasts until the next jump back.</small>
              )}
              {kind(card) === "Resident" &&
                ["note", "music", "curious", "drawer", "lamp"].includes(key) &&
                (() => {
                  const type = key === "lamp" ? "study" : "claim",
                    preview = structuredClone(g);
                  if (!perform(preview, play)) return null;
                  return (
                    <b>
                      {type === "study" ? "Learning" : "Claim"} chance ·{" "}
                      {threshold(odds(g, who, here, type))} →{" "}
                      {threshold(odds(preview, who, here, type))}
                    </b>
                  );
                })()}
              {issue(g, play) && <p>{issue(g, play)}</p>}
              {call(play, "Play in " + rooms[here])}
              {next?.op === "discard" &&
              card === next.id &&
              next.discard?.length
                ? call(
                    next,
                    "Discard " + [card, ...next.discard].map(label).join(" + "),
                  )
                : call({ op: "discard", id: card }, "Discard card")}
              <small>
                Discarding is free. Keep up to seven when you end your turn.
              </small>
              {excess > 0 && writing && !following && (
                <button className="v-btn" onClick={() => show("trim")}>
                  Discard several · {excess} over limit
                </button>
              )}
              {canTrade && (
                <button className="v-btn" onClick={() => openTrade(card)}>
                  Exchange up to 3 cards · 1 action
                </button>
              )}
              {next?.op === "redraw" &&
                next.id === card &&
                call(
                  next,
                  "Exchange for " +
                    [next.extra!, ...(next.more ?? []).map((p) => p.extra)]
                      .map(label)
                      .join(" + ") +
                    " · 1 action",
                )}
              <button className="v-btn" onClick={() => openEntry(key)}>
                <BookOpen size={16} />
                Sources and uses · {label(card)}
              </button>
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
                Turn {last + 1} · {eras[last % 3]} · Ten years passed
              </strong>
              {[3, 6].includes(last + 1) && (
                <small>
                  Optional ending · {encores[hero].title} · {encoreText(hero)}
                </small>
              )}
              {g.history[last].frames
                .filter(
                  (f) =>
                    f.phase === "Movement" &&
                    (f.who === hero ||
                      (f.who === encores[hero].guest && last >= 6)),
                )
                .map((f) => (
                  <div
                    className="v-journey"
                    key={f.who}
                    style={tint(colors[f.who!])}
                  >
                    <Resident w={f.who!} />
                    <span>
                      <b>
                        {f.title} · Rolled {f.roll}
                      </b>
                      <small>
                        {f.text}{" "}
                        {f.room === m.room
                          ? "At the goal."
                          : routeBetween(g, f.room!, m.room).length +
                            (routeBetween(g, f.room!, m.room).length === 1
                              ? " door to "
                              : " doors to ") +
                            rooms[m.room] +
                            "."}
                      </small>
                    </span>
                  </div>
                ))}
              {last >= 6 && partnerCheck}
              {bonusHelp}
              {g.history[last].frames
                .filter((f) => !["Room dice", "Movement"].includes(f.phase))
                .sort(
                  (a, b) =>
                    Number(["Craft", "Publication", "Loss"].includes(b.phase)) -
                    Number(["Craft", "Publication", "Loss"].includes(a.phase)),
                )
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
              <details className="v-room-results">
                <summary>All 16 room dice</summary>
                {rollList(g.history[last])}
              </details>
              {!g.history[last].changes.length && (
                <p>Residents moved. No discoveries this turn.</p>
              )}
              {last % 3 === 2 && last === g.turn - 2 && (
                <p>
                  Mansion reset · Only your hand travelled back ·{" "}
                  {g.hand
                    .slice(0, g.hand.length - g.drawn)
                    .map(label)
                    .join(", ") || "Empty hand"}
                </p>
              )}
              <button className="v-btn v-bright v-continue" onClick={close}>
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
                  ? result.bonuses[3]
                    ? encores[hero].ending
                    : m.ending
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
                          ". Try changing when you leave the supplies, or place a ribbon on the loose object before the claim."
                        : "Try leaving the skill books, material and tool in the favourite room across separate turns."
                    : "The object was ready. Invite " +
                      names[hero] +
                      " earlier and add a Personal note at the destination to prevent a rest."}
              </p>
              <div className="v-journey">
                <Resident w={hero} />
                <span>
                  <b>
                    {names[hero]} · {rooms[g.places[2][hero]]}
                  </b>
                  <small>
                    {
                      g.history[8]?.frames.find(
                        (f) => f.phase === "Movement" && f.who === hero,
                      )?.text
                    }{" "}
                    {result.item
                      ? "Carrying " + label(result.item.id) + "."
                      : "Missing " + m.plan.name + "."}
                  </small>
                </span>
              </div>
              {g.history[8]?.frames
                .filter(
                  (f) =>
                    f.phase === "Movement" &&
                    f.who === partner &&
                    (result.bonuses[3] || level(g, partner, hero, 2) >= 2),
                )
                .map((f) => (
                  <small key={partner}>
                    {f.title} · Rolled {f.roll}. {f.text}
                  </small>
                ))}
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
              <small>
                {result.bonuses
                  .map((yes, i) =>
                    yes
                      ? [
                          "Perfect quality",
                          "Three contributors",
                          "No Good Fortune",
                          encores[hero].title,
                        ][i]
                      : null,
                  )
                  .filter(Boolean)
                  .join(" · ")}
              </small>
              <details className="v-breakdown">
                <summary>Score breakdown · {result.points} points</summary>
                <div className="v-stack">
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
                          encores[hero].title + " · " + encoreText(hero),
                        ][i]
                      }
                    </span>
                  ))}
                  <span>+{g.unused} · Unused actions</span>
                  {bonusHelp}
                  <small>
                    Good Fortune guarantees ordinary room checks for a phase.
                    Using it costs the 20-point bonus.
                  </small>
                </div>
              </details>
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
