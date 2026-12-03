import { useRef } from 'react';

import type { ParseResult } from '../../storage/backup';

type BackupImportButtonProps = {
  onImport(text: string): ParseResult;
  onError(reason: string | undefined): void;
  disabled?: boolean;
};

const CONFIRM_MESSAGE = '這會覆蓋目前的資料，確定要匯入嗎？';

export function BackupImportButton({ onImport, onError, disabled = false }: BackupImportButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file || !window.confirm(CONFIRM_MESSAGE)) {
      return;
    }

    const result = onImport(await file.text());
    onError(result.ok ? undefined : result.reason);
  };

  return (
    <>
      <button type="button" className="secondary-button" disabled={disabled} onClick={() => inputRef.current?.click()}>
        匯入備份
      </button>
      <input ref={inputRef} type="file" accept="application/json,.json" hidden onChange={handleFileChange} />
    </>
  );
}
