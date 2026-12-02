import { formatISO } from 'date-fns';

import { addDays } from '../domain/dates';
import type { AppData, DayKey } from '../domain/types';
import { local } from './time';

type MakeDataOptions = {
  deadline?: string;
  deadlineFrom?: DayKey;
  plantedAt?: string;
  /** `yyyy-MM-dd HH:mm:ss` local times, all credited to tree `t1`. */
  checkIns?: string[];
};

export function makeData({
  deadline = '10:00',
  deadlineFrom = '2026-12-01',
  plantedAt = '2026-12-01 08:00:00',
  checkIns = [],
}: MakeDataOptions = {}): AppData {
  return {
    schemaVersion: 1,
    deadlineChanges: [{ time: deadline, effectiveFrom: deadlineFrom }],
    checkIns: checkIns.map((at, index) => ({
      id: `c${index + 1}`,
      at: formatISO(local(at)),
      treeId: 't1',
    })),
    trees: [
      {
        id: 't1',
        number: 1,
        species: 'apple',
        plantedAt: formatISO(local(plantedAt)),
        status: 'growing',
      },
    ],
  };
}

export function dailyCheckIns(from: DayKey, count: number, time = '09:00:00'): string[] {
  return Array.from({ length: count }, (_, index) => `${addDays(from, index)} ${time}`);
}
