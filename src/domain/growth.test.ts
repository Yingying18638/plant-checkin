import { describe, expect, it } from 'vitest';

import { stageForDays } from './growth';

describe('stageForDays', () => {
  it('stays a seed until day 3', () => {
    expect(stageForDays(0).id).toBe('seed');
    expect(stageForDays(2).id).toBe('seed');
    expect(stageForDays(3).id).toBe('sprout');
  });

  it('moves from the pot to the yard on day 21', () => {
    expect(stageForDays(20)).toMatchObject({ id: 'sapling', location: 'pot' });
    expect(stageForDays(21)).toMatchObject({ id: 'young', location: 'yard', label: '小樹' });
  });

  it('reaches harvest on day 60', () => {
    expect(stageForDays(59).id).toBe('fruit');
    expect(stageForDays(60).id).toBe('harvest');
  });
});
