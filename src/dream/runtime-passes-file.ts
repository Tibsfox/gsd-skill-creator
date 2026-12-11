/**
 * File side of the 'runtime-passes' dream phase: reads the runtime memory's
 * dream-pass log. Read-only; nothing here writes.
 *
 * The log holds counts and reason names only (src/memory/dream-pass-log.ts),
 * and its parser rebuilds every record from checked fields, so what this
 * returns carries no memory id or text.
 *
 * @module dream/runtime-passes-file
 */

import { existsSync, readFileSync } from 'node:fs';
import { parseDreamPassLog, type DreamPassLogRecord } from '../memory/dream-pass-log.js';

/** Parsed records of the log at `path`, in file order; [] when the file is missing or unreadable. */
export function readRuntimePasses(path: string): DreamPassLogRecord[] {
  if (!existsSync(path)) return [];
  try {
    return parseDreamPassLog(readFileSync(path, 'utf8'));
  } catch {
    return [];
  }
}
