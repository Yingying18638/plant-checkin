import { useMemo, useState } from 'react';

import { App } from '../App';
import type { DeviceEnv } from '../platform/installGuide';
import { MemoryStorage } from '../storage/MemoryStorage';
import { createLocalStorageRepo, STORAGE_KEY } from '../storage/repo';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { LoadingScreen } from '../ui/LoadingScreen';
import { DemoPanel } from './DemoPanel';
import { buildScenario, type ScenarioId } from './scenarios';

const IPHONE_SAFARI_ENV: DeviceEnv = {
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
  platform: 'iPhone',
  maxTouchPoints: 5,
  navigatorStandalone: false,
  displayModeStandalone: false,
};

const INSTALLED_APP_ENV: DeviceEnv = { ...IPHONE_SAFARI_ENV, navigatorStandalone: true, displayModeStandalone: true };

const DEFAULT_SCENARIO: ScenarioId = 'seed';

function BrokenScreen(): never {
  throw new Error('這是示範用的錯誤');
}

/** Runs the real app on an in-memory copy of a scenario, so nothing reaches the user's own data. */
export function DemoApp() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(DEFAULT_SCENARIO);
  const [setup, setSetup] = useState(() => buildScenario(DEFAULT_SCENARIO, new Date()));
  const [runCount, setRunCount] = useState(0);

  const repo = useMemo(() => {
    const storage = new MemoryStorage();

    if (setup.kind !== 'loading' && setup.stored !== null) {
      storage.setItem(STORAGE_KEY, setup.stored);
    }

    return createLocalStorageRepo(storage);
  }, [setup]);

  const startScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setSetup(buildScenario(id, new Date()));
    setRunCount((count) => count + 1);
  };

  return (
    <>
      <ErrorBoundary key={runCount} repo={repo}>
        {setup.kind === 'app' && <App repo={repo} env={setup.iosBrowser ? IPHONE_SAFARI_ENV : INSTALLED_APP_ENV} />}
        {setup.kind === 'loading' && (
          <div className="app-shell">
            <LoadingScreen />
          </div>
        )}
        {setup.kind === 'error' && <BrokenScreen />}
      </ErrorBoundary>
      <DemoPanel current={scenarioId} onSelect={startScenario} onReset={() => startScenario(scenarioId)} />
    </>
  );
}
