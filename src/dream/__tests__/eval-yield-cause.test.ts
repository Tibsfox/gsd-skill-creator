/**
 * Eval lane tests for items 6 (stub records, churn and stability split by
 * cause) and 10 (yield and decision latency) of
 * .planning/dream-wiki/notes/improvements-2026-12-10.md. Expected values are
 * taken from that note's wording, not from the implementation.
 */
import { describe, it, expect } from 'vitest';
import { evaluateDreams, formatEvalMarkdown, renderEvalPage, changeCause } from '../eval.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, DreamInputFingerprint } from '../types.js';
import type { IdeaEntry, IdeaStatus, IdeaSeed } from '../ideation.js';

const T0 = Date.parse('2026-06-01T00:00:00Z');
const DAY = 86_400_000;

function finding(id: string, title: string): DreamFinding {
  return { id, title, detail: 'd', memoryIds: [], evidence: [], action: 'a', severity: 'info' };
}
function phase(id: string, titles: string[]): DreamPhase {
  return { id, title: id.toUpperCase(), stage: 's', summary: '', papers: [], findings: titles.map((t, i) => finding(id + '-' + i, t)), stats: {} };
}
function seed(text: string): IdeaSeed {
  return { kind: 'followup', source: 'docs/README.md', line: 1, text, ts: T0 };
}
function idea(id: string, title: string, status: IdeaStatus = 'open', extra: Partial<IdeaEntry> = {}): IdeaEntry {
  return { id, title, kinds: ['followup'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status, firstSeen: 'x', timesSeen: 1, ...extra };
}
function fp(memory: string, sessions = 'S', repoHead: string | undefined = 'H'): DreamInputFingerprint {
  return { memory, sessions, ...(repoHead ? { repoHead } : {}) };
}
function rec(id: string, now: number, o: { phases?: DreamPhase[]; ideas?: IdeaEntry[]; fingerprint?: DreamInputFingerprint; engineVersion?: string; stubOf?: string } = {}): DreamSessionRecord {
  return {
    schema: 1, dreamId: id, now, lastDreamTs: 0, full: false, sourceLabel: 'memory',
    gate: { fire: true, reason: 'r' }, counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: o.phases ?? [], memories: [], deviations: [],
    ...(o.ideas ? { ideas: o.ideas } : {}),
    ...(o.fingerprint ? { fingerprint: o.fingerprint } : {}),
    ...(o.engineVersion ? { engineVersion: o.engineVersion } : {}),
    ...(o.stubOf ? { stubOf: o.stubOf } : {}),
  };
}

describe('item 6: change cause', () => {
  it('input when a fingerprint field differs, engine when only the engine version does, unknown without a fingerprint', () => {
    expect(changeCause({ fingerprint: fp('A'), engineVersion: '1' }, { fingerprint: fp('B'), engineVersion: '1' })).toBe('input');
    expect(changeCause({ fingerprint: fp('A'), engineVersion: '1' }, { fingerprint: fp('A', 'S2'), engineVersion: '2' })).toBe('input');
    expect(changeCause({ fingerprint: fp('A', 'S', 'h1'), engineVersion: '1' }, { fingerprint: fp('A', 'S', 'h2'), engineVersion: '1' })).toBe('input');
    expect(changeCause({ fingerprint: fp('A'), engineVersion: '1' }, { fingerprint: fp('A'), engineVersion: '2' })).toBe('engine');
    expect(changeCause({ fingerprint: fp('A'), engineVersion: '1' }, { fingerprint: fp('A'), engineVersion: '1' })).toBe('none');
    expect(changeCause({}, { fingerprint: fp('A'), engineVersion: '1' })).toBe('unknown');
    expect(changeCause({ fingerprint: fp('A') }, { fingerprint: fp('A'), engineVersion: '1' })).toBe('unknown');
  });

  it('skips stub records for per-dream metrics and pairs the dreams around them', () => {
    const r1 = rec('d1', T0, { fingerprint: fp('A'), engineVersion: '1', ideas: [idea('i1', 'one')], phases: [phase('p', ['x'])] });
    const stub = rec('d2', T0 + DAY, { fingerprint: fp('A'), engineVersion: '1', stubOf: 'd1' });
    const r3 = rec('d3', T0 + 2 * DAY, { fingerprint: fp('A'), engineVersion: '2', ideas: [idea('i1', 'one'), idea('i2', 'two')], phases: [phase('p', ['x', 'y'])] });
    const rep = evaluateDreams([r3, stub, r1], { docs: [] }, {});
    expect(rep.dreams).toEqual(['d1', 'd3']);
    expect(rep.stubs).toEqual(['d2']);
    expect(rep.probes.perRecord.map((p) => p.dreamId)).toEqual(['d1', 'd3']);
    expect(rep.churn).toHaveLength(1);
    expect(rep.churn[0]).toMatchObject({ from: 'd1', to: 'd3', cause: 'engine', added: 1, persistent: 1 });
  });

  it('splits churn totals and stability means by cause', () => {
    const recs = [
      rec('d1', T0, { fingerprint: fp('A'), engineVersion: '1', ideas: [idea('i1', 'one')], phases: [phase('p', ['alpha', 'beta'])] }),
      // engine only: one idea added; 1 of 2 titles repeated
      rec('d2', T0 + DAY, { fingerprint: fp('A'), engineVersion: '2', ideas: [idea('i1', 'one'), idea('i2', 'two')], phases: [phase('p', ['alpha', 'gamma'])] }),
      // input changed: i1 closed, i3 added; 2 of 2 repeated
      rec('d3', T0 + 2 * DAY, { fingerprint: fp('B'), engineVersion: '2', ideas: [idea('i1', 'one', 'done'), idea('i2', 'two'), idea('i3', 'three')], phases: [phase('p', ['alpha', 'gamma'])] }),
      // no fingerprint: unknown; i2 faded
      rec('d4', T0 + 3 * DAY, { ideas: [idea('i1', 'one', 'done'), idea('i3', 'three')], phases: [phase('p', ['delta'])] }),
    ];
    const rep = evaluateDreams(recs, { docs: [] }, {});
    expect(rep.churn.map((c) => c.cause)).toEqual(['engine', 'input', 'unknown']);
    expect(rep.churnByCause!.engine).toEqual({ pairs: 1, added: 1, closed: 0, faded: 0, persistent: 1, stillClosed: 0 });
    expect(rep.churnByCause!.input).toEqual({ pairs: 1, added: 1, closed: 1, faded: 0, persistent: 1, stillClosed: 0 });
    expect(rep.churnByCause!.unknown).toEqual({ pairs: 1, added: 0, closed: 0, faded: 1, persistent: 1, stillClosed: 1 });
    expect(rep.churnByCause!.none.pairs).toBe(0);
    const p = rep.stability.find((s) => s.phaseId === 'p')!;
    expect(p.meanByCause).toEqual({ engine: 0.5, input: 1, none: null, unknown: 0 });
    const md = formatEvalMarkdown(rep);
    expect(md).toContain('engine only');
    expect(md).toContain('input changed');
    expect(renderEvalPage(rep)).toContain('unknown (no fingerprint)');
  });
});

describe('item 10: yield within 14 days of acceptance', () => {
  const iso = (ms: number) => new Date(ms).toISOString();

  it('counts commits and closes in the window, pending windows apart, triage-only done decisions not at all', () => {
    const recs = [
      rec('d0', T0, { ideas: [
        idea('idea-a', 'Close alpha'), idea('idea-b', 'Wire beta', 'accepted', { seeds: [seed('wire src/beta/core.ts into the CLI')] }),
        idea('idea-c', 'Gamma'), idea('idea-e', 'Epsilon'), idea('idea-f', 'Zeta', 'accepted', { seeds: [seed('update src/zeta.ts')] }),
      ] }),
      rec('d3', T0 + 3 * DAY, { ideas: [idea('idea-a', 'Close alpha', 'done'), idea('idea-b', 'Wire beta', 'accepted'), idea('idea-c', 'Gamma', 'accepted'), idea('idea-f', 'Zeta', 'accepted')] }),
    ];
    const decisions = {
      'idea-a': { status: 'accepted' as const, decidedAt: iso(T0 + 1 * DAY) },
      'idea-c': { status: 'accepted' as const, decidedAt: iso(T0) },
      'idea-d': { status: 'accepted' as const, decidedAt: iso(T0 + 15 * DAY) },
      'idea-e': { status: 'done' as const, decidedAt: iso(T0 + 2 * DAY) },
    };
    const commits = [
      { ms: T0 + 5 * DAY, subject: 'feat(beta): wire core', files: ['src/beta/core.ts'] },
      { ms: T0 + 20 * DAY, subject: 'fix(zeta): late', files: ['src/zeta.ts'] },
    ];
    const rep = evaluateDreams(recs, { docs: [], commits, now: T0 + 20 * DAY }, decisions);
    const y = rep.yield!;
    const by = Object.fromEntries(y.ideas.map((i) => [i.ideaId, i.outcome]));
    expect(by).toEqual({ 'idea-a': 'closed', 'idea-b': 'commit', 'idea-c': 'none', 'idea-d': 'pending', 'idea-f': 'none' });
    expect(y.windowDays).toBe(14);
    expect(y.accepted).toBe(5);
    expect(y.yielded).toBe(2);
    expect(y.byCommit).toBe(1);
    expect(y.byClose).toBe(1);
    expect(y.none).toBe(2);
    expect(y.pending).toBe(1);
    expect(y.measured).toBe(4);
    expect(y.rate).toBe(0.5);
    expect(y.commitEvidence).toBe(true);
    expect(y.ideas.find((i) => i.ideaId === 'idea-b')!.acceptedFrom).toBe('record');
    expect(y.ideas.find((i) => i.ideaId === 'idea-a')!.acceptedFrom).toBe('decision');
  });

  it('a commit whose subject names the idea counts; a resolution check turning likely-done counts as a close', () => {
    const recs = [
      rec('d0', T0, { ideas: [idea('idea-g', 'G', 'accepted'), idea('idea-h', 'H', 'accepted')] }),
      rec('d1', T0 + 2 * DAY, { ideas: [idea('idea-g', 'G', 'accepted'), idea('idea-h', 'H', 'accepted', { resolution: { status: 'likely-done', check: 'push', evidence: 'dev equals origin/dev' } })] }),
    ];
    const rep = evaluateDreams(recs, { docs: [], commits: [{ ms: T0 + DAY, subject: 'chore: land idea-g', files: [] }], now: T0 + 30 * DAY }, {});
    const by = Object.fromEntries(rep.yield!.ideas.map((i) => [i.ideaId, i.outcome]));
    expect(by).toEqual({ 'idea-g': 'commit', 'idea-h': 'closed' });
  });

  it('commit evidence shows date and short sha, never the subject', () => {
    const recs = [rec('d0', T0, { ideas: [idea('idea-g', 'G', 'accepted')] })];
    const rep = evaluateDreams(recs, { docs: [], commits: [{ ms: T0 + DAY, sha: 'ABCDEF1234567', subject: 'chore: land idea-g quietly', files: [] }], now: T0 + 30 * DAY }, {});
    expect(rep.yield!.ideas[0].evidence).toEqual(['commit abcdef1 2026-06-02 names the idea']);
    expect(JSON.stringify(rep)).not.toContain('quietly');
    expect(renderEvalPage(rep)).not.toContain('quietly');
  });

  it('an idea already done or likely-done when accepted does not count as closed', () => {
    const done = { status: 'likely-done' as const, check: 'untracked', evidence: 'tracked by git: a.ts' };
    const recs = [
      rec('d0', T0, { ideas: [idea('idea-k', 'K', 'open', { resolution: done })] }),
      rec('d1', T0 + 2 * DAY, { ideas: [idea('idea-k', 'K', 'accepted', { resolution: done })] }),
      rec('d2', T0 + 4 * DAY, { ideas: [idea('idea-k', 'K', 'done', { resolution: done })] }),
    ];
    const rep = evaluateDreams(recs, { docs: [], now: T0 + 30 * DAY }, { 'idea-k': { status: 'accepted', decidedAt: iso(T0 + DAY) } });
    expect(rep.yield!.ideas[0].outcome).toBe('none');
  });

  it('without commits only closes count, and says so', () => {
    const rep = evaluateDreams([rec('d0', T0, { ideas: [idea('idea-b', 'B', 'accepted', { seeds: [seed('src/b.ts')] })] })], { docs: [], now: T0 + 30 * DAY }, {});
    expect(rep.yield!.commitEvidence).toBe(false);
    expect(rep.yield!.ideas[0].outcome).toBe('none');
    expect(formatEvalMarkdown(rep)).toContain('No dated commits were supplied');
  });

  it('never lists a withheld idea', () => {
    const recs = [rec('d0', T0, { ideas: [idea('idea-p', 'never surface the private origin', 'accepted')] })];
    const rep = evaluateDreams(recs, { docs: [], now: T0 + 30 * DAY }, { 'idea-p': { status: 'accepted', decidedAt: iso(T0) } });
    expect(rep.yield!.accepted).toBe(0);
    expect(rep.latency!.measured).toBe(0);
    expect(renderEvalPage(rep)).not.toContain('idea-p');
  });
});

describe('item 10: decision latency', () => {
  const iso = (ms: number) => new Date(ms).toISOString();
  it('is decidedAt minus the first dream that showed the idea; untimed and unseen decisions are counted apart', () => {
    const recs = [
      rec('d0', T0, { ideas: [idea('i1', 'one')] }),
      rec('d1', T0 + 2 * DAY, { ideas: [idea('i1', 'one'), idea('i2', 'two', 'open', { firstSeen: 'd0' }), idea('i3', 'three')] }),
    ];
    const decisions = {
      i1: { status: 'accepted' as const, decidedAt: iso(T0 + 2 * DAY) },   // 2 days
      i2: { status: 'dismissed' as const, decidedAt: iso(T0 + 6 * DAY) },  // firstSeen d0: 6 days
      i3: { status: 'done' as const },                                     // no timestamp
      i9: { status: 'done' as const, decidedAt: iso(T0) },                 // no record shows it
      i4: { status: 'open' as const, decidedAt: iso(T0) },                 // open is not a decision
    };
    const l = evaluateDreams(recs, { docs: [] }, decisions).latency!;
    expect(l.measured).toBe(2);
    expect(l.withoutTimestamp).toBe(1);
    expect(l.unseen).toBe(1);
    expect(l.medianDays).toBe(4);
    expect(l.meanDays).toBe(4);
    expect(l.maxDays).toBe(6);
    expect(l.items.map((x) => [x.ideaId, x.firstSeen, x.days])).toEqual([['i2', 'd0', 6], ['i1', 'd0', 2]]);
  });
});
