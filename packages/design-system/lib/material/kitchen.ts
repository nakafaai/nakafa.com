/**
 * A kitchen's appliances as a camera sees them: the moulded plastic of a
 * kettle, the blue light that shows it is heating, the water it holds and
 * the steam over it, a biogas stove with the blue flame it burns, and
 * the bottle of gas a burner runs from. A simulation that shows one takes
 * its colour from here, so it looks the same in every lesson.
 */
export const KITCHEN_COLORS = {
  // The gloss black polypropylene of a kettle's base, collar, handle and lid.
  moulding: "#16181b",
  // The blue LED ring that lights while the element is on.
  pilot: "#3f86ff",
  // The stainless steel of a heating plate.
  plate: "#c7ccd1",
  // Tap water, nearly clear, and the steam over it.
  steam: "#f2f5f7",
  water: "#d4e9ec",
  // The enamelled steel of a single-burner gas stove, and the blue light of a biogas flame.
  stove: "#2c2f33",
  flame: "#5f86ff",
  // The enamelled steel of a gas bottle.
  bottle: "#2f5f8a",
} as const;
