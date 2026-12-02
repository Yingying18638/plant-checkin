import { formatISO, parseISO } from 'date-fns';

import { addDays, toDayKey } from './dates';
import { deadlineEnd } from './deadline';
import type { AppData, DayKey, Health, Tree } from './types';

export const WILT_DAYS = 3;

export const DEATH_DAYS = 5;

export function currentTree(data: AppData): Tree {
  return data.trees[data.trees.length - 1];
}

export function cumulativeDays(data: AppData, treeId: string): number {
  return data.checkIns.filter((checkIn) => checkIn.treeId === treeId).length;
}

export function hasCheckInOn(data: AppData, day: DayKey): boolean {
  return data.checkIns.some((checkIn) => toDayKey(parseISO(checkIn.at)) === day);
}

/**
 * The first day a tree can miss. The planting day is skipped when the tree went in
 * after that day's deadline, or when the day already has a check-in (a harvest day).
 */
export function firstCountedDay(data: AppData, tree: Tree): DayKey {
  const plantedAt = parseISO(tree.plantedAt);
  const plantedDay = toDayKey(plantedAt);
  const isPlantedLate = plantedAt >= deadlineEnd(data.deadlineChanges, plantedDay);

  if (isPlantedLate || hasCheckInOn(data, plantedDay)) {
    return addDays(plantedDay, 1);
  }

  return plantedDay;
}

/** The latest day whose deadline has already passed at `now`. */
export function lastClosedDay(data: AppData, now: Date): DayKey {
  const today = toDayKey(now);
  const isTodayClosed = now >= deadlineEnd(data.deadlineChanges, today);

  return isTodayClosed ? today : addDays(today, -1);
}

/** Missed days in a row, newest first, for the current tree. */
function missedDays(data: AppData, now: Date): DayKey[] {
  const today = toDayKey(now);

  if (hasCheckInOn(data, today)) {
    return [];
  }

  const firstDay = firstCountedDay(data, currentTree(data));
  const missed: DayKey[] = [];

  for (let day = lastClosedDay(data, now); day >= firstDay && !hasCheckInOn(data, day); day = addDays(day, -1)) {
    missed.push(day);
  }

  return missed;
}

export function missedStreak(data: AppData, now: Date): number {
  return missedDays(data, now).length;
}

export function healthFor(streak: number): Health {
  if (streak >= DEATH_DAYS) {
    return 'dead';
  }

  if (streak === WILT_DAYS + 1) {
    return 'severe';
  }

  return streak === WILT_DAYS ? 'wilting' : 'healthy';
}

/** Records a death that has happened by `now`; returns `data` itself when nothing changed. */
export function settleTrees(data: AppData, now: Date): AppData {
  const tree = currentTree(data);

  if (tree.status !== 'growing') {
    return data;
  }

  const missed = missedDays(data, now);

  if (missed.length < DEATH_DAYS) {
    return data;
  }

  const fatalDay = missed[missed.length - DEATH_DAYS];
  const deadTree: Tree = { ...tree, status: 'dead', diedAt: formatISO(deadlineEnd(data.deadlineChanges, fatalDay)) };

  return { ...data, trees: [...data.trees.slice(0, -1), deadTree] };
}
