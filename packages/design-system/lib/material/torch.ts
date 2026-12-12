/**
 * A flashlight as a camera sees it: its anodised aluminium shell, the
 * printed jackets of its AA cells, and the white screen its beam lands on.
 * A simulation that shows one takes its colour from here, so it looks the
 * same in every lesson.
 */
export const TORCH_COLORS = {
  // Hard anodised aluminium in gunmetal grey.
  shell: "#30343a",
  // The printed jacket of an AA cell and the ink on it.
  jacket: "#21448f",
  jacketInk: "#f2f2ee",
  // A matt white projection screen.
  screen: "#f1f0ea",
} as const;
