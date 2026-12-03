import { useState } from 'react';

import { isValidTime } from '../../domain/deadline';
import type { AppData } from '../../domain/types';
import type { AppActions } from '../../state/useAppData';
import { BackupImportButton } from './BackupImportButton';
import { deadlineSummary } from './settingsView';

type SettingsPageProps = {
  data: AppData;
  now: Date;
  actions: AppActions;
  showInstallHint: boolean;
  /** In the tutorial nothing here may touch the real settings or files. */
  sandbox: boolean;
  onExportBackup(): void;
  onStartTutorial?(): void;
};

export function SettingsPage({ data, now, actions, showInstallHint, sandbox, onExportBackup, onStartTutorial }: SettingsPageProps) {
  const deadline = deadlineSummary(data.deadlineChanges, now);
  const effectiveNext = deadline.next ?? deadline.current;

  const [time, setTime] = useState(effectiveNext);
  const [importMessage, setImportMessage] = useState<{ isError: boolean; text: string }>();

  const handleImport = (text: string) => {
    const result = actions.importBackup(text);
    setImportMessage(result.ok ? { isError: false, text: '已經從備份還原' } : { isError: true, text: result.reason });

    return result;
  };

  return (
    <div className="page">
      <h1 className="page-title">設定</h1>

      <section className="settings-card" data-tour="settings">
        <h2 className="settings-title">最晚澆水時間</h2>
        <p className="settings-text">今天是 {deadline.current} 前。</p>
        {deadline.next && <p className="settings-text settings-text--accent">明天起改為 {deadline.next}</p>}
        <div className="settings-row">
          <input type="time" className="time-input" value={time} disabled={sandbox} onChange={(event) => setTime(event.target.value)} />
          <button
            type="button"
            className="secondary-button"
            disabled={sandbox || !isValidTime(time) || time === effectiveNext}
            onClick={() => actions.changeDeadline(time)}
          >
            儲存
          </button>
        </div>
        <p className="settings-hint">改了之後隔天才生效，避免快超時的時候往後調。</p>
      </section>

      <section className="settings-card">
        <h2 className="settings-title">資料備份</h2>
        <p className="settings-text">你的樹只存在這台裝置的瀏覽器裡。換手機或清掉瀏覽器資料前，先匯出一份。</p>
        <div className="settings-row">
          <button type="button" className="secondary-button" onClick={onExportBackup}>
            匯出備份
          </button>
          <BackupImportButton
            onImport={handleImport}
            disabled={sandbox}
            onError={(reason) => reason && setImportMessage({ isError: true, text: reason })}
          />
        </div>
        {importMessage && <p className={importMessage.isError ? 'form-error' : 'form-success'}>{importMessage.text}</p>}
      </section>

      {onStartTutorial && (
        <section className="settings-card">
          <h2 className="settings-title">教學</h2>
          <p className="settings-text">忘了怎麼玩？用一棵教學用的樹再走一次，不會動到你的樹。</p>
          <div className="settings-row">
            <button type="button" className="secondary-button" onClick={onStartTutorial}>
              重看教學
            </button>
          </div>
        </section>
      )}

      {showInstallHint && <p className="settings-hint settings-hint--center">可以把這個網站加到主畫面，打開更方便 📱</p>}
    </div>
  );
}
