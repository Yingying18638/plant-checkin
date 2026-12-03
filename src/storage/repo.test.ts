import { describe, expect, it } from 'vitest';

import { makeData } from '../test/fixtures';
import { exportBackup } from './backup';
import { MemoryStorage } from './MemoryStorage';
import { createLocalStorageRepo, recoverableText, STORAGE_KEY } from './repo';

describe('createLocalStorageRepo', () => {
  it('saves under the project-prefixed key and loads it back', () => {
    const storage = new MemoryStorage();
    const repo = createLocalStorageRepo(storage);
    const data = makeData({ checkIns: ['2026-12-01 09:00:00'] });

    expect(repo.load()).toEqual({ status: 'empty' });

    repo.save(data);

    expect(STORAGE_KEY).toBe('plant-checkin:data');
    expect(storage.getItem('plant-checkin:data')).not.toBeNull();
    expect(repo.load()).toEqual({ status: 'ok', data });
  });

  it('hands back whatever text can be saved for recovery', () => {
    const data = makeData();

    expect(recoverableText({ status: 'ok', data })).toBe(exportBackup(data));
    expect(recoverableText({ status: 'corrupt', raw: '{oops' })).toBe('{oops');
    expect(recoverableText({ status: 'empty' })).toBeNull();
  });

  it('reports corrupt content without touching it', () => {
    const storage = new MemoryStorage();
    storage.setItem('plant-checkin:data', '{oops');

    expect(createLocalStorageRepo(storage).load()).toEqual({ status: 'corrupt', raw: '{oops' });
    expect(storage.getItem('plant-checkin:data')).toBe('{oops');
  });
});
