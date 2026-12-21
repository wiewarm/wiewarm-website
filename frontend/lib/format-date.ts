/** Shows a reading's date with a two-digit year (dd.mm.yy); same-day readings keep the API's time-only label. */
export function formatReadingDate(datePretty: string, date: string): string {
  if (datePretty.includes(':')) return datePretty;
  const [year, month, day] = date.slice(0, 10).split('-');
  return year && month && day ? `${day}.${month}.${year.slice(-2)}` : datePretty;
}

const outdatedAfterMs = 7 * 86_400_000;

/** A reading counts as outdated when it is older than seven days; unparsable dates never do. */
export function isOutdatedReading(date: string, now: number = Date.now()): boolean {
  const time = Date.parse(date);
  return Number.isFinite(time) && now - time > outdatedAfterMs;
}
