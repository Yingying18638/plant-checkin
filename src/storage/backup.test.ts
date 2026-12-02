import { describe, expect, it } from 'vitest';

import { makeData } from '../test/fixtures';
import { local } from '../test/time';
import { backupFileName, exportBackup, parseBackup } from './backup';

const data = makeData({ checkIns: ['2026-12-01 09:00:00'] });

describe('parseBackup', () => {
  it('reads back exactly what was exported', () => {
    expect(parseBackup(exportBackup(data))).toEqual({ ok: true, data });
  });

  it('rejects text that is not JSON', () => {
    expect(parseBackup('hello')).toEqual({ ok: false, reason: '這不是有效的備份檔' });
  });

  it('rejects a backup from another schema version', () => {
    expect(parseBackup(JSON.stringify({ ...data, schemaVersion: 2 }))).toEqual({
      ok: false,
      reason: '這個備份檔來自不相容的版本',
    });
  });

  it('rejects a backup with a malformed field', () => {
    expect(parseBackup(JSON.stringify({ ...data, trees: 'x' }))).toEqual({
      ok: false,
      reason: '備份檔內容不完整或已損壞',
    });
  });
});

describe('backupFileName', () => {
  it('names the file after the local day', () => {
    expect(backupFileName(local('2026-12-02 08:00:00'))).toBe('plant-checkin-backup-2026-12-02.json');
  });
});
