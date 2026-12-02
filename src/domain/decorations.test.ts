import { describe, expect, it } from 'vitest';

import { dailyCheckIns, makeData } from '../test/fixtures';
import { local } from '../test/time';
import { performCheckIn } from './checkIn';
import { unlockedDecorations } from './decorations';
import { settleTrees } from './treeHealth';

describe('unlockedDecorations', () => {
  it('starts with nothing unlocked', () => {
    expect(unlockedDecorations(makeData())).toEqual([]);
  });

  it('unlocks the windowsill set by day 21', () => {
    expect(unlockedDecorations(makeData({ checkIns: dailyCheckIns('2026-12-01', 21) }))).toEqual([
      'stringLights',
      'books',
      'vase',
    ]);
  });

  it('keeps everything earned after a harvest, even with a fresh seed', () => {
    const { data } = performCheckIn(makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }), local('2027-01-29 09:00:00'));

    expect(unlockedDecorations(data)).toEqual(['stringLights', 'books', 'vase', 'swing', 'birdhouse', 'picnicMat']);
  });

  it('keeps what a tree earned after it dies', () => {
    const data = settleTrees(makeData({ checkIns: dailyCheckIns('2026-12-01', 8) }), local('2026-12-20 12:00:00'));

    expect(unlockedDecorations(data)).toEqual(['stringLights', 'books']);
  });
});
