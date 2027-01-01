import { Array as Arr } from "effect";

/**
 * The energy payback of a 3 kWp rooftop solar system. Mining, refining,
 * making, shipping and installing the panels uses energy before the first
 * kilowatt-hour comes back; the system then repays that energy at its yearly
 * yield. The 1300 kWh per kWp spent on making it is an illustrative round
 * value in the range life-cycle studies report for silicon panels.
 */

/** The system's peak power, in kilowatts. */
const SYSTEM_SIZE = 3;

/** The energy spent to make and install each kWp, in kilowatt-hours. */
const MAKING_ENERGY = 1300;

/** How long the panels work, in years. */
export const LIFETIME = 25;

/** The yearly yields the slider offers, in kilowatt-hours per kWp: cloudy north Europe to the sunniest tropics. */
export const YIELD = { max: 1800, min: 800, step: 100 } as const;

/** The energy the whole system cost to make, in kilowatt-hours. */
export const INVESTED_ENERGY = MAKING_ENERGY * SYSTEM_SIZE;

/** The energy the system gives back each year, in kilowatt-hours. */
export function yearlyEnergy(yieldPerPeak: number) {
  return yieldPerPeak * SYSTEM_SIZE;
}

/** The years until the system has given back the energy it cost. */
export function paybackYears(yieldPerPeak: number) {
  return INVESTED_ENERGY / yearlyEnergy(yieldPerPeak);
}

/** The energy balance after `years`: what came back minus what was spent, in kilowatt-hours. */
export function energyBalance(yieldPerPeak: number, years: number) {
  return (
    yearlyEnergy(yieldPerPeak) * Math.min(Math.max(years, 0), LIFETIME) -
    INVESTED_ENERGY
  );
}

/** How many times over the system repays its energy across its lifetime. */
export function returnRatio(yieldPerPeak: number) {
  return (yearlyEnergy(yieldPerPeak) * LIFETIME) / INVESTED_ENERGY;
}

/** The years the energy account is followed for, from installation. */
export const CHART_YEARS = 5;

/** How many rows the account's chart is sampled at each year. */
const ROWS_PER_YEAR = 20;

/**
 * The energy account year by year as a chart reads it, sampled across the
 * first five years: the balance, the debt still owed (between the balance
 * and zero while it is below), and the energy gained since (between zero and
 * the balance once it is above). Years after `shown` are not filled in yet,
 * so a played account grows across the chart.
 *
 * @param yieldPerPeak - The yearly yield per kWp, in kilowatt-hours
 * @param shown - How many years of the account are filled in
 */
export function accountRows(yieldPerPeak: number, shown: number) {
  return Arr.map(Arr.range(0, CHART_YEARS * ROWS_PER_YEAR), (row) => {
    const year = row / ROWS_PER_YEAR;
    if (year > shown + 1e-9) {
      return { balance: null, debt: null, gain: null, year };
    }
    const balance = energyBalance(yieldPerPeak, year);
    return {
      balance,
      debt: balance < 0 ? ([balance, 0] as const) : null,
      gain: balance > 0 ? ([0, balance] as const) : null,
      year,
    };
  });
}
