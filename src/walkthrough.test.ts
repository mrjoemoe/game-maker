import { it, expect } from "vitest";
import { missions } from "./content";
import { start, act, finish, goals, player } from "./game";
import { stepsFor } from "./walkthrough";

missions.forEach((mission, i) => {
  it("walks through " + mission.title + " one legal action at a time", () => {
    let g = start(i, 416);
    const steps = stepsFor(i);
    expect(steps.filter((s) => s.id === "end")).toHaveLength(9);
    steps.forEach((s, n) => {
      expect(s.number).toBe(n + 1);
      expect(s.turn).toBe(g.turn);
      expect(s.instruction.length).toBeGreaterThan(5);
      expect(s.why.length).toBeGreaterThan(15);
      const [kind, key] = s.id.split(":");
      if (kind === "end") {
        expect(s.target).toBe("end");
        g = finish(g);
      } else {
        expect(s.target).toBe(
          kind === "put"
            ? "card" + key
            : "room" + (kind === "go" ? key : player(g).room),
        );
        const next = act(g, s.id);
        expect(next, s.id).not.toBe(g);
        g = next;
      }
    });
    expect(g.done).toBe(true);
    expect(goals(g)).toEqual([true, true, true]);
  });
});
