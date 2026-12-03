import { useMemo, useState } from 'react';

import { type DeviceEnv, needsInstallHint } from './platform/installGuide';
import { useAppData } from './state/useAppData';
import type { AppDataRepo } from './storage/repo';
import { CalendarPage } from './ui/calendar/CalendarPage';
import { HomePage } from './ui/home/HomePage';
import { CorruptData } from './ui/onboarding/CorruptData';
import { FirstSetup } from './ui/onboarding/FirstSetup';
import { InstallGuide } from './ui/onboarding/InstallGuide';
import { SettingsPage } from './ui/settings/SettingsPage';
import { type Tab, TabBar } from './ui/TabBar';
import { YardPage } from './ui/yard/YardPage';

type AppProps = {
  repo: AppDataRepo;
  env: DeviceEnv;
};

export function App({ repo, env }: AppProps) {
  const showInstallHint = useMemo(() => needsInstallHint(env), [env]);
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
        {tab === 'home' && <HomePage data={data} now={now} lastEvents={lastEvents} actions={actions} />}
        {tab === 'yard' && <YardPage data={data} now={now} />}
        {tab === 'calendar' && <CalendarPage data={data} now={now} />}
        {tab === 'settings' && <SettingsPage data={data} now={now} actions={actions} showInstallHint={showInstallHint} />}
      </main>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
