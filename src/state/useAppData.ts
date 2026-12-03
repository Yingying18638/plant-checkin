import { useEffect, useMemo, useRef, useState } from 'react';

import { type CheckInEvent, performCheckIn, replant } from '../domain/checkIn';
import { scheduleDeadlineChange } from '../domain/deadline';
import type { AppData } from '../domain/types';
import { type DeviceEnv, needsInstallGuide } from '../platform/installGuide';
import { type Screen, screenFor } from '../platform/screen';
import { type ParseResult, parseBackup } from '../storage/backup';
import { requestPersistentStorage } from '../storage/persist';
import { type AppDataRepo, type LoadResult, STORAGE_KEY } from '../storage/repo';
import { loadSettled, setupStoredData, updateStoredData } from './storedData';

const TICK_INTERVAL_MS = 30 * 1000;

const SYSTEM_CLOCK = () => new Date();

export type AppActions = {
  setup(deadline: string): void;
  checkIn(): void;
  replant(): void;
  changeDeadline(time: string): void;
  importBackup(text: string): ParseResult;
  clearEvents(): void;
};

/** What the app tells an observer such as the tutorial; only sent for actions that took effect. */
export type AppEvent =
  | { type: 'checkedIn'; events: CheckInEvent[] }
  | { type: 'replanted' }
  | { type: 'celebrationClosed' };

type UseAppDataOptions = {
  /** Defaults to the system clock; the tutorial passes a clock it can move forward. */
  clock?: () => Date;
  onEvent?(event: AppEvent): void;
};

export function useAppData(repo: AppDataRepo, env: DeviceEnv, { clock = SYSTEM_CLOCK, onEvent }: UseAppDataOptions = {}) {
  const clockRef = useRef(clock);
  const onEventRef = useRef(onEvent);

  // keep the latest callbacks without re-subscribing every effect
  useEffect(() => {
    clockRef.current = clock;
    onEventRef.current = onEvent;
  });

  const [load, setLoad] = useState<LoadResult>(() => loadSettled(repo, clock()));
  const [now, setNow] = useState(() => clock());
  const [lastEvents, setLastEvents] = useState<CheckInEvent[]>([]);

  const installGuide = useMemo(() => needsInstallGuide(env), [env]);

  // keep the clock and data fresh, so the button flips at the deadline without a reload
  useEffect(() => {
    const handleRefresh = () => {
      const current = clockRef.current();

      setNow(current);
      setLoad(loadSettled(repo, current));
    };

    const timer = window.setInterval(handleRefresh, TICK_INTERVAL_MS);
    document.addEventListener('visibilitychange', handleRefresh);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, [repo]);

  // pick up writes from another tab right away
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setLoad(loadSettled(repo, clockRef.current()));
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => window.removeEventListener('storage', handleStorage);
  }, [repo]);

  useEffect(() => {
    void requestPersistentStorage(navigator);
  }, []);

  const actions = useMemo<AppActions>(() => {
    const runUpdate = (update: Parameters<typeof updateStoredData>[2]) => {
      const current = clockRef.current();
      const result = updateStoredData(repo, current, update);

      setNow(current);
      setLoad(result.load);

      return result;
    };

    return {
      setup(deadline) {
        const current = clockRef.current();

        setNow(current);
        setLoad(setupStoredData(repo, deadline, current));
      },
      checkIn() {
        const result = runUpdate((data, at) => performCheckIn(data, at));

        setLastEvents(result.events);

        if (result.applied) {
          onEventRef.current?.({ type: 'checkedIn', events: result.events });
        }
      },
      replant() {
        if (runUpdate((data, at) => ({ data: replant(data, at) })).applied) {
          onEventRef.current?.({ type: 'replanted' });
        }
      },
      changeDeadline(time) {
        runUpdate((data: AppData, at) => ({
          data: { ...data, deadlineChanges: scheduleDeadlineChange(data.deadlineChanges, time, at) },
        }));
      },
      importBackup(text) {
        const parsed = parseBackup(text);

        if (parsed.ok) {
          repo.save(parsed.data);
          setLoad(loadSettled(repo, clockRef.current()));
        }

        return parsed;
      },
      clearEvents() {
        setLastEvents([]);
        onEventRef.current?.({ type: 'celebrationClosed' });
      },
    };
  }, [repo]);

  const screen: Screen = screenFor(load, installGuide);
  const data = load.status === 'ok' ? load.data : null;

  return { screen, data, now, lastEvents, actions };
}
