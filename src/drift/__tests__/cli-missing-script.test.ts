/**
 * driftCommand 'audit' when scripts/drift/drift-audit.mjs is absent
 * (for example an install from a tarball that does not carry it).
 *
 * Exit code 1 is documented as "CRITICAL findings present", so a missing
 * audit script must not exit 1: it must fail with a non-1 code and a
 * clear message, without spawning node.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    existsSync: (p: unknown) =>
      String(p).endsWith('drift-audit.mjs') ? false : actual.existsSync(p as string),
  };
});

const spawnSync = vi.fn(() => ({ status: 1, error: undefined }));
vi.mock('node:child_process', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:child_process')>();
  return { ...actual, spawnSync };
});

afterEach(() => {
  vi.restoreAllMocks();
  spawnSync.mockClear();
});

describe('drift CLI — missing audit script', () => {
  it('does not report CRITICAL (exit 1) when the audit script is absent', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => {
      errors.push(a.join(' '));
    });
    const { driftCommand } = await import('../cli.js');
    const code = await driftCommand(['audit']);
    expect(code).not.toBe(1);
    expect(code).toBe(2);
    expect(spawnSync).not.toHaveBeenCalled();
    expect(errors.join('\n')).toMatch(/drift-audit\.mjs/);
  });
});
