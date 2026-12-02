import { addDays, toDayKey } from '../../domain/dates';
import { deadlineTimeFor } from '../../domain/deadline';
import type { DeadlineChange } from '../../domain/types';

export function deadlineSummary(changes: DeadlineChange[], now: Date): { current: string; next?: string } {
  const today = toDayKey(now);
  const current = deadlineTimeFor(changes, today);
  const next = deadlineTimeFor(changes, addDays(today, 1));

  return next === current ? { current } : { current, next };
}
