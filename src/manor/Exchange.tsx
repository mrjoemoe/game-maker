import { useState } from "react";
import { ArrowRight, Plus, X } from "lucide-react";
import { label } from "./catalog";
import { eras } from "./house";
import { era, issue, type Game, type Action } from "./rules";
export function Exchange({
  g,
  first,
  commit,
}: {
  g: Game;
  first?: string;
  commit: (a: Action) => void;
}) {
  const deck = [...g.piles[era(g)]].sort((a, b) =>
    label(a).localeCompare(label(b)),
  );
  const [pairs, setPairs] = useState([{ id: first ?? g.hand[0], extra: "" }]);
  const action: Action = { op: "redraw", ...pairs[0], more: pairs.slice(1) };
  const ready = !issue(g, action);
  const add = g.hand.find((id) => !pairs.some((row) => row.id === id));
  return (
    <>
      <small>
        Once per turn · 1 action total. Trade up to three cards for cards from
        the {eras[era(g)]} deck. Returned cards go back to their original decks.
        Crafted cards leave play.
      </small>
      <div className="v-trades">
        {pairs.map((pair, i) => (
          <div className="v-trade" key={i}>
            {(["id", "extra"] as const).map((key) => {
              const hand = key === "id";
              const options = (hand ? g.hand : deck).filter(
                (x) => !pairs.some((row, j) => i !== j && row[key] === x),
              );
              return (
                <label key={key}>
                  {hand ? "Return" : eras[era(g)] + " deck"}
                  <select
                    aria-label={
                      (hand ? "Return card " : "Replacement card ") + (i + 1)
                    }
                    value={pair[key]}
                    onChange={(e) =>
                      setPairs(
                        pairs.map((row, j) =>
                          i === j ? { ...row, [key]: e.target.value } : row,
                        ),
                      )
                    }
                  >
                    {!hand && <option value="">Choose card</option>}
                    {options.map((x) => (
                      <option key={x} value={x}>
                        {label(x)}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
            <ArrowRight size={15} />
            <button
              className="v-btn"
              disabled={pairs.length < 2}
              aria-label={"Remove pair " + (i + 1)}
              onClick={() => setPairs(pairs.filter((_, j) => i !== j))}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      {pairs.length < 3 && add && deck.length > pairs.length && (
        <button
          className="v-btn"
          onClick={() => setPairs([...pairs, { id: add, extra: "" }])}
        >
          <Plus size={16} />
          Add another card
        </button>
      )}
      <button
        className="v-btn v-bright"
        disabled={!ready}
        onClick={() => commit(action)}
      >
        Exchange {pairs.length} {pairs.length === 1 ? "card" : "cards"} · 1
        action
      </button>
    </>
  );
}

import { source } from "./catalog";
import { trimSuggestion } from "./planning";
import { handLimit, quality } from "./rules";
export function Trim({ g, commit }: { g: Game; commit: (a: Action) => void }) {
  const [selected, set] = useState<string[]>([]);
  const keep = g.hand.length - selected.length;
  return (
    <>
      <p>
        Keep up to seven. Drawn cards return to their decks. Discarded creations
        disappear. Undo restores the whole group.
      </p>
      <button className="v-btn" onClick={() => set(trimSuggestion(g))}>
        Suggest {g.hand.length - handLimit} to discard
      </button>
      <small>
        Favour crafted cards and goal supplies. Check this selection before
        confirming.
      </small>
      <div className="v-trim">
        {g.hand.map((id) => {
          const active = selected.includes(id);
          return (
            <button
              key={id}
              aria-pressed={active}
              onClick={() =>
                set(
                  active ? selected.filter((k) => k !== id) : [...selected, id],
                )
              }
            >
              <b>{label(id)}</b>
              <small>
                {active
                  ? "Discard"
                  : source(id) >= 0
                    ? eras[source(id)]
                    : quality(g.quality[id]) + " · Made"}
              </small>
            </button>
          );
        })}
      </div>
      <button
        className="v-btn v-bright v-continue"
        disabled={!selected.length}
        onClick={() =>
          commit({ op: "discard", id: selected[0], discard: selected.slice(1) })
        }
      >
        Discard {selected.length} {selected.length === 1 ? "card" : "cards"} ·
        Keep {keep}/{handLimit} · Free
      </button>
    </>
  );
}
