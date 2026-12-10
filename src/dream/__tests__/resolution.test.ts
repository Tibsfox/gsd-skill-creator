import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  detectResolution,
  detectClaimResolution,
  seedAgeFromGit,
  extractPaths,
  pathExists,
  type RepoFacts,
  type SkillParity,
} from '../resolution.js';
import { gatherRepoFacts, skillParityMap, dirtyPaths } from '../repo-facts.js';
import type { IdeaEntry, IdeaSeed, SeedKind } from '../ideation.js';

const DAY = 86_400_000;
const NOW = Date.parse('2026-06-01T00:00:00Z');

function facts(over: Partial<RepoFacts> = {}): RepoFacts {
  return {
    tracked: new Set(['src/alpha/widget.ts', 'docs/guide.md', 'project-claude/skills/alpha-skill/SKILL.md', 'project-claude/skills/beta-skill/SKILL.md']),
    existing: new Set(['src/alpha/widget.ts', 'docs/guide.md', 'project-claude/skills/alpha-skill/SKILL.md', 'project-claude/skills/beta-skill/SKILL.md', 'src/beta/draft.ts']),
    opaqueDirs: ['.planning'],
    probed: new Set(),
    devSynced: true,
    devAhead: 0,
    skillParity: new Map<string, SkillParity>([['alpha-skill', 'in-sync'], ['beta-skill', 'in-sync']]),
    lastCommitMs: new Map([['docs/guide.md', NOW - 10 * DAY]]),
    ...over,
  };
}

function seed(text: string, kind: SeedKind = 'followup', source = '.planning/x/README.md'): IdeaSeed {
  return { kind, source, line: 3, text, ts: NOW - DAY };
}

function idea(seeds: IdeaSeed[]): IdeaEntry {
  return {
    id: 'idea-00000001', title: seeds[0].text, kinds: [...new Set(seeds.map((s) => s.kind))], seeds,
    support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'd1', timesSeen: 1,
  };
}

describe('extractPaths', () => {
  it('finds repo-relative paths and file names, skips absolute paths, URLs and bare words', () => {
    const p = extractPaths('Move src/alpha/widget.ts and guide.md; see /home/someone/secret.ts and https://example.com/a/b, plus 2611.17520 and and/or.');
    expect(p).toContain('src/alpha/widget.ts');
    expect(p).toContain('guide.md');
    expect(p.some((x) => x.includes('home'))).toBe(false);
    expect(p.some((x) => x.includes('example.com'))).toBe(false);
    expect(p).not.toContain('2611.17520');
    expect(p).not.toContain('and/or');
  });
});

describe('untracked claims', () => {
  it('is likely-done when the named file is tracked', () => {
    const r = detectClaimResolution('src/alpha/widget.ts is still untracked', facts());
    expect(r.status).toBe('likely-done');
    expect(r.check).toBe('untracked');
    expect(r.evidence).toContain('src/alpha/widget.ts');
  });
  it('is likely-open when the file exists but is not tracked', () => {
    expect(detectClaimResolution('src/beta/draft.ts is untracked', facts()).status).toBe('likely-open');
  });
  it('is unknown when existence cannot be decided (ignored tree, not probed)', () => {
    expect(detectClaimResolution('.planning/notes/plan.md is not committed', facts()).status).toBe('unknown');
  });
  it('checks named skill directories under project-claude/skills', () => {
    const t = 'Two skill directories under project-claude/skills/ (alpha-skill, beta-skill) are untracked';
    expect(detectClaimResolution(t, facts()).status).toBe('likely-done');
    const f = facts({ tracked: new Set(['project-claude/skills/alpha-skill/SKILL.md']) });
    expect(detectClaimResolution(t, f).status).toBe('likely-open');
  });
  it('is unknown when the claim names nothing', () => {
    expect(detectClaimResolution('Some files are untracked', facts()).status).toBe('unknown');
  });
});

describe('push claims', () => {
  it('is likely-done when dev equals origin/dev', () => {
    const r = detectClaimResolution('Push dev (4 commits from this campaign).', facts());
    expect(r).toEqual({ status: 'likely-done', check: 'push', evidence: 'dev equals origin/dev' });
  });
  it('is likely-open when dev differs, with the ahead count', () => {
    const r = detectClaimResolution('dev is 10 commits ahead of origin/dev; nothing pushed', facts({ devSynced: false, devAhead: 3 }));
    expect(r.status).toBe('likely-open');
    expect(r.evidence).toContain('3 commits ahead');
  });
  it('is unknown without a remote ref', () => {
    expect(detectClaimResolution('Push dev', facts({ devSynced: null })).status).toBe('unknown');
  });
});

describe('deploy and install-parity claims', () => {
  it('install-parity red is contradicted when every skill is in sync', () => {
    expect(detectClaimResolution('install-parity red until the 7 refined skills are deployed', facts()).status).toBe('likely-done');
  });
  it('install-parity red stays open when a skill drifts', () => {
    const f = facts({ skillParity: new Map<string, SkillParity>([['alpha-skill', 'in-sync'], ['beta-skill', 'drift']]) });
    const r = detectClaimResolution('install-parity red', f);
    expect(r.status).toBe('likely-open');
    expect(r.evidence).toContain('beta-skill (drift)');
  });
  it('named skills decide by their own parity', () => {
    expect(detectClaimResolution('Deploy alpha-skill and beta-skill', facts()).status).toBe('likely-done');
    const f = facts({ skillParity: new Map<string, SkillParity>([['alpha-skill', 'in-sync'], ['beta-skill', 'not-deployed']]) });
    expect(detectClaimResolution('Deploy alpha-skill and beta-skill', f).status).toBe('likely-open');
  });
  it('an unnamed deploy claim with unrelated drift is unknown, not open', () => {
    const f = facts({ skillParity: new Map<string, SkillParity>([['alpha-skill', 'in-sync'], ['beta-skill', 'drift']]) });
    expect(detectClaimResolution('Redeploy the 3 skills', f).status).toBe('unknown');
  });
  it('a past-tense report of a deploy is not a deploy claim', () => {
    expect(detectClaimResolution('Deployed all 8 skills with install.cjs, deployed copies byte-identical', facts()).status).toBe('unknown');
  });
  it('is unknown without parity facts', () => {
    expect(detectClaimResolution('install-parity red', facts({ skillParity: new Map() })).status).toBe('unknown');
  });
});

describe('missing claims', () => {
  it('is likely-done when the named file now exists', () => {
    expect(detectClaimResolution('docs/guide.md is missing', facts()).status).toBe('likely-done');
  });
  it('is likely-open when the file is absent from a fully listed tree', () => {
    expect(detectClaimResolution('docs/other.md is missing', facts()).status).toBe('likely-open');
  });
  it('uses probes for ignored trees', () => {
    const f = facts({ probed: new Set(['.planning/plan.md']) });
    expect(detectClaimResolution('.planning/plan.md does not exist', f).status).toBe('likely-open');
    expect(detectClaimResolution('.planning/plan.md does not exist', facts()).status).toBe('unknown');
    const g = facts({ probed: new Set(['.planning/plan.md']), existing: new Set(['.planning/plan.md']) });
    expect(detectClaimResolution('.planning/plan.md does not exist', g).status).toBe('likely-done');
  });
  it('a skill named as missing is done when source and deployed copies exist', () => {
    expect(detectClaimResolution('skill alpha-skill missing', facts()).status).toBe('likely-done');
    const f = facts({ skillParity: new Map<string, SkillParity>([['alpha-skill', 'not-deployed']]) });
    expect(detectClaimResolution('skill alpha-skill missing', f).status).toBe('likely-open');
  });
});

describe('claims with no deterministic check', () => {
  it('stays unknown', () => {
    expect(detectClaimResolution('The paper bodies were not read; claims are checked against abstracts only.', facts()).status).toBe('unknown');
    expect(detectClaimResolution('Republish the 3 skills to the public repository if wanted.', facts()).status).toBe('unknown');
  });
  it('never flags a claim that says it is already resolved', () => {
    expect(detectClaimResolution('src/beta/draft.ts is already committed, was untracked', facts()).status).toBe('unknown');
  });
});

describe('detectResolution over an idea', () => {
  it('skips non-follow-up kinds', () => {
    const r = detectResolution(idea([seed('docs/guide.md is missing', 'paper')]), facts());
    expect(r.status).toBe('unknown');
    expect(r.check).toBe('not-applicable');
  });
  it('checks memory-thread and code-note seeds too', () => {
    expect(detectResolution(idea([seed('Push dev', 'memory-thread', 'MEMORY.md')]), facts()).status).toBe('likely-done');
    expect(detectResolution(idea([seed('Push dev', 'code-note', 'src/alpha/NOTES.md')]), facts()).status).toBe('likely-done');
  });
  it('is open when any seed is open', () => {
    const r = detectResolution(idea([seed('Push dev'), seed('src/beta/draft.ts is untracked')]), facts());
    expect(r.status).toBe('likely-open');
  });
  it('is done only when every seed is done', () => {
    expect(detectResolution(idea([seed('Push dev'), seed('docs/guide.md is missing')]), facts()).status).toBe('likely-done');
    expect(detectResolution(idea([seed('Push dev'), seed('Some prose with no fact behind it at all')]), facts()).status).toBe('unknown');
  });
  it('never puts an absolute home path in evidence', () => {
    const r = detectResolution(idea([seed('/home/someone/repo/src/x.ts is untracked')]), facts());
    expect(r).toEqual({ status: 'unknown', check: 'untracked', evidence: 'claim names no path' });
  });
  it('keeps only the relative path when a claim also names an absolute one', () => {
    const r = detectResolution(idea([seed('/home/someone/repo/src/x.ts and src/beta/draft.ts are untracked')]), facts());
    expect(r).toEqual({ status: 'likely-open', check: 'untracked', evidence: 'exists but untracked: src/beta/draft.ts' });
  });
});

describe('pathExists', () => {
  it('treats a directory as existing when a file under it exists', () => {
    expect(pathExists('src/alpha/', facts())).toBe(true);
    expect(pathExists('src/gamma', facts())).toBe(false);
    expect(pathExists('.planning/a.md', facts())).toBe(null);
  });
});

describe('seedAgeFromGit', () => {
  it('ages from the last commit touching the source', () => {
    expect(seedAgeFromGit('docs/guide.md', facts(), NOW)).toBe(10);
    expect(seedAgeFromGit('./docs/guide.md', facts(), NOW)).toBe(10);
  });
  it('is null for a source with no commit', () => {
    expect(seedAgeFromGit('.planning/x/README.md', facts(), NOW)).toBe(null);
  });
});

describe('repo-facts gathering', () => {
  it('compares source and deployed skills byte for byte', () => {
    const root = mkdtempSync(join(tmpdir(), 'dream-parity-'));
    try {
      const put = (p: string, s: string) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), s); };
      put('project-claude/skills/same/SKILL.md', 'a');
      put('.claude/skills/same/SKILL.md', 'a');
      put('project-claude/skills/diff/SKILL.md', 'a');
      put('.claude/skills/diff/SKILL.md', 'b');
      put('project-claude/skills/src-only/SKILL.md', 'a');
      put('.claude/skills/dep-only/SKILL.md', 'a');
      const m = skillParityMap(root);
      expect(Object.fromEntries(m)).toEqual({ same: 'in-sync', diff: 'drift', 'src-only': 'not-deployed', 'dep-only': 'deployed-only' });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('reads tracked files, untracked files, probes and last-commit times from a real repo', () => {
    const root = mkdtempSync(join(tmpdir(), 'dream-facts-'));
    const g = (...a: string[]) => execFileSync('git', a, { cwd: root, stdio: 'ignore' });
    try {
      g('init', '-q', '-b', 'dev');
      writeFileSync(join(root, '.gitignore'), 'private/\n');
      mkdirSync(join(root, 'docs'));
      writeFileSync(join(root, 'docs', 'guide.md'), '# guide\n');
      g('add', '.gitignore', 'docs/guide.md');
      execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'init'], {
        cwd: root, stdio: 'ignore', env: { ...globalThis.process.env, GIT_COMMITTER_DATE: '2026-05-22T00:00:00Z', GIT_AUTHOR_DATE: '2026-05-22T00:00:00Z' },
      });
      writeFileSync(join(root, 'draft.ts'), 'x');
      mkdirSync(join(root, 'private'));
      writeFileSync(join(root, 'private', 'plan.md'), 'x');
      const f = gatherRepoFacts(root, { probePaths: ['private/plan.md', 'private/gone.md', '/etc/passwd'], sources: ['docs/guide.md', 'draft.ts'] });
      expect(f.tracked.has('docs/guide.md')).toBe(true);
      expect(f.tracked.has('draft.ts')).toBe(false);
      expect(f.existing.has('draft.ts')).toBe(true);
      expect(f.opaqueDirs).toContain('private');
      expect(pathExists('private/plan.md', f)).toBe(true);
      expect(pathExists('private/gone.md', f)).toBe(false);
      expect(f.probed?.has('/etc/passwd')).toBe(false);
      expect(f.devSynced).toBe(null);
      expect(f.lastCommitMs.get('docs/guide.md')).toBe(Date.parse('2026-05-22T00:00:00Z'));
      expect(f.lastCommitMs.has('draft.ts')).toBe(false);
      expect(seedAgeFromGit('docs/guide.md', f, NOW)).toBe(10);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('uncommitted claims need the working-tree fact', () => {
  it('a tracked file with uncommitted changes is not done', () => {
    // No dirty set: the working tree state is unknown.
    expect(detectClaimResolution('src/alpha/widget.ts has uncommitted changes', facts()).status).toBe('unknown');
    const dirty = facts({ dirty: new Set(['src/alpha/widget.ts']) });
    expect(detectClaimResolution('uncommitted edits to src/alpha/widget.ts', dirty).status).toBe('likely-open');
    expect(detectClaimResolution('src/alpha/widget.ts has uncommitted changes', dirty).status).toBe('likely-open');
  });
  it('is likely-done only when the path is tracked and clean', () => {
    const r = detectClaimResolution('src/alpha/widget.ts has uncommitted changes', facts({ dirty: new Set(['docs/guide.md']) }));
    expect(r).toEqual({ status: 'likely-done', check: 'uncommitted', evidence: 'tracked and clean: src/alpha/widget.ts' });
  });
  it('an untracked file named as uncommitted is open', () => {
    expect(detectClaimResolution('src/beta/draft.ts is not committed', facts({ dirty: new Set() })).status).toBe('likely-open');
  });
  it('a dirty file under a named directory counts', () => {
    expect(detectClaimResolution('uncommitted work in src/alpha/', facts({ dirty: new Set(['src/alpha/widget.ts']) })).status).toBe('likely-open');
  });
  it('untracked vocabulary still decides by tracked-ness alone', () => {
    expect(detectClaimResolution('src/alpha/widget.ts was never committed', facts({ dirty: new Set(['src/alpha/widget.ts']) })).status).toBe('likely-done');
  });
});

describe('missing claims about content inside an existing file', () => {
  it('is unknown when the named path is not the missing thing', () => {
    expect(detectClaimResolution('docs/guide.md is missing the install section', facts()).status).toBe('unknown');
    expect(detectClaimResolution('Tests for src/alpha/widget.ts are missing', facts()).status).toBe('unknown');
    expect(detectClaimResolution('alpha-skill is missing a triggering fixture', facts()).status).toBe('unknown');
    expect(detectClaimResolution('missing the v2 entry in docs/guide.md', facts()).status).toBe('unknown');
  });
  it('still decides when the path is the object of missing', () => {
    expect(detectClaimResolution('missing: docs/guide.md', facts()).status).toBe('likely-done');
    expect(detectClaimResolution('docs/guide.md not created yet', facts()).status).toBe('unknown');
    expect(detectClaimResolution('docs/guide.md not created', facts()).status).toBe('likely-done');
    expect(detectClaimResolution('missing docs/other.md', facts()).status).toBe('likely-open');
  });
  it('is never done when one named path is not the missing thing', () => {
    // src/alpha/widget.ts is not the subject of 'is missing'.
    expect(detectClaimResolution('docs/guide.md is missing; see src/alpha/widget.ts', facts()).status).toBe('unknown');
  });
});

describe('push and deploy claims about another branch or repository', () => {
  it('a push claim about main is not answered by dev', () => {
    const r = detectClaimResolution('main is not pushed yet (2 commits)', facts());
    expect(r.status).toBe('unknown');
    expect(detectClaimResolution('origin/main is behind; push the commits', facts()).status).toBe('unknown');
  });
  it('a push claim about another repository is unknown', () => {
    expect(detectClaimResolution('Tibsfox/skills has unpushed commits', facts()).status).toBe('unknown');
  });
  it('a push claim naming dev or origin/dev is still checked', () => {
    expect(detectClaimResolution('dev is ahead of origin/dev', facts()).status).toBe('likely-done');
    expect(detectClaimResolution('the dev branch is not pushed', facts({ devSynced: false, devAhead: 2 })).status).toBe('likely-open');
  });
  it('compares the branch the facts were gathered for', () => {
    const r = detectClaimResolution('main is not pushed yet', facts({ branch: 'main' }));
    expect(r).toEqual({ status: 'likely-done', check: 'push', evidence: 'main equals origin/main' });
  });
  it('a deploy to another repository or a publish is not answered by local parity', () => {
    expect(detectClaimResolution('deploy the 3 December skills to Tibsfox/skills', facts()).status).toBe('unknown');
    expect(detectClaimResolution('Deploy alpha-skill and publish it', facts()).status).toBe('unknown');
  });
});

describe('a claim that makes several claims at once', () => {
  it('is open when any part is open', () => {
    const drift = facts({ skillParity: new Map<string, SkillParity>([['alpha-skill', 'in-sync'], ['beta-skill', 'drift']]) });
    expect(detectClaimResolution('Push dev, then deploy beta-skill', drift).status).toBe('likely-open');
    expect(detectClaimResolution('beta-skill is not deployed; push dev', drift).status).toBe('likely-open');
    expect(detectClaimResolution('Commit src/beta/draft.ts and push dev', facts()).status).toBe('likely-open');
  });
  it('is unknown when one part is undecided', () => {
    expect(detectClaimResolution('alpha-skill deploy decision pending; its triggering test is missing', facts()).status).toBe('unknown');
  });
  // A claim with one checkable clause and one clause no rule covers is not
  // judged on the checkable clause alone: the claim is split into clauses
  // (';', ', then', ' and ' before a verb, ' also ', sentence ends) and a
  // clause no rule matches counts as an unknown part when combining.
  for (const claim of [
    'Push dev, then open the PR on GitHub',
    'Deploy alpha-skill and update the README section',
    'src/alpha/widget.ts is missing; also wire it into the CLI',
    'Commit src/alpha/widget.ts, then add tests for the parser',
  ]) {
    it('is unknown when one part has no deterministic check: ' + claim, () => {
      const r = detectClaimResolution(claim, facts({ dirty: new Set() }));
      expect(r.status).toBe('unknown');
      expect(r.evidence).toContain('(other claims look done)');
    });
  }

  it('does not split a list of nouns joined by and', () => {
    expect(detectClaimResolution('Deploy alpha-skill and beta-skill', facts()).status).toBe('likely-done');
    expect(detectClaimResolution('src/alpha/widget.ts and docs/guide.md are untracked', facts()).status).toBe('likely-done');
  });
  it('a condition on the claim is an undecided part', () => {
    const r = detectClaimResolution('Push dev to origin once the parser notes land', facts());
    expect(r.status).toBe('unknown');
    expect(r.evidence).toContain('(other claims look done)');
    expect(detectClaimResolution('install-parity red until the 7 refined skills are deployed', facts()).status).toBe('likely-done');
  });
  it('a sentence with no checkable clause stays unknown', () => {
    expect(detectClaimResolution('Push dev. Then write the release notes.', facts()).status).toBe('unknown');
  });
  it('reads branch context from the whole claim', () => {
    expect(detectClaimResolution('origin/main is behind; push the commits', facts()).check).toBe('push');
  });

  it('is done only when every part is done', () => {
    const r = detectClaimResolution('Push dev, then deploy alpha-skill', facts());
    expect(r.status).toBe('likely-done');
    expect(r.check).toBe('push+deploy');
  });
});

describe('dirtyPaths', () => {
  it('parses porcelain -z output, rename sources included', () => {
    expect(dirtyPaths(null)).toBe(null);
    const out = ' M src/a.ts\0M  b.md\0R  new.ts\0old.ts\0?? u.ts\0';
    expect([...(dirtyPaths(out) ?? [])].sort()).toEqual(['b.md', 'new.ts', 'old.ts', 'src/a.ts']);
  });
});

describe('repo-facts against a real remote', () => {
  it('reports dev equal to origin/dev, then one commit ahead, and dirty files', () => {
    const base = mkdtempSync(join(tmpdir(), 'dream-remote-'));
    const root = join(base, 'work');
    const bare = join(base, 'origin.git');
    const env = { ...globalThis.process.env, GIT_COMMITTER_DATE: '2026-05-22T00:00:00Z', GIT_AUTHOR_DATE: '2026-05-22T00:00:00Z' };
    const g = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...a], { cwd: root, stdio: 'ignore', env });
    try {
      mkdirSync(root);
      execFileSync('git', ['init', '-q', '--bare', bare], { stdio: 'ignore' });
      g('init', '-q', '-b', 'dev');
      writeFileSync(join(root, 'a.md'), 'a\n');
      g('add', 'a.md');
      g('commit', '-q', '-m', 'one');
      g('remote', 'add', 'origin', bare);
      g('push', '-q', 'origin', 'dev');
      g('fetch', '-q', 'origin');
      let f = gatherRepoFacts(root);
      expect(f.devSynced).toBe(true);
      expect(f.devAhead).toBe(0);
      expect(f.branch).toBe('dev');
      expect(f.dirty && [...f.dirty]).toEqual([]);
      writeFileSync(join(root, 'a.md'), 'b\n');
      g('commit', '-q', '-am', 'two');
      writeFileSync(join(root, 'a.md'), 'c\n');
      f = gatherRepoFacts(root);
      expect(f.devSynced).toBe(false);
      expect(f.devAhead).toBe(1);
      expect(f.dirty && [...f.dirty]).toEqual(['a.md']);
      expect(detectClaimResolution('Push dev', f).status).toBe('likely-open');
      expect(detectClaimResolution('a.md has uncommitted changes', f).status).toBe('likely-open');
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
