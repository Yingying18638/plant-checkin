import { describe, expect, it } from 'vitest';

import { makeData } from '../test/fixtures';
import { local } from '../test/time';
import { cumulativeDays, currentTree, firstCountedDay, healthFor, missedStreak, settleTrees } from './treeHealth';

describe('missedStreak', () => {
  it('counts closed days without a check-in since planting', () => {
    const data = makeData();

    expect(missedStreak(data, local('2026-12-03 10:01:00'))).toBe(3);
    expect(missedStreak(data, local('2026-12-04 09:00:00'))).toBe(3);
  });

  it('drops to zero as soon as the tree is watered again', () => {
    const data = makeData({ checkIns: ['2026-12-04 09:00:00'] });

    expect(missedStreak(data, local('2026-12-04 09:00:01'))).toBe(0);
    expect(missedStreak(data, local('2026-12-05 12:00:00'))).toBe(1);
  });

  it('starts counting the day after a tree planted past the deadline', () => {
    const data = makeData({ plantedAt: '2026-12-01 11:00:00' });

    expect(firstCountedDay(data, currentTree(data))).toBe('2026-12-02');
    expect(missedStreak(data, local('2026-12-02 10:01:00'))).toBe(1);
  });

});

describe('firstCountedDay', () => {
  it('works when the planting day falls before the first deadline entry, as after travelling west', () => {
    const data = makeData({ plantedAt: '2026-11-30 23:30:00', deadlineFrom: '2026-12-01' });

    expect(firstCountedDay(data, currentTree(data))).toBe('2026-12-01');
  });

  it('skips a planting day that already has a check-in from the previous tree', () => {
    const data = makeData({ plantedAt: '2026-12-01 09:00:00', checkIns: ['2026-12-01 09:00:00'] });
    data.checkIns[0].treeId = 'old';

    expect(firstCountedDay(data, currentTree(data))).toBe('2026-12-02');
    expect(cumulativeDays(data, 't1')).toBe(0);
  });
});

describe('healthFor', () => {
  it('wilts on the third missed day and dies on the fifth', () => {
    expect(healthFor(2)).toBe('healthy');
    expect(healthFor(3)).toBe('wilting');
    expect(healthFor(4)).toBe('severe');
    expect(healthFor(5)).toBe('dead');
  });
});

describe('settleTrees', () => {
  it('marks the tree dead at the end of the fifth missed day', () => {
    const data = makeData();
    const settled = settleTrees(data, local('2026-12-05 10:01:00'));

    expect(currentTree(settled)).toMatchObject({ status: 'dead', diedAt: '2026-12-05T10:01:00+08:00' });
    expect(settleTrees(data, local('2026-12-05 10:00:59'))).toBe(data);
  });

  it('uses the deadline in force on the fifth missed day', () => {
    const data = makeData();
    data.deadlineChanges.push({ time: '12:00', effectiveFrom: '2026-12-04' });

    expect(settleTrees(data, local('2026-12-05 11:00:00'))).toBe(data);
    expect(currentTree(settleTrees(data, local('2026-12-05 12:01:00'))).diedAt).toBe('2026-12-05T12:01:00+08:00');
  });

  it('dates the death to the fifth missed day even after a long absence', () => {
    const settled = settleTrees(makeData(), local('2026-12-11 12:00:00'));

    expect(currentTree(settled).diedAt).toBe('2026-12-05T10:01:00+08:00');
    expect(settleTrees(settled, local('2026-12-12 12:00:00'))).toBe(settled);
  });
});
