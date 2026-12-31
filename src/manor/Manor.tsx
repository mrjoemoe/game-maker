import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Compass,
  Dices,
  Flag,
  Footprints,
  Hammer,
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
  project,
  level,
  issue,
  steps,
  era,
  occupied,
  publications,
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
const practiceKey = (p: number) => "blackwood-goals-v1-" + p;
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
    "Tap a room to walk. Cross three doors and play one card in up to three different rooms, including your starting room. You may collect once per room. Tap a card to see its effects and choose a resident. Tap Projects to assign a recipe.",
  ],
  [
    "The draw pile",
    "Your five-card hand refills from each new decade. Before your first play or pickup you may exchange one card. Collecting with a full hand requires a swap. Your hand is the only way to carry cards from the Future into the Past.",
  ],
  [
    "The residents",
    "Residents move independently. A formal invitation moves someone two doors each phase, then keeps them there. One die per room determines who can act at any distance. ★ always passes. A 2+ succeeds on five faces out of six. Your nomination, active projects, interests and modifiers decide competing claims.",
  ],
  [
    "Lessons & books",
    "Use a primer at a favourite room to teach level I. Play a writing kit in the Present. Pick up the published book from the author’s favourite room in the Future, bring it back and teach level II. Repeat for III. Use Rewrite at the original scene to remove an earlier lesson. Carried books survive.",
  ],
  [
    "Making objects",
    "Each resident can acquire one object and take one major action. Assign a project in a room with good odds. After its room check, a quality die gives 1 retry, 2–3 imperfect, 4–5 standard or 6 perfect. A finished object uses the material and retains the tool. Wearables equip automatically.",
  ],
  [
    "Loss & cleanup",
    "Each owner rolls for retention. A 1 drops one unprotected possession. Protect it with a ribbon. Loose cards return to their decks after the phase. Made items have to be crafted again. Skills, possessions and active resident modifiers flow forward. Player abilities clear when the Future loops.",
  ],
  [
    "Score",
    "100 for the goal, 20 each for a perfect item, involving three residents and avoiding Precise Instructions. Bank one point per unused standard placement. Only wins set a best.",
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
  project: "Assign a project",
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
    [subject, study] = useState(0);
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
    let i = offset + 1;
    while (
      !paused &&
      i < report.frames.length &&
      report.frames[i].phase === "Room dice" &&
      report.frames[i].text === "No loose objects."
    )
      i++;
    if (i >= report.frames.length) finish();
    else seek(i);
  }
  useEffect(() => {
    if (!frame || paused || panel) return;
    const timer = setTimeout(
      advance,
      fast
        ? 90
        : frame.phase === "Room dice"
          ? 180
          : frame.phase === "Movement" || frame.phase === "Kept"
            ? 300
            : 1150,
    );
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
  function openProject(index = plans.indexOf(m.plan)) {
    pick(index);
    select(hero);
    show("project");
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
    study(w);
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
        className="v-btn v-bright"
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
        {names.map((n, w) => {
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
                <b>{n}</b>
                <small>{rooms[places[w]]}</small>
                <span className="v-skill">
                  {skills[w]} <Pips n={rank} />
                </span>
              </span>
              {owned.length ? (
                <SymbolCard id={owned[0].id} size={18} />
              ) : (
                <ChevronRight size={15} />
              )}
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
        {project(g, hero, 2) && (
          <small>
            {plans[project(g, hero, 2)!.plan].name} scheduled ·{" "}
            {eras[project(g, hero, 2)!.era]} onward
          </small>
        )}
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
          const cards = now === active ? roomCards(g, r) : [];
          const published =
            now === 2 && items(g, home, 2).some((x) => x.id.includes(":book:"));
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
              title={
                n +
                " · " +
                (hereNow ? "You are here" : cost + " doors") +
                (home >= 0 ? " · " + names[home] + " always succeeds" : "") +
                (r === m.room ? " · Goal room" : "")
              }
            >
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
              {pin >= 0 && (
                <span className="v-pct">
                  {percent(odds(g, pin, r, "claim", now))}
                </span>
              )}
              {showing && frame.roll && (
                <span className="v-die">{"⚀⚁⚂⚃⚄⚅"[frame.roll - 1]}</span>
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
    job = project(g, who, now);
  const destination = invite(g, who, now);
  const guestDistance =
    destination === undefined ? 0 : path(places[who], destination).length;
  const travel = Math.ceil(guestDistance / (ability(g, "diplomat") ? 3 : 2));
  const participants = Array.from(new Set(g.contributors)).map((w) => names[w]);
  const bonusHelp = (
    <small>
      Three-resident bonus · {participants.length}/3. Count residents who learn,
      publish, claim, craft or lend a tool. Playing a modifier alone earns no
      credit. {participants.join(" · ")}
    </small>
  );
  const planned = g.projects.find((p) => p.who === who);
  const assign: Action = { op: "project", who, id: current.id };
  const repair = stats.find((i) => base(i.id) === current.id && i.quality < 4);
  const timing = planned && (
    <div className="v-step">
      <b>
        {plans[planned.plan].name} · {rooms[planned.room]}
      </b>
      <small>
        Scheduled from {eras[planned.era]} ·{" "}
        {planned.era > active
          ? "Resumes on turn " + (g.turn + planned.era - active)
          : "Attempts after claims this phase"}{" "}
        · {percent(odds(g, who, planned.room, "craft", planned.era))} project
        check
      </small>
    </div>
  );
  const play: Action = {
    op: "play",
    id: card,
    who,
    extra: extra || undefined,
    ...(key === "kit" || key === "notebook" ? { skill: subject } : {}),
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
              <div className="v-kicker">
                <Users size={17} />
                Residents
              </div>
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
              <button
                className="v-btn"
                aria-current={next?.op === "project" ? "step" : undefined}
                onClick={() => openProject()}
              >
                <Hammer size={16} />
                Projects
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
              <div title="Cards or projects you can still play">
                <Layers size={15} />
                Plays
                <Pips n={g.plays} />
              </div>
            </div>
            <div className="v-hand">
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
                    next?.op === "play" && next.id === id ? "step" : undefined
                  }
                  title={info(id)}
                >
                  <small>{kind(id)}</small>
                  <SymbolCard id={id} size={30} />
                  <b>{label(id)}</b>
                  <small>
                    {source(id) >= 0 ? eras[source(id)] : "Published"}
                  </small>
                </button>
              ))}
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
                  !!frame || (!g.done && (!writing || !allowed({ op: "end" })))
                }
              >
                {g.done ? "Results" : "End turn"}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="v-tabs">
            {(
              [
                ["roster", Users, "Residents"],
                ["player", Hourglass, "Player"],
                ["project", Hammer, "Projects"],
                ["deck", Layers, "Cards"],
                ["goal", Flag, "Goal"],
              ] as const
            ).map(([p, Icon, text]) => (
              <button
                key={p}
                aria-current={
                  p === "project" && next?.op === "project" ? "step" : undefined
                }
                onClick={() => (p === "project" ? openProject() : show(p))}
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
              select={save ? openProject : undefined}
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
                    Refill to five automatically. {g.drawn} drawn this turn.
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
              <small>Perfect finish · Avoid Precise Instructions</small>
              {bonusHelp}
              <button className="v-btn v-bright" onClick={() => openProject()}>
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
                {g.doors} doors · {g.plays} plays · {g.hand.length}/5 cards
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
              {["claim", "study", "craft"].map((k) => (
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
                    ? "From this position, allow " +
                      travel +
                      " active resident phase" +
                      (travel === 1 ? "" : "s") +
                      " to reach the " +
                      rooms[destination] +
                      ". Earlier movement can change this."
                    : "The guest will stay here while invited."}
                </small>
              )}
              <div className="v-grid">
                {skills.map((s, i) => (
                  <span key={s}>
                    {s} <Pips n={level(g, who, i, now)} />
                  </span>
                ))}
              </div>
              <b>
                Inventory · {stats.filter((i) => !i.worn).length}/3 +{" "}
                {stats.some((i) => i.worn) ? 1 : 0}/1 worn
              </b>
              {stats.map((x) => (
                <div key={x.id} className="v-row">
                  <SymbolCard id={x.id} />
                  <span className="v-grow">
                    {label(x.id)} {x.worn ? "· worn" : ""}
                    <small>
                      {quality(x.quality)} ·{" "}
                      {x.protected ? "Protected" : "Loss on 1"}
                    </small>
                  </span>
                  {writing &&
                    here === places[who] &&
                    call({ op: "drop", id: x.id, who }, "Drop")}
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
              {timing ?? <b>No active project</b>}
              {job && <Recipe pi={job.plan} g={g} w={who} e={now} />}
              <button
                className="v-btn"
                onClick={() => {
                  openProject(job?.plan);
                  select(who);
                }}
              >
                Projects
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
                        " always succeeds here"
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
              {writing && here === room && (
                <>
                  {publications(g).length > 0 && (
                    <p>
                      A published manual is ready. Carry it back to teach a
                      higher level.
                    </p>
                  )}
                  {g.hand.length === 5 &&
                    publications(g).length + roomCards(g, room).length > 0 && (
                      <label>
                        Return a card to make room
                        <select
                          value={extra}
                          onChange={(ev) => option(ev.target.value)}
                        >
                          <option value="">Choose a card</option>
                          {g.hand.map((x) => (
                            <option key={x} value={x}>
                              {label(x)}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  {[...publications(g), ...roomCards(g, room)].map((x) => (
                    <div className="v-stack" key={x.id}>
                      {call(
                        { op: "take", id: x.id, extra: extra || undefined },
                        "Collect " + label(x.id),
                      )}
                    </div>
                  ))}
                  <p>
                    {occupied(g)
                      ? "You have played here. Walk to another room for a fresh placement."
                      : "Select a card in your hand or assign a project here."}
                  </p>
                  <button className="v-btn" onClick={() => openProject()}>
                    Projects
                  </button>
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
              <b>Claim odds · {roomCards(g, room).length}/3 slots</b>
              {names.map((n, w) => (
                <button
                  className="v-choice"
                  key={w}
                  onClick={() => openResident(w)}
                >
                  <Resident w={w} />
                  <span className="v-grow">
                    {n} {places[w] === room ? "· here" : ""}
                  </span>
                  {percent(odds(g, w, room, "claim", now))}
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
              {consequence(g, card).items.map((x) => (
                <b key={x.id}>Remove {label(x.id)}</b>
              ))}
              {call({ op: "rewrite", id: card }, "Confirm rewrite")}
              <button className="v-btn" onClick={close}>
                Cancel
              </button>
            </>
          )}
          {panel === "project" && (
            <>
              <select
                aria-label="Choose a project"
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
                    {current.wear
                      ? "Equips automatically"
                      : "Carried on the resident mat"}
                  </small>
                </div>
              </div>
              {residents()}
              <Recipe pi={pi} g={g} w={who} e={now} />
              <p>
                {names[who]} can start once all three requirements are met.{" "}
                {rooms[here]} · {percent(odds(g, who, here, "craft", now))} room
                check, then roll for quality.
              </p>
              <small>
                1 retry · 2–3 imperfect · 4–5 standard · 6 perfect. Keep the
                tool. Spend the material.
              </small>
              {timing}
              {repair && (
                <p>
                  An imperfect copy is held. Reassigning repairs it with the
                  skill and tool, without consuming new material.
                </p>
              )}
              <small>
                Uses this room’s placement. Claims resolve before crafting, so
                you can assign while ingredients await their rolls.
              </small>
              {issue(g, assign) && <p>{issue(g, assign)}</p>}
              {call(
                assign,
                planned
                  ? "Replace project"
                  : repair
                    ? "Repair with " + names[who]
                    : "Assign to " + names[who],
              )}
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
              {!abilities.includes(key) &&
                ![
                  "hour",
                  "quick",
                  "passage",
                  "foresight",
                  "resource",
                  "unlock",
                ].includes(key) && (
                  <>
                    <small>
                      {kind(card) === "Object"
                        ? "Nominate a resident"
                        : "Choose a resident"}{" "}
                      · {rooms[here]}
                    </small>
                    {residents((w) => {
                      select(w);
                      study(w);
                      option(targets(g, key, w)[0] ?? "");
                    })}
                  </>
                )}
              {(key === "kit" || key === "notebook") && (
                <select
                  disabled={guidedMode}
                  aria-label="Writing subject"
                  value={subject}
                  onChange={(ev) => study(+ev.target.value)}
                >
                  {skills.map((s, i) => (
                    <option key={s} value={i}>
                      {s} · {roman[level(g, who, i)]}
                    </option>
                  ))}
                </select>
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
                <p>
                  {names[who]} ·{" "}
                  {percent(
                    odds(
                      g,
                      who,
                      here,
                      key.startsWith("lesson") ||
                        key === "kit" ||
                        key === "notebook"
                        ? "study"
                        : "claim",
                    ),
                  )}{" "}
                  room check.{" "}
                  {key.startsWith("lesson")
                    ? "A successful lesson stays learned."
                    : key === "kit" || key === "notebook"
                      ? "Requires an existing skill I or II."
                      : "Another resident may claim it if they qualify."}
                </p>
              )}
              {key === "invite" && (
                <small>
                  From {rooms[places[who]]} allow{" "}
                  {Math.ceil(
                    path(places[who], here).length /
                      (ability(g, "diplomat") ? 3 : 2),
                  )}{" "}
                  active phases to arrive. The guest stays after arrival.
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
                  {["spark"].includes(key)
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
                    ? "Try teaching at the favourite room, assigning the recipe and protecting the finished object."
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
                      "Without Precise Instructions",
                    ][i]
                  }
                </span>
              ))}
              <span>+{g.unused} · Unused placements</span>
              {bonusHelp}
              <small>
                Precise Instructions guarantees ordinary room checks for a
                phase. Using it costs the 20-point bonus.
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
