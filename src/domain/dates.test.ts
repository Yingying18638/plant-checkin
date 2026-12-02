import { describe, expect, it } from 'vitest';

import { local } from '../test/time';
import { addDays, dayStart, toDayKey } from './dates';

describe('toDayKey', () => {
  it('uses the local calendar day from midnight to the last second', () => {
    expect(toDayKey(local('2026-12-02 00:00:00'))).toBe('2026-12-02');
    expect(toDayKey(local('2026-12-02 23:59:59'))).toBe('2026-12-02');
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('dayStart', () => {
  it('returns local midnight of the day', () => {
    expect(dayStart('2026-12-02').getTime()).toBe(local('2026-12-02 00:00:00').getTime());
  });
});
