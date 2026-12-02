import { describe, expect, it } from 'vitest';

import { currentTree } from '../domain/treeHealth';
import { makeData } from '../test/fixtures';
import { local } from '../test/time';
import { dateLabel, greeting, treeName } from './labels';

describe('greeting', () => {
  it('changes at 05:00, 11:00 and 17:00', () => {
    expect(greeting(local('2026-12-02 04:59:00'))).toBe('晚安 🌙');
    expect(greeting(local('2026-12-02 05:00:00'))).toBe('早安 ☀️');
    expect(greeting(local('2026-12-02 11:00:00'))).toBe('午安 🌤️');
    expect(greeting(local('2026-12-02 16:59:00'))).toBe('午安 🌤️');
    expect(greeting(local('2026-12-02 17:00:00'))).toBe('晚安 🌙');
  });
});

describe('dateLabel', () => {
  it('writes month, day and weekday in Chinese', () => {
    expect(dateLabel(local('2026-12-02 08:00:00'))).toBe('12 月 2 日 週三');
    expect(dateLabel(local('2026-12-06 08:00:00'))).toBe('12 月 6 日 週日');
  });
});

describe('treeName', () => {
  it('numbers each apple tree', () => {
    expect(treeName(currentTree(makeData()))).toBe('小蘋果 #1');
  });
});
