import { names, rooms, roman } from "../content";
export const skills = [
  "Weaving",
  "Engineering",
  "Performance",
  "Carpentry",
  "Diplomacy",
  "Botany",
];
export const colors = [
  "#ffbb48",
  "#45d9ce",
  "#ff827c",
  "#82baff",
  "#ce9bff",
  "#94d973",
];
export const innate = [
  [1, 0, 1, 0, 0, 1],
  [0, 2, 0, 1, 0, 0],
  [1, 0, 1, 0, 1, 0],
  [1, 1, 0, 1, 0, 0],
  [0, 0, 1, 0, 2, 0],
  [0, 0, 0, 1, 0, 2],
];
export const base = (id: string) => id.split(":")[0];
export const lesson = (s: number, n: number) => "lesson" + s + n;
const books = (n: number) => skills.map((_, i) => lesson(i, n));
export const piles = [
  [
    ...books(1),
    "paper",
    "silk",
    "wood",
    "brass",
    "seeds",
    "thread",
    "glass",
    "lace",
    "wire",
    "invite",
    "kit",
    "ribbon",
  ],
  [
    "note",
    "silk",
    "brass",
    "wood",
    "seeds",
    "thread",
    "kit",
    "press",
    "loom",
    "tools",
    "gears",
    "strings",
    "soil",
    "reed",
    "frame",
    "invite",
    "lamp",
    "music",
  ],
  [
    "paper",
    "reed",
    "tools",
    "loom",
    "gears",
    "strings",
    "kit",
    "motor",
    "optics",
    "machine",
    "ink",
    "battery",
    "invite",
    "ribbon",
    "drawer",
    "curious",
    "collector",
    "sure",
  ],
];
export const decks = piles.map((d, e) =>
  d.map((k, i) => k + ":" + e + ":" + i),
);
export const source = (id: string) => decks.findIndex((d) => d.includes(id));
export const supplies = (key: string) =>
  piles.flatMap((p, i) => (p.includes(base(key)) ? [i] : []));
export const playerEffects: Record<string, [string, string]> = {
  ribbon: [
    "Keeper’s Ribbon",
    "Protect a possession or a loose object here before the claim. Anyone can still win it. Protection ends on pickup by the traveller or rewind.",
  ],
  collector: [
    "Collector",
    "Your skill gives everyone +1 on room checks for the rest of this cycle.",
  ],
  sure: [
    "Good Fortune",
    "One resident passes every room check this decade. Favourites still have priority.",
  ],
};
export const abilities = ["collector"];
export const npcEffects: Record<string, [string, string]> = {
  invite: [
    "Formal invitation",
    "On 2+ the guest moves two doors toward this room. On 4+ a carried creation or learned level II–III skill adds a third door. On 1 they rest unless a Personal note is here.",
  ],
  note: [
    "Personal note",
    "+1 on checks here. Also prevents rests on a Formal invitation to this room.",
  ],
  lamp: ["Reading lamp", "+1 on book checks here."],
  music: ["Distracting music", "−1 on room checks here."],
  drawer: ["Locked drawer", "−2 on claims in this room."],
  curious: ["Curiosity", "+2 on claims here. Favourites keep priority."],
};
export const kind = (id: string) =>
  base(id) in playerEffects
    ? "Player"
    : base(id) in npcEffects
      ? "Resident"
      : "Object";
const raw: Record<string, string> = {
  paper: "Fine paper",
  silk: "Blue silk",
  wood: "Hardwood",
  brass: "Brass",
  seeds: "Ivory seeds",
  thread: "Silver thread",
  glass: "Glass lens",
  lace: "Lace",
  wire: "Copper wire",
  kit: "Writing kit",
  press: "Printing press",
  loom: "Mechanical loom",
  tools: "Hand tools",
  gears: "Precision gears",
  strings: "Violin strings",
  soil: "Rich soil",
  reed: "Reed",
  frame: "Glass frame",
  motor: "Electric motor",
  optics: "Experimental lens",
  machine: "Sewing machine",
  ink: "Ink",
  battery: "Battery",
};
export type Plan = {
  id: string;
  name: string;
  maker: number | null;
  skills: [number, number][];
  ingredients: string[];
  tools: string[];
  destination: "room" | "inventory" | "wear";
  wear: boolean;
};
function recipe(
  maker: number | null,
  id: string,
  name: string,
  skills: Plan["skills"],
  ingredients: string[],
  tools: string[] = [],
  destination: Plan["destination"] = "inventory",
): Plan {
  return {
    id,
    name,
    maker,
    skills,
    ingredients,
    tools,
    destination,
    wear: destination === "wear",
  };
}
// The order is public. When two recipes need the same component, the first one consumes it.
export const plans: Plan[] = [
  recipe(0, "dress", "Midnight dress", [[0, 3]], ["silk"], ["loom"], "wear"),
  recipe(0, "gown", "Silver gown", [[0, 2]], ["brocade"], ["loom"], "wear"),
  recipe(
    0,
    "veil",
    "Bridal veil",
    [
      [0, 2],
      [2, 1],
    ],
    ["lace"],
    ["machine"],
    "room",
  ),
  recipe(1, "bird", "Clockwork bird", [[1, 3]], ["chime"], ["gears"], "room"),
  recipe(1, "projector", "Star projector", [[1, 2]], ["glass"], ["motor"]),
  recipe(
    1,
    "telescope",
    "Prism telescope",
    [[1, 3]],
    ["prism"],
    ["optics"],
    "room",
  ),
  recipe(2, "violin", "Enchanted violin", [[2, 3]], ["filigree"], ["strings"]),
  recipe(2, "box", "Music box", [[2, 2]], ["chime"], ["gears"], "room"),
  recipe(
    2,
    "mask",
    "Golden mask",
    [
      [2, 2],
      [0, 1],
    ],
    ["filigree", "lace"],
    [],
    "wear",
  ),
  recipe(3, "model", "Manor model", [[3, 3]], ["wood"], ["tools"], "room"),
  recipe(3, "key", "Master key", [[3, 2]], ["brass"], ["tools"]),
  recipe(
    3,
    "cabinet",
    "Secret cabinet",
    [[3, 3]],
    ["inlay"],
    ["tools"],
    "room",
  ),
  recipe(
    4,
    "seal",
    "Royal invitation",
    [
      [4, 3],
      [2, 2],
    ],
    ["royalPaper"],
  ),
  recipe(
    4,
    "portrait",
    "Family portrait",
    [[4, 2]],
    ["canvas"],
    ["frame"],
    "room",
  ),
  recipe(4, "treaty", "Signed treaty", [[4, 3]], ["parchment", "ink"]),
  recipe(
    5,
    "rose",
    "Rare white rose",
    [[5, 3]],
    ["herbarium"],
    ["soil"],
    "room",
  ),
  recipe(5, "orchid", "Everlasting orchid", [[5, 2]], ["bulb"], ["frame"]),
  recipe(
    5,
    "journal",
    "Botanical journal",
    [[5, 3]],
    ["herbarium"],
    ["press"],
    "room",
  ),
  recipe(
    null,
    "royalPaper",
    "Royal paper",
    [
      [5, 2],
      [3, 1],
    ],
    ["paper", "reed"],
    [],
    "room",
  ),
  recipe(null, "brocade", "Moonlit brocade", [[0, 2]], ["thread"], ["machine"]),
  recipe(null, "prism", "Cut prism", [[1, 2]], ["glass"], ["tools"]),
  recipe(null, "chime", "Tuned chime", [[2, 1]], ["wire"], ["strings"], "room"),
  recipe(
    null,
    "filigree",
    "Gold filigree",
    [[0, 1]],
    ["wire"],
    ["tools"],
    "room",
  ),
  recipe(null, "inlay", "Silver inlay", [[3, 2]], ["filigree", "wood"]),
  recipe(null, "canvas", "Painted canvas", [[2, 1]], ["thread", "ink"]),
  recipe(
    null,
    "parchment",
    "Embossed parchment",
    [[4, 2]],
    ["paper"],
    ["press"],
  ),
  recipe(null, "bulb", "Orchid bulb", [[5, 2]], ["seeds"], ["optics"]),
  recipe(
    null,
    "herbarium",
    "Pressed flowers",
    [[5, 2]],
    ["lace", "reed"],
    [],
    "room",
  ),
  recipe(null, "cell", "Power cell", [[1, 1]], ["battery", "wire"]),
  recipe(
    null,
    "lantern",
    "Clockwork lantern",
    [[1, 2]],
    ["cell", "glass"],
    ["gears"],
    "room",
  ),
  ...skills.flatMap((s, i) =>
    [3, 2].map((n) =>
      recipe(
        null,
        lesson(i, n),
        s + " " + roman[n],
        [[i, n - 1]],
        ["kit"],
        [],
        "room",
      ),
    ),
  ),
];
export const planFor = (id: string) => plans.find((p) => p.id === base(id));
export const label = (id: string) => {
  const k = base(id);
  if (k.startsWith("lesson"))
    return skills[+k[6]] + (k[7] === "1" ? " primer" : " " + roman[+k[7]]);
  return (
    raw[k] ??
    playerEffects[k]?.[0] ??
    npcEffects[k]?.[0] ??
    planFor(k)?.name ??
    k
  );
};
export function info(id: string) {
  const k = base(id);
  if (k.startsWith("lesson"))
    return (
      "Read to reach " +
      skills[+k[6]] +
      " " +
      roman[+k[7]] +
      " in one decade. " +
      (k[7] === "1"
        ? "Draw the primer from the Past deck."
        : "Craft only · " +
          skills[+k[6]] +
          " " +
          roman[+k[7] - 1] +
          " + Writing kit.")
    );
  if (k === "kit")
    return "A resident writes a level II book from skill I or a level III book from skill II. Look in their favourite room. The last book studied this decade takes priority, then their speciality.";
  const plan = planFor(k);
  if (plan)
    return (
      (plan.maker === null ? "Any resident" : names[plan.maker] + " alone") +
      " can make this. Anyone can carry it."
    );
  return (
    playerEffects[k]?.[1] ??
    npcEffects[k]?.[1] ??
    "Used for " +
      plans
        .filter((p) => [...p.ingredients, ...p.tools].includes(k))
        .map((p) => p.name)
        .join(", ") +
      "."
  );
}
const stories: [number, string, string, string, string][] = [
  [
    2,
    "dress",
    "The Midnight Dress",
    "Alice dreams of showing her own design when the last bell rings.",
    "As the hands meet at midnight, Alice unfolds a skirt embroidered with the stars.",
  ],
  [
    2,
    "bell",
    "The Thirteenth Bell",
    "Edmund hopes a singing nightingale can announce the missing hour.",
    "The bird sings a thirteenth note. Somewhere downstairs, Clara sings it back.",
  ],
  [
    1,
    "stage",
    "An Empty Stage",
    "Clara needs a melody her sister will remember.",
    "Clara plays the old melody alone. When the last note fades, someone upstairs hums it back.",
  ],
  [
    4,
    "library",
    "A House Rebuilt",
    "Thomas wants the family to see the lost wing as it once stood.",
    "Thomas lifts the model’s roof. Beneath it lies a corridor missing from every plan.",
  ],
  [
    5,
    "royal",
    "The Royal Reception",
    "Margaret needs an invitation worthy of the manor’s most reluctant guest.",
    "Margaret lifts the seal and the doors open. The guest she waited thirty years to meet has come.",
  ],
  [
    6,
    "garden",
    "A Garden of Secrets",
    "Henry has waited twenty years to present a perfect bloom.",
    "Henry lifts the white rose into the light. The dancers pause to catch its scent.",
  ],
];
export const goals = stories.map(([room, slug, title, story, ending], who) => {
  const plan = plans[who * 3];
  return {
    id: who,
    who,
    room,
    slug,
    title,
    story,
    ending,
    plan,
    product: plan.id,
  };
});
export const goalText = (id: number) => {
  const g = goals[id];
  return (
    names[g.who] +
    " must " +
    (g.plan.wear ? "wear" : "carry") +
    " the " +
    g.plan.name +
    " in the " +
    rooms[g.room] +
    "."
  );
};
export const guides = [0, 3, 5, 1, 4, 2].map((id) => ({
  id,
  slug: goals[id].slug,
  focus: goalText(id),
}));

// Each skill has one primer and two published editions.
export const handbookGroups = [
  {
    title: "Exclusive recipes",
    entries: plans.filter((p) => p.maker !== null).map((p) => p.id),
  },
  {
    title: "Shared recipes",
    entries: plans
      .filter((p) => p.maker === null && !p.id.startsWith("lesson"))
      .map((p) => p.id),
  },
  ...skills.map((title, s) => ({
    title,
    entries: [1, 2, 3].map((n) => lesson(s, n)),
  })),
  ...["Object", "Player", "Resident"].map((type) => ({
    title: type === "Object" ? "Materials and tools" : type + " modifiers",
    entries: Array.from(new Set(piles.flat()))
      .filter((k) => !k.startsWith("lesson") && kind(k) === type)
      .sort((a, b) => label(a).localeCompare(label(b))),
  })),
];

// A second resident can turn each victory into a different ending.
export const encores = [
  {
    guest: 2,
    title: "A matching hem",
    ending:
      "Clara slips a matching ribbon onto her wrist. The sisters take their bow together.",
  },
  {
    guest: 3,
    title: "The last cog",
    ending:
      "Thomas opens the bird’s chest and winds the little brass heart. The hour strikes twice.",
  },
  {
    guest: 0,
    title: "A duet",
    ending:
      "Alice remembers the harmony. Her voice and Clara’s strings fill the Gallery.",
  },
  {
    guest: 1,
    title: "A secret passage",
    ending:
      "Edmund presses the oak panelling. A real door opens behind the tiny one.",
  },
  {
    guest: 2,
    title: "A reconciliation",
    ending:
      "Clara reads the invitation aloud. The two families agree to sit at the same table.",
  },
  {
    guest: 4,
    title: "A garden for two",
    ending:
      "Margaret saves a cutting. The two of them plant the first rose of a new garden.",
  },
];
export function encoreText(id: number) {
  const { guest } = encores[id];
  return (
    "Win while " +
    names[guest] +
    " joins " +
    names[id] +
    " in the " +
    rooms[goals[id].room] +
    " with " +
    skills[id] +
    " II or higher."
  );
}
