/**
 * cartridge audit-trust tests.
 *
 * Expected tiers come from the assignTier base rules in src/trust-tiers/assign.ts
 * (first-party + unaudited → T2; third-party + unaudited → T4; usage promotion
 * needs correctionHistory >= 3, which the mapping defaults to 0) and the
 * mapping stated in .planning/dream-wiki/notes/wiring-plans.md Plan 3
 * (system|user → first-party, community → third-party, forkOf → third-party
 * unless trust is system). Load-gate advice comes from the evaluateGate matrix
 * (T2 load: allow, no sandbox; T4 load: allow only in sandbox).
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AUDIT_TRUST_UNKNOWN_SIGNALS,
  cartridgeCommand,
  cartridgeToSignals,
  type CartridgeCommandIO,
} from './cartridge.js';
import type { AnyCartridge } from '../../cartridge/loader.js';

interface CapturedIO extends CartridgeCommandIO {
  out: string[];
  err: string[];
}

function makeIO(): CapturedIO {
  const out: string[] = [];
  const err: string[] = [];
  return { out, err, stdout: (l) => out.push(l), stderr: (l) => err.push(l) };
}

let workRoot: string;
let flagOn: string;
let flagOff: string;

function writeSettings(path: string, enabled: boolean): void {
  writeFileSync(
    path,
    JSON.stringify({ 'gsd-skill-creator': { convergent: { trustTiers: { enabled } } } }),
  );
}

async function scaffold(name: string, trust: string): Promise<string> {
  const io = makeIO();
  const dir = join(workRoot, name);
  const code = await cartridgeCommand(['scaffold', 'department', dir, name, '--trust', trust], io);
  expect(code).toBe(0);
  return join(dir, 'cartridge.yaml');
}

async function fork(src: string, newId: string): Promise<string> {
  const io = makeIO();
  const out = join(workRoot, `${newId}.yaml`);
  const code = await cartridgeCommand(['fork', src, newId, '--out', out], io);
  expect(code).toBe(0);
  return out;
}

beforeEach(() => {
  workRoot = mkdtempSync(join(tmpdir(), 'cartridge-audit-trust-'));
  flagOn = join(workRoot, 'on.json');
  flagOff = join(workRoot, 'off.json');
  writeSettings(flagOn, true);
  writeSettings(flagOff, false);
});

afterEach(() => {
  rmSync(workRoot, { recursive: true, force: true });
});

describe('cartridge audit-trust', () => {
  it('AT-01 flag off prints a disabled line and exits 0 without reading cartridges', async () => {
    const io = makeIO();
    const code = await cartridgeCommand(
      ['audit-trust', join(workRoot, 'does-not-exist.yaml'), '--settings', flagOff],
      io,
    );
    expect(code).toBe(0);
    expect(io.out.join('\n')).toMatch(/audit-trust is disabled/);
    expect(io.err).toEqual([]);
  });

  it('AT-02 flag off --json reports enabled:false', async () => {
    const io = makeIO();
    const code = await cartridgeCommand(['audit-trust', 'x.yaml', '--settings', flagOff, '--json'], io);
    expect(code).toBe(0);
    const parsed = JSON.parse(io.out.join('\n'));
    expect(parsed.enabled).toBe(false);
  });

  it('AT-03 a --settings path that does not exist is a usage error naming the path', async () => {
    const io = makeIO();
    const missing = join(workRoot, 'missing.json');
    const code = await cartridgeCommand(['audit-trust', 'x.yaml', '--settings', missing], io);
    expect(code).toBe(2);
    expect(io.out.join('\n')).not.toMatch(/disabled/);
    expect(io.err.join('\n')).toContain(`settings file not found: ${missing}`);
  });

  it('AT-03b a trailing --settings with no value is a usage error, not a fallback to the repo config', async () => {
    for (const args of [
      ['audit-trust', 'x.yaml', '--settings'],
      ['audit-trust', 'x.yaml', '--settings='],
      ['audit-trust', 'x.yaml', '--settings', '--json'],
    ]) {
      const io = makeIO();
      const code = await cartridgeCommand(args, io);
      expect(code).toBe(2);
      expect(io.err.join('\n')).toContain('--settings requires a path');
      expect(io.out.join('\n')).not.toMatch(/Trust-Tier Audit/);
    }
  });

  it('AT-03c the disabled message names the settings file that was read', async () => {
    const io = makeIO();
    const code = await cartridgeCommand(['audit-trust', 'x.yaml', '--settings', flagOff], io);
    expect(code).toBe(0);
    const out = io.out.join('\n');
    expect(out).toContain(flagOff);
    expect(out).not.toContain('.claude/gsd-skill-creator.json');
  });

  it('AT-04 system, user, community and fork fixtures get the rule-derived tiers', async () => {
    const sys = await scaffold('sys-cart', 'system');
    const usr = await scaffold('usr-cart', 'user');
    const com = await scaffold('com-cart', 'community');
    const usrFork = await fork(usr, 'usr-fork');
    const sysFork = await fork(sys, 'sys-fork');

    const io = makeIO();
    const code = await cartridgeCommand(
      ['audit-trust', sys, usr, com, usrFork, sysFork, '--settings', flagOn, '--json'],
      io,
    );
    expect(code).toBe(0);
    const report = JSON.parse(io.out.join('\n'));
    const tierOf = (id: string) =>
      report.cartridges.find((c: { cartridgeId: string }) => c.cartridgeId === id)?.tier;

    expect(tierOf('sys-cart')).toBe('T2');
    expect(tierOf('usr-cart')).toBe('T2');
    expect(tierOf('com-cart')).toBe('T4');
    expect(tierOf('usr-fork')).toBe('T4'); // user fork → third-party unaudited
    expect(tierOf('sys-fork')).toBe('T2'); // system fork stays first-party

    expect(report.totalCartridges).toBe(5);
    expect(report.byTier).toEqual({ T1: 0, T2: 3, T3: 0, T4: 2 });
    expect([...report.t4Cartridges].sort()).toEqual(['com-cart', 'usr-fork']);
    expect(report.advisory).toBe(true);
    expect(report.unknownSignals).toEqual([...AUDIT_TRUST_UNKNOWN_SIGNALS]);
    expect(report.errors).toEqual([]);
  });

  it('AT-05 load advice: T2 allowed without sandbox, T4 allowed only in sandbox', async () => {
    const usr = await scaffold('usr-cart', 'user');
    const com = await scaffold('com-cart', 'community');
    const io = makeIO();
    await cartridgeCommand(['audit-trust', usr, com, '--settings', flagOn, '--json'], io);
    const report = JSON.parse(io.out.join('\n'));
    const gate = (id: string) =>
      report.cartridges.find((c: { cartridgeId: string }) => c.cartridgeId === id).loadGate;
    expect(gate('usr-cart')).toMatchObject({ allowed: true, requiresSandbox: false, action: 'load' });
    expect(gate('com-cart')).toMatchObject({ allowed: true, requiresSandbox: true, action: 'load' });
  });

  it('AT-06 health score for an all-T2 set is (1 - 1/3 + 1 + 0) / 3', async () => {
    const a = await scaffold('a-cart', 'system');
    const b = await scaffold('b-cart', 'user');
    const io = makeIO();
    await cartridgeCommand(['audit-trust', a, b, '--settings', flagOn, '--json'], io);
    const report = JSON.parse(io.out.join('\n'));
    // tierHealth = 1 - (T2 rank-1)/3 = 2/3; vulnHealth = 1; auditHealth = 0.
    expect(report.healthScore).toBeCloseTo((2 / 3 + 1 + 0) / 3, 6);
    expect(report.vulnerabilityBaseline).toBe(26.1);
  });

  it('AT-07 markdown output names the unknown signals and the T4 cartridges', async () => {
    const com = await scaffold('com-cart', 'community');
    const io = makeIO();
    const code = await cartridgeCommand(['audit-trust', com, '--settings', flagOn], io);
    expect(code).toBe(0);
    const text = io.out.join('\n');
    expect(text).toContain('Unknown signals');
    for (const s of AUDIT_TRUST_UNKNOWN_SIGNALS) expect(text).toContain(s);
    expect(text).toContain('T4 (sandbox-only) cartridges');
    expect(text).toContain('- com-cart');
  });

  it('AT-08 an unloadable path is reported and exits 1; the others are still audited', async () => {
    const usr = await scaffold('usr-cart', 'user');
    const io = makeIO();
    const code = await cartridgeCommand(
      ['audit-trust', usr, join(workRoot, 'nope.yaml'), '--settings', flagOn, '--json'],
      io,
    );
    expect(code).toBe(1);
    const report = JSON.parse(io.out.join('\n'));
    expect(report.totalCartridges).toBe(1);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0].path).toBe(join(workRoot, 'nope.yaml'));
  });

  it('AT-09 flag on with no paths is a usage error (exit 2)', async () => {
    const io = makeIO();
    const code = await cartridgeCommand(['audit-trust', '--settings', flagOn], io);
    expect(code).toBe(2);
  });
});

describe('cartridgeToSignals', () => {
  const base = {
    id: 'x',
    trust: 'user',
    provenance: { origin: 'test', createdAt: '2026-01-01T00:00:00Z' },
  };
  const now = new Date('2026-01-11T12:00:00Z');

  it('defaults the signals cartridges have no source for', () => {
    const s = cartridgeToSignals(base as unknown as AnyCartridge, now);
    expect(s).toEqual({
      provenance: 'first-party',
      audited: false,
      signatureVerified: false,
      sourceCorpus: 'unknown',
      correctionHistory: 0,
      ageDays: 10,
      vulnerabilityReports: 0,
    });
  });

  it('maps community and non-system forks to third-party', () => {
    expect(cartridgeToSignals({ ...base, trust: 'community' } as unknown as AnyCartridge, now).provenance).toBe('third-party');
    const fork = { ...base, provenance: { ...base.provenance, forkOf: 'orig' } };
    expect(cartridgeToSignals(fork as unknown as AnyCartridge, now).provenance).toBe('third-party');
    expect(cartridgeToSignals({ ...fork, trust: 'system' } as unknown as AnyCartridge, now).provenance).toBe('first-party');
  });

  it('ageDays is 0 for an unparseable or future createdAt', () => {
    const bad = { ...base, provenance: { origin: 't', createdAt: 'not-a-date' } };
    expect(cartridgeToSignals(bad as unknown as AnyCartridge, now).ageDays).toBe(0);
    const future = { ...base, provenance: { origin: 't', createdAt: '2027-01-01T00:00:00Z' } };
    expect(cartridgeToSignals(future as unknown as AnyCartridge, now).ageDays).toBe(0);
  });
});
