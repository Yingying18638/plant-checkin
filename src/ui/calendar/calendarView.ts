import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, parse, parseISO } from 'date-fns';

import { toDayKey } from '../../domain/dates';
import { type DayStatus, dayStatus } from '../../domain/stats';
import type { AppData, DayKey } from '../../domain/types';

/** `yyyy-MM` */
export type MonthKey = string;

export type CalendarCell = {
  day: DayKey;
  date: number;
  status: DayStatus;
  checkInTime?: string;
  isToday: boolean;
};

const MONTH_KEY_FORMAT = 'yyyy-MM';

function monthStart(month: MonthKey): Date {
  return parse(month, MONTH_KEY_FORMAT, new Date(0));
}

export function toMonthKey(date: Date): MonthKey {
  return format(date, MONTH_KEY_FORMAT);
}

export function shiftMonth(month: MonthKey, amount: number): MonthKey {
  return toMonthKey(addMonths(monthStart(month), amount));
}

export function monthLabel(month: MonthKey): string {
  const start = monthStart(month);

  return `${start.getFullYear()} 年 ${start.getMonth() + 1} 月`;
}

/** One cell per day, led by `null` blanks so the first day sits under its weekday (Sunday first). */
export function calendarCells(data: AppData, month: MonthKey, now: Date): (CalendarCell | null)[] {
  const start = monthStart(month);
  const today = toDayKey(now);

  const checkInTimeByDay = new Map(
    data.checkIns.map((checkIn) => {
      const at = parseISO(checkIn.at);

      return [toDayKey(at), format(at, 'HH:mm')];
    }),
  );

  const cells = eachDayOfInterval({ start, end: endOfMonth(start) }).map((date) => {
    const day = toDayKey(date);

    return {
      day,
      date: date.getDate(),
      status: dayStatus(data, day, now),
      checkInTime: checkInTimeByDay.get(day),
      isToday: day === today,
    };
  });

  return [...Array<null>(getDay(start)).fill(null), ...cells];
}
