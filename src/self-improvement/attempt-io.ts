/**
 * Attempt ledger file IO: append one AttemptRecord to a JSONL file and read
 * the file back. The only part of the attempt ledger that touches the disk;
 * validation, serialisation and parsing are the pure functions of
 * attempt-ledger.ts.
 *
 * New module, kept tiny. Conventions follow src/memory/dream-pass-log.ts
 * (sync append, directory created on demand, append-only: the file is never
 * rewritten or truncated) and src/bounded-learning/audit-log.ts (a missing
 * file is an empty history). Append-only storage of every attempt, rejected
 * ones included, is ASGM's Evolution Memory (arXiv 2612.12732) and the DGM
 * archive that never removes an agent (arXiv 2505.22954).
 *
 * @module self-improvement/attempt-io
 * @see arXiv 2612.12732, 2505.22954
 */

import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseAttemptLog, serializeAttempt, validateAttempt } from './attempt-ledger.js';
import type { AttemptRecord } from './types.js';

/** Default ledger path, relative to the repository root. */
export const DEFAULT_ATTEMPTS_PATH = '.planning/self-improvement/attempts.jsonl';

/**
 * Validate and append one record as one line, creating the directory when
 * needed. Throws on an invalid record (nothing is written) and on any
 * file-system error. The line written is the validated rebuild of the record.
 */
export function appendAttempt(path: string, record: AttemptRecord): void {
  const v = validateAttempt(record);
  if (!v.ok) throw new Error(`attempt ledger: invalid record, nothing written: ${v.error}`);
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, serializeAttempt(v.record), 'utf8');
}

/** Read and parse the ledger; a missing file gives empty arrays. Bad lines are reported, not fatal. */
export function readAttempts(path: string): { records: AttemptRecord[]; errors: { line: number; error: string }[] } {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return { records: [], errors: [] };
    throw e;
  }
  return parseAttemptLog(text);
}
