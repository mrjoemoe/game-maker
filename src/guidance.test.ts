import { it, expect } from "vitest";
import { start, act, finish, goals, type Game } from "./game";
import { solutions } from "./routes";
import { clue } from "./guidance";

const play = (g: Game, actions: string[]) => finish(actions.reduce(act, g));
function lateInvite(seed: number) {
  return [...solutions[0].slice(0, 6), ["put:vol3", "go:9"]].reduce(
    play,
    start(0, seed),
  );
}

it("23: budget the invitation before preparing the Workshop", () => {
  const g = lateInvite(23);
  expect(clue(g)).toMatch(/^Send the invitation/);
  expect(clue(g)).not.toContain("Prepare Alice in the Workshop to guarantee");
  const future = play(g, ["put:invite", "put:loom", "put:silk"]);
  expect(goals(play(future, ["prep:0"]))).toEqual([true, true, true]);
});
it("warns when the final walk is too far but counts an Open house step", () => {
  const future = (seed: number) => play(lateInvite(seed), solutions[0][7]);
  expect(clue(future(23))).toContain("3 doors");
  expect(clue(future(34))).toContain("Send the invitation");
  expect(goals(play(future(34), ["put:invite"]))).toEqual([true, true, true]);
});
it("explains why a missing final edition cannot be written on turn eight in time", () => {
  const g = [...solutions[0].slice(0, 4), ["take:notes"], [], []].reduce(
    play,
    start(0, 416),
  );
  expect(clue(g)).toMatch(/Master Weaving.*turn 9/);
});
