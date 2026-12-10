import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gatherLedgerInputs, gatherCommits } from '../gather.js';
import { gatherTraceEvents } from '../trace-events.js';

// Expected values come from the doc contracts of gatherLedgerInputs (every
// stream and tool trace; tool calls counted per trace; memory lines parsed as
// trace events, filtered by projectSlug; non-trace *.jsonl read as ledger
// signals) and gatherCommits (subject and touched files, newest first, merges
// excluded).

const T0 = Date.parse('2026-05-01T10:00:00Z');
const MIN = 60_000;
const SLUG = '-repo-proj';
const MEM = '/home/someone/.claude/projects/' + SLUG + '/memory/';
const OTHER = '/home/someone/.claude/projects/-other-proj/memory/';

function line(t: number, tool: string, field: 'file' | 'cmd', value: string): string {
  return JSON.stringify({ t: new Date(t).toISOString(), tool, [field]: value });
}

function withDir(fn: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), 'ledger-gather-'));
  try { fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}

function writeFixture(dir: string): void {
  writeFileSync(join(dir, '2026-05-01-s1.tool-trace.jsonl'), [
    line(T0, 'Read', 'file', MEM + 'a.md'),
    line(T0 + MIN, 'Write', 'file', MEM + 'b.md'),
    line(T0 + 2 * MIN, 'Read', 'file', OTHER + 'c.md'),
    line(T0 + 3 * MIN, 'Read', 'file', '/repo/src/parser.ts'),
    line(T0 + 4 * MIN, 'Bash', 'cmd', 'npm test'),
    JSON.stringify({ t: new Date(T0).toISOString(), note: 'not a tool call' }),
    'not json',
  ].join('\n') + '\n');
  writeFileSync(join(dir, '2026-05-02-s2.tool-trace.jsonl'), line(T0 + DAYMS, 'Edit', 'file', MEM + 'a.md') + '\n');
  writeFileSync(join(dir, '2026-05-01-s1.jsonl'), [
    JSON.stringify({ t: new Date(T0 + 5 * MIN).toISOString(), kind: 'win', label: 'parser shipped' }),
    JSON.stringify({ t: new Date(T0 + 6 * MIN).toISOString(), kind: 'correction', label: '' }),
  ].join('\n') + '\n');
  writeFileSync(join(dir, 'notes.txt'), line(T0, 'Read', 'file', MEM + 'z.md') + '\n');
}
const DAYMS = 86_400_000;

describe('gatherLedgerInputs', () => {
  it('reads trace events the same way gatherTraceEvents does, filtered by project slug', () => {
    withDir((dir) => {
      writeFixture(dir);
      const got = gatherLedgerInputs(dir, { projectSlug: SLUG });
      expect(got.traceEvents).toEqual(gatherTraceEvents(dir, { projectSlug: SLUG }));
      expect(got.traceEvents).toEqual([
        { sessionId: '2026-05-01-s1', t: T0, tool: 'Read', memoryFile: 'a.md' },
        { sessionId: '2026-05-01-s1', t: T0 + MIN, tool: 'Write', memoryFile: 'b.md' },
        { sessionId: '2026-05-02-s2', t: T0 + DAYMS, tool: 'Edit', memoryFile: 'a.md' },
      ]);
    });
  });

  it('admits other projects\' memory files only without a project slug', () => {
    withDir((dir) => {
      writeFixture(dir);
      const all = gatherLedgerInputs(dir);
      expect(all.traceEvents).toEqual(gatherTraceEvents(dir));
      expect(all.traceEvents.map((e) => e.memoryFile)).toEqual(['a.md', 'b.md', 'c.md', 'a.md']);
    });
  });

  it('counts every tool line per trace, memory or not, and nothing else', () => {
    withDir((dir) => {
      writeFixture(dir);
      const { toolCalls } = gatherLedgerInputs(dir, { projectSlug: SLUG });
      expect([...toolCalls.entries()].sort()).toEqual([['2026-05-01-s1', 5], ['2026-05-02-s2', 1]]);
    });
  });

  it('reads plain streams as ledger signals and ignores non-jsonl files', () => {
    withDir((dir) => {
      writeFixture(dir);
      const { ledgerSignals } = gatherLedgerInputs(dir, { projectSlug: SLUG });
      expect(ledgerSignals).toEqual([{ sessionId: '2026-05-01-s1', t: T0 + 5 * MIN, kind: 'win', label: 'parser shipped' }]);
    });
  });

  it('returns empty inputs for a missing directory and skips a directory named like a trace', () => {
    withDir((dir) => {
      const empty = gatherLedgerInputs(join(dir, 'missing'));
      expect(empty.ledgerSignals).toEqual([]);
      expect(empty.traceEvents).toEqual([]);
      expect(empty.toolCalls.size).toBe(0);
      mkdirSync(join(dir, 'x.tool-trace.jsonl'));
      expect(gatherLedgerInputs(dir).toolCalls.size).toBe(0);
    });
  });
});

describe('gatherCommits', () => {
  it('lists subject and files newest first, without merge commits', () => {
    withDir((root) => {
      let n = 0;
      const g = (...a: string[]) => {
        const d = '2026-05-' + String(10 + n++).padStart(2, '0') + 'T00:00:00Z';
        execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], {
          cwd: root, stdio: 'ignore', env: { ...globalThis.process.env, GIT_COMMITTER_DATE: d, GIT_AUTHOR_DATE: d },
        });
      };
      g('init', '-q', '-b', 'dev');
      writeFileSync(join(root, 'a.md'), 'a\n');
      g('add', 'a.md');
      g('commit', '-q', '-m', 'add a');
      g('switch', '-q', '-c', 'feature');
      mkdirSync(join(root, 'src'));
      writeFileSync(join(root, 'src', 'b.ts'), 'b\n');
      writeFileSync(join(root, 'b.md'), 'b\n');
      g('add', '.');
      g('commit', '-q', '-m', 'feat: add b');
      g('switch', '-q', 'dev');
      writeFileSync(join(root, 'c.md'), 'c\n');
      g('add', 'c.md');
      g('commit', '-q', '-m', 'add c');
      g('merge', '-q', '--no-ff', '-m', 'merge feature', 'feature');
      const commits = gatherCommits(root);
      expect(commits.map((c) => c.subject)).not.toContain('merge feature');
      expect(commits.map((c) => ({ subject: c.subject, files: [...c.files].sort() }))).toEqual([
        { subject: 'add c', files: ['c.md'] },
        { subject: 'feat: add b', files: ['b.md', 'src/b.ts'] },
        { subject: 'add a', files: ['a.md'] },
      ]);
      expect(gatherCommits(root, 1).map((c) => c.subject)).toEqual(['add c']);
    });
  });

  it('returns no commits outside a git repository', () => {
    withDir((dir) => { expect(gatherCommits(join(dir, 'missing'))).toEqual([]); });
  });
});
