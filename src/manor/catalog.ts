import { names, rooms } from "../content";
export const skills = [
  "Weaving",
  "Engineering",
  "Performance",
  "Carpentry",
  "Diplomacy",
  "Botany",
];
export const colors = [
  "#f8bb57",
  "#45cec7",
  "#ff857a",
  "#83baff",
  "#c49afa",
  "#95cf70",
];
export const stories = [
  [
    "dress",
    "Midnight dress",
    "silk",
    "loom",
    2,
    6,
    "The Midnight Dress",
    "The Winter Ball",
    "Alice wants to debut her own design before the last bell.",
  ],
  [
    "manuscript",
    "Illuminated manuscript",
    "paper",
    "press",
    8,
    1,
    "The Forgotten Author",
    "Letters in Gold",
    "Save the stories Alice’s grandmother told her.",
  ],
  [
    "gown",
    "Silver gown",
    "thread",
    "loom",
    6,
    0,
    "Moonlit Masquerade",
    "A Silver Lining",
    "Give Alice a second chance at her first ball.",
  ],
  [
    "veil",
    "Bridal veil",
    "lace",
    "machine",
    1,
    5,
    "Something Borrowed",
    "Wedding Bells",
    "Alice promised to finish her mother’s veil.",
  ],
  [
    "projector",
    "Star projector",
    "glass",
    "motor",
    3,
    4,
    "A Thousand Stars",
    "The Library That Never Burned",
    "Edmund wants the children to see the stars indoors without a flame.",
  ],
  [
    "bird",
    "Clockwork bird",
    "brass",
    "gears",
    1,
    2,
    "Mechanical Miracle",
    "The Thirteenth Bell",
    "Let a brass nightingale announce the missing hour.",
  ],
  [
    "generator",
    "Electric generator",
    "wire",
    "motor",
    9,
    5,
    "The Electric Age",
    "Light the House",
    "Edmund has one night to bring power to the manor.",
  ],
  [
    "telescope",
    "Prism telescope",
    "glass",
    "optics",
    7,
    2,
    "First Light",
    "The Returning Comet",
    "Edmund must catch a comet that appears once a century.",
  ],
  [
    "violin",
    "Enchanted violin",
    "wood",
    "strings",
    6,
    1,
    "The Last Waltz",
    "An Empty Stage",
    "Clara wants to play the tune her sister remembers.",
  ],
  [
    "box",
    "Music box",
    "brass",
    "gears",
    2,
    0,
    "A Song Before Midnight",
    "The Lullaby",
    "Restore a melody from Clara’s childhood.",
  ],
  [
    "mask",
    "Golden mask",
    "lace",
    "press",
    1,
    5,
    "The Masked Performer",
    "A Daring Entrance",
    "Clara needs a disguise to perform in secret.",
  ],
  [
    "shoes",
    "Ballet slippers",
    "silk",
    "machine",
    7,
    10,
    "Dance of the Leaves",
    "The Kitchen Ballet",
    "Clara promised her first dance to the household staff.",
  ],
  [
    "loom",
    "Mechanical loom",
    "wood",
    "gears",
    9,
    4,
    "The Master’s Workshop",
    "A Weaver’s Legacy",
    "Thomas hopes to give the next generation a trade.",
  ],
  [
    "model",
    "Manor model",
    "wood",
    "tools",
    5,
    1,
    "A House Rebuilt",
    "An Open Exhibition",
    "Show the family how to rebuild the lost wing.",
  ],
  [
    "key",
    "Master key",
    "brass",
    "tools",
    0,
    2,
    "The Secret Passage",
    "Behind the Clock",
    "Thomas knows the house has one more door.",
  ],
  [
    "cabinet",
    "Secret cabinet",
    "wood",
    "motor",
    8,
    6,
    "The Hidden Will",
    "The Final Reveal",
    "Hide the will until the family is together.",
  ],
  [
    "locket",
    "Restored locket",
    "brass",
    "tools",
    7,
    0,
    "The Lost Heirloom",
    "A Mother’s Gift",
    "Margaret wants to recognise the missing heir.",
  ],
  [
    "seal",
    "Royal invitation",
    "paper",
    "press",
    5,
    6,
    "The Royal Reception",
    "Guests of Honour",
    "Win over the last reluctant guest.",
  ],
  [
    "portrait",
    "Family portrait",
    "thread",
    "frame",
    1,
    4,
    "Family Reunion",
    "A Face Remembered",
    "Bring three generations together in a single frame.",
  ],
  [
    "treaty",
    "Signed treaty",
    "paper",
    "optics",
    3,
    8,
    "A Meeting of Minds",
    "Peace at Last",
    "Settle a dispute over the manor’s observatory.",
  ],
  [
    "rose",
    "Rare white rose",
    "seeds",
    "soil",
    11,
    6,
    "The Impossible Rose",
    "A Garden of Secrets",
    "Henry has waited twenty years to present this flower.",
  ],
  [
    "orchid",
    "Everlasting orchid",
    "seeds",
    "frame",
    7,
    3,
    "The Eternal Garden",
    "Flowers at Night",
    "Save the last specimen from the winter frost.",
  ],
  [
    "journal",
    "Botanical journal",
    "paper",
    "press",
    4,
    5,
    "The Botanical Society",
    "A Living Record",
    "Henry wants to share a cure hidden in the garden.",
  ],
  [
    "fruit",
    "Winter peaches",
    "seeds",
    "motor",
    10,
    2,
    "The Unexpected Harvest",
    "Fruit at Midnight",
    "Keep the orchard alive long enough for one last feast.",
  ],
] as const;
export const plans = stories.map(([id, name, material, tool], i) => ({
  id,
  name,
  material,
  tool,
  skill: Math.floor(i / 4),
  level: i % 4 === 1 ? 2 : 3,
  // Exhibits and publications are left for collection, personal objects stay with the maker.
  destination:
    (
      {
        manuscript: 4,
        bird: 3,
        telescope: 3,
        loom: 9,
        model: 9,
        portrait: 5,
        rose: 7,
        journal: 7,
      } as Record<string, number>
    )[id] ?? null,
  wear: ["dress", "gown", "veil", "locket", "shoes", "mask"].includes(id),
}));
export const goals = stories.flatMap(([product, , , , a, b, x, y, story], i) =>
  [a, b].map((room, j) => ({
    id: 2 * i + j,
    product,
    room,
    who: plans[i].skill,
    title: j ? y : x,
    story,
    plan: plans[i],
  })),
);
export const guides = [
  {
    slug: "dress",
    id: 0,
    focus: "Learn a craft and bring two books back in time.",
  },
  {
    slug: "library",
    id: 9,
    focus: "Build a safe light for the Library and protect it.",
  },
  {
    slug: "garden",
    id: 41,
    focus: "Cultivate a white rose for a meeting with Margaret.",
  },
  {
    slug: "bell",
    id: 11,
    focus: "Have Clara join Edmund when the bird sings.",
  },
];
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
export const objectNames: Record<string, string> = {
  silk: "Blue silk",
  paper: "Fine paper",
  thread: "Silver thread",
  lace: "Lace",
  glass: "Glass lens",
  brass: "Brass",
  wire: "Copper wire",
  wood: "Hardwood",
  seeds: "Ivory seeds",
  kit: "Writing kit",
  loom: "Mechanical loom",
  press: "Printing press",
  gears: "Precision gears",
  strings: "Violin strings",
  tools: "Hand tools",
  frame: "Glass frame",
  soil: "Rich soil",
  motor: "Electric motor",
  optics: "Experimental lens",
  machine: "Sewing machine",
  key: "Master key",
  notebook: "Research notebook",
  wheel: "Spindle",
  flame: "Candle",
  fertiliser: "Fertiliser",
  cotton: "Raw cotton",
  ink: "Ink",
  bricks: "Clay bricks",
  reed: "Reed",
  prism: "Prism",
  acid: "Etching fluid",
  valve: "Vacuum tube",
  battery: "Battery",
  film: "Photographic film",
  engine: "Steam engine",
};
export const playerEffects: Record<string, [string, string]> = {
  hour: [
    "Borrowed Hour",
    "Gain two extra plays and a door, including this play.",
  ],
  passage: ["Secret Passage", "Your next walk costs no doors this turn."],
  steal: ["Sleight of Hand", "Take a possession from the selected resident."],
  chance: [
    "Second Chance",
    "+1 to one resident’s claims this phase. Everyone shares the same roll.",
  ],
  anchor: [
    "Temporal Anchor",
    "Make one resident possession independent of its history.",
  ],
  foresight: [
    "Foresight",
    "Look at the top three cards and immediately draw one.",
  ],
  quick: ["Quick Hands", "Gain two extra plays. Reuse this room this turn."],
  resource: [
    "Resourcefulness",
    "Return another card to fetch a material from any pile.",
  ],
  ribbon: ["Keeper’s Ribbon", "Protect a possession from this decade forward."],
  echo: ["Time Echo", "Repeat your last resident modifier in this room."],
  sure: ["Good Fortune", "Guarantee room checks for one resident this phase."],
  unlock: ["Forgotten Key", "Borrow a tool from the active pile."],
  scholar: ["Scholar", "Ability • +1 to lessons for everyone."],
  engineer: ["Engineer", "Ability • +1 to crafting quality."],
  diplomat: ["Diplomat", "Ability • Invitations move up to three doors."],
  collector: ["Collector", "Ability • +1 to acquisition for everyone."],
};
export const npcEffects: Record<string, [string, string]> = {
  lamp: ["Reading lamp", "+1 to lessons here."],
  note: ["Personal note", "+1 to all room checks here."],
  drawer: ["Locked drawer", "−2 to claims here."],
  music: ["Distracting music", "−1 to room checks here."],
  family: ["Familiar surroundings", "+2 to room checks here."],
  tutor: [
    "Private tutor",
    "Next lesson grants an additional level, up to III.",
  ],
  care: ["Careful hands", "+1 to crafting quality."],
  fright: ["Stage fright", "−2 to Performance quality this phase."],
  spark: ["Inspiration", "Study two lessons this phase."],
  attachment: ["Sentimental attachment", "Protect a possession from loss."],
  invite: [
    "Formal invitation",
    "Draw a guest here on 2+. On 1 they rest. Earlier decades can change their starting room.",
  ],
  assist: [
    "Workshop assistant",
    "Borrow a missing tool from another resident.",
  ],
  avoid: ["Disagreement", "Avoid this room when wandering."],
  curious: [
    "Curiosity",
    "+2 to claim checks here. Favourites still take priority.",
  ],
  forget: ["Forgetfulness", "Lose a possession on 1 or 2."],
  case: ["Protective case", "Prevent loss of a possession."],
};
export const abilities = ["scholar", "engineer", "diplomat", "collector"];
export const base = (id: string) => id.split(":")[0];
export const kind = (id: string) =>
  base(id) in playerEffects
    ? "Player"
    : base(id) in npcEffects
      ? "Resident"
      : "Object";
export const label = (id: string): string => {
  const k = base(id);
  if (k.startsWith("lesson"))
    return skills[+k[6]] + " " + ["primer", "II", "III"][+k[7] - 1];
  return (
    playerEffects[k]?.[0] ||
    npcEffects[k]?.[0] ||
    objectNames[k] ||
    plans.find((p) => p.id === k)?.name ||
    k
  );
};
export const piles = [
  [
    ...skills.map((_, i) => "lesson" + i + "1"),
    "silk",
    "paper",
    "thread",
    "lace",
    "glass",
    "brass",
    "wire",
    "wood",
    "seeds",
    "flame",
    "quick",
    "chance",
    "scholar",
    "hour",
    "passage",
    "resource",
    "sure",
    "invite",
    "lamp",
    "note",
    "drawer",
    "tutor",
    "curious",
    "avoid",
  ],
  [
    "kit",
    "kit",
    "loom",
    "press",
    "gears",
    "strings",
    "tools",
    "frame",
    "soil",
    "key",
    "wheel",
    "cotton",
    "ink",
    "fertiliser",
    "bricks",
    "reed",
    "steal",
    "foresight",
    "engineer",
    "unlock",
    "diplomat",
    "echo",
    "ribbon",
    "invite",
    "family",
    "care",
    "fright",
    "assist",
    "music",
    "attachment",
  ],
  [
    "motor",
    "machine",
    "optics",
    "notebook",
    "prism",
    "acid",
    "valve",
    "battery",
    "film",
    "engine",
    ...skills.map((_, i) => "lesson" + i + "2"),
    "anchor",
    "ribbon",
    "collector",
    "chance",
    "resource",
    "sure",
    "hour",
    "invite",
    "spark",
    "case",
    "curious",
    "note",
    "forget",
    "care",
  ],
];
export const decks = piles.map((d, e) =>
  d.map((k, i) => k + ":" + e + ":" + i),
);
export const source = (id: string) => decks.findIndex((d) => d.includes(id));
export const skillCards = skills.flatMap((s, i) =>
  [1, 2, 3].map((level) => ({
    skill: i,
    level,
    name: s + " " + ["", "I", "II", "III"][level],
  })),
);
export function info(id: string) {
  const k = base(id);
  if (k.startsWith("lesson"))
    return (
      "Teach " +
      skills[+k[6]] +
      " level " +
      k[7] +
      ". " +
      (+k[7] > 1
        ? "Requires level " + (+k[7] - 1) + "."
        : "Use a favourite room for certainty.")
    );
  if (k === "kit" || k === "notebook")
    return "A resident with skill I or II can write the next manual. It appears in the author’s favourite room after cleanup.";
  const plansUsing = plans.filter((p) => p.material === k || p.tool === k);
  return (
    playerEffects[k]?.[1] ||
    npcEffects[k]?.[1] ||
    (plansUsing.length
      ? "Used for " + plansUsing.map((p) => p.name).join(", ") + "."
      : "A collectable curiosity. Occupies one inventory slot until lost or stolen.")
  );
}
export const epilogues = [
  "Alice steps out on the last chime. By the time she turns, three guests have asked for a fitting.",
  "Alice opens the first page. Her grandmother’s stories have readers again.",
  "Every silver stitch catches the light as Alice takes the first dance.",
  "Alice lifts the lace into the light. Her mother’s unfinished pattern is whole.",
  "Edmund dims the lamps. A hundred tiny stars glide across the ceiling, without a single flame.",
  "The bird opens its brass wings. Clara catches the thirteenth note and sings it back.",
  "Edmund closes the switch. Warm light spills through every window of Blackwood Manor.",
  "The family gathers around the telescope just as the comet clears the trees.",
  "Clara draws her bow. Her sister recognises the first bar and joins in.",
  "The cylinder turns and the forgotten lullaby fills the house.",
  "The audience is still cheering when Clara takes off her mask.",
  "Clara bows to the kitchen staff. The cook sets down a tray to lead the applause.",
  "The shuttle flies. Thomas puts the next length of thread into an apprentice’s hands.",
  "Thomas lifts the roof of his model. A path through the ruined wing becomes clear.",
  "The key turns once. A long-hidden staircase opens behind the panelling.",
  "The cabinet clicks open and Thomas unfolds the missing will.",
  "Margaret turns the tiny portrait into the light. She finally knows who inherited the house.",
  "A reply arrives just before midnight. The last chair at Margaret’s table is filled.",
  "Margaret hangs the portrait. Three generations look back at her.",
  "The ink dries. For the first time in years, both families hold keys to the observatory.",
  "Henry offers the flower. Margaret carefully presses a white petal into her journal.",
  "Frost whitens the windows. The first new orchid opens behind the glass.",
  "Henry hands over his notes. By morning, every gardener in the county knows the remedy.",
  "The motor keeps warm air circulating through the glasshouse. Henry serves summer fruit in December.",
];
