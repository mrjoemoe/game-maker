import {
  ArrowDownLeft,
  BedDouble,
  Frame,
  Clock3,
  Telescope,
  BookOpen,
  Landmark,
  Music2,
  Flower2,
  Feather,
  Hammer,
  CookingPot,
  Trees,
  Hourglass,
  Star,
} from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  useFloating,
  autoUpdate,
  flip,
  shift,
  offset,
  useHover,
  useFocus,
  useDismiss,
  useInteractions,
  FloatingPortal,
  safePolygon,
} from "@floating-ui/react";
import { Face, Art } from "./art";
import { card, homes, names, rooms } from "./content";
import {
  burnt,
  reservations,
  era,
  has,
  items,
  path,
  player,
  threshold,
  type Game,
  type Log,
} from "./game";
export const symbols = [
  BedDouble,
  Frame,
  Clock3,
  Telescope,
  BookOpen,
  Landmark,
  Music2,
  Flower2,
  Feather,
  Hammer,
  CookingPot,
  Trees,
];
export function Tip({ text, children }: { text: string; children: ReactNode }) {
  const [open, set] = useState(false);
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: set,
    placement: "top",
    whileElementsMounted: autoUpdate,
    middleware: [offset(10), flip(), shift({ padding: 10 })],
  });
  const events = useInteractions([
    useHover(context, {
      delay: { open: 450 },
      handleClose: safePolygon(),
      mouseOnly: true,
    }),
    useFocus(context),
    useDismiss(context),
  ]);
  return (
    <span
      className="tip-anchor"
      ref={refs.setReference}
      {...events.getReferenceProps()}
    >
      {children}
      {open && (
        <FloatingPortal>
          <span
            role="tooltip"
            ref={refs.setFloating}
            style={floatingStyles}
            {...events.getFloatingProps()}
          >
            {text}
          </span>
        </FloatingPortal>
      )}
    </span>
  );
}
export function Mini({ g, e }: { g: Game; e: number }) {
  return (
    <span className="mini" aria-hidden="true">
      {rooms.map((_, i) => (
        <i
          key={i}
          className={
            items(g, i, e).length
              ? "loaded"
              : g.locations[e].includes(i)
                ? "occupied"
                : ""
          }
        >
          {e === era(g) && i === player(g).room ? "◆" : ""}
        </i>
      ))}
    </span>
  );
}
export const dice = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
export function Board({
  g,
  e,
  log,
  step,
  inspect,
  guideTarget,
  who,
}: {
  g: Game;
  e: number;
  log?: Log;
  step: number;
  inspect: (i: number) => void;
  guideTarget?: string;
  who: number;
}) {
  const [hover, setHover] = useState(-1);
  const p = player(g),
    view = e !== era(g);
  const route = hover >= 0 && !view && !log ? path(p.room, hover) : [];
  const positions = log ? (step < 0 ? log.before : log.after) : g.locations[e];
  const map = useRef<HTMLDivElement>(null);
  const last = useRef({ room: p.room, positions });
  useLayoutEffect(() => {
    const origin = last.current;
    last.current = { room: p.room, positions };
    if (
      !map.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const tiles = Array.from(
      map.current.querySelectorAll<HTMLElement>(".room"),
    );
    function travel(origin: number, end: number, selector: string) {
      if (origin === end) return;
      const token = tiles[end].querySelector<HTMLElement>(selector);
      if (!token) return;
      const stops = [origin, ...path(origin, end)];
      const box = tiles[end].getBoundingClientRect();
      const frames = stops.map((n) => {
        const start = tiles[n].getBoundingClientRect();
        return {
          transform:
            "translate(" +
            (start.left - box.left) +
            "px," +
            (start.top - box.top) +
            "px)",
        };
      });
      const movement = token.animate(frames, {
        duration: 185 * (stops.length - 1),
        easing: "ease-in-out",
      });
      tiles[end].style.zIndex = "4";
      movement.onfinish = () => {
        tiles[end].style.zIndex = "";
      };
    }
    travel(origin.room, p.room, ".pawn");
    positions.forEach((r, i) =>
      travel(origin.positions[i], r, '[aria-label="' + names[i] + '"]'),
    );
  }, [p.room, positions]);
  return (
    <div ref={map} className={"map era" + e}>
      {rooms.map((room, r) => {
        const here = r === p.room && !view;
        const Icon = symbols[r],
          locals = items(g, r, e),
          residents = positions
            .map((loc, i) => (loc === r ? i : -1))
            .filter((i) => i >= 0);
        const fav = homes.indexOf(r),
          how = path(p.room, r).length;
        const tag =
          r === 4 && burnt(g, e)
            ? "Scorched"
            : r === 9 && has(g, "dress", e)
              ? "Dress sewn"
              : r === 2 && has(g, "bell", e)
                ? "Restored"
                : r === 11 && has(g, "rose", e)
                  ? "In bloom"
                  : r === 3 && has(g, "cold", e)
                    ? "Cold light"
                    : "";
        const reserved = reservations(g, r, e);
        const help = [
          room +
            (view
              ? " · Inspect only"
              : here
                ? " · You are here. Inspect this room."
                : " · " +
                  how +
                  " action" +
                  (how === 1 ? "" : "s") +
                  " to walk"),
          fav >= 0 ? names[fav] + " always succeeds here." : "",
          locals.map((k) => card(k, g.mission).name).join(", "),
          reserved.length ? "Reserved for " + reserved.join(", ") : "",
          residents.length
            ? "Here: " + residents.map((i) => names[i]).join(", ")
            : "",
        ]
          .filter(Boolean)
          .join("\n");
        const book = g.published.find((x) => x.era <= e && x.room === r);
        const slots = locals.filter(
          (k) => !g.published.some((x) => x.key === k),
        );
        const target = who >= 0 ? threshold(g, r, who, e) : 0;
        return (
          <Tip key={room} text={help}>
            <button
              data-testid={"room" + r}
              aria-current={guideTarget === "room" + r ? "step" : undefined}
              aria-label={help}
              className={
                "room r" +
                r +
                (here ? " here" : "") +
                (route.includes(r) ? " path" : "") +
                (step < rooms.length - 1 && step === r && log
                  ? " resolving"
                  : "") +
                (who >= 0 && residents.includes(who) ? " tracked" : "")
              }
              onClick={() => inspect(r)}
              onMouseEnter={() => setHover(r)}
              onMouseLeave={() => setHover(-1)}
              onFocus={() => setHover(r)}
              onBlur={() => setHover(-1)}
            >
              {guideTarget === "room" + r && (
                <ArrowDownLeft className="guide-pointer" aria-hidden="true" />
              )}
              <span className="room-title">{room}</span>
              <Icon className="etched" strokeWidth={1.45} />
              {fav >= 0 && (
                <span className="fav">
                  <Star size={12} fill="currentColor" />
                  {names[fav][0]}
                </span>
              )}
              {book && (
                <span className="publication" aria-label="Published book">
                  <BookOpen size={17} />
                </span>
              )}
              {tag && <small className="tag">{tag}</small>}
              <span className="tokens">
                {residents.map((i) => (
                  <Face i={i} age={e} key={i} />
                ))}
                {here && (
                  <span className="pawn">
                    <Hourglass size={22} />
                  </span>
                )}
              </span>
              <span className="slots">
                {[0, 1, 2].map((j) => (
                  <i key={j}>
                    {slots[j] ? (
                      <Art n={card(slots[j], g.mission).art} />
                    ) : (
                      reserved[j - slots.length] && (
                        <span
                          className="reserved"
                          aria-label={reserved[j - slots.length]}
                        >
                          ⌛︎
                        </span>
                      )
                    )}
                  </i>
                ))}
              </span>
              {log ? (
                <b className="roll">{dice[log.rolls[r]]}</b>
              ) : target ? (
                <b className="check">{target === 1 ? "★" : target + "+"}</b>
              ) : hover === r && how > 0 && !view ? (
                <b className="check">{how} ◆</b>
              ) : null}
            </button>
          </Tip>
        );
      })}
    </div>
  );
}
export function HandCard({
  id,
  g,
  open,
  guided,
  index,
}: {
  id: string;
  g: Game;
  open: () => void;
  guided?: boolean;
  index: number;
}) {
  const c = card(id, g.mission);
  return (
    <Tip text={c.name + " · " + c.info}>
      <button
        className="hand-card"
        style={{ "--i": index } as CSSProperties}
        onClick={open}
        data-testid={"card" + id}
        aria-current={guided ? "step" : undefined}
      >
        {guided && (
          <ArrowDownLeft className="guide-pointer" aria-hidden="true" />
        )}
        <span className="card-type">
          {g.protected.includes(id) ? "◆ Protected" : c.kind}
        </span>
        <Art n={c.art} />
        <strong>{c.name}</strong>
      </button>
    </Tip>
  );
}
