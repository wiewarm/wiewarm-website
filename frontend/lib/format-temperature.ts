/** Formats every user-facing temperature consistently. A no-break space keeps number and unit on one line. */
export function formatTemperature(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '–';
  return `${value.toFixed(1)}\u00A0°C`;
}

export type Warmth = 'cool' | 'mild' | 'warm';

/** Buckets a water temperature for colour coding: below 16 °C cool, from 22 °C warm. */
export function temperatureWarmth(value: number): Warmth {
  if (value >= 22) return 'warm';
  if (value >= 16) return 'mild';
  return 'cool';
}
