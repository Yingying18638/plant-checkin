import { useEffect, useMemo, useState } from 'react';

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

export type AppActions = {
  setup(deadline: string): void;
  checkIn(): void;
  replant(): void;
  changeDeadline(time: string): void;
  importBackup(text: string): ParseResult;
  clearEvents(): void;
};

export function useAppData(repo: AppDataRepo, env: DeviceEnv) {
  const [load, setLoad] = useState<LoadResult>(() => loadSettled(repo, new Date()));
  const [now, setNow] = useState(() => new Date());
  const [lastEvents, setLastEvents] = useState<CheckInEvent[]>([]);

  const installGuide = useMemo(() => needsInstallGuide(env), [env]);

  // keep the clock and data fresh, so the button flips at the deadline without a reload
  useEffect(() => {
    const handleRefresh = () => {
      const current = new Date();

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
        setLoad(loadSettled(repo, new Date()));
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
      const current = new Date();
      const result = updateStoredData(repo, current, update);

      setNow(current);
      setLoad(result.load);

      return result;
    };

    return {
      setup(deadline) {
        const current = new Date();

        setNow(current);
        setLoad(setupStoredData(repo, deadline, current));
      },
      checkIn() {
        setLastEvents(runUpdate((data, at) => performCheckIn(data, at)).events);
      },
      replant() {
        runUpdate((data, at) => ({ data: replant(data, at) }));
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
          setLoad(loadSettled(repo, new Date()));
        }

        return parsed;
      },
      clearEvents() {
        setLastEvents([]);
      },
    };
  }, [repo]);

  const screen: Screen = screenFor(load, installGuide);
  const data = load.status === 'ok' ? load.data : null;

  return { screen, data, now, lastEvents, actions };
}
