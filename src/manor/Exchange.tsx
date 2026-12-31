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
