import type { AppData } from '../../domain/types';
import { backupFileName, exportBackup } from '../../storage/backup';

/** Safari can cancel a blob download whose URL is revoked before it starts, so revoking waits. */
const REVOKE_DELAY_MS = 30 * 1000;

export function downloadBackup(data: AppData, now: Date): void {
  const url = URL.createObjectURL(new Blob([exportBackup(data)], { type: 'application/json' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = backupFileName(now);
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
