import { useState } from 'react';

import type { ParseResult } from '../../storage/backup';
import { BackupImportButton } from '../settings/BackupImportButton';

type CorruptDataProps = {
  onImport(text: string): ParseResult;
};

export function CorruptData({ onImport }: CorruptDataProps) {
  const [error, setError] = useState<string>();

  return (
    <div className="onboarding">
      <h1 className="onboarding-title">資料讀不到，可能已經損壞</h1>
      <p className="onboarding-text">原本的資料還留著，沒有被清掉。如果你之前匯出過備份，可以從備份檔還原。</p>
      <BackupImportButton onImport={onImport} onError={setError} />
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
