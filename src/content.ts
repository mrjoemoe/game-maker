export const rooms = [
  "Bedroom",
  "Gallery",
  "Clocktower",
  "Observatory",
  "Library",
  "Grand Hall",
  "Ballroom",
  "Conservatory",
  "Study",
  "Workshop",
  "Kitchen",
  "Courtyard",
];
export const names = [
  "Alice",
  "Edmund",
  "Clara",
  "Thomas",
  "Margaret",
  "Henry",
];
export const traits = [
  "Reader & dressmaker",
  "Inventor & stargazer",
  "Dancer & musician",
  "Carpenter & restorer",
  "Host & diplomat",
  "Gardener & cook",
];
export const homes = [4, 3, 6, 9, 5, 7];
export const talents = [
  "Reading",
  "Engineering",
  "Dance",
  "Craft",
  "Etiquette",
  "Gardening",
];
export const eras = ["Past", "Present", "Future"];
export const years = [1885, 1895, 1905];
export const roman = ["—", "I", "II", "III"];
export const affinity = [
  [2, 5, 3, 5, 3, 5],
  [3, 4, 2, 5, 2, 4],
  [5, 2, 4, 2, 4, 5],
  [4, 1, 5, 3, 5, 5],
  [1, 2, 4, 4, 3, 4],
  [3, 4, 2, 4, 1, 3],
  [3, 6, 1, 5, 2, 4],
  [4, 5, 3, 4, 3, 1],
  [2, 2, 5, 4, 2, 4],
  [4, 2, 5, 1, 6, 3],
  [3, 5, 3, 3, 4, 2],
  [4, 3, 2, 2, 3, 2],
];
export const missions = [
  {
    title: "The Midnight Dress",
    difficulty: "Tutorial",
    story:
      "Alice must attend the midnight celebration in a dress she made herself.",
    objectives: [
      "Alice masters Weaving III",
      "She wears the blue dress",
      "Alice reaches the Clocktower",
    ],
    skill: "Weaving",
    author: 0,
    hand: ["primer", "notes", "loom", "silk", "invite"],
    invite: [0],
    target: 2,
  },
  {
    title: "The Library That Never Burned",
    difficulty: "Easy",
    story:
      "Edmund needs a dangerous experiment to discover cold light. Bring the discovery back and avert the fire.",
    objectives: [
      "Edmund learns Optics II",
      "Complete the cold-light lens",
      "Save the Library from fire",
    ],
    skill: "Optics",
    author: 1,
    hand: ["primer", "notes", "lens", "blank"],
    invite: [1],
    target: 4,
  },
  {
    title: "A Garden of Secrets",
    difficulty: "Medium",
    story:
      "Breed a white rose across generations. Bring Henry and Margaret together for a gift at the ball.",
    objectives: [
      "Henry masters Botany III",
      "Grow the white rose",
      "Henry meets Margaret in the Ballroom",
    ],
    skill: "Botany",
    author: 5,
    hand: ["primer", "notes", "seed", "invite", "lamp"],
    invite: [5, 4],
    target: 6,
  },
  {
    title: "The Thirteenth Bell",
    difficulty: "Hard",
    story:
      "Restore the bell and reunite the sisters for a midnight performance in the Clocktower.",
    objectives: [
      "Alice attends in her blue dress",
      "Edmund restores the bell",
      "Clara dances in the Clocktower",
    ],
    skill: "Weaving",
    author: 0,
    hand: ["primer", "notes", "loom", "silk", "invite"],
    invite: [0, 2],
    target: 2,
  },
];
export type Card = {
  name: string;
  art: number;
  info: string;
  kind: string;
  power?: number;
  who?: number;
};
export const cards: Record<string, Card> = {};
function add(
  key: string,
  name: string,
  art: number,
  kind: string,
  info: string,
  power?: number,
  who?: number,
) {
  cards[key] = { name, art, kind, info, power, who };
}
add(
  "primer",
  "First lessons",
  0,
  "Knowledge",
  "Teaches level I to every resident who passes this room’s check.",
);
add(
  "vol2",
  "Practical methods",
  0,
  "Knowledge",
  "Teaches level II to readers with level I. Carry back from the Future.",
);
add(
  "vol3",
  "Master techniques",
  0,
  "Knowledge",
  "Teaches level III to readers with level II. Carry back from the Future.",
);
add(
  "notes",
  "Writing kit",
  1,
  "Research",
  "Place in the Present. The featured resident writes one level above their current skill. Leave it here to publish again next cycle.",
);
add(
  "blank",
  "Blank notebook",
  1,
  "Research",
  "In the Future, transcribe a discovery here for 2 actions without waiting for publication. Keep in hand.",
);
add(
  "loom",
  "Wooden loom",
  2,
  "Equipment",
  "Pair with blue silk in the Workshop. Alice needs Weaving III to sew a dress.",
);
add(
  "silk",
  "Blue silk",
  3,
  "Material",
  "Place with the loom in the Workshop. Prepare Alice to guarantee her 4+ check.",
);
add(
  "invite",
  "Invitation",
  4,
  "Influence",
  "Send from anywhere. Your guests walk two doors each turn, then stay at the destination.",
);
add(
  "fire",
  "Volatile flame",
  6,
  "Hazard",
  "Enables research in the Observatory but burns the Library. Take it away once you hold a copy of the book.",
);
add(
  "lens",
  "Crystal lens",
  8,
  "Invention",
  "Place in the Observatory. With Optics II, Edmund can build a cold-light lens.",
);
add(
  "seed",
  "Ivory seeds",
  11,
  "Material",
  "Plant in the Courtyard. Henry can grow a white rose with Botany III.",
);
add(
  "gears",
  "Brass gears",
  9,
  "Equipment",
  "In the Grand Hall, repair the mechanism for 2 actions. Edmund can then restore the bell.",
);
add(
  "shield",
  "Fireguard",
  12,
  "Equipment",
  "Place in the Library to protect it from fire.",
);
add(
  "watch",
  "Borrowed hour",
  7,
  "Temporal",
  "Use once from your hand for one extra action. Bonus actions cannot increase your score.",
);
add(
  "echo",
  "Second chance",
  7,
  "Temporal",
  "Use to roll all dice in your current room twice and keep the better result.",
);
add(
  "lamp",
  "Reading lamp",
  6,
  "Equipment",
  "Light the room. All residents gain +1 on this room’s check.",
  1,
);
add(
  "music",
  "Violin",
  12,
  "Influence",
  "Attracts Clara and improves her check by two.",
  2,
  2,
);
add(
  "tools",
  "Toolbox",
  14,
  "Equipment",
  "Attracts Thomas and improves his check by two.",
  2,
  3,
);
add(
  "roses",
  "Rose bouquet",
  10,
  "Influence",
  "Attracts Margaret and improves her check by two.",
  2,
  4,
);
add(
  "telescope",
  "Telescope",
  8,
  "Equipment",
  "Attracts Edmund and improves his check by two.",
  2,
  1,
);
add(
  "gloves",
  "Garden gloves",
  11,
  "Equipment",
  "Attracts Henry and improves his check by two.",
  2,
  5,
);
add(
  "letter",
  "Personal letter",
  4,
  "Influence",
  "Attracts Alice and improves her check by two.",
  2,
  0,
);
const favours = [
  ["Poetry", "Fashion plates", "Sheet music", "Bookmark"],
  ["Star atlas", "Blueprint", "Prism", "Escapement"],
  ["Satin slippers", "Dance score", "Recital ticket", "Ball gown"],
  ["Plane", "Chisel", "Hammer", "Workbench"],
  ["Calling card", "Dance card", "Wax seal", "Guest list"],
  ["Bulbs", "Fertiliser", "Wildflowers", "Cuttings"],
];
favours.forEach((set, who) =>
  set.forEach((name, i) =>
    add(
      "gift" + who + i,
      name,
      [0, 9, 13, 14, 4, 11][who],
      i < 2 ? "Influence" : "Equipment",
      "Attracts " + names[who] + " here. +" + (i + 1) + " to their check.",
      i + 1,
      who,
    ),
  ),
);
["Candelabra", "Oil lantern", "Chandelier"].forEach((name, i) =>
  add(
    "light" + i,
    name,
    6,
    "Equipment",
    "Everyone gains +" + (i + 1) + " here.",
    i + 1,
  ),
);
export const searches = [
  "letter",
  "roses",
  "watch",
  "telescope",
  "blank",
  "invite",
  "music",
  "gloves",
  "notes",
  "tools",
  "shield",
  "echo",
];
export const events = [
  ["Lantern festival", "Every resident gets +1 to room checks."],
  [
    "Thunderstorm",
    "Outdoor rooms need one higher roll. Favourites still succeed.",
  ],
  ["Market day", "All four Courtyard supplies refresh."],
  ["Family supper", "Uncommitted residents head towards the Kitchen."],
  [
    "Open house",
    "Everyone can use one extra doorway during resident movement.",
  ],
  ["Book fair", "All Library events succeed."],
];
export function card(key: string, mission: number): Card {
  const m = missions[mission],
    base = cards[key];
  if (key === "invite")
    return {
      ...base,
      info:
        "Send " +
        m.invite.map((i) => names[i]).join(" and ") +
        " to the " +
        rooms[m.target] +
        ". " +
        base.info,
    };
  const n = ["primer", "vol2", "vol3"].indexOf(key);
  return n < 0
    ? base
    : {
        ...base,
        name: [
          m.skill + " primer",
          "Practical " + m.skill,
          "Master " + m.skill,
        ][n],
      };
}
