import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { eras, missions } from "./content";
import { guideLinks, type Step } from "./walkthrough";

// The same steps drive the read-only reference and the interactive highlights.
export function Guidebook({
  mission,
  steps,
  progress,
  resume,
  reset,
  leave,
}: {
  mission: number;
  steps: Step[];
  progress?: number;
  resume: () => void;
  reset: () => void;
  leave: () => void;
}) {
  const scenario = missions[mission];
  const done = progress === steps.length;
  return (
    <>
      <h4>
        {scenario.title} · {steps.length} steps
      </h4>
      <p>{scenario.story}</p>
      {progress === undefined ? (
        <>
          <p>
            Follow the gold outlines in a practice game. Your regular game stays
            saved. You can also read all nine turns below.
          </p>
          <button
            className="primary"
            onClick={() => {
              location.hash = guideLinks[mission];
            }}
          >
            Play along <ArrowRight />
          </button>
        </>
      ) : (
        <>
          <div className="controls">
            {!done && (
              <button className="primary" onClick={resume}>
                Resume step {progress + 1}
              </button>
            )}
            <button onClick={leave}>Return to my game</button>
          </div>
          {!done && (
            <p className="suggestion">
              {steps[progress].instruction}
              <small>{steps[progress].why}</small>
            </p>
          )}
          <button className="link" onClick={reset}>
            <RotateCcw /> Restart walkthrough
          </button>
        </>
      )}
      <p>
        Tap the named room or card, then confirm the action. After each End
        turn, watch the rolls and tap Continue, or tap Skip to see the next step
        right away.
      </p>
      {Array.from({ length: 9 }, (_, i) => {
        const group = steps.filter((step) => step.turn === i + 1);
        return (
          <section className="guide-turn" key={i}>
            <h4>
              Turn {i + 1} · {eras[i % 3]}
            </h4>
            <ol start={group[0].number}>
              {group.map((step) => (
                <li
                  key={step.number}
                  aria-current={
                    progress === step.number - 1 ? "step" : undefined
                  }
                >
                  {step.instruction}{" "}
                  {progress !== undefined && progress >= step.number && (
                    <Check size={14} />
                  )}
                  <small>{step.why}</small>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      <p>
        All three goals earn 100 points. Each bonus adds 20, and each unused
        action adds one. Try another deal on your own to beat that score.
      </p>
    </>
  );
}
