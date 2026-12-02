import type { AppData } from '../../domain/types';
import { backupFileName, exportBackup } from '../../storage/backup';

export function downloadBackup(data: AppData, now: Date): void {
  const url = URL.createObjectURL(new Blob([exportBackup(data)], { type: 'application/json' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = backupFileName(now);
  link.click();
  URL.revokeObjectURL(url);
}
