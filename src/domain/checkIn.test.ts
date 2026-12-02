import { describe, expect, it } from 'vitest';

import { dailyCheckIns, makeData } from '../test/fixtures';
import { local } from '../test/time';
import { buttonState, createInitialData, performCheckIn, replant } from './checkIn';
import { currentTree, settleTrees } from './treeHealth';

describe('createInitialData', () => {
  it('plants tree #1 now with the chosen deadline starting today', () => {
    const data = createInitialData('09:30', local('2026-12-01 20:00:00'), () => 't1');

    expect(data).toEqual({
      schemaVersion: 1,
      deadlineChanges: [{ time: '09:30', effectiveFrom: '2026-12-01' }],
      checkIns: [],
      trees: [{ id: 't1', number: 1, species: 'apple', plantedAt: '2026-12-01T20:00:00+08:00', status: 'growing' }],
    });
  });
});

describe('buttonState', () => {
  it('is ready before the deadline and missed after it', () => {
    const data = makeData();

    expect(buttonState(data, local('2026-12-01 09:00:00'))).toEqual({ kind: 'ready', deadline: '10:00' });
    expect(buttonState(data, local('2026-12-01 10:01:00'))).toEqual({ kind: 'missed', nextDeadline: '10:00' });
  });

  it('is dead once the tree has died', () => {
    const data = settleTrees(makeData(), local('2026-12-05 10:01:00'));

    expect(buttonState(data, local('2026-12-05 11:00:00'))).toEqual({ kind: 'dead' });
  });
});

describe('performCheckIn', () => {
  it('records the moment of watering and then shows it as done', () => {
    const { data, events } = performCheckIn(makeData(), local('2026-12-01 08:42:00'), () => 'c1');

    expect(data.checkIns.at(-1)).toEqual({ id: 'c1', at: '2026-12-01T08:42:00+08:00', treeId: 't1' });
    expect(events).toEqual([]);
    expect(buttonState(data, local('2026-12-01 09:00:00'))).toEqual({ kind: 'done', at: local('2026-12-01 08:42:00') });
  });

  it('refuses a second check-in on the same day and a late one', () => {
    const { data } = performCheckIn(makeData(), local('2026-12-01 08:42:00'));

    expect(() => performCheckIn(data, local('2026-12-01 09:30:00'))).toThrow();
    expect(() => performCheckIn(makeData(), local('2026-12-01 10:01:00'))).toThrow();
  });

  it('reports a stage-up on day 3', () => {
    const data = makeData({ checkIns: dailyCheckIns('2026-12-01', 2) });

    expect(performCheckIn(data, local('2026-12-03 09:00:00')).events).toEqual([{ type: 'stageUp', stage: 'sprout' }]);
  });

  it('reports the transplant on day 21', () => {
    const data = makeData({ checkIns: dailyCheckIns('2026-12-01', 20) });

    expect(performCheckIn(data, local('2026-12-21 09:00:00')).events).toEqual([
      { type: 'stageUp', stage: 'young' },
      { type: 'transplant' },
    ]);
  });

  it('harvests on day 60 and plants the next tree at once', () => {
    const ids = ['c60', 't2'];
    const { data, events } = performCheckIn(
      makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }),
      local('2027-01-29 09:00:00'),
      () => ids.shift()!,
    );

    expect(events).toEqual([{ type: 'harvest', treeNumber: 1 }]);
    expect(data.trees[0]).toMatchObject({ status: 'harvested', harvestedAt: '2027-01-29T09:00:00+08:00' });
    expect(data.trees[1]).toMatchObject({ id: 't2', number: 2, status: 'growing', plantedAt: '2027-01-29T09:00:00+08:00' });
    expect(data.checkIns.at(-1)).toMatchObject({ id: 'c60', treeId: 't1' });
    expect(buttonState(data, local('2027-01-29 09:00:01')).kind).toBe('done');
  });
});

describe('replant', () => {
  it('plants the next numbered tree after a death', () => {
    const dead = settleTrees(makeData(), local('2026-12-05 10:01:00'));
    const data = replant(dead, local('2026-12-05 11:00:00'), () => 't2');

    expect(currentTree(data)).toMatchObject({ id: 't2', number: 2, status: 'growing' });
  });

  it('refuses while the current tree is still alive', () => {
    expect(() => replant(makeData(), local('2026-12-01 09:00:00'))).toThrow();
  });
});
