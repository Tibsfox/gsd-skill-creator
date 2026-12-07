import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'child_process';
import { mkdtempSync, rmSync, existsSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const HOOK_PATH = join(__dirname, 'gsd-save-work-state.js');
const NODE = process.execPath; // Absolute path to node binary

// The hook runs `npx skill-creator orchestrator work-state save` in the cwd it is
// given, which writes .planning/hooks/current-work.yaml there. Run it in a scratch
// directory, offline, so the test never overwrites the repository's real work state
// and npx cannot reach the registry.
let scratch: string;
const REPO_STATE = join(__dirname, '..', '..', '.planning', 'hooks', 'current-work.yaml');
const stamp = () => (existsSync(REPO_STATE) ? statSync(REPO_STATE).mtimeMs : -1);
let repoStampBefore: number;
const env = { ...process.env, npm_config_offline: 'true' };

beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'gsd-save-work-state-'));
  repoStampBefore = stamp();
});

afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

describe('gsd-save-work-state hook', () => {
  it('passes syntax check', () => {
    expect(() => execSync(`"${NODE}" --check "${HOOK_PATH}"`)).not.toThrow();
  });

  it('exits cleanly even when CLI is unavailable', () => {
    // Use absolute node path; npx inside the hook fails silently
    const result = execSync(`echo '{}' | "${NODE}" "${HOOK_PATH}"`, {
      encoding: 'utf-8',
      timeout: 15000,
      cwd: scratch,
      env,
    });
    // No output expected (silent failure on npx call)
    expect(result.trim()).toBe('');
  });

  it('accepts session context via stdin', () => {
    const input = JSON.stringify({ session_id: 'test-123', cwd: scratch });
    expect(() =>
      execSync(`echo '${input}' | "${NODE}" "${HOOK_PATH}"`, {
        timeout: 15000,
        cwd: scratch,
        env,
      })
    ).not.toThrow();
  });

  it('leaves the repository work state untouched', () => {
    // Any save lands in the scratch cwd the hook was given, never in the repository.
    expect(stamp()).toBe(repoStampBefore);
  });
});
