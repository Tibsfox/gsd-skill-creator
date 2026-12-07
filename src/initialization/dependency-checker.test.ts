/**
 * a06-integration-12: checkTransformersAvailable must report an installed
 * @huggingface/transformers as available. The package is "type": "module", so
 * the check has to resolve through createRequire, not a CommonJS global.
 *
 * The module is run under plain Node in ESM mode, because Vitest supplies a
 * require binding to transformed modules that production code does not have.
 */
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

function resolvable(id: string): boolean {
  try {
    createRequire(import.meta.url).resolve(id);
    return true;
  } catch {
    return false;
  }
}

const MODULE_URL = pathToFileURL(
  fileURLToPath(new URL('./dependency-checker.ts', import.meta.url)),
).href;

// The child Node imports the .ts module directly, which needs built-in type
// stripping (Node 22.18+). Older runtimes skip rather than fail.
const canStripTypes = Boolean((process.features as { typescript?: unknown }).typescript);

describe('checkTransformersAvailable', () => {
  it.runIf(canStripTypes && resolvable('@huggingface/transformers'))(
    'returns true under plain Node ESM when @huggingface/transformers resolves',
    () => {
      const out = execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '-e',
          `import { checkTransformersAvailable } from ${JSON.stringify(MODULE_URL)}; console.log(String(checkTransformersAvailable()));`,
        ],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      ).trim();
      expect(out).toBe('true');
    },
  );
});
