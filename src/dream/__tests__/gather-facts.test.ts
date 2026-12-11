import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gatherVerifierFacts, gatherTraceDays } from '../gather.js';
import { gatherIndexDriftFacts } from '../repo-facts.js';
import { parseMemoryDoc, parseMemoryIndex } from '../memory-docs.js';

// Expected values come from the gatherers' privacy contracts: withheld
// memories (ids matched by base name, so memory/x.md withholds x.md) are never
// re-read for verifiedBy and their cited shas never reach git; withheld
// MEMORY.md lines never reach git or stat; the named (dream) sessions are
// skipped when trace days are counted.

const NOW = Date.parse('2026-06-01T00:00:00Z');

function git(dir: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

function withRepo(fn: (repo: string, mem: string, shas: string[]) => void): void {
  const root = mkdtempSync(join(tmpdir(), 'gather-facts-'));
  try {
    const repo = join(root, 'repo');
    const mem = join(root, 'memory');
    mkdirSync(repo);
    mkdirSync(mem);
    git(repo, 'init', '-q');
    git(repo, 'config', 'user.email', 'test@example.invalid');
    git(repo, 'config', 'user.name', 'test');
    git(repo, 'config', 'commit.gpgsign', 'false');
    // The gatherers read a hex token as a sha only when it has a digit and a
    // letter, and about one short sha in forty has no letter. The commit is
    // amended until its sha qualifies, so the test does not depend on the
    // commit time.
    const citable = (s: string) => /\d/.test(s) && /[a-f]/.test(s);
    const shas: string[] = [];
    for (const n of ['one', 'two']) {
      writeFileSync(join(repo, n + '.txt'), n + '\n');
      git(repo, 'add', n + '.txt');
      git(repo, 'commit', '-q', '--no-verify', '-m', 'add ' + n);
      let sha = git(repo, 'rev-parse', '--short=8', 'HEAD');
      for (let i = 1; !citable(sha) && i <= 50; i++) {
        git(repo, 'commit', '-q', '--no-verify', '--amend', '-m', 'add ' + n + ' ' + i);
        sha = git(repo, 'rev-parse', '--short=8', 'HEAD');
      }
      expect(citable(sha)).toBe(true);
      shas.push(sha);
    }
    fn(repo, mem, shas);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function memDoc(mem: string, id: string, frontExtra: string, body: string) {
  const raw = '---\nname: ' + id.replace(/\.md$/, '') + '\ndescription: "a rule"\ntype: feedback\n' + frontExtra + '---\n\n' + body + '\n';
  writeFileSync(join(mem, id), raw);
  return parseMemoryDoc(id, raw, NOW);
}

describe('gatherVerifierFacts', () => {
  it('never re-reads or resolves a memory withheld through a directory-prefixed id', () => {
    withRepo((repo, mem, [shaA, shaB]) => {
      const shown = memDoc(mem, 'feedback_shown.md', 'verifiedBy: tools/check.mjs\n', 'Fixed in commit ' + shaA + '.');
      const hidden = memDoc(mem, 'feedback_dirroute.md', 'verifiedBy: tools/hidden-check.mjs\n', 'Fixed in commit ' + shaB + '.');
      expect(hidden.withheld).toBe(false);
      const facts = gatherVerifierFacts(repo, mem, [shown, hidden], new Set(['memory/feedback_dirroute.md']));
      expect(facts.verifiedBy?.get('feedback_shown.md')).toEqual(['tools/check.mjs']);
      expect(facts.verifiedBy?.has('feedback_dirroute.md')).toBe(false);
      expect(facts.shaExists?.(shaA)).toBe(true);
      // shaB is a real commit, so true here would mean the withheld body reached git.
      expect(facts.shaExists?.(shaB)).toBe(false);
    });
  });

  it('control: the same memory is read when not withheld', () => {
    withRepo((repo, mem, [, shaB]) => {
      const d = memDoc(mem, 'feedback_dirroute.md', 'verifiedBy: tools/hidden-check.mjs\n', 'Fixed in commit ' + shaB + '.');
      const facts = gatherVerifierFacts(repo, mem, [d], new Set());
      expect(facts.verifiedBy?.get('feedback_dirroute.md')).toEqual(['tools/hidden-check.mjs']);
      expect(facts.shaExists?.(shaB)).toBe(true);
    });
  });
});

describe('gatherTraceDays', () => {
  it('skips the current (dream) session and counts the others', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gather-days-'));
    try {
      writeFileSync(join(dir, 'current.tool-trace.jsonl'), JSON.stringify({ t: '2026-01-01T10:00:00Z', tool: 'Read' }) + '\n');
      writeFileSync(join(dir, '2026-02-02-s1.tool-trace.jsonl'), JSON.stringify({ t: '2026-02-02T10:00:00Z', tool: 'Read' }) + '\n');
      writeFileSync(join(dir, '2026-03-03-s2.jsonl'), JSON.stringify({ t: '2026-03-03T10:00:00Z', kind: 'win' }) + '\n');
      expect(gatherTraceDays(dir)).toEqual(['2026-02-02']);
      expect(gatherTraceDays(dir, new Set(['2026-02-02-s1']))).toEqual(['2026-01-01']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('gatherIndexDriftFacts', () => {
  it('resolves shas on visible index lines only', () => {
    withRepo((repo, _mem, [shaA, shaB]) => {
      const indexRaw = '# Memory\n\n- [Shown](project_shown.md) — shipped at commit \x60' + shaA + '\x60\n- [Hidden](memory/project_hidden.md) — shipped at commit \x60' + shaB + '\x60\n';
      const index = parseMemoryIndex(indexRaw);
      const docs = [
        parseMemoryDoc('project_shown.md', '---\nname: shown\ntype: project\n---\nx\n', NOW),
        parseMemoryDoc('project_hidden.md', '---\nname: hidden\ntype: project\n---\nx\n', NOW),
      ];
      const open = gatherIndexDriftFacts(repo, { index, indexRaw, docs }, new Set());
      expect(open?.shaExists(shaA)).toBe(true);
      expect(open?.shaExists(shaB)).toBe(true);
      const facts = gatherIndexDriftFacts(repo, { index, indexRaw, docs }, new Set(['memory/project_hidden.md']));
      expect(facts?.shaExists(shaA)).toBe(true);
      // Never resolved, so not judged.
      expect(facts?.shaExists(shaB)).toBeNull();
    });
  });
});
