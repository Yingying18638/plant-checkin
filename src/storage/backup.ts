import { format, isValid, parseISO } from 'date-fns';
import { z } from 'zod';

import { isValidTime } from '../domain/deadline';
import type { AppData } from '../domain/types';

export type ParseResult = { ok: true; data: AppData } | { ok: false; reason: string };

const SCHEMA_VERSION = 1;

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const timestamp = z.string().refine((value) => isValid(parseISO(value)));

/**
 * Checks content, not just shape: data that passes here must load without the
 * domain throwing, because a save that cannot be read back leaves a blank screen.
 */
const AppDataSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    deadlineChanges: z
      .array(z.object({ time: z.string().refine(isValidTime), effectiveFrom: z.string().regex(DAY_KEY_PATTERN) }))
      .min(1),
    checkIns: z.array(z.object({ id: z.string(), at: timestamp, treeId: z.string() })),
    trees: z
      .array(
        z.object({
          id: z.string(),
          number: z.number().int().positive(),
          species: z.literal('apple'),
          plantedAt: timestamp,
          status: z.enum(['growing', 'harvested', 'dead']),
          harvestedAt: timestamp.optional(),
          diedAt: timestamp.optional(),
        }),
      )
      .min(1),
  })
  .refine((data) => data.trees.at(-1)?.status !== 'harvested')
  .refine((data) => {
    const treeIds = new Set(data.trees.map((tree) => tree.id));

    return data.checkIns.every((checkIn) => treeIds.has(checkIn.treeId));
  }) satisfies z.ZodType<AppData>;

export function exportBackup(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function backupFileName(now: Date): string {
  return `plant-checkin-backup-${format(now, 'yyyy-MM-dd')}.json`;
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

export function parseBackup(text: string): ParseResult {
  const json = parseJson(text);

  if (!json.ok || typeof json.value !== 'object' || json.value === null) {
    return { ok: false, reason: '這不是有效的備份檔' };
  }

  const { schemaVersion } = json.value as { schemaVersion?: unknown };

  if (typeof schemaVersion === 'number' && schemaVersion !== SCHEMA_VERSION) {
    return { ok: false, reason: '這個備份檔來自不相容的版本' };
  }

  const parsed = AppDataSchema.safeParse(json.value);

  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, reason: '備份檔內容不完整或已損壞' };
}
