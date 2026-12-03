import { addMinutes, set } from 'date-fns';

import { addDays, dayStart, toDayKey } from './dates';
import type { DayKey, DeadlineChange } from './types';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTime(time: string): boolean {
  return TIME_PATTERN.test(time);
}

/**
 * A day before the first entry still gets the earliest deadline: after travelling
 * west, the planting moment can land on the local day before setup.
 */
export function deadlineTimeFor(changes: DeadlineChange[], day: DayKey): string {
  const effective = changes.filter((change) => change.effectiveFrom <= day).at(-1) ?? changes[0];

  if (!effective) {
    throw new Error('No watering deadline is set');
  }

  return effective.time;
}

/** The first instant that is too late to check in on `day`. */
export function deadlineEnd(changes: DeadlineChange[], day: DayKey): Date {
  const [hours, minutes] = deadlineTimeFor(changes, day).split(':').map(Number);

  return addMinutes(set(dayStart(day), { hours, minutes }), 1);
}

export function isOnTime(at: Date, changes: DeadlineChange[]): boolean {
  return at < deadlineEnd(changes, toDayKey(at));
}

/** A new deadline only applies from tomorrow, so it cannot rescue a day already running late. */
export function scheduleDeadlineChange(changes: DeadlineChange[], time: string, now: Date): DeadlineChange[] {
  const tomorrow = addDays(toDayKey(now), 1);
  const kept = changes.filter((change) => change.effectiveFrom < tomorrow);

  return [...kept, { time, effectiveFrom: tomorrow }];
}
