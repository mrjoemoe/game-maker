import {
  BookOpen,
  Shirt,
  Feather,
  Music,
  Hammer,
  Home,
  Glasses,
  Sprout,
  Landmark,
  KeyRound,
  ScrollText,
  Diamond,
  Flower2,
  BookMarked,
  Bird,
  Telescope,
  Guitar,
  Shell,
  Crown,
  Origami,
  Apple,
  Frame,
  Mail,
  Settings,
  Lightbulb,
  Package,
  Hourglass,
  UserRoundCog,
  Shield,
  NotebookPen,
} from "lucide-react";
import { base, kind, plans } from "./catalog";
import { homes } from "../content";
import { colors } from "./catalog";
import type { CSSProperties } from "react";
export const tint = (tone: string) => ({ "--tint": tone }) as CSSProperties;
export const roomColor = (r: number) =>
  colors[homes.indexOf(r)] ??
  [
    "#efa18d",
    "#e5b679",
    "#e3b869",
    "#73b9bc",
    "#e7b572",
    "#bfaada",
    "#e08e78",
    "#93bb76",
    "#92b6c4",
    "#86a7cb",
    "#e19876",
    "#7ac2b0",
    "#edb391",
    "#c4c1ed",
    "#c89191",
    "#8ac4ac",
  ][r];
const icons = [
  Shirt,
  Crown,
  Shell,
  Bird,
  Telescope,
  Glasses,
  Guitar,
  Music,
  Origami,
  Home,
  KeyRound,
  Landmark,
  Mail,
  Frame,
  ScrollText,
  Flower2,
  Sprout,
  BookMarked,
  Feather,
  Shirt,
  Diamond,
  Music,
  Shell,
  Landmark,
  Frame,
  ScrollText,
  Apple,
  Sprout,
  Settings,
  Lightbulb,
];
export function SymbolCard({ id, size = 26 }: { id: string; size?: number }) {
  const k = base(id);
  const Icon =
    icons[plans.findIndex((p) => p.id === k)] ??
    (k.startsWith("lesson")
      ? BookOpen
      : k === "kit" || k === "notebook"
        ? NotebookPen
        : k === "invite"
          ? Mail
          : k === "ribbon"
            ? Shield
            : k === "gears"
              ? Settings
              : k === "seeds"
                ? Sprout
                : k === "silk"
                  ? Shell
                  : k === "tools"
                    ? Hammer
                    : k === "paper"
                      ? ScrollText
                      : k === "wood"
                        ? Landmark
                        : kind(k) === "Player"
                          ? Hourglass
                          : kind(k) === "Resident"
                            ? UserRoundCog
                            : Package);
  return <Icon size={size} strokeWidth={1.65} />;
}
// Tiny cut-paper vignettes, kept behind the room's labels and tokens.
export function Vignette({ r }: { r: number }) {
  const gold = "#f2b452",
    white = "#fff1c6",
    ink = "#483333",
    wood = "#b9613e",
    mint = "#4b9791",
    leaves = "#739143";
  const symbols = [
    <g>
      <path fill={wood} d="M10 50V20q0-9 8-9h22q8 0 8 9v25h-5v-5H15v10Z" />
      <rect x="16" y="21" width="28" height="14" rx="7" fill={white} />
      <path fill="#c34e54" d="M12 30h45l13 10v6H12Z" />
      <path fill={gold} d="M28 30h10l8 10H36Z" />
      <path fill={wood} d="M41 49V35q0-4 6-4h22q5 0 5 4v14h-5v-4H46v4Z" />
    </g>,
    <g>
      {[0, 1, 2].map((v) => (
        <g
          key={v}
          transform={
            "translate(" + (8 + v * 23) + " " + (v === 1 ? 6 : 15) + ")"
          }
        >
          <rect width="20" height="29" rx="2" fill={gold} />
          <rect
            x="3"
            y="3"
            width="14"
            height="23"
            rx="1"
            fill={v === 1 ? mint : wood}
          />
          <circle cx="10" cy="12" r="4" fill={white} />
          <path d="M5 24q5-16 10 0" fill={white} />
        </g>
      ))}
    </g>,
    <g>
      <path d="M18 48h45l-3-9H21ZM23 37V17L40 4l17 13v21Z" fill={wood} />
      <circle cx="40" cy="25" r="14" fill={gold} />
      <circle cx="40" cy="25" r="11" fill={white} />
      <path d="M40 17v8l6 3" fill="none" />
      <circle cx="40" cy="25" r="2" fill={ink} />
    </g>,
    <g>
      <path d="M20 48 38 23l20 25M38 24v22" strokeWidth="4" fill="none" />
      <g transform="rotate(-25 40 20)">
        <rect x="10" y="17" width="38" height="7" rx="2" fill={gold} />
        <rect x="29" y="13" width="37" height="14" rx="2" fill={mint} />
        <rect x="59" y="10" width="8" height="20" rx="2" fill={gold} />
      </g>
      <path d="m15 4 2 5 5 2-5 1-2 5-2-5-5-1 5-2Z" fill={white} />
    </g>,
    <g>
      <rect x="11" y="7" width="58" height="40" rx="3" fill={wood} />
      {[0, 1].map((j) => (
        <g key={j}>
          {Array.from({ length: 7 }, (_, i) => (
            <rect
              key={i}
              x={16 + i * 7}
              y={12 + j * 17 + (i % 3)}
              height={13 - (i % 3)}
              width="6"
              rx="1"
              fill={[mint, gold, white, "#c45a47"][(i + j) % 4]}
            />
          ))}
        </g>
      ))}
      <path d="M12 26h56M8 47h64" strokeWidth="3" />
    </g>,
    <g>
      <path
        d="M40 0v26M11 24q28 34 58 0M22 18q17 28 36 0"
        strokeWidth="3"
        fill="none"
      />
      {[11, 22, 40, 58, 69].map((x, i) => (
        <g key={x} transform={"translate(" + x + " " + (i % 2 ? 9 : 15) + ")"}>
          <rect x="-3" y="1" width="6" height="10" rx="2" fill={white} />
          <path d="M0 1q-5-2 0-8Q5-1 0 1" fill={gold} />
        </g>
      ))}
      <path d="m40 32 5 10-5 8-5-8Z" fill={gold} />
    </g>,
    <g>
      <path d="M17 48V30m40 18V31m9 13V25" strokeWidth="4" />
      <path
        d="M10 25h51v12H10ZM10 25 23 9l49 2-11 14v6l11-9V11"
        fill="#58424d"
      />
      <path d="M10 26h51v7H10Z" fill={white} />
      {[18, 24, 34, 40, 46, 54].map((i) => (
        <path key={i} d={"M" + i + " 26v5"} />
      ))}
      <path d="M32 21V8l14 2v11Z" fill={white} />
    </g>,
    <g>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (17 + 23 * i) +
            " " +
            (i === 1 ? 0 : 10) +
            ") scale(" +
            (i === 1 ? 1 : 0.78) +
            ")"
          }
        >
          <path
            d="M0 38V11M0 30Q-19 28-13 15Q-2 17 0 30Q1 15 13 16Q17 28 0 30Z"
            fill={leaves}
          />
          <circle cy="10" r="7" fill={i === 1 ? "#df675d" : gold} />
          <circle cy="10" r="2" fill={white} />
          <path d="M-10 33h20L6 47H-6Z" fill={wood} />
        </g>
      ))}
    </g>,
    <g>
      <path d="M12 49V31h57v18M9 30h62v5H9Z" fill={wood} />
      <rect x="19" y="21" width="14" height="9" rx="3" fill={mint} />
      <path d="m26 25 8-17q9-8 11-1-2 15-19 18Z" fill={white} />
      <path d="M57 28V12M51 29h12" />
      <path d="M46 18 51 6h12l5 12Z" fill={gold} />
    </g>,
    <g>
      <path d="M11 48V30h58v18M7 27h66v7H7Z" fill={wood} />
      <path d="m27 26 9-19 5 2-8 18" fill={gold} />
      <path d="m25 9 3-6 22 8-3 7Z" fill="#a3bfd2" />
      <circle cx="55" cy="23" r="8" fill={gold} />
      <circle cx="55" cy="23" r="3" fill={wood} />
    </g>,
    <g>
      <rect x="15" y="20" width="50" height="28" rx="4" fill={mint} />
      <rect x="22" y="29" width="35" height="14" rx="2" fill={ink} />
      <path d="M25 33h29" stroke={gold} />
      <path d="M24 12q4 17 29 8l3-8ZM22 11h35L42 6h-6Z" fill={wood} />
      <circle cx="39" cy="5" r="2" fill={gold} />
    </g>,
    <g>
      <ellipse cx="40" cy="41" rx="33" ry="8" fill={mint} />
      <path d="M30 40q9-10 4-21h12q-5 11 4 21Z" fill={white} />
      <path d="M13 18q26 25 54 0Z" fill={gold} />
      <path
        d="M40 16Q29-8 21 11m19 5Q51-8 59 11M40 14V3"
        stroke={mint}
        fill="none"
        strokeWidth="3"
      />
    </g>,
    <g>
      <path d="M16 28h48v9H16zM22 37v10M58 37v10" fill="#965b40" />
      <path d="M20 28a20 14 0 0 1 40 0Z" fill="#f5dfbd" />
      <circle cx="40" cy="12" r="3" fill={gold} />
    </g>,
    <g>
      <path d="M24 46V23L40 8l16 15v23Z" fill="#efcc95" />
      <path
        d="M16 25 40 5l24 20M40 16v14M34 22h12M34 46V35h12v11"
        fill="#bb7461"
      />
    </g>,
    <g>
      <rect x="21" y="8" width="38" height="38" rx="11" fill="#b57443" />
      <path d="M21 17h38M21 37h38M31 10v35M48 10v35" />
      <circle cx="40" cy="27" r="4" fill={gold} />
    </g>,
    <g>
      <rect x="10" y="11" width="60" height="34" rx="5" fill="#54896e" />
      <path d="M13 47 61 6" />
      <circle cx="44" cy="25" r="5" fill="#fff" />
      <circle cx="54" cy="30" r="5" fill="#da6753" />
      <circle cx="54" cy="19" r="5" fill={gold} />
    </g>,
  ];
  return (
    <svg className="v-art" viewBox="0 0 80 54" aria-hidden="true">
      <ellipse cx="40" cy="47" rx="34" ry="5" fill="#4c332323" />
      <g
        stroke={ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {symbols[r]}
      </g>
    </svg>
  );
}
