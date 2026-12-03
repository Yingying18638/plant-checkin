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

describe('parseBackup content checks', () => {
  const broken = (patch: Record<string, unknown>) => JSON.stringify({ ...data, ...patch });
  const damaged = { ok: false, reason: '備份檔內容不完整或已損壞' };

  it('rejects a backup with no tree or no deadline', () => {
    expect(parseBackup(broken({ trees: [] }))).toEqual(damaged);
    expect(parseBackup(broken({ deadlineChanges: [] }))).toEqual(damaged);
  });

  it('rejects times, days and timestamps that do not parse', () => {
    expect(parseBackup(broken({ deadlineChanges: [{ time: 'abc', effectiveFrom: '2026-12-01' }] }))).toEqual(damaged);
    expect(parseBackup(broken({ deadlineChanges: [{ time: '10:00', effectiveFrom: 'someday' }] }))).toEqual(damaged);
    expect(parseBackup(broken({ checkIns: [{ id: 'c1', at: 'nope', treeId: 't1' }] }))).toEqual(damaged);
    expect(parseBackup(broken({ trees: [{ ...data.trees[0], plantedAt: 'nope' }] }))).toEqual(damaged);
  });

  it('rejects a backup whose current tree is already harvested or whose check-ins belong to no tree', () => {
    expect(parseBackup(broken({ trees: [{ ...data.trees[0], status: 'harvested', harvestedAt: data.trees[0].plantedAt }] }))).toEqual(damaged);
    expect(parseBackup(broken({ checkIns: [{ ...data.checkIns[0], treeId: 'ghost' }] }))).toEqual(damaged);
  });
});

describe('backupFileName', () => {
  it('names the file after the local day', () => {
    expect(backupFileName(local('2026-12-02 08:00:00'))).toBe('plant-checkin-backup-2026-12-02.json');
  });
});
