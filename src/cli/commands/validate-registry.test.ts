/**
 * Tests for `skill-creator validate --registry` (validateRegistryCommand).
 *
 * Expected values come from data/schemas/primitive-registry.schema.json
 * (top-level required: domain, version, primitives; version pattern
 * ^\\d+\\.\\d+\\.\\d+$; primitive chapter minimum 1; applicabilityPatterns
 * minItems 2) and from the command contract (exit 0 all valid, 1 any invalid
 * or missing target, 2 validator not loadable), not from validator output.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  validateRegistryCommand,
  parseRegistryArgs,
  DEFAULT_REGISTRY_TARGET,
  SCHEMA_NOT_SHIPPED_MESSAGE,
  IGNORED_WITH_REGISTRY_PREFIX,
  DEFAULT_TARGET_HINT,
} from './validate-registry.js';

function validPrimitive(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'perception-pythagorean-theorem',
    name: 'Pythagorean Theorem',
    // Schema if/then: non-axiom types need dependencies minItems 1; an axiom
    // with no dependencies is the minimal valid primitive.
    type: 'axiom',
    domain: 'perception',
    chapter: 3,
    section: '3.1',
    planePosition: { real: -0.1, imaginary: 0.3 },
    formalStatement: 'a^2 + b^2 = c^2 for a right triangle',
    computationalForm: 'c = sqrt(a^2 + b^2)',
    prerequisites: ['right triangle'],
    dependencies: [],
    enables: ['perception-distance-formula'],
    compositionRules: [],
    applicabilityPatterns: ['find the hypotenuse', 'right triangle with two known sides'],
    keywords: ['pythagorean'],
    tags: ['geometry'],
    buildLabs: [],
    ...overrides,
  };
}

function captureJson(): { spy: ReturnType<typeof vi.spyOn>; read: () => any } {
  const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
  return {
    spy,
    read: () => JSON.parse(String(spy.mock.calls.map((c) => c[0]).join('\n'))),
  };
}

describe('parseRegistryArgs', () => {
  it('returns null without --registry', () => {
    expect(parseRegistryArgs(['my-skill'])).toBeNull();
    expect(parseRegistryArgs(['--all', '--json'])).toBeNull();
  });
  it('defaults the target to data/domains', () => {
    expect(DEFAULT_REGISTRY_TARGET).toBe('data/domains');
    expect(parseRegistryArgs(['--registry'])).toEqual({ target: 'data/domains', json: false, ignored: [] });
  });
  it('takes a following path, or an = value', () => {
    expect(parseRegistryArgs(['--registry', 'x/y.json'])).toEqual({ target: 'x/y.json', json: false, ignored: [] });
    expect(parseRegistryArgs(['--registry=x/dir', '--json'])).toEqual({ target: 'x/dir', json: true, ignored: [] });
  });
  it('does not take a following flag as the path', () => {
    expect(parseRegistryArgs(['--registry', '--json'])).toEqual({ target: 'data/domains', json: true, ignored: [] });
  });
  // Regression: `validate gsd-workflow --registry --json` silently dropped the
  // skill name. --registry still wins, but the dropped args are named.
  it('warns about a skill name, --all and --spec given with --registry', () => {
    const warned: string[] = [];
    const r = parseRegistryArgs(['gsd-workflow', '--registry', '--json', '--all', '--spec'], (m) => warned.push(m));
    expect(r).toEqual({ target: 'data/domains', json: true, ignored: ['gsd-workflow', '--all', '--spec'] });
    expect(warned).toEqual([`${IGNORED_WITH_REGISTRY_PREFIX} gsd-workflow --all --spec`]);
  });
  it('does not count the registry path as an ignored skill name', () => {
    const warned: string[] = [];
    const r = parseRegistryArgs(['--registry', 'x/dir', 'my-skill', '-a'], (m) => warned.push(m));
    expect(r?.target).toBe('x/dir');
    expect(r?.ignored).toEqual(['my-skill', '-a']);
    expect(warned).toHaveLength(1);
  });
  it('does not warn when only --registry, its path and --json are given', () => {
    const warned: string[] = [];
    parseRegistryArgs(['--registry=x/dir', '--json', '--project'], (m) => warned.push(m));
    expect(warned).toEqual([]);
  });
});

describe('validateRegistryCommand', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-registry-cmd-'));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  function writeDomain(name: string, data: unknown): string {
    const f = path.join(dir, name);
    fs.writeFileSync(f, JSON.stringify(data));
    return f;
  }

  it('exits 0 and counts primitives when every file in the dir is valid', async () => {
    writeDomain('01-a.json', { domain: 'perception', version: '1.0.0', primitives: [validPrimitive(), validPrimitive({ id: 'perception-second' })] });
    writeDomain('02-b.json', { domain: 'waves', version: '2.3.4', primitives: [validPrimitive({ id: 'waves-x', domain: 'waves' })] });
    fs.writeFileSync(path.join(dir, 'README.md'), 'not a domain file');
    const out = captureJson();
    const code = await validateRegistryCommand(dir, { json: true });
    expect(code).toBe(0);
    const report = out.read();
    expect(report.ok).toBe(true);
    expect(report.files.map((f: any) => f.file)).toEqual(['01-a.json', '02-b.json']);
    expect(report.summary).toEqual({ files: 2, valid: 2, invalid: 0, primitives: 3 });
  });

  it('exits 1 when one file violates the schema (missing required key, chapter below minimum)', async () => {
    writeDomain('01-good.json', { domain: 'perception', version: '1.0.0', primitives: [validPrimitive()] });
    // "version" is in the schema's top-level required list; chapter minimum is 1.
    writeDomain('02-bad.json', { domain: 'perception', primitives: [validPrimitive({ chapter: 0 })] });
    const out = captureJson();
    const code = await validateRegistryCommand(dir, { json: true });
    expect(code).toBe(1);
    const report = out.read();
    expect(report.ok).toBe(false);
    expect(report.summary.valid).toBe(1);
    expect(report.summary.invalid).toBe(1);
    const bad = report.files.find((f: any) => f.file === '02-bad.json');
    expect(bad.valid).toBe(false);
    const messages = bad.errors.map((e: any) => e.message).join('\n');
    expect(messages).toContain('version');
    expect(bad.errors.some((e: any) => e.path === '/primitives/0/chapter')).toBe(true);
  });

  it('validates a single file target', async () => {
    const f = writeDomain('one.json', { domain: 'perception', version: 'not-semver', primitives: [] });
    const out = captureJson();
    const code = await validateRegistryCommand(f, { json: true });
    expect(code).toBe(1); // version pattern ^\d+\.\d+\.\d+$
    expect(out.read().files).toHaveLength(1);
  });

  it('exits 1 on a missing target', async () => {
    const out = captureJson();
    const code = await validateRegistryCommand(path.join(dir, 'nope'), { json: true });
    expect(code).toBe(1);
    expect(out.read().error).toMatch(/not found/);
  });

  // Regression: run outside the repo, the default cwd-relative target said only
  // 'registry target not found: data/domains', with no hint how to recover.
  it('adds the run-from-repo-root hint when the default target is missing', async () => {
    const cwd = process.cwd();
    process.chdir(dir); // empty dir: no data/domains here
    try {
      const out = captureJson();
      const code = await validateRegistryCommand(undefined, { json: true });
      expect(code).toBe(1);
      expect(out.read().error).toBe(`registry target not found: data/domains (${DEFAULT_TARGET_HINT})`);
    } finally {
      process.chdir(cwd);
    }
  });

  it('does not add the hint for an explicit missing path', async () => {
    const out = captureJson();
    await validateRegistryCommand(path.join(dir, 'nope'), { json: true });
    expect(out.read().error).not.toContain(DEFAULT_TARGET_HINT);
  });

  it('exits 1 on a directory with no .json files (no vacuous pass)', async () => {
    const out = captureJson();
    const code = await validateRegistryCommand(dir, { json: true });
    expect(code).toBe(1);
    expect(out.read().ok).toBe(false);
  });

  it('exits 2 with the not-shipped message when the validator cannot load', async () => {
    writeDomain('01-a.json', { domain: 'perception', version: '1.0.0', primitives: [] });
    const out = captureJson();
    const code = await validateRegistryCommand(dir, {
      json: true,
      loadValidator: async () => {
        throw new Error("Cannot find module '../../data/schemas/primitive-registry.schema.json'");
      },
    });
    expect(code).toBe(2);
    expect(out.read().error).toBe(SCHEMA_NOT_SHIPPED_MESSAGE);
  });

  it('runs in human mode without throwing', async () => {
    writeDomain('01-a.json', { domain: 'perception', version: '1.0.0', primitives: [validPrimitive()] });
    const code = await validateRegistryCommand(dir);
    expect(code).toBe(0);
  });
});
