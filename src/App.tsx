import { useMemo, useState } from 'react';

import { readDeviceEnv } from './platform/installGuide';
import { useAppData } from './state/useAppData';
import { createLocalStorageRepo } from './storage/repo';
import { HomePage } from './ui/home/HomePage';
import { CorruptData } from './ui/onboarding/CorruptData';
import { FirstSetup } from './ui/onboarding/FirstSetup';
import { InstallGuide } from './ui/onboarding/InstallGuide';
import { type Tab, TabBar } from './ui/TabBar';

export function App() {
  const repo = useMemo(() => createLocalStorageRepo(window.localStorage), []);
  const env = useMemo(() => readDeviceEnv(), []);
  const { screen, data, now, lastEvents, actions } = useAppData(repo, env);

  const [tab, setTab] = useState<Tab>('home');

  if (screen === 'installGuide') {
    return (
      <div className="app-shell">
        <InstallGuide />
      </div>
    );
  }

  if (screen === 'corrupt') {
    return (
      <div className="app-shell">
        <CorruptData onImport={actions.importBackup} />
      </div>
    );
  }

  if (screen === 'setup' || !data) {
    return (
      <div className="app-shell">
        <FirstSetup onSetup={actions.setup} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="app-content">
        {tab === 'home' ? (
          <HomePage data={data} now={now} lastEvents={lastEvents} actions={actions} />
        ) : (
          <p className="page-placeholder">{tab}</p>
        )}
      </main>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
