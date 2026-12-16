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

import { appendFileSync, closeSync, fstatSync, mkdirSync, openSync, readFileSync, readSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseAttemptLog, serializeAttempt, validateAttempt } from './attempt-ledger.js';
import type { AttemptRecord } from './types.js';

/** Default ledger path, relative to the repository root. */
export const DEFAULT_ATTEMPTS_PATH = '.planning/self-improvement/attempts.jsonl';

/**
 * True when the file exists, is not empty and its last byte is not '\n': the
 * last line is unterminated (a torn write, or a hand edit that dropped the
 * final newline). A missing file is not unterminated.
 */
function endsUnterminated(path: string): boolean {
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw e;
  }
  try {
    const size = fstatSync(fd).size;
    if (size === 0) return false;
    const last = Buffer.alloc(1);
    readSync(fd, last, 0, 1, size - 1);
    return last[0] !== 0x0a;
  } finally {
    closeSync(fd);
  }
}

/**
 * Validate and append one record as one line, creating the directory when
 * needed. Throws on an invalid record (nothing is written) and on any
 * file-system error. The line written is the validated rebuild of the record.
 * When the file's last line is unterminated, a '\n' is written first, in the
 * same append, so the new record starts a line of its own: the partial line
 * stays one bad line, reported by readAttempts, and never takes the new
 * record with it. Earlier bytes are never rewritten.
 */
export function appendAttempt(path: string, record: AttemptRecord): void {
  const v = validateAttempt(record);
  if (!v.ok) throw new Error(`attempt ledger: invalid record, nothing written: ${v.error}`);
  mkdirSync(dirname(path), { recursive: true });
  const lead = endsUnterminated(path) ? '\n' : '';
  appendFileSync(path, lead + serializeAttempt(v.record), 'utf8');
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
