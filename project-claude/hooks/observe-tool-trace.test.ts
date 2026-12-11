import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const HOOK = join(__dirname, 'observe-tool-trace.cjs');

let dir: string;
let sessions: string;
let trace: string;

function run(payload: Record<string, unknown>, opts: { cwd?: string; projectDir?: string | null } = {}) {
  const env: Record<string, string | undefined> = { ...process.env };
  if (opts.projectDir === null) delete env.CLAUDE_PROJECT_DIR;
  else env.CLAUDE_PROJECT_DIR = opts.projectDir ?? dir;
  return spawnSync(process.execPath, [HOOK], { input: JSON.stringify(payload), env, cwd: opts.cwd ?? dir, encoding: 'utf8', timeout: 10000 });
}
const lines = () => (existsSync(trace) ? readFileSync(trace, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const bash = (command: string) => ({ tool_name: 'Bash', tool_input: { command }, tool_response: {} });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'trace-hook-'));
  sessions = join(dir, '.planning', 'sessions');
  trace = join(sessions, 'current.tool-trace.jsonl');
  mkdirSync(sessions, { recursive: true });
  mkdirSync(join(dir, 'src', 'deep'), { recursive: true });
  writeFileSync(join(sessions, 'current.meta.json'), '{}');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('observe-tool-trace hook', () => {
  it('passes a syntax check', () => {
    expect(spawnSync(process.execPath, ['--check', HOOK]).status).toBe(0);
  });
  it('records one line per call: the file of a read, the command of a shell call', () => {
    expect(run({ tool_name: 'Read', tool_input: { file_path: '/x/a.md' } }).status).toBe(0);
    run(bash('ls -la'));
    const got = lines();
    expect(got.map((l) => l.tool)).toEqual(['Read', 'Bash']);
    expect(got[0].file).toBe('/x/a.md');
    expect(got[1].cmd).toBe('ls -la');
  });
  it('keeps the first 200 characters of a command', () => {
    run(bash('a'.repeat(450)));
    expect(lines()[0].cmd).toBe('a'.repeat(200));
  });
  it('records a call made from a subdirectory of the project', () => {
    run(bash('echo from-sub'), { cwd: join(dir, 'src', 'deep') });
    expect(lines().map((l) => l.cmd)).toEqual(['echo from-sub']);
    expect(existsSync(join(dir, 'src', 'deep', '.planning'))).toBe(false);
  });
  it('falls back to the working directory when no project directory is given', () => {
    run(bash('echo no-env'), { projectDir: null });
    expect(lines().map((l) => l.cmd)).toEqual(['echo no-env']);
  });
  it('writes a bounded string and exits 0 when a field is not a string', () => {
    const r = run({ tool_name: 'Bash', tool_input: { command: 12345 }, tool_response: 'not an object' });
    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
    expect(lines().map((l) => l.cmd)).toEqual(['12345']);
    run({ tool_name: 'Grep', tool_input: { pattern: 'p'.repeat(5000) } });
    expect(lines()[1].pattern.length).toBe(1000);
    expect(run({ tool_name: 'Read', tool_input: 'oops' }).status).toBe(0);
    expect(lines()[2]).toMatchObject({ tool: 'Read', file: null });
  });
  it('records nothing when no observation session is active', () => {
    rmSync(join(sessions, 'current.meta.json'));
    run(bash('echo quiet'));
    expect(lines()).toEqual([]);
  });
});
