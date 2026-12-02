import { describe, expect, it } from 'vitest';

import { performCheckIn } from '../../domain/checkIn';
import { settleTrees } from '../../domain/treeHealth';
import type { AppData } from '../../domain/types';
import { dailyCheckIns, makeData } from '../../test/fixtures';
import { local } from '../../test/time';
import { yardTrees } from './yardView';

function withHarvest(): AppData {
  return performCheckIn(makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }), local('2027-01-29 09:00:00'), (() => {
    const ids = ['c60', 't2'];

    return () => ids.shift()!;
  })()).data;
}

describe('yardTrees', () => {
  it('lists harvested trees with their record', () => {
    expect(yardTrees(withHarvest(), local('2027-01-29 12:00:00'))).toEqual([
      { kind: 'harvested', id: 't1', name: '小蘋果 #1', plantedLabel: '2026/12/01', harvestedLabel: '2027/01/29', days: 60 },
    ]);
  });

  it('adds the current tree once it has been transplanted', () => {
    const transplanted = makeData({ checkIns: dailyCheckIns('2026-12-01', 21) });

    expect(yardTrees(transplanted, local('2026-12-21 12:00:00'))).toEqual([
      { kind: 'growing', id: 't1', name: '小蘋果 #1', stage: 'young', health: 'healthy', days: 21 },
    ]);
  });

  it('leaves out trees still on the windowsill and dead ones', () => {
    expect(yardTrees(makeData({ checkIns: dailyCheckIns('2026-12-01', 5) }), local('2026-12-05 12:00:00'))).toEqual([]);

    const dead = settleTrees(makeData({ checkIns: dailyCheckIns('2026-12-01', 25) }), local('2027-01-02 12:00:00'));

    expect(yardTrees(dead, local('2027-01-02 12:00:00'))).toEqual([]);
  });
});
