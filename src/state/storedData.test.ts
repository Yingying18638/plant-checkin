import { describe, expect, it } from 'vitest';

import { performCheckIn, replant } from '../domain/checkIn';
import { currentTree } from '../domain/treeHealth';
import { MemoryStorage } from '../storage/MemoryStorage';
import { createLocalStorageRepo, STORAGE_KEY } from '../storage/repo';
import { makeData } from '../test/fixtures';
import { local } from '../test/time';
import { loadSettled, setupStoredData, updateStoredData } from './storedData';

function setup(data = makeData()) {
  const storage = new MemoryStorage();
  const repo = createLocalStorageRepo(storage);
  repo.save(data);

  return { storage, repo };
}

describe('loadSettled', () => {
  it('records a death that happened while the app was closed', () => {
    const { repo } = setup();
    const load = loadSettled(repo, local('2026-12-11 12:00:00'));

    expect(load.status === 'ok' && currentTree(load.data).status).toBe('dead');
    expect(repo.load()).toEqual(load);
  });

  it('leaves corrupt data untouched', () => {
    const { storage, repo } = setup();
    storage.setItem(STORAGE_KEY, '{oops');

    expect(loadSettled(repo, local('2026-12-11 12:00:00'))).toEqual({ status: 'corrupt', raw: '{oops' });
    expect(storage.getItem(STORAGE_KEY)).toBe('{oops');
  });
});

describe('setupStoredData', () => {
  it('plants the first tree into empty storage', () => {
    const repo = createLocalStorageRepo(new MemoryStorage());
    const load = setupStoredData(repo, '09:30', local('2026-12-01 20:00:00'));

    expect(load.status === 'ok' && load.data.deadlineChanges).toEqual([{ time: '09:30', effectiveFrom: '2026-12-01' }]);
    expect(repo.load()).toEqual(load);
  });

  it('never overwrites data another tab already created, nor corrupt data', () => {
    const { repo } = setup();

    expect(setupStoredData(repo, '09:30', local('2026-12-01 09:00:00'))).toEqual({ status: 'ok', data: makeData() });

    const { storage, repo: corruptRepo } = setup();
    storage.setItem(STORAGE_KEY, '{oops');

    expect(setupStoredData(corruptRepo, '09:30', local('2026-12-01 09:00:00')).status).toBe('corrupt');
    expect(storage.getItem(STORAGE_KEY)).toBe('{oops');
  });
});

describe('updateStoredData', () => {
  it('applies the update to the freshest stored data and saves it', () => {
    const { repo } = setup();
    const result = updateStoredData(repo, local('2026-12-01 09:00:00'), (data, now) => performCheckIn(data, now));

    expect(result.events).toEqual([]);
    expect(result.applied).toBe(true);
    expect(result.load.status === 'ok' && result.load.data.checkIns).toHaveLength(1);
    expect(repo.load()).toEqual(result.load);
  });

  it('does not double check-in when another tab already watered today', () => {
    const { repo } = setup();
    const now = local('2026-12-01 09:00:00');

    updateStoredData(repo, now, (data, at) => performCheckIn(data, at));
    const second = updateStoredData(repo, now, (data, at) => performCheckIn(data, at));

    expect(second.events).toEqual([]);
    expect(second.applied).toBe(false);
    expect(second.load.status === 'ok' && second.load.data.checkIns).toHaveLength(1);
  });

  it('still saves a settled death when the requested update is refused', () => {
    const { repo } = setup();
    const result = updateStoredData(repo, local('2026-12-11 12:00:00'), (data, now) => performCheckIn(data, now));

    expect(result.load.status === 'ok' && currentTree(result.load.data).status).toBe('dead');
    expect(repo.load()).toEqual(result.load);
  });

  it('runs updates that return plain data, like replanting', () => {
    const { repo } = setup();
    const result = updateStoredData(repo, local('2026-12-11 12:00:00'), (data, now) => ({ data: replant(data, now) }));

    expect(result.load.status === 'ok' && currentTree(result.load.data)).toMatchObject({ number: 2, status: 'growing' });
  });
});
