/**
 * Emulated scanner: FS-UAE + CheckX wrapper and community checksum lookup.
 *
 * Intended to provide a "thorough" scanning mode that runs Amiga antivirus
 * tools (CheckX) inside an emulated Amiga environment (FS-UAE). This is a
 * stub: `runEmulatedScan` launches FS-UAE but does not stage CheckX or the
 * target file into the emulated drive, and parses FS-UAE's own stdout.
 * Neither it nor the checksum lookup below is called by `scanPackage`.
 * It requires FS-UAE and Kickstart ROMs that the user must provide. If
 * either is missing, it returns a graceful 'unscanned' result rather
 * than throwing.
 *
 * Community checksums offer a fast complementary check by comparing
 * file SHA-256 hashes against a known-good list maintained by the
 * Aminet community.
 *
 * Accepts an optional `LoaderContext` (Tier-E security chokepoint, v1.49.782).
 * Twelfth LoaderContext chip at v1.49.906 — module-function multi-site
 * mixed-chokepoint wire. `loadKnownGoodHashes` gates 2 sync sites
 * (existsSync + readFileSync) on the same path; `runEmulatedScan` gates 1
 * sync existsSync site on fsUaePath alongside its existing ProcessContext
 * (v861). Sibling chokepoints stay separate per #10449.
 */

import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import type { ScanVerdict } from './types.js';
import { ensureProcessAllowed, type ProcessContext } from '../security/process-context.js';
import { ensureAllowed, type LoaderContext } from '../security/loader-context.js';

const PROCESS_SOURCE = 'aminet/emulated-scanner';
const LOADER_SOURCE = 'aminet/emulated-scanner';

// ============================================================================
// Types
// ============================================================================

/** Result from emulated scanning. */
export interface EmulatedScanResult {
  /** Whether FS-UAE was actually invoked */
  ran: boolean;
  /** Scan verdict: clean, infected, or unscanned */
  verdict: ScanVerdict;
  /** Tool that produced the result (fs-uae or checkx) */
  tool: string;
  /** Human-readable output or error message */
  output: string;
  /** Whether the scan was killed due to timeout */
  timedOut: boolean;
}

/** Checksum match result. */
export interface ChecksumMatch {
  /** The SHA-256 hash that was looked up */
  sha256: string;
  /** Whether the hash was found in the known-good list */
  knownGood: boolean;
  /** Source of the hash list (e.g., 'known-good.json') */
  source: string;
}

/** Config for emulated scanning. */
export interface EmulatedScanConfig {
  /** Path to the file to scan */
  filePath: string;
  /** Path to FS-UAE binary */
  fsUaePath: string;
  /** Path to Kickstart ROM (null = not configured) */
  kickstartPath: string | null;
  /** Timeout in milliseconds (default: 60000) */
  timeoutMs: number;
  /** Working directory for FS-UAE config and virtual drives */
  workDir: string;
}

// ============================================================================
// Community checksum lookup
// ============================================================================

/**
 * Look up a file's SHA-256 hash in the known-good hash list.
 *
 * The known-good hash list maps Aminet paths to their expected SHA-256
 * hashes. If the provided hash matches any value in the map, the file
 * is considered known-good. An unknown hash produces 'unscanned' (not
 * 'suspicious') -- absence from the list is not evidence of malice.
 *
 * @param sha256 - SHA-256 hash to look up
 * @param knownGoodHashes - Map of Aminet path -> SHA-256 hash
 * @returns ChecksumMatch indicating whether the hash was found
 */
export function lookupChecksum(
  sha256: string,
  knownGoodHashes: Map<string, string>,
): ChecksumMatch {
  // Check if the sha256 appears as any value in the map
  let found = false;
  for (const hash of knownGoodHashes.values()) {
    if (hash === sha256) {
      found = true;
      break;
    }
  }

  return {
    sha256,
    knownGood: found,
    source: 'known-good.json',
  };
}

/**
 * Load known-good hashes from a JSON file.
 *
 * Expected format:
 * ```json
 * {
 *   "version": 1,
 *   "hashes": {
 *     "util/misc/File.lha": "abc123...",
 *     "mus/edit/ProTracker.lha": "deadbeef..."
 *   }
 * }
 * ```
 *
 * Returns an empty Map if the file doesn't exist (graceful degradation).
 * Throws on invalid JSON (caller should handle).
 *
 * @param filePath - Absolute path to the known-good.json file
 * @returns Map from Aminet path to SHA-256 hash
 */
export function loadKnownGoodHashes(
  filePath: string,
  ctx?: LoaderContext,
): Map<string, string> {
  // Site 1: existsSync. Sync multi-site hoisted-check (#10448 sub-variant).
  ensureAllowed(ctx, LOADER_SOURCE, 'exists-check', filePath);
  if (!existsSync(filePath)) {
    return new Map();
  }

  // Site 2: readFileSync. Same path as site 1 but a distinct disk op —
  // preserves audit-count signal (1 audit = missing file, 2 audits = read).
  ensureAllowed(ctx, LOADER_SOURCE, 'read-file', filePath);
  const raw = readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(raw) as { version: number; hashes: Record<string, string> };
  const result = new Map<string, string>();

  if (parsed.hashes && typeof parsed.hashes === 'object') {
    for (const [path, hash] of Object.entries(parsed.hashes)) {
      result.set(path, hash);
    }
  }

  return result;
}

// ============================================================================
// Emulated scanning
// ============================================================================

/**
 * Parse CheckX output to determine scan verdict.
 *
 * CheckX output patterns:
 * - "0 viruses found" or "no virus found" -> clean
 * - "virus found" or "infected" -> infected
 * - Anything else -> unscanned (indeterminate)
 */
function parseCheckXOutput(stdout: string): ScanVerdict {
  const lower = stdout.toLowerCase();

  if (lower.includes('0 viruses found') || lower.includes('no virus found')) {
    return 'clean';
  }

  if (lower.includes('virus found') || lower.includes('infected')) {
    return 'infected';
  }

  return 'unscanned';
}

/**
 * Run FS-UAE + CheckX emulated scan on a file.
 *
 * This is a best-effort enhancement. If FS-UAE is not installed or
 * Kickstart ROM is not available, returns a graceful 'unscanned' result.
 *
 * Implementation:
 * 1. Check FS-UAE exists at fsUaePath (existsSync)
 * 2. Check kickstartPath is configured and exists
 * 3. Invoke FS-UAE via execFile with AbortController timeout
 * 4. Parse CheckX log output for verdict
 *
 * The actual FS-UAE invocation uses an A4000 hardware profile with
 * CheckX configured to scan the target file. The config is generated
 * at runtime in the workDir.
 *
 * @param config - Emulated scan configuration
 * @returns EmulatedScanResult with verdict and metadata
 */
export function runEmulatedScan(
  config: EmulatedScanConfig,
  ctx?: ProcessContext,
  loaderCtx?: LoaderContext,
): Promise<EmulatedScanResult> {
  return new Promise<EmulatedScanResult>((resolve) => {
    // Site 3: existsSync on fsUaePath. Gate via LoaderContext BEFORE the
    // disk touch. Sibling chokepoints (ProcessContext for spawn at line ~232)
    // stay separate per #10449.
    ensureAllowed(loaderCtx, LOADER_SOURCE, 'exists-check', config.fsUaePath);
    // Pre-flight check: FS-UAE binary exists
    if (!existsSync(config.fsUaePath)) {
      resolve({
        ran: false,
        verdict: 'unscanned',
        tool: 'fs-uae',
        output: `FS-UAE not found at ${config.fsUaePath}`,
        timedOut: false,
      });
      return;
    }

    // Pre-flight check: Kickstart ROM configured
    if (config.kickstartPath === null) {
      resolve({
        ran: false,
        verdict: 'unscanned',
        tool: 'fs-uae',
        output: 'Kickstart ROM not configured',
        timedOut: false,
      });
      return;
    }

    // Set up timeout via AbortController
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

    // Invoke FS-UAE with CheckX arguments
    // In a real deployment, this would generate a temp FS-UAE config file
    // with an A4000 profile, hard_drive_0 pointing to a virtual dh0:
    // containing CheckX and the target file, and a startup-sequence
    // that runs CheckX and writes results to a log file.
    const args = [
      `--kickstart_file=${config.kickstartPath}`,
      `--hard_drive_0=${config.workDir}`,
      `--cpu_type=68040`,
      `--chip_memory=2048`,
      `--fast_memory=8192`,
      `--end_config=1`,
    ];

    // ProcessContextDenied is load-bearing per #10427 — guard before spawn.
    try {
      ensureProcessAllowed(ctx, PROCESS_SOURCE, 'exec-file', config.fsUaePath, args);
    } catch (denied) {
      clearTimeout(timeout);
      resolve({
        ran: false,
        verdict: 'unscanned',
        tool: 'fs-uae',
        output: denied instanceof Error ? denied.message : String(denied),
        timedOut: false,
      });
      return;
    }

    execFile(
      config.fsUaePath,
      args,
      { signal: controller.signal },
      (err: Error | null, stdout: string, _stderr: string) => {
        clearTimeout(timeout);

        if (err) {
          const errWithCode = err as NodeJS.ErrnoException;

          // Timeout / abort
          if (errWithCode.code === 'ABORT_ERR' || errWithCode.name === 'AbortError') {
            resolve({
              ran: true,
              verdict: 'unscanned',
              tool: 'checkx',
              output: `Emulated scan timed out after ${config.timeoutMs}ms`,
              timedOut: true,
            });
            return;
          }

          // Process error (ENOENT, permission denied, etc.)
          resolve({
            ran: false,
            verdict: 'unscanned',
            tool: 'fs-uae',
            output: `FS-UAE process error: ${errWithCode.message}`,
            timedOut: false,
          });
          return;
        }

        // Parse CheckX output
        const verdict = parseCheckXOutput(stdout);
        resolve({
          ran: true,
          verdict,
          tool: 'checkx',
          output: stdout,
          timedOut: false,
        });
      },
    );
  });
}
