import { parseISO } from 'date-fns';

import { addDays, toDayKey } from './dates';
import { firstCountedDay, lastClosedDay } from './treeHealth';
import type { AppData, DayKey, Tree } from './types';

export type DayStatus = 'onTime' | 'missed' | 'died' | 'none';

function getCheckInDays(data: AppData): Set<DayKey> {
  return new Set(data.checkIns.map((checkIn) => toDayKey(parseISO(checkIn.at))));
}

/** Consecutive watered days across every tree, ending today or, before today's watering, yesterday. */
export function currentStreak(data: AppData, now: Date): number {
  const checkInDays = getCheckInDays(data);
  const today = toDayKey(now);
  let day = checkInDays.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (checkInDays.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }

  return streak;
}

export function longestStreak(data: AppData): number {
  const sortedDays = [...getCheckInDays(data)].sort();
  let longest = 0;
  let run = 0;

  sortedDays.forEach((day, index) => {
    const isContinuing = index > 0 && sortedDays[index - 1] === addDays(day, -1);

    run = isContinuing ? run + 1 : 1;
    longest = Math.max(longest, run);
  });

  return longest;
}

/**
 * `diedAt` is the exclusive end of the fatal day's deadline, so with a 23:59
 * deadline it falls at 00:00 the next day; the instant before it is still the fatal day.
 */
function getDeathDay(diedAt: string): DayKey {
  return toDayKey(new Date(parseISO(diedAt).getTime() - 1));
}

function getTreeEndDay(tree: Tree, data: AppData, now: Date): DayKey {
  if (tree.diedAt) {
    return getDeathDay(tree.diedAt);
  }

  return tree.harvestedAt ? toDayKey(parseISO(tree.harvestedAt)) : lastClosedDay(data, now);
}

export function dayStatus(data: AppData, day: DayKey, now: Date): DayStatus {
  const isDeathDay = data.trees.some((tree) => tree.diedAt && getDeathDay(tree.diedAt) === day);

  if (isDeathDay) {
    return 'died';
  }

  if (getCheckInDays(data).has(day)) {
    return 'onTime';
  }

  const isClosed = day <= lastClosedDay(data, now);
  const hasLivingTree = data.trees.some(
    (tree) => firstCountedDay(data, tree) <= day && day <= getTreeEndDay(tree, data, now),
  );

  return isClosed && hasLivingTree ? 'missed' : 'none';
}

export function summary(data: AppData): { totalCheckIns: number; longestStreak: number; harvestedCount: number } {
  return {
    totalCheckIns: data.checkIns.length,
    longestStreak: longestStreak(data),
    harvestedCount: data.trees.filter((tree) => tree.status === 'harvested').length,
  };
}
