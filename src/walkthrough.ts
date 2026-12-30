import { card, missions, names, rooms } from "./content";
import { solutions } from "./routes";

export const guideLinks = ["dress", "library", "garden", "bell"].map(
  (slug) => "#walkthrough/" + slug,
);
export type Step = {
  number: number;
  turn: number;
  id: string;
  target: string;
  instruction: string;
  why: string;
};

// Keep these as ordinary moves. Inspection, room rolls and replay never advance a step.
export function stepsFor(mission: number): Step[] {
  const m = missions[mission],
    author = names[m.author];
  const optics = mission === 1,
    garden = mission === 2;
  const project = optics
    ? "finish the lens"
    : garden
      ? "grow the rose"
      : "sew the dress";
  const wait = [
    "Let " + author + " learn " + m.skill + " I.",
    "Let " + author + " write the first manual.",
    "Carry the book into the Past.",
    "Let " + author + " learn " + m.skill + " II.",
    optics
      ? "Let Edmund finish the lens."
      : "Let " + author + " write the master book.",
    optics ? "Keep the lens intact." : "Bring the master book to the Past.",
    optics
      ? "Leave the flame out of the Observatory."
      : "Let " + author + " reach level III.",
    optics
      ? "Leave both lessons in place."
      : "Let " + author + " " + project + ".",
    "Check the final Future and your score.",
  ];
  const endNotes = [
    "Each room rolls once for everyone. A favourite room always works, even if the reader is elsewhere.",
    "The author needs a skill before writing about it. Look for a book in the next era.",
    "Your satchel travels with you. The Past can now benefit from a discovery made in the Future.",
    "A lesson unlocks new work on the following turn. Keep both books in place.",
    optics
      ? "The Library is safe. You still play through turn nine. Bank your unused actions."
      : "The writing kit is already in place. You can end a turn without spending any actions.",
    optics
      ? "Unused actions add to your score. There is no need to change the house."
      : "The collected book survives a rewrite. The reader still needs both earlier lessons.",
    optics
      ? "Putting the flame back could burn the Library again."
      : "Guests move towards the " +
        rooms[m.target] +
        " after each turn. The last lesson unlocks the project.",
    optics
      ? "Removing either book would undo Edmund’s learning and his invention."
      : "Preparation lasts for this turn. Watch the " +
        (garden ? "Courtyard" : "Workshop") +
        " resolve.",
    "Only this Future decides victory. All three goals together earn 100 points, plus bonuses and unused actions.",
  ];
  const tips: Record<string, string> = {
    "put:primer":
      author +
      " always learns here. Leave the primer in place so later skills keep their foundation.",
    "put:notes":
      "In the Present, the writing kit turns " +
      author +
      "’s knowledge into a new manual." +
      (optics ? " Keep the flame here for the experiment." : ""),
    "take:vol2":
      "Take the new book before changing its source. Your copy will survive the trip back in time.",
    "put:vol2":
      "The primer taught level I. With both books here, " +
      author +
      " can learn level II.",
    "take:vol3":
      "This edition teaches level III. Collect it before removing the writing kit.",
    "take:notes":
      "Free the third slot for " +
      (optics ? "the lens" : "the master book") +
      ". All three eras share the same slots. The book in your hand is safe.",
    "put:vol3":
      author +
      " needs level III before starting the project. All three lessons now fit in one room.",
    "take:fire":
      "The discovery is safe in your satchel. Remove the flame in the Past to prevent the Library fire.",
    "put:lens":
      "Edmund has Optics II. The Observatory guarantees his invention check.",
    "put:loom":
      "Alice knows how to weave. She needs the loom and silk together in the Workshop.",
    "put:silk":
      "Now Alice has both materials. She can sew from anywhere if the Workshop roll succeeds.",
    "put:seed":
      "Henry can grow a white rose with Botany III. The Courtyard still needs a successful check.",
    "put:invite": card("invite", mission).info,
    repair:
      "Spend two actions to have Edmund restore the bell. Clara will need it for her performance.",
  };
  let here = 5;
  let number = 0;
  return solutions[mission].flatMap((actions, i) =>
    [...actions, "end"].map((id) => {
      const [kind, key] = id.split(":");
      if (kind === "go") here = Number(key);
      const room = rooms[here];
      const step = { number: ++number, turn: i + 1, id, target: "room" + here };
      if (id === "end")
        return {
          ...step,
          target: "end",
          instruction: "End turn. " + wait[i],
          why: endNotes[i],
        };
      if (kind === "go")
        return {
          ...step,
          instruction: "Walk to the " + room + ".",
          why:
            i === 0
              ? "You are the hourglass. Each doorway costs one action. Start in " +
                author +
                "’s favourite room."
              : here === 5
                ? "The broken bell is here. Save two actions for the repair."
                : i === 4
                  ? "Return to the writing kit. The next book will appear here in the Future."
                  : "You must be in the " +
                    room +
                    " to place the materials. " +
                    author +
                    " can work from anywhere.",
        };
      if (kind === "prep")
        return {
          ...step,
          instruction: "In the " + room + ", prepare " + author + ".",
          why:
            "Spend two actions to guarantee " +
            author +
            "’s " +
            room +
            " check. The project can now succeed on any roll.",
        };
      if (id === "repair")
        return {
          ...step,
          instruction: "Repair the mechanism in the Grand Hall.",
          why: tips[id],
        };
      const item = card(key, mission).name;
      if (kind === "take")
        return {
          ...step,
          instruction: "Take " + item + " from the " + room + ".",
          why: tips[id],
        };
      return {
        ...step,
        target: "card" + key,
        instruction:
          key === "invite"
            ? "Use Invitation to call your guests."
            : "Place " + item + " in the " + room + ".",
        why: tips[id],
      };
    }),
  );
}
