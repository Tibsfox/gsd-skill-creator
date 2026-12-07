/**
 * CLI wrapper for `skill-creator drift <subcommand>` (DRIFT-26).
 *
 * The functional logic lives in `scripts/drift/drift-audit.mjs` (pure ESM
 * JavaScript, no TypeScript transform required). This wrapper forwards
 * argv to that script via `node` subprocess so that stdout/stderr/exit
 * codes mirror the standalone invocation exactly.
 *
 * Currently supports one subcommand:
 *   - `audit` → delegates to scripts/drift/drift-audit.mjs with all
 *     remaining argv forwarded.
 *
 * Example invocations:
 *   skill-creator drift audit --format=json
 *   skill-creator drift audit --since=2026-04-23T00:00:00Z
 *   skill-creator drift audit --severity critical
 */

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ensureProcessAllowed,
  type ProcessContext,
} from '../security/process-context.js';

const here = dirname(fileURLToPath(import.meta.url));
// src/drift/cli.ts → three levels up to repo root, then into scripts/drift
const DRIFT_AUDIT_SCRIPT = join(here, '..', '..', 'scripts', 'drift', 'drift-audit.mjs');

function printHelp(): void {
  console.log(`
skill-creator drift — drift-telemetry audit + governance utilities

Usage:
  skill-creator drift <subcommand> [options]

Subcommands:
  audit    Run the drift-telemetry audit against .logs/drift-telemetry.jsonl

audit options:
  --logs <path>                     Override log file path (default: .logs/drift-telemetry.jsonl)
  --format markdown|json            Output format (default: markdown)
  --since <ISO-8601>                Include only events at or after this timestamp
  --surface knowledge|alignment|retrieval|all   Filter by surface
  --severity info|warn|critical|all             Filter by severity

Exit codes:
  0 — clean audit
  1 — CRITICAL findings present
  2 — argument validation failure, or the audit could not run

See docs/cli/drift-audit.md for detailed reference.
`.trim());
}

export async function driftCommand(
  args: string[],
  ctx?: ProcessContext,
): Promise<number> {
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h' || args[0] === 'help') {
    printHelp();
    return 0;
  }

  const sub = args[0];
  const rest = args.slice(1);

  switch (sub) {
    case 'audit': {
      // A missing script would make node exit 1, which reads as CRITICAL
      // findings. Report it as "could not run" instead.
      if (!existsSync(DRIFT_AUDIT_SCRIPT)) {
        console.error(
          `skill-creator drift audit: audit script not found at ${DRIFT_AUDIT_SCRIPT}`,
        );
        return 2;
      }
      const spawnArgs = [DRIFT_AUDIT_SCRIPT, ...rest];
      // Security: hoisted check outside the spawn — there is no swallowing
      // try/catch around this spawn, so ProcessContextDenied propagates
      // naturally to the caller. Wire v1.49.858 per Lesson #10427.
      ensureProcessAllowed(ctx, 'drift/cli', 'spawn-sync', process.execPath, spawnArgs);
      const result = spawnSync(process.execPath, spawnArgs, {
        stdio: 'inherit',
        encoding: 'utf8',
      });
      if (result.error) {
        console.error(`skill-creator drift audit: failed to spawn: ${result.error.message}`);
        return 2;
      }
      // status is null when the child was killed by a signal; treat as 1.
      return result.status ?? 1;
    }

    default:
      console.error(`skill-creator drift: unknown subcommand "${sub}".`);
      printHelp();
      return 2;
  }
}
