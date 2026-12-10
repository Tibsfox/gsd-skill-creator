import { describe, it, expect } from 'vitest';
import { driftCandidates, analyzeIndexDrift, indexDriftFindings, extractLocators, topicHasVersion, topicHasSha, cleanPath, phaseIndexDrift, type IndexDriftFacts } from '../index-drift.js';
import { parseMemoryIndex } from '../memory-docs.js';
import type { MemoryDoc } from '../types.js';

const doc = (id: string, body: string, over: Partial<MemoryDoc> = {}): MemoryDoc => ({
  id, name: id.replace(/\.md$/, ''), description: '', type: 'project', modifiedMs: 0, body, links: [], withheld: false, missingFields: [], ...over,
});

const DEV = 'aaaaaaa1111111111111111111111111111111111'.slice(0, 40);
const OFF = 'bbbbbbb2222222222222222222222222222222222'.slice(0, 40);
const TAGGED = 'ccccccc3333333333333333333333333333333333'.slice(0, 40);
const KNOWN = new Map([[DEV.slice(0, 7), DEV], [OFF.slice(0, 7), OFF], [TAGGED.slice(0, 7), TAGGED]]);

function facts(over: Partial<IndexDriftFacts> = {}): IndexDriftFacts {
  const full = (s: string) => KNOWN.get(s.slice(0, 7));
  return {
    shaExists: (s) => full(s) !== undefined && full(s)!.startsWith(s),
    shaOnDev: (s) => (full(s) === undefined ? null : full(s) !== OFF),
    tags: new Set(['v1.49.10', 'v1.49.11']),
    tagSha: new Map([['v1.49.10', TAGGED], ['v1.49.11', DEV]]),
    pathExists: (p) => ['src/dream', 'src/dream/types.ts', 'docs/a.md'].includes(p),
    ignoredDirs: ['.planning'],
    probed: new Set(['.planning/probed.md']),
    ...over,
  };
}

function run(raw: string, docs: MemoryDoc[], withheld: ReadonlySet<string> = new Set(), f = facts()) {
  return analyzeIndexDrift(parseMemoryIndex(raw), raw, docs, f, withheld);
}

describe('extractLocators', () => {
  it('takes hex tokens with a digit and a letter, 7-40 chars, lower-cased', () => {
    const l = extractLocators('commits ABCDEF1 and 1234567 and abcdefa and abc12 and ' + DEV);
    expect(l.shas).toEqual(['abcdef1', DEV]);
  });
  it('skips hex after arxiv/cert/md5 words', () => {
    expect(extractLocators('arxiv 2611a17 cert 12ab34cd md5 ab12cd34ef').shas).toEqual([]);
  });
  it('reads full versions only', () => {
    expect(extractLocators('SHIPPED v1.49.1137, v987, v1.50 and v1.49.1136.').versions).toEqual(['v1.49.1137', 'v1.49.1136']);
  });
  it('binds a tag claim to the nearest preceding version', () => {
    const l = extractLocators('v1.49.9 then SHIPPED v1.49.10 — tag on \x60' + TAGGED.slice(0, 9) + '\x60; v1.49.11 tag ' + DEV.slice(0, 8));
    expect(l.tagClaims).toEqual([{ tag: 'v1.49.10', sha: TAGGED.slice(0, 9) }, { tag: 'v1.49.11', sha: DEV.slice(0, 8) }]);
  });
  it('marks shas in a clause naming another repo as foreign', () => {
    const l = extractLocators('tag on \x60' + DEV.slice(0, 9) + '\x60; Other/skills \x60abc1234\x60; published \x60def5678\x60');
    expect(l.foreignShas).toEqual(['abc1234']);
    expect(l.namesForeignRepo).toBe(true);
  });
  it('keeps repo-rooted paths, including command arguments, and drops prose and placeholders', () => {
    const l = extractLocators('run \x60node tools/x.mjs start\x60, see src/dream/types.ts:12, \x60api/tests/mod.rs\x60, gsd/gsd-orchestrator, 122/122, TMPDIR=/tmp, docs/NNN.md, \x60/abs/path.ts\x60, src/../x.ts, tools/+scripts/');
    expect(l.paths).toEqual(['tools/x.mjs', 'src/dream/types.ts']);
  });
  it('cleanPath strips trailing slash and punctuation', () => {
    expect(cleanPath('\x60src/dream/\x60.')).toBe('src/dream');
  });
});

describe('topic matching', () => {
  it('matches a version in full, without v, or in the short patch form, never a longer number', () => {
    expect(topicHasVersion('shipped v1.49.1043', 'v1.49.1043')).toBe(true);
    expect(topicHasVersion('release 1.49.1043', 'v1.49.1043')).toBe(true);
    expect(topicHasVersion('since v1043 the gate', 'v1.49.1043')).toBe(true);
    expect(topicHasVersion('v1.49.10430', 'v1.49.1043')).toBe(false);
    expect(topicHasVersion('v1042 and v1037', 'v1.49.1043')).toBe(false);
  });
  it('matches a sha by its 7-char prefix', () => {
    expect(topicHasSha('commit ' + DEV.slice(0, 7), DEV)).toBe(true);
    expect(topicHasSha('commit x' + DEV.slice(1, 8), DEV)).toBe(false);
  });
});

describe('indexDriftFindings', () => {
  const topic = doc('project_a.md', 'Shipped v1.49.10, tag on ' + TAGGED.slice(0, 9) + '. Work ' + DEV.slice(0, 9) + '.');
  it('is silent when every locator holds and the topic agrees', () => {
    const raw = '- [A](project_a.md) — SHIPPED v1.49.10, tag on \x60' + TAGGED.slice(0, 9) + '\x60, work \x60' + DEV.slice(0, 9) + '\x60, see \x60src/dream/types.ts\x60';
    const r = run(raw, [topic]);
    expect(r.findings).toEqual([]);
    expect(r.stats.tagClaims).toBe(1);
    expect(r.stats.linesWithLocators).toBe(1);
  });
  it('reports a dead sha, an off-dev sha, a tag mismatch, a missing tag and a missing path', () => {
    const raw = [
      '- dead \x60fedcba9\x60',
      '- rebased \x60' + OFF.slice(0, 9) + '\x60',
      '- SHIPPED v1.49.11 — tag on \x60' + TAGGED.slice(0, 9) + '\x60',
      '- SHIPPED v1.49.99 — tag on \x60' + DEV.slice(0, 9) + '\x60',
      '- old path \x60www/gone/server.mjs\x60',
    ].join('\n');
    const r = run(raw, []);
    expect(r.stats.byKind).toEqual({ 'dead-sha': 1, 'sha-off-dev': 1, 'tag-mismatch': 2, 'missing-path': 1, 'topic-drift': 0 });
    expect(r.findings.every((f) => f.severity === 'review' || f.severity === 'info')).toBe(true);
    expect(r.findings.map((f) => f.evidence[0])).toEqual(['MEMORY.md:3', 'MEMORY.md:4', 'MEMORY.md:1', 'MEMORY.md:2', 'MEMORY.md:5']);
  });
  it('flags versions and shas the topic lacks, attaching the topic id', () => {
    const raw = '- [A](project_a.md) — SHIPPED v1.49.11, work \x60' + DEV.slice(0, 9) + '\x60';
    const r = run(raw, [doc('project_a.md', 'nothing here')]);
    const drift = r.findings.filter((f) => f.title.includes('topic file lacks'));
    expect(drift).toHaveLength(1);
    expect(drift[0].detail).toContain(DEV.slice(0, 9));
    expect(drift[0].detail).toContain('v1.49.11');
    expect(drift[0].memoryIds).toEqual(['project_a.md']);
  });
  it('on a multi-link line flags a token only when every linked topic lacks it', () => {
    const raw = '- [A](project_a.md) / [B](project_b.md) — v1.49.11';
    expect(run(raw, [doc('project_a.md', 'no'), doc('project_b.md', 'v1.49.11')]).stats.byKind['topic-drift']).toBe(0);
    expect(run(raw, [doc('project_a.md', 'no'), doc('project_b.md', 'no')]).stats.byKind['topic-drift']).toBe(1);
  });
  it('does not report unresolved shas on a line naming another repo, but still checks the local tag claim', () => {
    const raw = '- SHIPPED v1.49.11 — tag on \x60' + TAGGED.slice(0, 9) + '\x60; Other/skills \x60abc1234\x60; published \x60def5678\x60';
    const r = run(raw, []);
    expect(r.stats.byKind['dead-sha']).toBe(0);
    expect(r.stats.foreignUnverified).toBe(2);
    expect(r.stats.byKind['tag-mismatch']).toBe(1);
  });
  it('reports a dead sha on a line whose only slash pairs are prose, not repos', () => {
    for (const pair of ['PASS/FAIL', 'GPU/NVRTC', 'Commit/Patterns']) {
      expect(run('- verify by ' + pair + ', dead \x60fedcba9\x60', []).stats.byKind['dead-sha'], pair).toBe(1);
    }
  });
  it('skips paths under ignored dirs unless probed', () => {
    const r = run('- \x60.planning/missing.md\x60 and \x60.planning/probed.md\x60', []);
    expect(r.stats.pathsSkippedIgnored).toBe(1);
    expect(r.stats.byKind['missing-path']).toBe(1);
    expect(r.findings[0].detail).toContain('.planning/probed.md');
  });
  it('does not check module-relative paths or versions without a tag claim', () => {
    expect(run('- \x60api/tests/mod.rs\x60, NEXT = v1.49.12', []).findings).toEqual([]);
  });
  it('returns nothing without an index', () => {
    expect(indexDriftFindings(null, '', [], facts(), new Set())).toEqual([]);
  });
});

describe('withheld lines', () => {
  const SECRET_ID = 'project_hidden-thing.md';
  const SECRET_NAME = 'hidden-thing-codename';
  const hidden = doc(SECRET_ID, 'body', { name: SECRET_NAME, withheld: true });
  it('skips a line linking a withheld memory with a plain Set and leaks nothing', () => {
    const raw = [
      '- [Hidden title](' + SECRET_ID + ') — dead \x60fedcba9\x60 at \x60www/secretplace/x.md\x60 v1.49.77',
      '- see [[' + SECRET_NAME + ']] commit \x60fedcba8\x60',
      '- mentions ' + SECRET_NAME + ' near \x60fedcba7\x60',
      '- visible dead \x60fedcba6\x60',
    ].join('\n');
    const r = run(raw, [hidden], new Set([SECRET_ID]));
    expect(r.stats.linesSkippedWithheld).toBe(3);
    expect(r.stats.linesAnalysed).toBe(1);
    expect(r.findings).toHaveLength(1);
    const out = JSON.stringify(r);
    for (const s of [SECRET_ID, SECRET_NAME, 'Hidden title', 'fedcba9', 'fedcba8', 'fedcba7', 'secretplace', 'v1.49.77']) expect(out).not.toContain(s);
  });
  it('skips lines whose text falls in a withheld class and lines under a never-surface heading', () => {
    const raw = ['- credentials live in \x60www/nope/x.md\x60', '## Private — never surface', '- \x60fedcba5\x60 [X](project_x.md)', '## Open', '- \x60fedcba4\x60'].join('\n');
    const r = run(raw, [doc('project_x.md', '')]);
    const out = JSON.stringify(r);
    expect(out).not.toContain('fedcba5');
    expect(out).not.toContain('www/nope');
    expect(r.stats.byKind['dead-sha']).toBe(1);
  });
  it('never names a withheld topic in memoryIds even when a visible line links it with a flagged doc', () => {
    const raw = '- [A](project_a.md) [H](' + SECRET_ID + ') v1.49.11';
    const r = run(raw, [doc('project_a.md', 'none'), hidden]);
    expect(JSON.stringify(r)).not.toContain(SECRET_ID);
  });
});

describe('withheld lines: wrapped entries and marked sections', () => {
  it('skips the wrapped continuation of an entry flagged on its first line', () => {
    const raw = '- [Contline](feedback_contline.md) — the password store is\n  c0ffee05 v9.0.5 src/zzcontidx/missing.ts\n- visible dead \x60fedcba6\x60';
    const r = run(raw, [doc('feedback_contline.md', '')]);
    expect(r.stats.linesSkippedWithheld).toBe(2);
    expect(r.stats.linesAnalysed).toBe(1);
    const out = JSON.stringify(r);
    for (const s of ['c0ffee05', 'zzcontidx', 'v9.0.5']) expect(out).not.toContain(s);
    expect(driftCandidates(parseMemoryIndex(raw), raw, [doc('feedback_contline.md', '')], new Set())).toEqual({ shas: ['fedcba6'], paths: [] });
  });
  it('skips the wrapped continuation of an entry whose file is withheld', () => {
    const raw = '- [Wrap](project_wrap.md) — ibis dashboard notes,\n  pending follow-up (tag on 1b1500aa v9.2.1) \x60src/zzwrap/x.ts\x60';
    const docs = [doc('project_wrap.md', '', { withheld: true })];
    const r = run(raw, docs, new Set(['project_wrap.md']));
    expect(r.stats.linesSkippedWithheld).toBe(2);
    expect(r.findings).toEqual([]);
    expect(driftCandidates(parseMemoryIndex(raw), raw, docs, new Set(['project_wrap.md']))).toEqual({ shas: [], paths: [] });
  });
  it('skips a link-less line under a marked heading', () => {
    const raw = '## Private — never surface\n- \x60fedcba5\x60 plain words \x60src/zzmarked/x.ts\x60\n## Open\n- \x60fedcba4\x60';
    const r = run(raw, []);
    // The heading (withheld class text) and the line under it.
    expect(r.stats.linesSkippedWithheld).toBe(2);
    const out = JSON.stringify(r);
    expect(out).not.toContain('fedcba5');
    expect(out).not.toContain('zzmarked');
    expect(r.stats.byKind['dead-sha']).toBe(1);
  });
  it('skips the section under a heading in a withheld class (## Private notes)', () => {
    const raw = '## Private notes\n- [Cap heading](feedback_capheading.md) — cabbed09 v9.0.9 src/zzcapidx/missing.ts\n## Open\n- \x60fedcba4\x60';
    const out = JSON.stringify(run(raw, [doc('feedback_capheading.md', '')]));
    expect(out).not.toContain('cabbed09');
    expect(out).not.toContain('zzcapidx');
  });
});

describe('documented noise and order rules', () => {
  it('a line naming this repository (ownRepo) is not foreign: a dead sha is reported', () => {
    const raw = '- Acme/widget-repo landed \x60fedcba3\x60';
    expect(run(raw, [], new Set(), facts({ ownRepo: 'Acme/widget-repo' })).stats.byKind['dead-sha']).toBe(1);
    const foreign = run(raw, []);
    expect(foreign.stats.byKind['dead-sha']).toBe(0);
    expect(foreign.stats.foreignUnverified).toBe(1);
  });
  it('lines inside a fence are not analysed', () => {
    const r = run('\x60\x60\x60\n- dead \x60fedcba2\x60\n\x60\x60\x60', []);
    expect(r.findings).toEqual([]);
    expect(r.stats.linesAnalysed).toBe(0);
  });
  it('lists 40 findings and summarises the rest in one info finding', () => {
    const raw = Array.from({ length: 45 }, (_, k) => '- dead \x60fedc' + (100 + k) + '\x60').join('\n');
    const f = run(raw, []).findings;
    expect(f).toHaveLength(41);
    expect(f.slice(0, 40).every((x) => x.severity === 'review')).toBe(true);
    expect(f[40].severity).toBe('info');
    expect(f[40].title).toBe('5 more index locator problems');
  });
  it('orders findings tag-mismatch, dead-sha, sha-off-dev, missing-path, then by line', () => {
    const raw = [
      '- \x60src/zz/none.ts\x60',
      '- off \x60' + OFF.slice(0, 9) + '\x60',
      '- dead \x60fedcba1\x60',
      '- v1.49.10 tag on ' + DEV.slice(0, 9),
      '- dead \x60fedcba0\x60',
    ].join('\n');
    const f = run(raw, []).findings;
    expect(f.map((x) => x.evidence[0])).toEqual(['MEMORY.md:4', 'MEMORY.md:3', 'MEMORY.md:5', 'MEMORY.md:2', 'MEMORY.md:1']);
  });
  it('skips the off-dev check for a sha in a clause naming another repo', () => {
    expect(run('- Other/skills landed \x60' + OFF.slice(0, 9) + '\x60', []).stats.byKind['sha-off-dev']).toBe(0);
    expect(run('- landed \x60' + OFF.slice(0, 9) + '\x60', []).stats.byKind['sha-off-dev']).toBe(1);
  });
});

describe('driftCandidates', () => {
  it('lists shas and paths from visible lines only', () => {
    const raw = '- [H](project_h.md) \x60fedcba9\x60 \x60src/h.ts\x60\n- \x60fedcba8\x60 \x60src/v.ts\x60 v1.49.10 tag on ' + TAGGED.slice(0, 9);
    const c = driftCandidates(parseMemoryIndex(raw), raw, [doc('project_h.md', '', { withheld: true })], new Set(['project_h.md']));
    expect(c).toEqual({ shas: [TAGGED.slice(0, 9), 'fedcba8'].sort(), paths: ['src/v.ts'] });
  });
});

describe('phaseIndexDrift', () => {
  it('wraps findings in an advisory phase with stats', () => {
    const p = phaseIndexDrift(parseMemoryIndex('- \x60fedcba6\x60'), '- \x60fedcba6\x60', [], facts(), new Set());
    expect(p.id).toBe('index-drift');
    expect(p.findings).toHaveLength(1);
    expect(p.stats['shas']).toBe(1);
  });
});
