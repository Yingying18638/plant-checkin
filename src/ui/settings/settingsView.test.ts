import { describe, expect, it } from 'vitest';

import { scheduleDeadlineChange } from '../../domain/deadline';
import type { DeadlineChange } from '../../domain/types';
import { local } from '../../test/time';
import { deadlineSummary } from './settingsView';

const changes: DeadlineChange[] = [{ time: '10:00', effectiveFrom: '2026-12-01' }];

describe('deadlineSummary', () => {
  it('shows only today’s deadline when nothing is scheduled', () => {
    expect(deadlineSummary(changes, local('2026-12-02 09:00:00'))).toEqual({ current: '10:00' });
  });

  it('shows the change waiting for tomorrow', () => {
    const scheduled = scheduleDeadlineChange(changes, '12:00', local('2026-12-02 09:00:00'));

    expect(deadlineSummary(scheduled, local('2026-12-02 09:00:00'))).toEqual({ current: '10:00', next: '12:00' });
    expect(deadlineSummary(scheduled, local('2026-12-03 09:00:00'))).toEqual({ current: '12:00' });
  });

  it('ignores a scheduled time equal to today’s', () => {
    const same = scheduleDeadlineChange(changes, '10:00', local('2026-12-02 09:00:00'));

    expect(deadlineSummary(same, local('2026-12-02 09:00:00'))).toEqual({ current: '10:00' });
  });
});
