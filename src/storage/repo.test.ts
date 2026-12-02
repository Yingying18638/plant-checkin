import { describe, expect, it } from 'vitest';

import { FakeStorage } from '../test/fakeStorage';
import { makeData } from '../test/fixtures';
import { createLocalStorageRepo, STORAGE_KEY } from './repo';

describe('createLocalStorageRepo', () => {
  it('saves under the project-prefixed key and loads it back', () => {
    const storage = new FakeStorage();
    const repo = createLocalStorageRepo(storage);
    const data = makeData({ checkIns: ['2026-12-01 09:00:00'] });

    expect(repo.load()).toEqual({ status: 'empty' });

    repo.save(data);

    expect(STORAGE_KEY).toBe('plant-checkin:data');
    expect(storage.getItem('plant-checkin:data')).not.toBeNull();
    expect(repo.load()).toEqual({ status: 'ok', data });
  });

  it('reports corrupt content without touching it', () => {
    const storage = new FakeStorage();
    storage.setItem('plant-checkin:data', '{oops');

    expect(createLocalStorageRepo(storage).load()).toEqual({ status: 'corrupt', raw: '{oops' });
    expect(storage.getItem('plant-checkin:data')).toBe('{oops');
  });
});
