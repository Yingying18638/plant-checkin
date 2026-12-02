import { describe, expect, it } from 'vitest';

import { dailyCheckIns, makeData } from '../test/fixtures';
import { local } from '../test/time';
import { performCheckIn } from './checkIn';
import { currentStreak, dayStatus, longestStreak, summary } from './stats';
import { settleTrees } from './treeHealth';

const gapped = makeData({ checkIns: ['2026-12-01 09:00:00', '2026-12-02 09:00:00', '2026-12-04 09:00:00'] });

describe('currentStreak', () => {
  it('counts from today once watered, otherwise from yesterday', () => {
    expect(currentStreak(gapped, local('2026-12-04 12:00:00'))).toBe(1);
    expect(currentStreak(gapped, local('2026-12-05 08:00:00'))).toBe(1);
    expect(currentStreak(gapped, local('2026-12-06 08:00:00'))).toBe(0);
  });

  it('carries on across a harvest', () => {
    const { data } = performCheckIn(makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }), local('2027-01-29 09:00:00'));

    expect(currentStreak(data, local('2027-01-29 12:00:00'))).toBe(60);
    expect(summary(data)).toEqual({ totalCheckIns: 60, longestStreak: 60, harvestedCount: 1 });
  });
});

describe('longestStreak', () => {
  it('finds the longest run of consecutive days', () => {
    expect(longestStreak(gapped)).toBe(2);
    expect(longestStreak(makeData())).toBe(0);
  });
});

describe('dayStatus', () => {
  const now = local('2026-12-05 12:00:00');

  it('marks watered, missed and not-yet-closed days', () => {
    expect(dayStatus(gapped, '2026-12-01', now)).toBe('onTime');
    expect(dayStatus(gapped, '2026-12-03', now)).toBe('missed');
    expect(dayStatus(gapped, '2026-12-05', local('2026-12-05 09:00:00'))).toBe('none');
    expect(dayStatus(gapped, '2026-11-30', now)).toBe('none');
  });

  it('marks the fifth missed day as the death day even with a 23:59 deadline', () => {
    const later = local('2026-12-11 12:00:00');
    const dead = settleTrees(makeData({ deadline: '23:59' }), later);

    expect(dayStatus(dead, '2026-12-05', later)).toBe('died');
    expect(dayStatus(dead, '2026-12-06', later)).toBe('none');
  });

  it('marks the death day and leaves the days until replanting blank', () => {
    const later = local('2026-12-11 12:00:00');
    const dead = settleTrees(makeData(), later);

    expect(dayStatus(dead, '2026-12-04', later)).toBe('missed');
    expect(dayStatus(dead, '2026-12-05', later)).toBe('died');
    expect(dayStatus(dead, '2026-12-08', later)).toBe('none');
  });
});
