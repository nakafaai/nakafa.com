/**
 * A town street and the people on it, as a camera sees them in daylight:
 * the plaster and roofs of its houses, a corner shop, a family house, a
 * flagpole's footing, a city bicycle, and the clothes and skin of the people
 * riding and walking. A simulation that shows one of them takes its colour
 * from here, so it looks the same in every lesson.
 */
export const STREET_COLORS = {
  // The plaster of house walls and the tiles and sheet metal of their roofs.
  plasterCream: "#ece6d8",
  plasterSand: "#e2d6bf",
  plasterWhite: "#f3efe6",
  plasterOchre: "#d9cdb6",
  plasterLinen: "#e8dcc8",
  tileTerracotta: "#a5502f",
  tileRust: "#9a4527",
  tileClay: "#b2603a",
  tileBrown: "#7e3d24",
  sheetZinc: "#5f6468",
  // The corner shop and the family house on the street.
  shopWall: "#ddd5c4",
  shopTrim: "#b8b1a3",
  awning: "#1f8f84",
  sign: "#f4f1e8",
  houseWall: "#efe5d2",
  door: "#6b4a2f",
  windowFrame: "#f1eee6",
  windowGlass: "#2b3a45",
  footing: "#a39e93",
  // A city bicycle.
  bikeFrame: "#b8322a",
  tyre: "#1d1e20",
  // The people: skin, hair and what they wear.
  skin: "#b07a53",
  hair: "#1c1713",
  helmet: "#f2f0e8",
  jersey: "#f0b429",
  shorts: "#2b2f38",
  shirt: "#2f7fb5",
  trousers: "#3a3f4a",
  shoe: "#25272b",
} as const;
