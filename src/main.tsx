import React, { useMemo, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  BookOpen,
  History,
  Undo2,
  Menu,
  X,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
  Check,
  Star,
  Hourglass,
  MapPin,
  ArrowRight,
  Flag,
  Sparkles,
  SkipForward,
  Pause,
  Play,
  StepForward,
  RotateCcw,
  Lightbulb,
  Users,
  Layers,
  Dices,
  ListOrdered,
} from "lucide-react";
import {
  eras,
  years,
  roman,
  missions,
  names,
  rooms,
  homes,
  talents,
  traits,
  card,
  events,
} from "./content";
import {
  act,
  bonuses,
  destination,
  era,
  eventId,
  finish,
  goals,
  items,
  level,
  options,
  reservations,
  player,
  score,
  start,
  threshold,
  type Game,
  type Option,
} from "./game";
import { Face, Art } from "./art";
import { Board, Mini, HandCard, Tip, dice } from "./board";
import {
  blockedProject,
  clue,
  lessonPlan,
  reminder,
  retryTip,
} from "./guidance";
import { frame, summary } from "./playback";
import { Guidebook } from "./Guidebook";
import { stepsFor, guideLinks } from "./walkthrough";
import "./style.css";
import "./walkthrough.css";

type Modal =
  | "games"
  | "guide"
  | "rules"
  | "history"
  | "room"
  | "person"
  | "card"
  | "supply"
  | "goals"
  | "end"
  | "hint"
  | "decks"
  | "confirm"
  | "compare";
type Session = { g: Game; undo: Game[]; best: Record<string, number> };
const practiceSeed = 416;
const seed = () => 1 + Math.floor(Math.random() * 999999);
function initial(saveKey: string, practice: number): Session {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) || "null");
    if (saved?.g?.players && saved.g.turn >= 1 && saved.g.turn <= 9)
      return saved;
  } catch {}
  return {
    g: practice >= 0 ? start(practice, practiceSeed) : start(0, seed()),
    undo: [],
    best: {},
  };
}
function ModalBox({
  children,
  close,
  title,
}: {
  children: React.ReactNode;
  close: () => void;
  title: string;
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
      aria-label={title}
      onCancel={close}
      onClick={(ev) => {
        if (ev.target === ref.current) close();
      }}
    >
      <article>
        <div className="modal-head">
          <h2>{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </article>
    </dialog>
  );
}
function Hint({ g }: { g: Game }) {
  return (
    <>
      <p>{clue(g)}</p>
      <small>
        Based on your current hand, the rooms and the lessons already learned.
      </small>
    </>
  );
}
function App({ practice }: { practice: number }) {
  const guided = practice >= 0;
  const saveKey = guided
    ? "blackwood-guide-v1-" + practice
    : "blackwood-solo-v2";
  const [session, save] = useState(() => initial(saveKey, practice));
  const { g: current, undo, best } = session;
  const [issue, warn] = useState(false);
  const [modal, show] = useState<Modal | null>(current.done ? "end" : null);
  const [preview, setPreview] = useState<number | null>(null);
  const [resident, pin] = useState(-1),
    [hover, highlight] = useState(-1);
  const [room, selectRoom] = useState(5),
    [key, selectCard] = useState("primer");
  const [mission, choose] = useState(current.mission),
    [newSeed, setSeed] = useState(current.seed);
  const [playback, play] = useState<number | null>(null),
    [step, seek] = useState(-1),
    [pause, hold] = useState(false),
    [speed, rate] = useState(1);
  const [notice, say] = useState("");
  const [pending, confirm] = useState("");
  const log = playback === null ? undefined : current.logs[playback];
  const g = useMemo(() => frame(current, log, step), [current, log, step]);
  const settled = step === rooms.length - 1;
  const p = player(g),
    m = missions[g.mission],
    live = era(g);
  const e = log ? (log.turn - 1) % 3 : (preview ?? live),
    view = e !== live && !log;
  const shownTurn = log?.turn ?? g.turn;
  const steps = useMemo(() => stepsFor(mission), [mission]);
  const progress = guided
    ? current.done
      ? steps.length
      : steps.findIndex((s) => s.turn === current.turn) + current.actions.length
    : undefined;
  const lesson =
    progress !== undefined && !log && !view ? steps[progress] : undefined;
  const matching =
    lesson &&
    ((modal === "room" && lesson.target === "room" + room) ||
      (modal === "card" && lesson.target === "card" + key));
  // Practice exposes one real option up front. Other objects are inspectable.
  const available = options(g);
  const ops = guided ? [] : available;
  const guidedAction = matching
    ? available.find((o) => o.id === lesson.id)
    : undefined;
  const active = hover >= 0 ? hover : resident;
  const selected = card(key, g.mission);
  const advice =
    modal === "card" && !guided && !view && !log && !g.done
      ? (lessonPlan(g, key)?.text ?? blockedProject(g, key))
      : undefined;
  const arrival = resident >= 0 ? destination(g, resident) : undefined;
  const index = g.mission + "-" + g.seed;
  const checklist = goals(g, g.done || !view ? 2 : e);
  const latest = g.logs.at(-1);
  const completed = goals(g).every(Boolean);
  const eventTurn = Math.ceil(g.turn / 3) * 3,
    ev = events[eventId(g, eventTurn)];
  const close = () => show(null);
  useEffect(() => {
    try {
      localStorage.setItem(saveKey, JSON.stringify(session));
    } catch {
      warn(true);
    }
  }, [session, saveKey]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => say(""), 3600);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (!log || pause || step >= rooms.length - 1 || modal) return;
    const ms = step < 0 ? 850 : log.lines[step].length ? 1650 : 260;
    const id = setTimeout(() => seek(step + 1), ms / speed);
    return () => clearTimeout(id);
  }, [log, pause, step, speed, modal]);
  function restart(id: number, s: number) {
    save({ g: start(id, s), undo: [], best });
    close();
    setPreview(null);
    pin(-1);
    highlight(-1);
    play(null);
    say("");
  }
  function run(id: string, force = false) {
    if (guided && lesson?.id !== id) return;
    const next = act(g, id);
    if (next === g) return;
    const lost = g.facts.filter(
      (f) =>
        !next.facts.some((n) => n.id === f.id) &&
        (!f.id.startsWith("print") ||
          g.published.some((x) => "print" + x.key === f.id)),
    );
    if (lost.length && !force) {
      confirm(id);
      show("confirm");
      return;
    }
    save({ g: next, best, undo: [...undo, g] });
    say(
      lost.length
        ? "History rewritten · " + lost.length + " changes"
        : next.actions.at(-1)!.split(" · ")[0],
    );
    close();
    highlight(-1);
  }
  const back = () => {
    if (undo.length) {
      save({ g: undo.at(-1)!, best, undo: undo.slice(0, -1) });
      say("Last action undone");
      setPreview(null);
    }
  };
  function replay(i: number) {
    close();
    setPreview(null);
    play(i);
    seek(-1);
    hold(false);
    pin(-1);
    highlight(-1);
    say("");
  }
  function skip() {
    play(null);
    if (current.done) show("end");
  }
  function end() {
    if (guided && lesson?.id !== "end") return;
    const next = finish(g);
    save({
      g: next,
      undo: [],
      best:
        next.done && goals(next).every(Boolean)
          ? { ...best, [index]: Math.max(best[index] || 0, score(next)) }
          : best,
    });
    replay(g.turn - 1);
  }
  function action(o?: Option) {
    if (!o || view || log) return null;
    return (
      <button
        key={o.id}
        className="action"
        disabled={!!o.reason}
        onClick={() => run(o.id)}
        data-testid={o.id}
        aria-current={guidedAction === o ? "step" : undefined}
      >
        <span>
          <strong>{o.label}</strong>
          {!guided && (
            <small>
              {o.reason ||
                (modal === "card" || modal === "supply" ? "" : o.detail)}
            </small>
          )}
        </span>
        <b>{o.cost} ◆</b>
      </button>
    );
  }
  const op = (id: string) => action(ops.find((o) => o.id === id));
  const pick = (k: string, from: "card" | "supply") => {
    selectCard(k);
    show(from);
  };
  const openGuide = (id = current.mission) => {
    choose(id);
    show("guide");
  };
  const leaveGuide = () => {
    location.hash = "";
  };
  const startGames = () => {
    if (guided) return openGuide();
    choose(g.mission);
    setSeed(seed());
    show("games");
  };
  const tasks = (
    <div className="tasks">
      {m.objectives.map((s, i) => (
        <div key={s} className={checklist[i] ? "met" : ""}>
          <i>{checklist[i] && <Check size={13} />}</i>
          {s}
        </div>
      ))}
    </div>
  );
  const intro = [
    rooms[homes[m.author]] +
      " is " +
      names[m.author] +
      "’s favourite. Walk there to place your primer.",
    "Place the writing kit to publish a new discovery.",
    "Open the clue for another way to find the next lesson.",
  ];
  const message =
    (!view && reminder(g)) ||
    notice ||
    (g.done
      ? "The final Future has settled."
      : view
        ? "Viewing " + years[e] + " · Return to " + years[live] + " to act."
        : g.ap === 0
          ? "All actions spent. End your turn to see the house respond."
          : g.turn === 1 && g.placed.some((x) => x.key === "primer")
            ? "Lesson ready. End your turn to roll the rooms."
            : g.turn === 1 && p.room === homes[m.author]
              ? "Select the primer in your hand to place it here."
              : g.turn <= 3 && !g.actions.length
                ? intro[g.turn - 1]
                : g.turn <= 3
                  ? "Inspect a room or choose a card from your hand."
                  : "Select a room to walk, inspect or prepare a check.");
  const titles: Record<Modal, string> = {
    games: "Choose a mystery",
    guide: "Walkthrough",
    rules: "How to play",
    history: "History",
    room: rooms[room],
    person: names[resident],
    card: selected.name,
    supply: selected.name,
    goals: m.title,
    end: completed
      ? guided
        ? "Walkthrough complete"
        : "History restored"
      : "History unsettled",
    hint: "A clue for turn " + g.turn,
    decks: "The Courtyard",
    confirm: "Rewrite history?",
    compare: "Compare eras",
  };
  return (
    <>
      <main>
        <header>
          <div className="brand">
            <span className="seal">
              <Bell size={25} />
            </span>
            <div>
              <h1>The Thirteenth Bell</h1>
              <small>Blackwood Manor</small>
            </div>
          </div>
          <div className="clock">
            <div className="tick-label">
              Cycle {roman[Math.ceil(shownTurn / 3)]} <i /> Turn {shownTurn} of
              9
            </div>
            <div className="ticks">
              {Array.from({ length: 9 }, (_, i) => (
                <b
                  key={i}
                  className={
                    i === shownTurn - 1
                      ? "now"
                      : i < shownTurn - 1
                        ? "past"
                        : ""
                  }
                >
                  {i < shownTurn - 1 ? <Check size={13} /> : i + 1}
                </b>
              ))}
            </div>
          </div>
          <nav>
            <Tip text="Read the rules, card effects and scoring">
              <button aria-label="Rules" onClick={() => show("rules")}>
                <BookOpen />
                <span>Rules</span>
              </button>
            </Tip>
            <Tip text="Review actions, room dice and discoveries">
              <button aria-label="History" onClick={() => show("history")}>
                <History />
                <span>History</span>
              </button>
            </Tip>
            <Tip
              text={
                guided
                  ? "View all steps or leave the walkthrough"
                  : "Choose a scenario, restart or change the seed"
              }
            >
              <button
                className="icon"
                data-testid="games"
                aria-label="Game menu"
                onClick={startGames}
              >
                <Menu />
              </button>
            </Tip>
          </nav>
        </header>
        <section className="layout">
          <aside className="residents panel">
            <h3>
              <Users />
              Residents
            </h3>
            <div className="roster">
              {names.map((name, i) => {
                const loc = g.locations[e][i];
                const rank = level(g, i, e);
                const gained = log && rank > log.levels[i];
                return (
                  <Tip
                    key={name}
                    text={
                      traits[i] +
                      " · " +
                      rooms[homes[i]] +
                      " always succeeds. Select to inspect skills and pin room odds."
                    }
                  >
                    <button
                      className={
                        "person" +
                        (active === i ? " focus" : "") +
                        (gained ? " gained" : "")
                      }
                      onClick={() => {
                        pin(i);
                        show("person");
                      }}
                      onMouseEnter={() => highlight(i)}
                      onMouseLeave={() => highlight(-1)}
                      onFocus={() => highlight(i)}
                      onBlur={() => highlight(-1)}
                    >
                      <Face i={i} age={e} />
                      <span>
                        <strong>
                          {name}
                          {gained ? " ↑" : ""}
                        </strong>
                        <small>{rooms[loc]}</small>
                        <span className="skill">
                          {m.skill}
                          <span className="points">
                            {[1, 2, 3].map((j) => (
                              <b
                                key={j}
                                className={j <= rank ? "filled" : ""}
                              />
                            ))}
                          </span>
                        </span>
                      </span>
                    </button>
                  </Tip>
                );
              })}
            </div>
            <button
              className="legend"
              aria-label={
                resident >= 0
                  ? "Clear " + names[resident] + "’s odds"
                  : undefined
              }
              disabled={resident === -1}
              onClick={() => {
                pin(-1);
                highlight(-1);
              }}
            >
              {resident >= 0 ? (
                <>
                  {names[resident]}’s odds <X size={14} />
                </>
              ) : (
                <>
                  <Star size={13} fill="currentColor" /> Favourite room
                </>
              )}
            </button>
          </aside>
          <section className="table">
            <div className="eras">
              {eras.map((label, i) => {
                const Icon = [Sunset, Sun, Moon][i];
                return (
                  <Tip
                    key={i}
                    text={
                      i === live
                        ? "Your current era. Select to compare rooms across time."
                        : "Inspect " + years[i] + " without travelling."
                    }
                  >
                    <button
                      className={"era e" + i + (e === i ? " current" : "")}
                      disabled={!!log}
                      onClick={() =>
                        i === live && e === live
                          ? show("compare")
                          : setPreview(i === live ? null : i)
                      }
                    >
                      <Icon />
                      <span>
                        <strong>{label}</strong>
                        <small>
                          {years[i]}
                          {i === (log ? e : live) ? " · Active" : ""}
                        </small>
                      </span>
                      <Mini g={g} e={i} />
                    </button>
                  </Tip>
                );
              })}
            </div>
            <Board
              key={shownTurn}
              g={g}
              e={e}
              log={log}
              step={step}
              who={active}
              guideTarget={lesson?.target}
              inspect={(i) => {
                selectRoom(i);
                show("room");
              }}
            />
            <div className="status" aria-live="polite">
              {log ? (
                <>
                  <Dices />{" "}
                  {step < 0
                    ? "Residents move and twelve dice roll…"
                    : settled
                      ? "All twelve rooms resolved · See History for the rolls"
                      : rooms[step] +
                        " · " +
                        (log.lines[step].length
                          ? "Room events"
                          : "No new discoveries")}
                </>
              ) : lesson ? (
                <button
                  className="guide-step"
                  onClick={() => openGuide()}
                  aria-label={
                    "Walkthrough steps. Step " +
                    lesson.number +
                    " of " +
                    steps.length +
                    ". " +
                    lesson.instruction
                  }
                >
                  <b>
                    Step {lesson.number}/{steps.length}
                  </b>
                  <span>{lesson.instruction}</span>
                  <ListOrdered />
                </button>
              ) : (
                <>
                  <Hourglass />
                  <strong>{rooms[p.room]}</strong>
                  <span>
                    {issue
                      ? "Storage unavailable. This game will not persist."
                      : message}
                  </span>
                  {!view && !guided && (
                    <button className="guide-open" onClick={() => openGuide()}>
                      <ListOrdered /> Walkthrough
                    </button>
                  )}
                  <button
                    onClick={() => show(view ? "compare" : "hint")}
                    aria-label="Show a hint"
                  >
                    <Lightbulb />
                  </button>
                </>
              )}
            </div>
          </section>
          <aside className="side">
            <button className="objective panel" onClick={() => show("goals")}>
              <h3>
                <Flag />
                {view && !g.done ? eras[e] : "Future"} goals <ChevronRight />
              </h3>
              <h2>{m.title}</h2>
              {tasks}
            </button>
            <div className="market panel">
              <button className="section-title" onClick={() => show("decks")}>
                <h3>
                  <Layers />
                  Supplies <ChevronRight />
                </h3>
                <small>Courtyard</small>
              </button>
              <div className="supplies">
                {g.supply.slice(0, 4).map((k) => (
                  <Tip
                    key={k}
                    text={
                      card(k, g.mission).info + " Collect in the Courtyard."
                    }
                  >
                    <button onClick={() => pick(k, "supply")}>
                      <Art n={card(k, g.mission).art} />
                      <small>{card(k, g.mission).name}</small>
                    </button>
                  </Tip>
                ))}
              </div>
              <button className="supply-caption" onClick={() => show("decks")}>
                Collect in the Courtyard
              </button>
            </div>
            <Tip text={ev[1]}>
              <button className="event panel" onClick={() => show("decks")}>
                <i className="deck" />
                <span>
                  <small>Event · Turn {eventTurn}</small>
                  <strong>{ev[0]}</strong>
                </span>
              </button>
            </Tip>
          </aside>
        </section>
        <footer>
          {log ? (
            <div className="playbar" aria-live="polite">
              <div>
                <small>Turn {shownTurn} · The house responds</small>
                <h2>
                  {step < 0
                    ? "Rolling the dice"
                    : settled
                      ? "Resolution complete"
                      : rooms[step] + " · " + log.rolls[step]}
                </h2>
                <p>
                  {step < 0
                    ? log.event
                    : settled
                      ? summary(log)
                      : log.lines[step].join(" ") ||
                        "No activity in this room."}
                </p>
              </div>
              <div className="controls">
                {!settled && (
                  <>
                    <button onClick={() => hold(!pause)}>
                      {pause ? <Play /> : <Pause />}
                      {pause ? "Play" : "Pause"}
                    </button>
                    <button
                      onClick={() => {
                        hold(true);
                        seek(Math.min(step + 1, rooms.length - 1));
                      }}
                    >
                      <StepForward />
                      Step
                    </button>
                    <button onClick={() => rate(speed === 1 ? 2 : 1)}>
                      {speed}×
                    </button>
                  </>
                )}
                <button onClick={() => replay(playback!)} aria-label="Replay">
                  <RotateCcw />
                </button>
                <button
                  className="primary"
                  data-testid="skip"
                  aria-current={guided ? "step" : undefined}
                  onClick={skip}
                >
                  {settled ? "Continue" : "Skip"}
                  <SkipForward />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="ap">
                <small>Your actions</small>
                <div className="crystals">
                  {Array.from({ length: Math.max(4, g.ap) }, (_, j) => (
                    <i key={j} className={j < g.ap ? "on" : ""} />
                  ))}
                  <b>{g.ap}/4</b>
                </div>
                <button disabled={!undo.length} onClick={back}>
                  <Undo2 />
                  Undo
                </button>
              </div>
              <section className="hand">
                <small>Your hand · {p.hand.length}/5</small>
                <div>
                  {p.hand.map((k, i) => (
                    <HandCard
                      key={k}
                      id={k}
                      index={i - (p.hand.length - 1) / 2}
                      g={g}
                      open={() => pick(k, "card")}
                      guided={lesson?.target === "card" + k}
                    />
                  ))}
                  {!p.hand.length && (
                    <button onClick={() => show("decks")}>
                      Find more supplies
                    </button>
                  )}
                </div>
              </section>
              <div className="end">
                <Tip text="Resolve all twelve rooms and bank unused actions. You can undo until then.">
                  <button
                    className="primary"
                    data-testid="end"
                    disabled={!!lesson && lesson.id !== "end"}
                    aria-current={
                      lesson?.id === "end" || (guided && view)
                        ? "step"
                        : undefined
                    }
                    onClick={() =>
                      g.done ? show("end") : view ? setPreview(null) : end()
                    }
                  >
                    {g.done
                      ? "Results"
                      : view
                        ? "Return to " + eras[live]
                        : "End turn"}{" "}
                    <ArrowRight />
                  </button>
                </Tip>
                <small>
                  {guided && !g.done
                    ? "Guided practice"
                    : g.done
                      ? "Nine turns complete"
                      : g.turn === 9
                        ? "Final resolution"
                        : "Next · " +
                          eras[(live + 1) % 3] +
                          " " +
                          years[(live + 1) % 3]}
                </small>
              </div>
            </>
          )}
        </footer>
      </main>
      {modal && (
        <ModalBox key={modal} title={titles[modal]} close={close}>
          {modal === "guide" && (
            <Guidebook
              mission={mission}
              steps={steps}
              progress={progress}
              resume={close}
              reset={() => restart(practice, practiceSeed)}
              leave={leaveGuide}
            />
          )}
          {guidedAction && lesson && (
            <>
              <h4>
                Step {lesson.number} of {steps.length} · {eras[live]}
              </h4>
              {lesson.number === 1 && <p>{m.story}</p>}
              <p>{lesson.why}</p>
              {action(guidedAction)}
              <small>
                ◆ Each diamond is one action. You have {g.ap} left this turn.
              </small>
            </>
          )}
          {lesson &&
            !matching &&
            (modal === "room" ||
              modal === "card" ||
              modal === "supply" ||
              modal === "decks") && (
              <p className="suggestion">
                Close to continue step {lesson.number}. {lesson.instruction}
              </p>
            )}
          {modal === "room" && !guidedAction && (
            <>
              <p className="eyebrow">
                {eras[e]} · {years[e]}{" "}
                {room === p.room && !view ? " · Your location" : ""}
              </p>
              {op("go:" + room)}
              {homes.includes(room) && (
                <p>★ {names[homes.indexOf(room)]} always passes checks here.</p>
              )}
              <div className="odds">
                {names.map((n, i) => {
                  const limit = threshold(g, room, i, e);
                  return (
                    <button
                      key={n}
                      onClick={() => {
                        pin(i);
                        show("person");
                      }}
                    >
                      <Face i={i} age={e} />
                      {n}
                      <b>
                        {limit === 1 ? "★" : limit + "+"} ·{" "}
                        {Math.round(((7 - limit) * 100) / 6)}%
                      </b>
                    </button>
                  );
                })}
              </div>
              <h4>In this room</h4>
              {reservations(g, room, e).map((s) => (
                <p key={s}>⌛︎ Slot reserved for {s}</p>
              ))}
              {items(g, room, e).length === 0 &&
                !reservations(g, room, e).length && (
                  <p>Three empty slots. Place a card here from your hand.</p>
                )}
              {items(g, room, e).map((k) => (
                <div key={k} className="item">
                  <Art n={card(k, g.mission).art} />
                  <div>
                    <strong>{card(k, g.mission).name}</strong>
                    <small>{card(k, g.mission).info}</small>
                    {room === p.room && op("take:" + k)}
                  </div>
                </div>
              ))}
              {p.room === room && !guided && !view && !g.done && !log && (
                <>
                  {op("repair")}
                  {ops.filter((x) => /^(copy|search):/.test(x.id)).map(action)}
                  <h4>Prepare a resident</h4>
                  <small>
                    One action adds +1 here. Two guarantee a check. Skills and
                    equipment are still required.
                  </small>
                  <div className="prep">
                    {names.map((n, i) => (
                      <div key={n}>
                        <b>{n}</b>
                        {threshold(g, room, i) === 1 ? (
                          <small>Guaranteed ★</small>
                        ) : (
                          ops
                            .filter(
                              (o) =>
                                o.id === "prep:" + i || o.id === "boost:" + i,
                            )
                            .map((o) => (
                              <button
                                key={o.id}
                                disabled={!!o.reason}
                                aria-label={o.label}
                                data-testid={o.id}
                                onClick={() => run(o.id)}
                              >
                                {o.cost === 1 ? "+1" : "Guarantee"} · {o.cost} ◆
                              </button>
                            ))
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
              <button className="link" onClick={() => show("compare")}>
                Compare all three eras <ArrowRight />
              </button>
            </>
          )}
          {modal === "person" && (
            <>
              <div className="bio">
                <Face i={resident} age={e} />
                <div>
                  <h2>{traits[resident]}</h2>
                  <p>
                    ★ {rooms[homes[resident]]} · {talents[resident]} III
                  </p>
                </div>
              </div>
              <div className="split">
                {eras.map((s, i) => (
                  <div key={s}>
                    <b>{s}</b>
                    <small>{rooms[g.locations[i][resident]]}</small>
                    <p>
                      {m.skill} {roman[level(g, resident, i)]}
                    </p>
                  </div>
                ))}
              </div>
              <h4>Intentions</h4>
              <p>
                {arrival !== undefined
                  ? g.locations[e][resident] === arrival
                    ? "Staying in the " + rooms[arrival] + "."
                    : "Heading to the " + rooms[arrival] + "."
                  : "Exploring nearby rooms, drawn to the " +
                    rooms[homes[resident]] +
                    "."}
              </p>
              <h4>Knowledge & possessions</h4>
              {g.facts
                .filter((f) => f.era <= e && f.text.startsWith(names[resident]))
                .map((f) => (
                  <p key={f.id}>
                    {f.id.startsWith("print")
                      ? f.text.split(". Collect")[0] +
                        ". " +
                        (g.protected.includes(f.id.slice(5))
                          ? "Copy protected."
                          : "Collect it in the Future.")
                      : f.text}
                    <small>
                      Turn {f.turn} · {rooms[f.room]} ·{" "}
                      {f.requires
                        .map((k) =>
                          k.startsWith("skill")
                            ? m.skill + " " + roman[Number(k.at(-1))]
                            : card(k, g.mission).name,
                        )
                        .join(" + ")}
                    </small>
                  </p>
                ))}
              {!level(g, resident, e) && (
                <p>
                  No {m.skill.toLowerCase()} lessons yet. Place a primer in the{" "}
                  {rooms[homes[resident]]} for guaranteed learning.
                </p>
              )}
              <h4>Room checks · {eras[e]}</h4>
              <div className="odds-list">
                {rooms.map((s, i) => (
                  <span key={i}>
                    {s}
                    <b>
                      {threshold(g, i, resident, e) === 1
                        ? "★"
                        : threshold(g, i, resident, e) + "+"}
                    </b>
                  </span>
                ))}
              </div>
              <button className="primary" onClick={close}>
                Show odds on the board <ArrowRight />
              </button>
            </>
          )}
          {modal === "compare" && (
            <>
              <p>
                Each room shows its residents and objects. Select an era to
                inspect it.
              </p>
              <div className="split">
                {eras.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => {
                      setPreview(i === live ? null : i);
                      close();
                    }}
                  >
                    <b>
                      {s} · {years[i]}
                    </b>
                    <Mini g={g} e={i} />
                  </button>
                ))}
              </div>
              {rooms.map((r, j) => (
                <div key={r}>
                  <h4>{r}</h4>
                  <div className="split">
                    {eras.map((s, i) => (
                      <small key={s}>
                        {[
                          ...names.filter((_, n) => g.locations[i][n] === j),
                          ...items(g, j, i).map((k) => card(k, g.mission).name),
                        ].join(", ") || "—"}
                      </small>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
          {!guidedAction && (modal === "card" || modal === "supply") && (
            <>
              <div className="feature">
                <Art n={selected.art} />
              </div>
              <h4>
                {selected.kind}{" "}
                {g.protected.includes(key) && "· Protected through time"}
              </h4>
              <p>{selected.info}</p>
              {advice && <p className="suggestion">{advice}</p>}
              {view ? (
                <button
                  className="link"
                  onClick={() => {
                    setPreview(null);
                    close();
                  }}
                >
                  Return to {eras[live]} to act
                </button>
              ) : (
                <>
                  {modal === "card" && (
                    <p>
                      <MapPin size={15} /> {rooms[p.room]} · {eras[live]}
                    </p>
                  )}
                  {op((modal === "card" ? "put:" : "buy:") + key)}
                  {key === "blank" &&
                    ops.filter((o) => o.id.startsWith("copy:")).map(action)}
                  {modal === "supply" && op("go:11")}
                </>
              )}
            </>
          )}
          {modal === "goals" && (
            <>
              <p>{m.story}</p>
              <h4>Final Future · 100 points</h4>
              {tasks}
              <h4>Bonus challenges · 20 points each</h4>
              {bonuses(g).map(([title, yes]) => (
                <p key={title}>
                  {yes ? "✓" : "○"} {title}
                </p>
              ))}
              <p>{g.unused} unused actions banked · 1 point each</p>
              <button className="link" onClick={() => show("hint")}>
                Get a clue <Lightbulb />
              </button>
            </>
          )}
          {modal === "hint" && <Hint g={g} />}
          {modal === "decks" && (
            <>
              <p>
                Walk to the Courtyard to collect a face-up card for one action.
                The next card replaces it.
              </p>
              {op("go:11")}
              {g.supply.slice(0, 4).map((k) => (
                <div className="item" key={k}>
                  <Art n={card(k, g.mission).art} />
                  {op("buy:" + k) ?? card(k, g.mission).name}
                </div>
              ))}
              <h4>House event · Turn {eventTurn}</h4>
              <h2>{ev[0]}</h2>
              <p>{ev[1]}</p>
            </>
          )}
          {modal === "history" && (
            <>
              <small>
                Deal {g.seed} · {g.unused} unused actions banked
              </small>
              {!latest && (
                <p>
                  End your first turn to roll the rooms. The story of each turn
                  will appear here.
                </p>
              )}
              {g.actions.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
              {[...g.logs].reverse().map((l) => (
                <details key={l.turn} open={l.turn === latest?.turn}>
                  <summary>
                    Turn {l.turn} · {eras[(l.turn - 1) % 3]}{" "}
                    {l.event && "· " + l.event}
                  </summary>
                  <p>{l.actions.join(" / ") || "No actions spent"}</p>
                  <button className="link" onClick={() => replay(l.turn - 1)}>
                    Replay turn <Play />
                  </button>
                  {rooms.map((r, j) => (
                    <div className="record" key={r}>
                      <span>{dice[l.rolls[j]]}</span>
                      <div>
                        <b>{r}</b>
                        <small>
                          {l.lines[j].join(" ") || "No discoveries"}
                        </small>
                        <small>
                          {names
                            .map(
                              (n, i) =>
                                n[0] +
                                (l.checks[j][i] <= l.rolls[j] ? " ✓" : " ×"),
                            )
                            .join(" · ")}
                        </small>
                      </div>
                    </div>
                  ))}
                </details>
              ))}
            </>
          )}
          {modal === "games" && (
            <>
              <button className="link" onClick={() => openGuide(mission)}>
                <ListOrdered /> Walkthrough · {missions[mission].title}
              </button>
              <p>
                Starting a new game replaces this playthrough. Personal bests
                stay on this device.
              </p>
              {missions.map((q, i) => (
                <button
                  className={"mission " + (i === mission ? "chosen" : "")}
                  key={q.title}
                  data-testid={"mission" + i}
                  onClick={() => choose(i)}
                >
                  <small>
                    {roman[i + 1] || "IV"} · {q.difficulty}
                  </small>
                  <strong>{q.title}</strong>
                  <span>{q.story}</span>
                </button>
              ))}
              <label>
                Deal number{" "}
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="999999"
                  value={newSeed || ""}
                  onChange={(ev) => setSeed(Number(ev.target.value))}
                />
              </label>
              <button className="link" onClick={() => setSeed(seed())}>
                Shuffle
              </button>
              <div className="controls">
                <button onClick={() => restart(current.mission, current.seed)}>
                  Restart current
                </button>
                <button
                  className="primary"
                  disabled={
                    newSeed < 1 ||
                    newSeed > 999999 ||
                    !Number.isInteger(newSeed)
                  }
                  data-testid="start"
                  onClick={() => restart(mission, newSeed)}
                >
                  Start game <ArrowRight />
                </button>
              </div>
            </>
          )}
          {modal === "end" && (
            <>
              <div className="result">
                <Sparkles />
                <p>{m.title}</p>
                <h1>{score(g)} points</h1>
                <small>
                  {guided
                    ? "Practice score"
                    : "Personal best · " + (best[index] ?? "—")}{" "}
                  · Deal {g.seed}
                </small>
              </div>
              {tasks}
              {!completed && (
                <p className="suggestion">
                  <strong>Next time · </strong>
                  {retryTip(g)}
                </p>
              )}
              <h4>Final Future · {completed ? 100 : 0} points</h4>
              {!completed && (
                <small>
                  All three goals earn the 100 points and qualify for a personal
                  best.
                </small>
              )}
              {bonuses(g).map(([title, ok]) => (
                <p key={title}>
                  {ok ? "✓ +20" : "○ +0"} · {title}
                </p>
              ))}
              <p>+{g.unused} · Unused actions</p>
              <div className="controls">
                <button onClick={() => show("history")}>Review</button>
                <button
                  data-testid="retry"
                  onClick={() => restart(g.mission, g.seed)}
                >
                  {guided ? "Practice again" : "Same deal"}
                </button>
                <button
                  className="primary"
                  onClick={guided ? leaveGuide : startGames}
                >
                  {guided ? "Return to my game" : "New game"}
                </button>
              </div>
            </>
          )}
          {modal === "confirm" && (
            <>
              <p>
                Removing this cause also removes these outcomes. Copies you
                carried through time are safe.
              </p>
              {g.facts
                .filter(
                  (f) => !act(g, pending).facts.some((n) => n.id === f.id),
                )
                .map((f) => (
                  <p key={f.id}>
                    −{" "}
                    {f.id.startsWith("print")
                      ? "Publication: " + card(f.id.slice(5), g.mission).name
                      : f.text}
                  </p>
                ))}
              <button className="primary" onClick={() => run(pending, true)}>
                Rewrite history
              </button>
            </>
          )}
          {modal === "rules" && (
            <>
              <button className="link" onClick={() => openGuide()}>
                <ListOrdered /> Walkthrough
              </button>
              <h4>1 · Change the final Future</h4>
              <p>
                {m.story} You have three cycles of Past → Present → Future.
                Check all three goals at the end of turn nine. Your game saves
                automatically in this browser.
              </p>
              <h4>2 · Spend four actions</h4>
              <p>
                The hourglass is you. Select a room to preview the walk. One
                doorway costs one action. Click your room to search, collect
                items, or improve room checks. Choose a card in hand to place
                it. Your hand and position travel automatically.
              </p>
              <h4>3 · Let the house respond</h4>
              <p>
                Residents move, then each room rolls one die shared by everyone.
                A 3+ succeeds on 3, 4, 5 or 6. A favourite room ★ always
                succeeds. Select a portrait to see the odds. Residents can learn
                and craft from anywhere. Attendance and meetings require their
                actual presence.
              </p>
              <h4>4 · Teach the past</h4>
              <p>
                Place a primer in the Past. Put a writing kit in the Present
                where the author will succeed. Collect the book in the Future.
                Bring it back to teach their younger self. Repeat for mastery.
                Each level needs the previous one before the roll. Picking up a
                placed card rewrites its history. Collected books survive.
              </p>
              <h4>5 · Complete the project</h4>
              <p>
                {g.mission === 1
                  ? "Research beside the volatile flame. Preserve the book before removing the flame. Put the crystal lens in the Observatory."
                  : g.mission === 2
                    ? "Plant seeds in the Courtyard once Henry reaches Botany III. Send the invitation early enough to bring Margaret and Henry to the Ballroom."
                    : "After Alice masters Weaving III, place loom and silk together in the Workshop. Prepare her there for a guaranteed check. Invitations move guests up to two doors each turn."}
                {g.mission === 3
                  ? " Repair the mechanism in the Grand Hall too."
                  : ""}
              </p>
              <button className="link" onClick={() => show("hint")}>
                Clue for this turn <Lightbulb />
              </button>
            </>
          )}
        </ModalBox>
      )}
    </>
  );
}
import { guides as decadeGuides } from "./manor/catalog";
import { Manor } from "./manor/Manor";
import "./manor/manor.css";
const root = createRoot(document.getElementById("root")!);
function renderGame() {
  const practice = guideLinks.indexOf(location.hash);
  root.render(
    new URLSearchParams(location.search).has("classic") ? (
      <App key={practice} practice={practice} />
    ) : (
      <Manor
        key={location.hash}
        practice={decadeGuides.findIndex(
          (d) => location.hash === "#walkthrough/" + d.slug,
        )}
      />
    ),
  );
}
window.addEventListener("hashchange", renderGame);
renderGame();
