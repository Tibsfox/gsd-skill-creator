import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  parseCollegeArgs,
  formatDepartmentList,
  collegeCommand,
  collegeTsFallback,
  collegeLoadError,
  type DepartmentRow,
} from './college.js';

describe('parseCollegeArgs', () => {
  it('reads the subcommand and positional tail', () => {
    const r = parseCollegeArgs(['explore', 'mathematics/algebra']);
    expect(r.subcommand).toBe('explore');
    expect(r.positional).toEqual(['mathematics/algebra']);
    expect(r.to).toBeUndefined();
    expect(r.help).toBe(false);
  });

  it('captures --to <panel> without consuming it as positional', () => {
    const r = parseCollegeArgs(['translate', 'exponential-decay', '--to', 'graph']);
    expect(r.subcommand).toBe('translate');
    expect(r.positional).toEqual(['exponential-decay']);
    expect(r.to).toBe('graph');
  });

  it('captures --to=<panel> form', () => {
    const r = parseCollegeArgs(['translate', 'x', '--to=symbolic']);
    expect(r.to).toBe('symbolic');
    expect(r.positional).toEqual(['x']);
  });

  it('captures --task and --level for translate', () => {
    const r = parseCollegeArgs(['translate', 'x', '--task', 'implement', '--level', 'expert']);
    expect(r.task).toBe('implement');
    expect(r.level).toBe('expert');
  });

  it('captures --topic and --wings for scaffold-department', () => {
    const r = parseCollegeArgs([
      'scaffold-department',
      'widgets',
      '--topic',
      'widget craft',
      '--wings=alpha,beta',
    ]);
    expect(r.subcommand).toBe('scaffold-department');
    expect(r.positional).toEqual(['widgets']);
    expect(r.topic).toBe('widget craft');
    expect(r.wings).toBe('alpha,beta');
  });

  it('flags help and ignores unknown dashed tokens', () => {
    const r = parseCollegeArgs(['list', '--help', '--bogus']);
    expect(r.subcommand).toBe('list');
    expect(r.help).toBe(true);
  });

  it('captures --json for doctor without consuming a positional', () => {
    const r = parseCollegeArgs(['doctor', '--json']);
    expect(r.subcommand).toBe('doctor');
    expect(r.json).toBe(true);
    expect(r.positional).toEqual([]);
  });

  it('captures --min-concepts and --min-sessions for doctor as numbers', () => {
    const r = parseCollegeArgs(['doctor', '--min-concepts', '5', '--min-sessions=2']);
    expect(r.subcommand).toBe('doctor');
    expect(r.minConcepts).toBe(5);
    expect(r.minSessions).toBe(2);
    expect(r.positional).toEqual([]);
  });

  it('leaves threshold flags undefined when absent and ignores non-numeric values', () => {
    expect(parseCollegeArgs(['doctor']).minConcepts).toBeUndefined();
    expect(parseCollegeArgs(['doctor']).minSessions).toBeUndefined();
    expect(parseCollegeArgs(['doctor', '--min-concepts', 'abc']).minConcepts).toBeUndefined();
  });

  it('returns undefined subcommand for an empty slice', () => {
    expect(parseCollegeArgs([]).subcommand).toBeUndefined();
  });
});

describe('formatDepartmentList', () => {
  it('renders a header count and one line per department', () => {
    const rows: DepartmentRow[] = [
      { id: 'math', name: 'Mathematics', wingCount: 3, conceptCount: 12, sessionCount: 2 },
      { id: 'chem', name: 'Chemistry', wingCount: 2, conceptCount: 8, sessionCount: 3 },
    ];
    const out = formatDepartmentList(rows);
    expect(out).toContain('Departments (2):');
    expect(out).toContain('math — Mathematics (3 wings, 12 concepts, 2 sessions)');
    expect(out).toContain('chem — Chemistry (2 wings, 8 concepts, 3 sessions)');
  });

  it('handles the empty case', () => {
    expect(formatDepartmentList([])).toContain('No departments found');
  });
});

describe('collegeCommand routing', () => {
  afterEach(() => vi.restoreAllMocks());

  it('prints help and exits 0 for no subcommand', async () => {
    const code = await collegeCommand([]);
    expect(code).toBe(0);
  });

  it('rejects an unknown subcommand with exit 1', async () => {
    const code = await collegeCommand(['frobnicate']);
    expect(code).toBe(1);
  });

  it('translate renders a real concept through a panel and returns 0', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['translate', 'math-complex-numbers', '--to', 'python']);
    expect(code).toBe(0);
    const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(printed).toContain('Complex Numbers');
  });

  it('translate --json emits a parseable translation for the concept', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['translate', 'math-complex-numbers', '--json']);
    expect(code).toBe(0);
    const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
    const t = JSON.parse(printed);
    expect(t.concept.id).toBe('math-complex-numbers');
    expect(typeof t.primary.content).toBe('string');
    expect(t.panels.primary).toBeTruthy();
  });

  it('translate on an unknown concept exits 1', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['translate', 'definitely-not-a-real-concept-xyz']);
    expect(code).toBe(1);
  });

  it('translate rejects an unknown panel with exit 1', async () => {
    const code = await collegeCommand(['translate', 'math-complex-numbers', '--to', 'ruby']);
    expect(code).toBe(1);
  });

  it('translate without a conceptId exits 1', async () => {
    const code = await collegeCommand(['translate']);
    expect(code).toBe(1);
  });

  it('scaffold-department without required flags exits 1', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['scaffold-department', 'my-dept']);
    expect(code).toBe(1);
  });

  it('list wires through to the real CollegeLoader and returns 0', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['list']);
    expect(code).toBe(0);
    const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(printed).toContain('Departments (');
  });

  it('doctor audits the real corpus and returns 0', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['doctor']);
    expect(code).toBe(0);
    const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(printed).toContain('Department doctor:');
  });

  it('doctor --json emits a parseable report with ranked proposals', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await collegeCommand(['doctor', '--json']);
    expect(code).toBe(0);
    const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
    const report = JSON.parse(printed);
    expect(Array.isArray(report.departments)).toBe(true);
    expect(Array.isArray(report.proposals)).toBe(true);
    expect(typeof report.flaggedCount).toBe('number');
  });

  it('obs-pump --json is a no-op (forwarded:0, enabled:false) when SC_COLLEGE_OBS is unset', async () => {
    const prev = process.env.SC_COLLEGE_OBS;
    delete process.env.SC_COLLEGE_OBS;
    try {
      const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const code = await collegeCommand(['obs-pump', '--json']);
      expect(code).toBe(0);
      const printed = spy.mock.calls.map((c) => String(c[0])).join('\n');
      const result = JSON.parse(printed);
      expect(result.enabled).toBe(false);
      expect(result.forwarded).toBe(0);
    } finally {
      if (prev === undefined) delete process.env.SC_COLLEGE_OBS;
      else process.env.SC_COLLEGE_OBS = prev;
    }
  });

  it('obs-pump stays disabled for a falsy SC_COLLEGE_OBS value', async () => {
    const prev = process.env.SC_COLLEGE_OBS;
    process.env.SC_COLLEGE_OBS = '0';
    try {
      const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const code = await collegeCommand(['obs-pump', '--json']);
      expect(code).toBe(0);
      const result = JSON.parse(spy.mock.calls.map((c) => String(c[0])).join('\n'));
      expect(result.enabled).toBe(false);
      expect(result.forwarded).toBe(0);
    } finally {
      if (prev === undefined) delete process.env.SC_COLLEGE_OBS;
      else process.env.SC_COLLEGE_OBS = prev;
    }
  });
});

describe('collegeTsFallback', () => {
  const parent = 'file:///repo/.college/college/index.ts';

  it('maps a relative .js import from a .college .ts module to .ts', () => {
    expect(collegeTsFallback('./college-loader.js', parent)).toBe('./college-loader.ts');
    expect(collegeTsFallback('../rosetta-core/types.js', parent)).toBe('../rosetta-core/types.ts');
  });

  it('leaves bare, absolute and non-.js specifiers alone', () => {
    expect(collegeTsFallback('node:fs', parent)).toBeUndefined();
    expect(collegeTsFallback('vitest', parent)).toBeUndefined();
    expect(collegeTsFallback('/abs/path.js', parent)).toBeUndefined();
    expect(collegeTsFallback('./data.json', parent)).toBeUndefined();
  });

  it('applies only to .ts parents under .college/', () => {
    expect(collegeTsFallback('./x.js', 'file:///repo/src/cli/commands/college.ts')).toBeUndefined();
    expect(collegeTsFallback('./x.js', 'file:///repo/.college/college/built.js')).toBeUndefined();
    expect(collegeTsFallback('./x.js', undefined)).toBeUndefined();
  });
});

describe('collegeLoadError', () => {
  it('names the Node.js version the College needs, and the running one, when the resolve hook is missing', () => {
    const original = Object.assign(new Error("Cannot find module '/repo/.college/college/college-loader.js'"), {
      code: 'ERR_MODULE_NOT_FOUND',
    });
    const err = collegeLoadError(original, false, 'v22.14.0') as Error;
    expect(err).toBeInstanceOf(Error);
    expect(err.message).toContain('Node.js 22.18.0 or later');
    expect(err.message).toContain('v22.14.0');
    expect(err.message).toContain(original.message);
    expect(err.cause).toBe(original);
  });

  it('passes the error through unchanged when the resolve hook is installed', () => {
    const original = new Error('SyntaxError in a College module');
    expect(collegeLoadError(original, true, 'v22.20.0')).toBe(original);
  });

  it('passes an error that is not a load failure through unchanged, even without the hook', () => {
    // A syntax error or a missing export in a College module is a real bug, not a version problem.
    const syntax = new SyntaxError('Unexpected token');
    expect(collegeLoadError(syntax, false, 'v22.14.0')).toBe(syntax);
    const other = Object.assign(new Error('boom'), { code: 'ERR_SOMETHING_ELSE' });
    expect(collegeLoadError(other, false, 'v22.14.0')).toBe(other);
  });

  it('names the version when the hook is installed but Node.js cannot load .ts files (22.15 to 22.17)', () => {
    const ext = Object.assign(new Error('Unknown file extension ".ts"'), { code: 'ERR_UNKNOWN_FILE_EXTENSION' });
    const err = collegeLoadError(ext, true, 'v22.16.0') as Error;
    expect(err.message).toContain('Node.js 22.18.0 or later');
    expect(err.cause).toBe(ext);
    expect(collegeLoadError(ext, true, 'v22.18.0')).toBe(ext);
    expect(collegeLoadError(ext, true, 'v24.1.0')).toBe(ext);
  });
});

describe('college on a Node.js without module.registerHooks', () => {
  const prevRoot = process.env.GSD_SKILL_CREATOR_CONFIG_ROOT;
  let root: string | undefined;

  afterEach(() => {
    vi.doUnmock('node:module');
    vi.doUnmock('@clack/prompts');
    vi.resetModules();
    if (prevRoot === undefined) delete process.env.GSD_SKILL_CREATOR_CONFIG_ROOT;
    else process.env.GSD_SKILL_CREATOR_CONFIG_ROOT = prevRoot;
    if (root) rmSync(root, { recursive: true, force: true });
    root = undefined;
  });

  it('prints an error naming the minimum Node.js version when a College module cannot load', async () => {
    vi.resetModules();
    vi.doMock('node:module', async (importOriginal) => {
      const actual = await importOriginal<Record<string, unknown>>();
      // Node.js before 22.15 has no registerHooks export.
      return { ...actual, registerHooks: undefined };
    });
    const errors: string[] = [];
    vi.doMock('@clack/prompts', async (importOriginal) => {
      const actual = await importOriginal<typeof import('@clack/prompts')>();
      return { ...actual, log: { ...actual.log, error: (msg: string) => void errors.push(msg) } };
    });
    // A root with no .college/ tree: the College import fails as it does in
    // the built CLI when nothing maps its .js specifiers to .ts.
    root = mkdtempSync(join(tmpdir(), 'college-no-hooks-'));
    process.env.GSD_SKILL_CREATOR_CONFIG_ROOT = root;
    const { collegeCommand: run } = await import('./college.js');
    const code = await run(['list']);
    expect(code).toBe(1);
    expect(errors.join('\n')).toContain('Node.js 22.18.0 or later');
    expect(errors.join('\n')).toContain(process.version);
  });
});
