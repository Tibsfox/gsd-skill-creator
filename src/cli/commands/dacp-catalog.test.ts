/**
 * Tests for `skill-creator dacp catalog`.
 *
 * Uses a real temp skills root. Expected values come from the plan
 * (two scripts + one schema -> counts 2 and 1; list writes nothing;
 * --save writes; unknown subcommand exits 1 per CLI-4) and from the
 * catalog contract (scripts/* become script entries, function type
 * inferred from the filename; references|resources/*.schema.json become
 * schema entries whose fields are the schema's top-level properties).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { dacpCatalogCommand } from './dacp-catalog.js';
import { dacpCommand } from './dacp.js';

let tmp: string;
let skillsRoot: string;
let logs: string[];
let errs: string[];

function captureJson(): any {
  return JSON.parse(logs.join('\n'));
}

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dacp-catalog-'));
  skillsRoot = path.join(tmp, 'skills');
  // skill-a: two scripts
  fs.mkdirSync(path.join(skillsRoot, 'skill-a', 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(skillsRoot, 'skill-a', 'scripts', 'parse-input.sh'), 'echo parse\n');
  fs.writeFileSync(path.join(skillsRoot, 'skill-a', 'scripts', 'validate-output.ts'), 'export {};\n');
  // skill-b: one schema, plus a non-schema reference that must be ignored
  fs.mkdirSync(path.join(skillsRoot, 'skill-b', 'references'), { recursive: true });
  fs.writeFileSync(
    path.join(skillsRoot, 'skill-b', 'references', 'handoff.schema.json'),
    JSON.stringify({ type: 'object', properties: { task: {}, owner: {} } }),
  );
  fs.writeFileSync(path.join(skillsRoot, 'skill-b', 'references', 'notes.md'), '# notes\n');
  // hidden dir is skipped
  fs.mkdirSync(path.join(skillsRoot, '.hidden', 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(skillsRoot, '.hidden', 'scripts', 'x.sh'), 'x');

  logs = [];
  errs = [];
  vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { logs.push(a.join(' ')); });
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { errs.push(a.join(' ')); });
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('dacp catalog list', () => {
  it('indexes two scripts and one schema and writes nothing', async () => {
    const indexDir = path.join(tmp, 'index');
    const code = await dacpCatalogCommand(['list', '--skills-dir', skillsRoot, '--index', indexDir, '--json']);
    expect(code).toBe(0);
    const r = captureJson();
    expect(r.index.scripts_indexed).toBe(2);
    expect(r.index.schemas_indexed).toBe(1);
    expect(r.index.skills_scanned).toBe(2);
    expect(r.index.errors).toEqual([]);
    expect(r.scripts).toHaveLength(2);
    expect(r.schemas).toHaveLength(1);
    const byPath = Object.fromEntries(r.scripts.map((s: any) => [s.script_path, s]));
    expect(byPath[path.join('scripts', 'parse-input.sh')].function_type).toBe('parser');
    expect(byPath[path.join('scripts', 'validate-output.ts')].function_type).toBe('validator');
    expect(r.scripts.every((s: any) => s.skill_source === 'skill-a')).toBe(true);
    expect(r.schemas[0]).toMatchObject({ name: 'handoff', data_type: 'handoff', source_skill: 'skill-b' });
    expect([...r.schemas[0].fields].sort()).toEqual(['owner', 'task']);
    expect(r.saved).toBeUndefined();
    expect(fs.existsSync(indexDir)).toBe(false);
  });

  it('does not write the default project index path without --save', async () => {
    const cwd = process.cwd();
    const work = path.join(tmp, 'work');
    fs.mkdirSync(work);
    process.chdir(work);
    try {
      const code = await dacpCatalogCommand(['list', '--skills-dir', skillsRoot]);
      expect(code).toBe(0);
      expect(fs.existsSync(path.join(work, '.planning'))).toBe(false);
    } finally {
      process.chdir(cwd);
    }
    expect(logs.join('\n')).toContain('scripts: 2  schemas: 1');
  });

  it('--save --index <dir> writes scripts.json and schemas.json', async () => {
    const indexDir = path.join(tmp, 'index');
    const code = await dacpCatalogCommand(['list', '--skills-dir', skillsRoot, '--save', '--index', indexDir, '--json']);
    expect(code).toBe(0);
    const scripts = JSON.parse(fs.readFileSync(path.join(indexDir, 'scripts.json'), 'utf-8'));
    const schemas = JSON.parse(fs.readFileSync(path.join(indexDir, 'schemas.json'), 'utf-8'));
    expect(scripts.version).toBe('1.0');
    expect(scripts.entries).toHaveLength(2);
    expect(schemas.entries).toHaveLength(1);
    expect(captureJson().saved).toEqual({
      scripts: path.join(indexDir, 'scripts.json'),
      schemas: path.join(indexDir, 'schemas.json'),
    });
  });

  it('missing skills root exits 1 and saves nothing', async () => {
    const indexDir = path.join(tmp, 'index');
    const code = await dacpCatalogCommand(['list', '--skills-dir', path.join(tmp, 'nope'), '--save', '--index', indexDir, '--json']);
    expect(code).toBe(1);
    expect(captureJson().index.errors.length).toBeGreaterThan(0);
    expect(fs.existsSync(indexDir)).toBe(false);
  });
});

describe('dacp catalog search', () => {
  it('filters scripts by positional function type', async () => {
    const code = await dacpCatalogCommand(['search', 'parser', '--skills-dir', skillsRoot, '--json']);
    expect(code).toBe(0);
    const r = captureJson();
    expect(r.scripts).toHaveLength(1);
    expect(r.scripts[0].script_path).toBe(path.join('scripts', 'parse-input.sh'));
  });

  it('--deterministic excludes indexed scripts (indexer marks them non-deterministic)', async () => {
    await dacpCatalogCommand(['search', '--deterministic', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().scripts).toEqual([]);
  });

  it('filters schemas by required fields', async () => {
    await dacpCatalogCommand(['search', '--field', 'task', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().schemas).toHaveLength(1);
    logs = [];
    await dacpCatalogCommand(['search', '--field', 'missing', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().schemas).toEqual([]);
  });

  it('a script-only filter leaves schemas out of the result (validator search)', async () => {
    const code = await dacpCatalogCommand(['search', 'validator', '--skills-dir', skillsRoot, '--json']);
    expect(code).toBe(0);
    const r = captureJson();
    expect(r.scripts).toHaveLength(1);
    expect(r.scripts[0].script_path).toBe(path.join('scripts', 'validate-output.ts'));
    expect(r.schemas).toEqual([]);
    logs = [];
    await dacpCatalogCommand(['search', '--min-success-rate', '0.5', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().schemas).toEqual([]);
  });

  it('a schema-only filter leaves scripts out of the result (--field, --name-pattern)', async () => {
    await dacpCatalogCommand(['search', '--field', 'task', '--skills-dir', skillsRoot, '--json']);
    let r = captureJson();
    expect(r.schemas).toHaveLength(1);
    expect(r.scripts).toEqual([]);
    logs = [];
    await dacpCatalogCommand(['search', '--name-pattern', 'hand', '--skills-dir', skillsRoot]);
    const text = logs.join('\n');
    expect(text).toContain('scripts: 0  schemas: 1');
    expect(text).not.toContain('parse-input.sh');
    logs = [];
    await dacpCatalogCommand(['search', 'parser', '--field', 'task', '--skills-dir', skillsRoot, '--json']);
    r = captureJson();
    expect(r.scripts).toEqual([]);
    expect(r.schemas).toEqual([]);
  });

  it('repeated --data-type filters schemas by membership instead of dropping the filter', async () => {
    fs.mkdirSync(path.join(skillsRoot, 'skill-c', 'resources'), { recursive: true });
    fs.writeFileSync(
      path.join(skillsRoot, 'skill-c', 'resources', 'bar-schema.schema.json'),
      JSON.stringify({ type: 'object', properties: { x: {} } }),
    );
    await dacpCatalogCommand(['search', '--data-type', 'handoff', '--data-type', 'zzz', '--skills-dir', skillsRoot, '--json']);
    let r = captureJson();
    expect(r.schemas.map((s: { name: string }) => s.name)).toEqual(['handoff']);
    logs = [];
    await dacpCatalogCommand(['search', '--data-type', 'nope', '--data-type', 'zzz', '--skills-dir', skillsRoot, '--json']);
    r = captureJson();
    expect(r.schemas).toEqual([]);
    logs = [];
    await dacpCatalogCommand(['search', '--data-type', 'handoff', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().schemas).toHaveLength(1);
  });

  it('notes that --data-type, --deterministic and --min-success-rate read defaulted script fields', async () => {
    await dacpCatalogCommand(['search', '--deterministic', '--skills-dir', skillsRoot, '--json']);
    const r = captureJson();
    expect(r.notes).toHaveLength(1);
    expect(r.notes[0]).toContain('--deterministic');
    logs = [];
    await dacpCatalogCommand(['search', '--data-type', 'foo', '--min-success-rate', '0.5', '--skills-dir', skillsRoot]);
    const text = logs.join('\n');
    expect(text).toContain('note:');
    expect(text).toContain('--data-type');
    expect(text).toContain('--min-success-rate');
    logs = [];
    await dacpCatalogCommand(['search', 'parser', '--skills-dir', skillsRoot, '--json']);
    expect(captureJson().notes).toBeUndefined();
  });

  it('an empty --flag= value is reported as missing (exit 1)', async () => {
    expect(await dacpCatalogCommand(['search', '--min-success-rate=', '--skills-dir', skillsRoot])).toBe(1);
    expect(errs.join('\n')).toContain('Missing value for --min-success-rate');
    expect(logs.join('\n')).not.toContain('DACP catalog search');
    expect(await dacpCatalogCommand(['search', '--data-type=', '--skills-dir', skillsRoot])).toBe(1);
    expect(errs.join('\n')).toContain('Missing value for --data-type');
  });

  it('rejects an unknown function type and an invalid regex with exit 1', async () => {
    expect(await dacpCatalogCommand(['search', 'bogus', '--skills-dir', skillsRoot])).toBe(1);
    expect(await dacpCatalogCommand(['search', '--name-pattern', '(', '--skills-dir', skillsRoot])).toBe(1);
  });
});

describe('dacp catalog usage', () => {
  it('unknown catalog subcommand exits 1 (CLI-4)', async () => {
    expect(await dacpCatalogCommand(['frobnicate'])).toBe(1);
    expect(errs.join('\n')).toContain('Unknown dacp catalog subcommand: frobnicate');
  });

  it('bare catalog prints help and exits 0', async () => {
    expect(await dacpCatalogCommand([])).toBe(0);
    expect(logs.join('\n')).toContain('dacp catalog');
  });

  it('is reachable through dacpCommand', async () => {
    const code = await dacpCommand(['dacp', 'catalog', 'list', '--skills-dir', skillsRoot, '--json']);
    expect(code).toBe(0);
    expect(captureJson().index.scripts_indexed).toBe(2);
    expect(await dacpCommand(['dacp', 'catalog', 'nope'])).toBe(1);
  });
});
