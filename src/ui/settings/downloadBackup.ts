import type { AppData } from '../../domain/types';
import { backupFileName, exportBackup } from '../../storage/backup';
import { downloadText } from '../download';

export function downloadBackup(data: AppData, now: Date): void {
  downloadText(exportBackup(data), backupFileName(now));
}
