/** Shows a reading's date with a two-digit year (dd.mm.yy); same-day readings show "heute, hh:mm". */
export function formatReadingDate(datePretty: string, date: string): string {
  // The pool endpoint sends only the time for same-day readings, the overview already adds "heute".
  if (/^\d{1,2}:\d{2}$/.test(datePretty)) return `heute, ${datePretty}`;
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
