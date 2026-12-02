import { addDays as addDaysToDate, format, parse } from 'date-fns';

import type { DayKey } from './types';

const DAY_KEY_FORMAT = 'yyyy-MM-dd';

export function toDayKey(date: Date): DayKey {
  return format(date, DAY_KEY_FORMAT);
}

export function dayStart(day: DayKey): Date {
  return parse(day, DAY_KEY_FORMAT, new Date(0));
}

export function addDays(day: DayKey, amount: number): DayKey {
  return toDayKey(addDaysToDate(dayStart(day), amount));
}
