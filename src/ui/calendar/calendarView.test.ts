import { describe, expect, it } from 'vitest';

import { makeData } from '../../test/fixtures';
import { local } from '../../test/time';
import { calendarCells, monthLabel, shiftMonth } from './calendarView';

describe('calendarCells', () => {
  const data = makeData({ checkIns: ['2026-12-01 09:00:00', '2026-12-02 08:42:00'] });
  const cells = calendarCells(data, '2026-12', local('2026-12-04 09:00:00'));

  it('pads the first week so the 1st lands on its weekday, Sunday first', () => {
    expect(cells.slice(0, 2)).toEqual([null, null]);
    expect(cells[2]).toMatchObject({ day: '2026-12-01', date: 1 });
    expect(cells.filter(Boolean)).toHaveLength(31);
  });

  it('carries each day status and the check-in time', () => {
    expect(cells[2]).toMatchObject({ status: 'onTime', checkInTime: '09:00' });
    expect(cells[3]).toMatchObject({ status: 'onTime', checkInTime: '08:42' });
    expect(cells[4]).toMatchObject({ status: 'missed', checkInTime: undefined });
    expect(cells[5]).toMatchObject({ status: 'none', isToday: true });
  });
});

describe('shiftMonth', () => {
  it('moves across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });
});

describe('monthLabel', () => {
  it('writes the month in Chinese', () => {
    expect(monthLabel('2026-12')).toBe('2026 年 12 月');
  });
});
