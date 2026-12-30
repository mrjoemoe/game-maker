import { names } from "./content";
import {
  BookOpen,
  Feather,
  Shirt,
  Mail,
  Lightbulb,
  Timer,
  Telescope,
  Settings,
  Flower2,
  Sprout,
  Music2,
  Footprints,
  Hammer,
  Rose,
  ScrollText,
} from "lucide-react";

const colors = [
  "#ffc47c",
  "#87cace",
  "#ee9a99",
  "#9eb9dc",
  "#c1a6df",
  "#b9d98e",
];
export function Face({ i, age = 0 }: { i: number; age?: number }) {
  const skin = [
    "#ffcf9d",
    "#f6c698",
    "#a96240",
    "#dc915e",
    "#ffca9e",
    "#ecad75",
  ][i];
  const hair = [
    "#bc532d",
    "#4a3331",
    "#38272f",
    "#733b23",
    "#e4dedb",
    "#e8e0c2",
  ][i];
  const jacket = [
    "#317c73",
    "#345665",
    "#ac4452",
    "#435d80",
    "#794a8b",
    "#517046",
  ][i];
  return (
    <svg className="face" viewBox="0 0 64 64" role="img" aria-label={names[i]}>
      <circle cx="32" cy="32" r="32" fill={colors[i]} />
      <g
        stroke="#3c2926"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={hair}
      >
        {i === 0 && (
          <>
            <path d="M10 47Q2 8 31 9Q60 6 55 49L38 55Z" />
            <circle cx="44" cy="13" r="11" />
          </>
        )}
        {i === 2 &&
          [12, 24, 36, 48].map((x, n) => (
            <circle key={x} cx={x} cy={n === 0 || n === 3 ? 26 : 16} r="13" />
          ))}
        {i === 4 && (
          <>
            <circle cx="31" cy="10" r="10" />
            <path d="M9 37Q4 8 32 9Q59 7 55 37Z" />
          </>
        )}
        <path fill={jacket} d="M8 67Q12 47 32 47Q52 47 56 67" />
        <path fill="#fff1d4" d="M22 50L32 61L42 50Z" />
        <path
          fill={skin}
          d="M14 30Q5 28 9 37L15 40Q19 52 32 52Q47 52 50 40Q60 38 55 30H51Q51 11 32 11Q12 11 14 30Z"
        />
        {i === 0 && (
          <>
            <path d="M12 35Q6 6 31 9Q54 5 53 33Q42 29 39 18Q33 29 12 35Z" />
            <path fill="#387c70" d="M34 11L26 5L25 16L34 13L42 17L43 5Z" />
          </>
        )}
        {i === 1 && (
          <path d="M13 34Q5 27 11 16L6 15L19 9L16 5L35 8Q57 2 53 34L43 19Q33 29 18 25Z" />
        )}
        {i === 2 && (
          <>
            <path d="M12 29Q19 7 36 10Q58 9 52 31L38 19Q23 29 12 29Z" />
            <g fill="#ffd677">
              <circle cx="46" cy="15" r="5" />
              <circle cx="12" cy="41" r="3" />
              <circle cx="52" cy="41" r="3" />
            </g>
          </>
        )}
        {i === 3 && (
          <>
            <path d="M12 31Q5 12 22 11L19 6L32 9Q52 0 53 30Q46 27 42 19Q36 25 23 22L17 21Z" />
            <path d="M14 35Q23 43 32 41Q42 43 50 35Q49 54 32 55Q13 54 14 35" />
          </>
        )}
        {i === 4 && (
          <path d="M13 32Q3 10 31 10Q56 7 53 34Q41 33 32 18Q27 30 13 32Z" />
        )}
        {i === 5 && (
          <>
            <path d="M12 31L8 15Q39 -2 53 19L54 32Z" />
            <path
              fill="#4f7152"
              d="M8 18Q16 3 33 6Q53 6 55 23Q31 15 8 24L4 22Z"
            />
            <path fill="#89a165" d="M10 20Q32 15 53 20L60 25L13 25Z" />
          </>
        )}
        {age === 2 && (
          <path d="M15 28l1 6m33-7-1 6" stroke="#ece2cc" strokeWidth="3" />
        )}
        <g fill="#322224" stroke="none">
          <ellipse cx="24" cy="34" rx="2.3" ry="3.2" />
          <ellipse cx="40" cy="34" rx="2.3" ry="3.2" />
        </g>
        {(i === 1 || i === 4) && (
          <g fill="none">
            <circle cx="23" cy="34" r="7" />
            <circle cx="41" cy="34" r="7" />
            <path d="M30 33H34" />
          </g>
        )}
        <path
          d="M28 43Q32 47 36 43"
          fill="none"
          stroke={i === 3 ? "#ffddbd" : "#622f24"}
        />
        {i === 5 && (
          <path d="M32 41Q27 37 17 45Q25 52 32 45Q41 52 47 45Q37 37 32 41Z" />
        )}
      </g>
    </svg>
  );
}

export function Art({ n }: { n: number }) {
  const Icon = [
    BookOpen,
    Feather,
    Shirt,
    ScrollText,
    Mail,
    Shirt,
    Lightbulb,
    Timer,
    Telescope,
    Settings,
    Flower2,
    Sprout,
    Music2,
    Footprints,
    Hammer,
    Rose,
  ][n];
  const c = [
    "#287d77",
    "#ae642c",
    "#986034",
    "#406eaf",
    "#b53d37",
    "#345b98",
    "#bb7826",
    "#885295",
    "#4a6793",
    "#966136",
    "#a73e4f",
    "#47894c",
    "#865b9e",
    "#a9495c",
    "#795040",
    "#397256",
  ][n];
  return (
    <svg className="art" viewBox="0 0 96 72" aria-hidden="true">
      <ellipse cx="48" cy="61" rx="32" ry="4" fill="#6d412a" opacity=".16" />
      <circle cx="48" cy="34" r="31" fill={c} opacity=".12" />
      <path
        fill={c}
        d="m15 15 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM79 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm5 32 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"
      />
      <g
        stroke="#472e24"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {n === 0 ? (
          <g transform="rotate(-13 48 36)">
            <rect x="25" y="10" width="43" height="50" rx="5" fill="#ffefcb" />
            <path fill={c} d="M25 54V12Q25 7 31 7H68V51H31Q25 51 25 56Z" />
            <path stroke="#edbc64" d="M33 11V47M38 15H62M38 44H62" />
            <path fill="#ffcf6e" d="M50 18L58 30L50 41L42 30Z" />
            <path fill="#cb5340" d="M43 55V67L50 62L57 67V55" />
          </g>
        ) : n === 1 ? (
          <>
            <path fill="#fff3ce" d="M18 28Q24 22 50 26L67 59H26Z" />
            <path d="M27 37H44M30 44H47M34 51H51" stroke="#b39569" />
            <path
              d="M45 42Q40 9 78 5L70 23L62 26L69 27Q57 39 45 42Z"
              fill="#65aca0"
            />
            <path d="M70 14 39 49" />
          </>
        ) : n === 2 ? (
          <>
            <path fill="#d69151" d="M23 61V11H30V61ZM66 61V11H73V61Z" />
            <path d="M30 17H66V48H30Z" fill="#fff0b6" />
            {[34, 40, 46, 52, 58, 64].map((x) => (
              <path d={"M" + x + " 17v31"} key={x} stroke="#b78048" />
            ))}
            <path fill="#3c8882" d="M30 34H66V58H30Z" />
            <path d="M32 40l8 5 8-5 8 5 8-5" fill="none" stroke="#ffe2a1" />
            <rect x="17" y="10" width="62" height="7" rx="3" fill="#cd8445" />
            <rect x="17" y="47" width="62" height="7" rx="3" fill="#cd8445" />
          </>
        ) : n === 3 ? (
          <>
            <path
              d="M19 57Q38 48 33 20C33 6 64 6 66 20Q67 46 80 52Q70 65 47 58Q33 64 19 57Z"
              fill="#487dc1"
            />
            <path
              d="M26 56Q43 53 44 28M56 26Q58 52 69 55"
              stroke="#99c4ff"
              fill="none"
            />
            <ellipse cx="50" cy="18" rx="16" ry="8" fill="#9bc3f0" />
            <ellipse cx="50" cy="18" rx="8" ry="4" fill="#354e81" />
          </>
        ) : n === 4 ? (
          <g transform="rotate(9 48 36)">
            <rect x="16" y="16" width="64" height="41" rx="4" fill="#fdf1ce" />
            <path fill="#ebcf9f" d="M17 54L48 29L79 54M17 17L48 41L79 17" />
            <circle cx="48" cy="38" r="9" fill={c} />
            <path d="m45 38 3 3 4-6" stroke="#ffca7a" />
          </g>
        ) : (
          <Icon
            x="22"
            y="9"
            width="52"
            height="52"
            color={c}
            strokeWidth="1.8"
          />
        )}
      </g>
    </svg>
  );
}
