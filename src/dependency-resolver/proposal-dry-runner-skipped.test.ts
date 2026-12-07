import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runProposalDryRun } from './proposal-dry-runner.js';

vi.mock('./manifest-backup.js', () => ({
  createBackup: vi.fn().mockResolvedValue({
    backupDir: '/nonexistent-backup-dir',
    manifestPath: '',
    lockfilePath: null,
    backedUpAt: '2026-03-03T00:00:00Z',
    manifestExists: true,
    lockfileExists: false,
  }),
}));

// Every DryRunGate instance fails, so the runner's own instance does too.
vi.mock('../dependency-auditor/dry-run-gate.js', () => ({
  DryRunGate: class {
    check = vi.fn().mockRejectedValue(new Error('gate crashed'));
  },
}));

describe('runProposalDryRun when the dry-run gate fails', () => {
  let testDir: string;
  beforeEach(async () => { testDir = await fs.mkdtemp(join(tmpdir(), 'dry-run-skipped-')); });
  afterEach(async () => { await fs.rm(testDir, { recursive: true, force: true }); });

  it('marks the result as skipped rather than clean', async () => {
    const manifestPath = join(testDir, 'package.json');
    await fs.writeFile(manifestPath, JSON.stringify({ dependencies: { 'old-logger': '1.0.0' } }));
    const result = await runProposalDryRun(
      { packageName: 'old-logger', ecosystem: 'npm', currentVersion: '1.0.0', proposedVersion: '2.0.0', changeType: 'update' },
      manifestPath,
      null,
      testDir,
    );
    expect(result.dryRunResult.hasConflicts).toBe(false);
    expect(result.dryRunResult.skipped).toBe(true);
  });
});
