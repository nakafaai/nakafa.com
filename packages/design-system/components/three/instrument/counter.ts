/**
 * Pure four-digit millisecond readout math for a laboratory bench photogate
 * timer (`X.XXX s`, from 0.000 s to 9.999 s). Reuses the seven-segment bar
 * geometry from `three/instrument/segments`.
 */

/** Number of seven-segment digits on the millisecond timer display (ones, tenths, hundredths, thousandths). */
export const TIMER_PLACES = 4;

/** Maximum time representable on a four-digit millisecond display, in seconds. */
export const TIMER_MAX_SECONDS = 9.999;

/**
 * The decimal figure shown at `place` (0 = ones of seconds, 1 = tenths,
 * 2 = hundredths, 3 = thousandths) for a reading of `seconds`, clamped to
 * `[0, 9.999]`.
 */
export function timerFigure(seconds: number, place: number) {
  const clamped = Math.max(0, Math.min(seconds, TIMER_MAX_SECONDS));
  const millis = Math.round(clamped * 1000);
  return Math.floor(millis / 10 ** (TIMER_PLACES - 1 - place)) % 10;
}
