import { describe, expect, it } from 'vitest';

import { local } from '../test/time';
import { deadlineEnd, deadlineTimeFor, isOnTime, isValidTime, scheduleDeadlineChange } from './deadline';
import type { DeadlineChange } from './types';

const changes: DeadlineChange[] = [{ time: '10:00', effectiveFrom: '2026-12-01' }];

describe('isOnTime', () => {
  it('counts the whole deadline minute as on time', () => {
    expect(isOnTime(local('2026-12-02 00:00:00'), changes)).toBe(true);
    expect(isOnTime(local('2026-12-02 10:00:59'), changes)).toBe(true);
    expect(isOnTime(local('2026-12-02 10:01:00'), changes)).toBe(false);
  });
});

describe('deadlineEnd', () => {
  it('is one minute after the deadline time, exclusive', () => {
    expect(deadlineEnd(changes, '2026-12-02').getTime()).toBe(local('2026-12-02 10:01:00').getTime());
  });
});

describe('deadlineTimeFor', () => {
  it('uses the earliest deadline for a day before it took effect, as after travelling west', () => {
    expect(deadlineTimeFor(changes, '2026-11-30')).toBe('10:00');
  });

  it('throws only when no deadline exists at all', () => {
    expect(() => deadlineTimeFor([], '2026-12-01')).toThrow();
  });
});

describe('scheduleDeadlineChange', () => {
  it('takes effect tomorrow and leaves today on the old time', () => {
    const next = scheduleDeadlineChange(changes, '12:00', local('2026-12-02 09:59:00'));

    expect(next).toEqual([...changes, { time: '12:00', effectiveFrom: '2026-12-03' }]);
    expect(deadlineTimeFor(next, '2026-12-02')).toBe('10:00');
    expect(deadlineTimeFor(next, '2026-12-03')).toBe('12:00');
    expect(isOnTime(local('2026-12-02 11:00:00'), next)).toBe(false);
  });

  it('replaces a change already scheduled for tomorrow', () => {
    const next = scheduleDeadlineChange(changes, '12:00', local('2026-12-02 09:59:00'));
    const again = scheduleDeadlineChange(next, '08:00', local('2026-12-02 20:00:00'));

    expect(again).toEqual([...changes, { time: '08:00', effectiveFrom: '2026-12-03' }]);
  });
});

describe('isValidTime', () => {
  it('accepts zero-padded HH:mm within a day only', () => {
    expect(isValidTime('00:00')).toBe(true);
    expect(isValidTime('23:59')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('9:00')).toBe(false);
    expect(isValidTime('12:60')).toBe(false);
  });
});
