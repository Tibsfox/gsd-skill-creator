/**
 * `skill-creator validate --registry [<file|dir>]`
 *
 * Validates MFE primitive-registry domain files (default: `data/domains`)
 * against `data/schemas/primitive-registry.schema.json` using the validator
 * in `src/utils/validate-registry.ts`.
 *
 * The validator is loaded with a dynamic import INSIDE the command: that module
 * requires the schema JSON at module load, and `data/` is not in package.json
 * `files`, so a static import would crash every installed CLI at startup. When
 * the import fails (schema not shipped, or any other load error) the command
 * prints a message and returns exit code 2 instead of throwing.
 *
 * Read-only. Exit codes: 0 all files valid, 1 any file invalid or the target
 * is missing / holds no .json files, 2 validator could not be loaded.
 */

import * as p from '@clack/prompts';
import pc from 'picocolors';
import { readdir, stat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

/** Shape of one validation result, as returned by validateDomainFile. */
export interface RegistryFileResult {
  valid: boolean;
  errors: Array<{ path: string; message: string; keyword: string }>;
  primitiveCount?: number;
}

/** The part of src/utils/validate-registry this command uses. */
export interface RegistryValidatorModule {
  validateDomainFile(filePath: string): Promise<RegistryFileResult>;
}

export interface ValidateRegistryOptions {
  /** Emit a single JSON document on stdout instead of formatted lines. */
  json?: boolean;
  /** Errors shown per invalid file (default 5). The JSON output keeps all. */
  maxErrors?: number;
  /** Test seam: replaces the dynamic import of the validator module. */
  loadValidator?: () => Promise<RegistryValidatorModule>;
}

export interface RegistryReportEntry {
  file: string;
  valid: boolean;
  primitiveCount: number;
  errors: Array<{ path: string; message: string }>;
}

export const DEFAULT_REGISTRY_TARGET = 'data/domains';
export const SCHEMA_NOT_SHIPPED_MESSAGE = 'registry schema not shipped; run from the repo';
/** Prefix of the warning printed when --registry is combined with skill args. */
export const IGNORED_WITH_REGISTRY_PREFIX = 'warning: --registry validates domain files only; ignoring:';
/** Hint appended when the default (cwd-relative) target does not exist. */
export const DEFAULT_TARGET_HINT = 'run from the repo root or pass a path';

async function defaultLoadValidator(): Promise<RegistryValidatorModule> {
  return (await import('../../utils/validate-registry.js')) as RegistryValidatorModule;
}

/** List the .json files a target names: a directory's *.json (sorted) or one file. */
async function resolveTargetFiles(target: string): Promise<string[] | null> {
  let s;
  try {
    s = await stat(target);
  } catch {
    return null;
  }
  if (s.isDirectory()) {
    const names = await readdir(target);
    return names.filter((n) => n.endsWith('.json')).sort().map((n) => join(target, n));
  }
  return [target];
}

/**
 * Parse the args that follow `validate` for the --registry branch.
 * Returns null when --registry is absent (normal skill validation applies).
 * Accepts `--registry`, `--registry <path>` and `--registry=<path>`; a
 * following token that starts with '-' is a flag, not a path.
 */
export function parseRegistryArgs(
  args: readonly string[],
  warn: (msg: string) => void = (msg) => console.error(msg),
): { target: string; json: boolean; ignored: string[] } | null {
  let target: string | undefined;
  let found = false;
  const consumed = new Set<number>();
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--registry') {
      found = true;
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('-')) {
        target = next;
        consumed.add(i + 1);
      }
    } else if (a.startsWith('--registry=')) {
      found = true;
      const v = a.slice('--registry='.length);
      if (v.length > 0) target = v;
    }
  }
  if (!found) return null;
  // --registry takes over the whole invocation: skill names, --all and --spec
  // are not acted on. Say so (on stderr, so --json stdout stays one document).
  const ignored = args.filter((a, i) =>
    !consumed.has(i) && (a === '--all' || a === '-a' || a === '--spec' || (!a.startsWith('-') && a.length > 0)),
  );
  if (ignored.length > 0) warn(`${IGNORED_WITH_REGISTRY_PREFIX} ${ignored.join(' ')}`);
  return { target: target ?? DEFAULT_REGISTRY_TARGET, json: args.includes('--json'), ignored };
}

export async function validateRegistryCommand(
  target: string = DEFAULT_REGISTRY_TARGET,
  options: ValidateRegistryOptions = {},
): Promise<number> {
  const json = options.json === true;
  const maxErrors = options.maxErrors ?? 5;
  const absTarget = resolve(target);

  let validator: RegistryValidatorModule;
  try {
    validator = await (options.loadValidator ?? defaultLoadValidator)();
    if (typeof validator?.validateDomainFile !== 'function') {
      throw new Error('validateDomainFile not exported');
    }
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    if (json) {
      console.log(JSON.stringify({ target, ok: false, error: SCHEMA_NOT_SHIPPED_MESSAGE, detail }, null, 2));
    } else {
      p.log.error(`${SCHEMA_NOT_SHIPPED_MESSAGE} (${detail})`);
    }
    return 2;
  }

  const files = await resolveTargetFiles(absTarget);
  if (files === null || files.length === 0) {
    const hint = target === DEFAULT_REGISTRY_TARGET ? ` (${DEFAULT_TARGET_HINT})` : '';
    const error = files === null
      ? `registry target not found: ${target}${hint}`
      : `no .json domain files in ${target}${hint}`;
    if (json) {
      console.log(JSON.stringify({ target, ok: false, error }, null, 2));
    } else {
      p.log.error(error);
    }
    return 1;
  }

  const entries: RegistryReportEntry[] = [];
  for (const f of files) {
    const r = await validator.validateDomainFile(f);
    entries.push({
      file: files.length === 1 && f === absTarget ? target : basename(f),
      valid: r.valid === true,
      primitiveCount: r.primitiveCount ?? 0,
      errors: r.errors.map((e) => ({ path: e.path, message: e.message })),
    });
  }

  const validCount = entries.filter((e) => e.valid).length;
  const invalidCount = entries.length - validCount;
  const primitives = entries.reduce((n, e) => n + e.primitiveCount, 0);
  const ok = invalidCount === 0;

  if (json) {
    console.log(JSON.stringify({
      target,
      ok,
      files: entries,
      summary: { files: entries.length, valid: validCount, invalid: invalidCount, primitives },
    }, null, 2));
  } else {
    for (const e of entries) {
      if (e.valid) {
        p.log.success(`${pc.green('\u2713')} ${e.file}  ${e.primitiveCount} primitive(s)`);
      } else {
        p.log.error(`${pc.red('\u2717')} ${e.file}  ${e.errors.length} error(s)`);
        for (const err of e.errors.slice(0, maxErrors)) {
          p.log.message(`    ${pc.red(err.message)}`);
        }
        if (e.errors.length > maxErrors) {
          p.log.message(`    ${pc.dim(`... ${e.errors.length - maxErrors} more`)}`);
        }
      }
    }
    const line = `${entries.length} file(s): ${validCount} valid, ${invalidCount} invalid, ${primitives} primitive(s)`;
    if (ok) p.log.success(line);
    else p.log.error(line);
  }

  return ok ? 0 : 1;
}
