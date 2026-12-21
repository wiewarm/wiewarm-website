import { describe, expect, it } from 'vitest';
import { isOutdatedReading } from '@/lib/format-date';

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
