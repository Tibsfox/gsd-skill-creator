/**
 * Reads and parses a YAML work state file from disk.
 *
 * Returns null for missing, empty, invalid, or schema-violating files.
 * With `{ strict: true }` an existing file that is invalid YAML or fails the
 * schema throws instead, so read-modify-write callers can tell it apart from
 * a missing file and refuse to overwrite it.
 * Uses JSON_SCHEMA for safe YAML loading (no executable tags).
 */

import { readFileSafe } from '../state/types.js';
import { WorkStateSchema } from './types.js';
import type { WorkState } from './types.js';

export class WorkStateReader {
  constructor(private filePath: string) {}

  /**
   * Read and parse the work state file.
   *
   * @param opts.strict - When true, throw if the file exists but contains
   *          invalid YAML or fails schema validation (missing or empty still
   *          returns null).
   * @returns Parsed WorkState with defaults filled, or null if file is
   *          missing, empty, contains invalid YAML, or fails schema validation.
   */
  async read(opts?: { strict?: boolean }): Promise<WorkState | null> {
    const content = await readFileSafe(this.filePath);
    if (!content) return null;

    let raw: unknown;
    try {
      const yaml = (await import('js-yaml')).default ?? (await import('js-yaml'));
      raw = (yaml as any).load(content, { schema: (yaml as any).JSON_SCHEMA });
    } catch (err) {
      if (opts?.strict) {
        throw new Error(
          `Work state file ${this.filePath} is not valid YAML (${(err as Error).message}); refusing to overwrite it`,
        );
      }
      return null;
    }
    const result = WorkStateSchema.safeParse(raw);
    if (result.success) return result.data;
    if (opts?.strict) {
      const detail = result.error.issues
        .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
        .join('; ');
      throw new Error(
        `Work state file ${this.filePath} fails schema validation (${detail}); refusing to overwrite it`,
      );
    }
    return null;
  }
}
