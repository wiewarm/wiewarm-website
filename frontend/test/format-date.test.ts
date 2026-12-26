import { describe, expect, it } from 'vitest';
import { formatReadingDate, isOutdatedReading } from '@/lib/format-date';

describe('formatReadingDate', () => {
  it('formats older readings as dd.mm.yy', () => {
    expect(formatReadingDate('20.09.', '2026-09-20T14:30:00')).toBe('20.09.26');
    expect(formatReadingDate('', '2009-08-14')).toBe('14.08.09');
  });

  it('adds heute to time-only labels', () => {
    expect(formatReadingDate('12:59', '2026-12-26T12:59:00')).toBe('heute, 12:59');
  });

  it('keeps the API label for same-day readings and unparsable dates', () => {
    expect(formatReadingDate('heute, 14:30', '2026-12-21T14:30:00')).toBe('heute, 14:30');
    expect(formatReadingDate('gestern', '')).toBe('gestern');
  });
});

describe('isOutdatedReading', () => {
  const now = Date.parse('2026-07-15T12:00:00');

  it('flags readings older than seven days', () => {
    expect(isOutdatedReading('2026-07-08T11:59:00', now)).toBe(true);
    expect(isOutdatedReading('2025-08-01T10:00:00', now)).toBe(true);
  });

  it('keeps recent readings and unparsable dates unflagged', () => {
    expect(isOutdatedReading('2026-07-08T12:00:00', now)).toBe(false);
    expect(isOutdatedReading('2026-07-15T08:00:00', now)).toBe(false);
    expect(isOutdatedReading('', now)).toBe(false);
  });
});
