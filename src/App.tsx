import { useCallback, useMemo, useState } from 'react';

import { type DeviceEnv, needsInstallHint } from './platform/installGuide';
import { type AppEvent, useAppData } from './state/useAppData';
import type { AppDataRepo } from './storage/repo';
import { CalendarPage } from './ui/calendar/CalendarPage';
import { HomePage } from './ui/home/HomePage';
import { CorruptData } from './ui/onboarding/CorruptData';
import { FirstSetup } from './ui/onboarding/FirstSetup';
import { InstallGuide } from './ui/onboarding/InstallGuide';
import { Welcome } from './ui/onboarding/Welcome';
import { downloadBackup } from './ui/settings/downloadBackup';
import { SettingsPage } from './ui/settings/SettingsPage';
import { type Tab, TabBar } from './ui/TabBar';
import { Toast } from './ui/Toast';
import { YardPage } from './ui/yard/YardPage';

type AppProps = {
  repo: AppDataRepo;
  env: DeviceEnv;
  clock?: () => Date;
  /** Passing `tab` makes the tab bar controlled, as the tutorial needs. */
  tab?: Tab;
  onTabChange?(tab: Tab): void;
  /** Tutorial mode: no real downloads, imports or deadline changes. */
  sandbox?: boolean;
  onEvent?(event: AppEvent): void;
  /** When set, the settings page offers to replay the tutorial. */
  onStartTutorial?(): void;
  /** When set, a first-time visitor sees the welcome card before setup. */
  welcome?: { onStartTutorial(): void } | null;
};

const SANDBOX_EXPORT_MESSAGE = '教學裡不會真的下載喔';

export function App({ repo, env, clock, tab: controlledTab, onTabChange, sandbox = false, onEvent, onStartTutorial, welcome }: AppProps) {
  const showInstallHint = useMemo(() => needsInstallHint(env), [env]);
  const { screen, data, now, lastEvents, actions } = useAppData(repo, env, { clock, onEvent });

  const [ownTab, setOwnTab] = useState<Tab>('home');
  const tab = controlledTab ?? ownTab;
  const setTab = onTabChange ?? setOwnTab;

  const [isWelcomeDismissed, setIsWelcomeDismissed] = useState(false);

  const [toast, setToast] = useState<string>();
  const handleToastClose = useCallback(() => setToast(undefined), []);

  const handleExportBackup = () => {
    if (sandbox) {
      setToast(SANDBOX_EXPORT_MESSAGE);
      return;
    }

    if (data) {
      downloadBackup(data, now);
    }
  };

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
        {welcome && !isWelcomeDismissed ? (
          <Welcome onStartTutorial={welcome.onStartTutorial} onSkip={() => setIsWelcomeDismissed(true)} />
        ) : (
          <FirstSetup onSetup={actions.setup} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="app-content">
        {tab === 'home' && (
          <HomePage data={data} now={now} lastEvents={lastEvents} actions={actions} onExportBackup={handleExportBackup} />
        )}
        {tab === 'yard' && <YardPage data={data} now={now} />}
        {tab === 'calendar' && <CalendarPage data={data} now={now} />}
        {tab === 'settings' && (
          <SettingsPage
            data={data}
            now={now}
            actions={actions}
            showInstallHint={showInstallHint}
            sandbox={sandbox}
            onExportBackup={handleExportBackup}
            onStartTutorial={onStartTutorial}
          />
        )}
      </main>
      <TabBar active={tab} onChange={setTab} />
      {toast && <Toast message={toast} onClose={handleToastClose} />}
    </div>
  );
}
