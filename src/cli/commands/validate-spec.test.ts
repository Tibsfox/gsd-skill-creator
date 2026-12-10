/**
 * Tests for `skill-creator validate --spec` (skilldex-auditor spec pass).
 *
 * Expected values come from the auditor rule list (REQUIRED_FRONTMATTER =
 * name, description; RECOMMENDED_FRONTMATTER = version; structure.headings.present)
 * and from the plan contract: flag off prints one line and reads no skill
 * files; --spec never changes the exit code; name/description findings are
 * not repeated because validate already covers them.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const logged: string[] = [];
vi.mock('@clack/prompts', () => {
  const rec = (m: unknown) => { logged.push(String(m)); };
  return {
    intro: rec,
    outro: rec,
    log: { info: rec, message: rec, success: rec, warn: rec, error: rec, step: rec },
  };
});

import { validateCommand, runSpecPass, SPEC_DISABLED_MESSAGE, isSpecOnlyRule } from './validate.js';

function writeSkill(skillsDir: string, name: string, content: string): void {
  fs.mkdirSync(path.join(skillsDir, name), { recursive: true });
  fs.writeFileSync(path.join(skillsDir, name, 'SKILL.md'), content);
}

describe('validate --spec', () => {
  let tmp: string;
  let skillsDir: string;
  let onSettings: string;
  let offSettings: string;

  beforeEach(() => {
    logged.length = 0;
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-spec-'));
    skillsDir = path.join(tmp, 'skills');
    fs.mkdirSync(skillsDir, { recursive: true });
    onSettings = path.join(tmp, 'on.json');
    offSettings = path.join(tmp, 'off.json');
    fs.writeFileSync(onSettings, JSON.stringify({
      'gsd-skill-creator': { 'upstream-intelligence': { 'skilldex-auditor': { enabled: true } } },
    }));
    fs.writeFileSync(offSettings, JSON.stringify({
      'gsd-skill-creator': { 'upstream-intelligence': { 'skilldex-auditor': { enabled: false } } },
    }));
    // no-version: valid for validate, warns frontmatter.version.recommended
    writeSkill(skillsDir, 'no-version', '---\nname: no-version\ndescription: Use when testing the spec pass.\n---\n\n# No Version\n');
    // no-headings: has version, body has no heading -> structure.headings.present warn
    writeSkill(skillsDir, 'no-headings', '---\nname: no-headings\ndescription: Use when testing headings.\nversion: 1.0.0\n---\n\nplain body\n');
    // no-description: validate fails it; auditor's description finding must not be repeated
    writeSkill(skillsDir, 'no-description', '---\nname: no-description\nversion: 1.0.0\n---\n\n# Body\n');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('isSpecOnlyRule keeps version/structure and drops name/description/parse rules', () => {
    expect(isSpecOnlyRule('frontmatter.version.recommended')).toBe(true);
    expect(isSpecOnlyRule('structure.headings.present')).toBe(true);
    expect(isSpecOnlyRule('frontmatter.name.required')).toBe(false);
    expect(isSpecOnlyRule('frontmatter.description.required')).toBe(false);
    expect(isSpecOnlyRule('frontmatter.present')).toBe(false);
  });

  it('flag off: prints the disabled line and reads no skill files', async () => {
    const readSpy = vi.spyOn(fs, 'readFileSync');
    const dirSpy = vi.spyOn(fs, 'readdirSync');
    const existsSpy = vi.spyOn(fs, 'existsSync');
    const code = await validateCommand(undefined, { spec: true, skillsDir, settingsPath: offSettings });
    expect(code).toBe(0);
    expect(logged).toContain(SPEC_DISABLED_MESSAGE);
    const touched = [...readSpy.mock.calls, ...dirSpy.mock.calls, ...existsSpy.mock.calls]
      .map((c) => String(c[0]))
      .filter((p) => p.startsWith(skillsDir));
    expect(touched).toEqual([]);
  });

  it('flag off with a missing settings file also counts as disabled (fail-closed)', async () => {
    const r = await runSpecPass(skillsDir, { settingsPath: path.join(tmp, 'absent.json') });
    expect(r).toEqual({ disabled: true, inspected: 0, findings: [] });
  });

  it('flag on: reports only version/structure findings, none for name/description', async () => {
    // Positive control for the flag-off test: the same spies do see the
    // auditor's reads under skillsDir when the flag is on.
    const readSpy = vi.spyOn(fs, 'readFileSync');
    const dirSpy = vi.spyOn(fs, 'readdirSync');
    const r = await runSpecPass(skillsDir, { settingsPath: onSettings });
    const touched = [...readSpy.mock.calls, ...dirSpy.mock.calls]
      .map((c) => String(c[0]))
      .filter((p) => p.startsWith(skillsDir));
    expect(touched.length).toBeGreaterThan(0);
    expect(r.disabled).toBe(false);
    expect(r.inspected).toBe(3);
    const got = r.findings.map((f) => `${path.basename(path.dirname(f.skillPath))}:${f.ruleId}:${f.severity}`).sort();
    expect(got).toEqual([
      'no-headings:structure.headings.present:warn',
      'no-version:frontmatter.version.recommended:warn',
    ]);
  });

  it('validate --all --spec exits with the same code as validate --all', async () => {
    const plain = await validateCommand(undefined, { all: true, skillsDir });
    const withSpec = await validateCommand(undefined, { all: true, skillsDir, spec: true, settingsPath: onSettings });
    expect(plain).toBe(1); // no-description fails validate
    expect(withSpec).toBe(plain);
  });

  it('validate <skill> --spec keeps the single-skill exit code and audits only that skill', async () => {
    const plain = await validateCommand('no-version', { skillsDir });
    logged.length = 0;
    const withSpec = await validateCommand('no-version', { skillsDir, spec: true, settingsPath: onSettings });
    expect(plain).toBe(0);
    expect(withSpec).toBe(0);
    expect(logged.some((l) => l.includes('1 skill(s) inspected, 1 spec finding(s)'))).toBe(true);
  });

  // Regression: with --all/--spec the spec section printed after the outro
  // ('Validation failed.'), so it read as output outside the report.
  it('validate --all --spec prints the spec section before the closing outro', async () => {
    const code = await validateCommand(undefined, { all: true, skillsDir, spec: true, settingsPath: onSettings });
    expect(code).toBe(1);
    const specIdx = logged.findIndex((l) => l.includes('Spec conformance (skilldex-auditor, warn-only):'));
    const countIdx = logged.findIndex((l) => l.includes('3 skill(s) inspected, 2 spec finding(s)'));
    const outroIdx = logged.findIndex((l) => l.includes('Validation failed.'));
    expect(specIdx).toBeGreaterThanOrEqual(0);
    expect(outroIdx).toBeGreaterThan(countIdx);
    expect(countIdx).toBeGreaterThan(specIdx);
    expect(logged.filter((l) => l.includes('Validation failed.'))).toHaveLength(1);
    expect(logged[logged.length - 1]).toContain('Validation failed.');
  });

  it('validate --all --spec with the flag off still ends on the outro', async () => {
    await validateCommand(undefined, { all: true, skillsDir, spec: true, settingsPath: offSettings });
    const offIdx = logged.indexOf(SPEC_DISABLED_MESSAGE);
    expect(offIdx).toBeGreaterThanOrEqual(0);
    expect(logged[logged.length - 1]).toContain('Validation failed.');
  });

  // Regression: help listed exit codes 0/1 only and omitted the --spec alone,
  // <skill> --spec and --registry --json forms.
  it('help documents exit code 2 and the --spec / --registry --json forms', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await validateCommand(undefined, { skillsDir });
    expect(code).toBe(0);
    const help = spy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(help).toMatch(/^\s+2\s+Registry validator\/schema not available \(--registry\)/m);
    expect(help).toContain('validate <skill-name> --spec');
    expect(help).toMatch(/validate --spec\s/);
    expect(help).toContain('validate --registry [path] [--json]');
    expect(help).toContain('run from');
  });

  it('without --spec, no spec pass output appears', async () => {
    await validateCommand(undefined, { all: true, skillsDir });
    expect(logged.some((l) => l.includes('skilldex-auditor'))).toBe(false);
  });
});
