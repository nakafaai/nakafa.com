/**
 * A commuter railway station and its train, as a camera sees them in
 * daylight: the platform, its safety line and lamp posts, the retaining
 * wall and trackbed, and a stainless carriage with its stripe, roof, seats,
 * floor and underframe. A simulation that shows one of them takes its
 * colour from here, so it looks the same in every lesson.
 */
export const STATION_COLORS = {
  // The platform and the cutting it stands in.
  deck: "#bdb8ae",
  coping: "#f1efe8",
  safetyLine: "#e2b93b",
  lamp: "#3a3f45",
  wall: "#9c978c",
  trackbed: "#a9a59c",
  // The carriage.
  stripe: "#d6336c",
  roof: "#d9dcdd",
  cooler: "#c9cccd",
  seat: "#2f5f8f",
  floor: "#8d918f",
  underframe: "#2a2d31",
  doorGlass: "#1f2a33",
} as const;
