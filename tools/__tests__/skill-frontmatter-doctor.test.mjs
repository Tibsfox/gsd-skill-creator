/**
 * skill-frontmatter-doctor.test.mjs — the description length check measures
 * the whole value, however it is written.
 *
 * The doctor used to read only the first line of a key, so a folded
 * (`description: >`) or literal (`|`) description, or a plain one continued
 * on indented lines, was measured as 1 character and always passed the
 * 1-1024 bound. Expected lengths come from YAML itself (js-yaml), not from
 * the doctor.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCTOR = join(HERE, '..', 'skill-frontmatter-doctor.mjs');
const dirs = [];

function skill(frontmatter) {
  const dir = mkdtempSync(join(tmpdir(), 'doctor-'));
  dirs.push(dir);
  mkdirSync(join(dir, 'probe'));
  const path = join(dir, 'probe', 'SKILL.md');
  writeFileSync(path, '---\n' + frontmatter + '\n---\n\n# Probe\n\nBody.\n');
  const run = spawnSync(process.execPath, [DOCTOR, '--strict', path], { encoding: 'utf8' });
  const parsed = yaml.load(frontmatter).description;
  return { run, yamlLength: typeof parsed === 'string' ? parsed.replace(/\n$/, '').length : undefined };
}

const longLines = (n) => Array.from({ length: n }, (_, i) => '  Use when case ' + i + ' needs a long enough line to add up past the bound.').join('\n');

afterEach(() => {
  while (dirs.length) rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('skill-frontmatter-doctor description length', () => {
  it('flags a folded description over 1024 characters and reports its YAML length', () => {
    const { run, yamlLength } = skill('name: probe\ndescription: >\n' + longLines(20) + '\nversion: 1');
    expect(yamlLength).toBeGreaterThan(1024);
    expect(run.status).toBe(1);
    expect(run.stdout).toContain('description length ' + yamlLength + ' outside 1-1024');
  });

  it('flags a literal block description over 1024 characters', () => {
    const { run, yamlLength } = skill('name: probe\ndescription: |-\n' + longLines(20));
    expect(yamlLength).toBeGreaterThan(1024);
    expect(run.status).toBe(1);
    expect(run.stdout).toContain('description length ' + yamlLength + ' outside 1-1024');
  });

  it('flags a plain description continued on indented lines', () => {
    const { run, yamlLength } = skill('name: probe\ndescription: Use when probing.\n' + longLines(20));
    expect(yamlLength).toBeGreaterThan(1024);
    expect(run.status).toBe(1);
    expect(run.stdout).toContain('description length ' + yamlLength + ' outside 1-1024');
  });

  it('passes a folded description within the bound and does not absorb the next key', () => {
    const { run, yamlLength } = skill('name: probe\ndescription: >\n' + longLines(3) + '\ntriggers:\n  - probe the doctor');
    expect(yamlLength).toBeLessThanOrEqual(1024);
    expect(run.status).toBe(0);
    expect(run.stdout).toContain('No frontmatter defects detected.');
  });

  it('still passes a single-line description', () => {
    const { run } = skill('name: probe\ndescription: "Use when probing the doctor."');
    expect(run.status).toBe(0);
  });
});
