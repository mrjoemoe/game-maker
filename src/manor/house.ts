import { rooms as original, affinity as checks } from "../content";
export { names, homes, traits, roman, years, eras } from "../content";
export const rooms = [
  ...original,
  "Dining Room",
  "Chapel",
  "Wine Cellar",
  "Billiards",
];
export const affinity = [
  ...checks,
  [4, 3, 2, 4, 2, 3],
  [3, 4, 3, 5, 2, 4],
  [4, 3, 4, 2, 4, 2],
  [4, 2, 3, 3, 5, 4],
];
