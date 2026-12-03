import { type CheckInEvent, createInitialData } from '../domain/checkIn';
import { settleTrees } from '../domain/treeHealth';
import type { AppData } from '../domain/types';
import type { AppDataRepo, LoadResult } from '../storage/repo';

export type UpdateResult = { load: LoadResult; events: CheckInEvent[]; applied: boolean };

type Update = (data: AppData, now: Date) => { data: AppData; events?: CheckInEvent[] };

/** Loads and records any death that has happened since the last save. */
export function loadSettled(repo: AppDataRepo, now: Date): LoadResult {
  const load = repo.load();

  if (load.status !== 'ok') {
    return load;
  }

  const settled = settleTrees(load.data, now);

  if (settled !== load.data) {
    repo.save(settled);
  }

  return { status: 'ok', data: settled };
}

/** Plants the first tree only into empty storage, so a slower tab cannot wipe a faster one's tree. */
export function setupStoredData(repo: AppDataRepo, deadline: string, now: Date): LoadResult {
  if (repo.load().status === 'empty') {
    repo.save(createInitialData(deadline, now));
  }

  return loadSettled(repo, now);
}

/**
 * Applies `update` to what is in storage right now, not to what this tab last
 * rendered, so a second tab cannot replay a check-in. A refused update (the
 * domain throws) leaves the settled data as it is.
 */
export function updateStoredData(repo: AppDataRepo, now: Date, update: Update): UpdateResult {
  const load = loadSettled(repo, now);

  if (load.status !== 'ok') {
    return { load, events: [], applied: false };
  }

  try {
    const { data, events = [] } = update(load.data, now);

    repo.save(data);

    return { load: { status: 'ok', data }, events, applied: true };
  } catch {
    return { load, events: [], applied: false };
  }
}
