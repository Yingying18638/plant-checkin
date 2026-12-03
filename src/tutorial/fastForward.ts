import { parseISO, set } from 'date-fns';

import { createInitialData, performCheckIn } from '../domain/checkIn';
import { addDays, dayStart, toDayKey } from '../domain/dates';
import { stageForDays } from '../domain/growth';
import { cumulativeDays, currentTree } from '../domain/treeHealth';
import type { AppData, DayKey } from '../domain/types';

/** The tutorial's in-memory world: its data and the moment the tutorial clock shows. */
export type Sandbox = { data: AppData; now: Date };

const TUTORIAL_DEADLINE = '23:59';

const WATERING_TIME = { hours: 8, minutes: 30 };

const MORNING_TIME = { hours: 8, minutes: 0 };

const AFTER_WATERING_TIME = { hours: 9, minutes: 0 };

function at(day: DayKey, time: { hours: number; minutes: number }): Date {
  return set(dayStart(day), time);
}

function lastCheckInDay(data: AppData): DayKey | null {
  const last = data.checkIns.at(-1);

  return last ? toDayKey(parseISO(last.at)) : null;
}

/** Starts at 09:00 today so the water button is ready whatever time it really is. */
export function startSandbox(today: Date): Sandbox {
  const now = at(toDayKey(today), AFTER_WATERING_TIME);

  return { data: createInitialData(TUTORIAL_DEADLINE, now), now };
}

/**
 * Waters once a day through the real check-in rules until the current tree has
 * `days` check-ins. With `stopBeforeNextWatering` the clock lands on the next
 * morning, so the user's own tap is the next check-in.
 */
export function waterUntil(sandbox: Sandbox, days: number, { stopBeforeNextWatering }: { stopBeforeNextWatering: boolean }): Sandbox {
  let { data } = sandbox;
  let day = addDays(lastCheckInDay(data) ?? toDayKey(sandbox.now), 1);

  while (cumulativeDays(data, currentTree(data).id) < days) {
    data = performCheckIn(data, at(day, WATERING_TIME)).data;
    day = addDays(day, 1);
  }

  const lastDay = lastCheckInDay(data) ?? toDayKey(sandbox.now);
  const now = stopBeforeNextWatering ? at(addDays(lastDay, 1), MORNING_TIME) : at(lastDay, AFTER_WATERING_TIME);

  return { data, now };
}

/** Moves the clock to the morning when exactly `missed` days have gone by without watering. */
export function skipUntilMissed(sandbox: Sandbox, missed: number): Sandbox {
  const lastDay = lastCheckInDay(sandbox.data) ?? toDayKey(sandbox.now);

  return { data: sandbox.data, now: at(addDays(lastDay, missed + 1), MORNING_TIME) };
}

function currentStageLabel(data: AppData): { treeId: string; label: string } {
  const tree = currentTree(data);

  return { treeId: tree.id, label: stageForDays(cumulativeDays(data, tree.id)).label };
}

/** The stage a fast-forward grew the same tree into, for the "長成…了！" note; null if it did not grow. */
export function stageUpLabel(before: AppData, after: AppData): string | null {
  const previous = currentStageLabel(before);
  const next = currentStageLabel(after);

  return previous.treeId === next.treeId && previous.label !== next.label ? next.label : null;
}
