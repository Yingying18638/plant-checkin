import type { AppData } from '../domain/types';
import { exportBackup, parseBackup } from './backup';

export const STORAGE_KEY = 'plant-checkin:data';

export type LoadResult = { status: 'empty' } | { status: 'ok'; data: AppData } | { status: 'corrupt'; raw: string };

export interface AppDataRepo {
  load(): LoadResult;
  save(data: AppData): void;
}

/** Text worth keeping when something has gone wrong: the raw value if it no longer parses. */
export function recoverableText(load: LoadResult): string | null {
  if (load.status === 'empty') {
    return null;
  }

  return load.status === 'corrupt' ? load.raw : exportBackup(load.data);
}

/** Corrupt content is reported, never overwritten here: only an explicit save or import replaces it. */
export function createLocalStorageRepo(storage: Storage): AppDataRepo {
  return {
    load() {
      const raw = storage.getItem(STORAGE_KEY);

      if (raw === null) {
        return { status: 'empty' };
      }

      const parsed = parseBackup(raw);

      return parsed.ok ? { status: 'ok', data: parsed.data } : { status: 'corrupt', raw };
    },

    save(data) {
      storage.setItem(STORAGE_KEY, exportBackup(data));
    },
  };
}
