/**
 * Wiring of three self-improvement modules into the dream: the
 * verdict-integrity phase (src/dream/verdict-integrity.ts), the memory-worth
 * phase (src/memory/worth-report.ts) and the idea-archive summary merged into
 * the lucid phase (src/dream/idea-archive.ts). Each is on by default and
 * turned off by its own switch. runDream gathers their inputs and folds the
 * verdict log and the attempt ledger into the inputs fingerprint.
 *
 * Expected values come from the task specification and the paper rules, and
 * the arithmetic is worked by hand in the comments. Nothing is read back from
 * the code under test. Thresholds used below: Memory Worth vMin 10, thetaLow
 * 0.4, thetaHigh 0.6 (lifecycle-policy WORTH_DEFAULTS, arXiv 2604.12007);
 * idea-archive cluster Jaccard 0.5, saturation 4 members and 2 dreams, QD
 * distinctness Jaccard <= 0.4 (arXiv 2607.22375 tau_D = 60 on 0-100).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runDreamSession } from '../session.js';
import { scrubDreamRecord } from '../privacy.js';
import { withheldIdsOf } from '../memory-docs.js';
import { runDream, ENGINE_VERSION, DREAM_SI_FLAGS, ideaHistory } from '../run.js';
import { verdictLogLine, type VerdictEntry, type FindingVerdicts } from '../verdicts.js';
import { appendAttempt, DEFAULT_ATTEMPTS_PATH } from '../../self-improvement/attempt-io.js';
import type { AttemptRecord } from '../../self-improvement/types.js';
import type { IdeaSeed } from '../ideation.js';
import type { TraceEvent } from '../trace-events.js';
import type { DreamFingerprint } from '../fingerprint.js';
import type { DreamPhase, DreamSessionInput, DreamSessionRecord, MemoryDoc, MemoryIndex } from '../types.js';

// Feature flags: runDream reads them with readBooleanFlag. The real repo's
// .claude files must not leak into the test, so the reader is replaced by a
// set of flag names that read true (empty = every flag reads false).
const flags = vi.hoisted(() => ({ on: new Set<string>() }));
vi.mock('../../settings/read-settings.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../settings/read-settings.js')>();
  return { ...actual, readBooleanFlag: (keyPath: readonly string[]) => keyPath[0] === 'feature_flags' && flags.on.has(String(keyPath[1])) };
});
beforeEach(() => { flags.on.clear(); });

const DAY = 86_400_000;
const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-16T00:00:00Z');

// ─── Fixtures ────────────────────────────────────────────────────────────────

/** A memory doc 30 days old, so it is not "recent" for idea momentum. */
const doc = (id: string, over: Partial<MemoryDoc> = {}): MemoryDoc => ({
  id, name: id.replace(/\.md$/, ''), description: 'Notes ' + id.replace(/\.md$/, ''), type: 'project',
  modifiedMs: NOW - 30 * DAY, body: 'Body of ' + id + '.', links: [], withheld: false, missingFields: [], ...over,
});

const ALPHA = 'feedback_alpha.md';
const BETA = 'project_beta.md';
const HIDDEN = 'zz_hidden.md';          // withheld by its own flag
const FLAGGED = 'reference_flagged.md'; // withheld by its MEMORY.md line
const FILLERS = Array.from({ length: 10 }, (_, i) => 'project_fill-' + String(i).padStart(2, '0') + '.md');

const DOCS: MemoryDoc[] = [
  doc(ALPHA, { type: 'feedback' }), doc(BETA), doc(HIDDEN, { withheld: true }), doc(FLAGGED, { type: 'reference' }),
  ...FILLERS.map((id) => doc(id)),
];
const INDEX: MemoryIndex = {
  entries: [
    { title: 'Flagged', file: FLAGGED, line: 1, flagged: true },
    { title: 'Alpha', file: ALPHA, line: 2, flagged: false },
  ],
  lineCount: 2, bytes: 64,
};

const read = (sessionId: string, t: number, memoryFile: string): TraceEvent => ({ sessionId, t, tool: 'Read', memoryFile });
const sid = (p: string, i: number) => p + '-' + String(i).padStart(2, '0');

/**
 * Observe-stream trace events and outcomes, worked by hand:
 * - f-01..f-12 (failure) each read ALPHA alone: k = 1, so ALPHA gets
 *   hits- = 12, hits+ = 0: evidence 12 >= vMin 10, worth 0/12 = 0 < 0.4: low-value.
 * - s-01..s-10 (success) each read BETA alone: hits+ = 10: evidence 10,
 *   worth 1 > 0.6: high-value.
 * - h-01..h-12 (failure) read HIDDEN, g-01..g-12 (failure) read FLAGGED. Were
 *   they visible, each would be low-value with evidence 12 exactly like ALPHA;
 *   withheld, their sessions map to no visible memory and credit nothing.
 * - 'current' (the live session, failure) reads BETA: never credited.
 * - 'bulk' (failure) writes the 10 fillers within one minute (a write burst:
 *   SWEEP_MIN_SIZE 10 within 5 minutes) and reads BETA: never credited.
 * Credited: ALPHA and BETA, total credit 12 + 10 = 22.
 */
function worthEvents(): { traceEvents: TraceEvent[]; recordedOutcomes: Map<string, 'success' | 'failure' | 'neutral'> } {
  const ev: TraceEvent[] = [];
  const out = new Map<string, 'success' | 'failure' | 'neutral'>();
  const t0 = NOW - 10 * DAY;
  for (let i = 1; i <= 12; i++) {
    ev.push(read(sid('f', i), t0 + i * HOUR, ALPHA)); out.set(sid('f', i), 'failure');
    ev.push(read(sid('h', i), t0 + i * HOUR + 1, HIDDEN)); out.set(sid('h', i), 'failure');
    ev.push(read(sid('g', i), t0 + i * HOUR + 2, FLAGGED)); out.set(sid('g', i), 'failure');
  }
  for (let i = 1; i <= 10; i++) { ev.push(read(sid('s', i), t0 + DAY + i * HOUR, BETA)); out.set(sid('s', i), 'success'); }
  ev.push(read('current', t0 + 2 * DAY, BETA)); out.set('current', 'failure');
  FILLERS.forEach((id, i) => ev.push({ sessionId: 'bulk', t: t0 + 3 * DAY + i * 5_000, tool: 'Write', memoryFile: id }));
  ev.push(read('bulk', t0 + 3 * DAY + 60_000, BETA)); out.set('bulk', 'failure');
  return { traceEvents: ev, recordedOutcomes: out };
}

const KEY_A = 'fk-' + 'a'.repeat(20);
const KEY_B = 'fk-' + 'b'.repeat(20);
const entry = (verdict: VerdictEntry['verdict'], judgedAt: string, dreamId?: string): VerdictEntry =>
  ({ verdict, judgedAt, digest: 'd0', phase: 'echo', rule: 'echo', members: 2, ...(dreamId ? { dreamId } : {}) });

/**
 * Verdict history, worked by hand against the rules in verdict-integrity.ts:
 * KEY_A real (12-10) -> false-positive (12-11) -> real (12-12), all on a
 * finding of dream-old: two changes, so one flip-flop (flip-1). Its latest
 * line names dream-old, recorded on engine 2026-12-01.1, not the current
 * one: one carried verdict from another engine (the 'engine' finding,
 * arXiv 2505.22954). KEY_B's line is dated 12-20, after the dream's time:
 * outside the evidence cutoff (arXiv 2612.23467), counted in 'after cutoff'.
 * One garbage line is a bad line. Three lines, far under the burst size of
 * 10, so no burst and no precision move. The ledger holds each key's latest
 * line at the same time, so no ledger-only verdict is added.
 */
function verdictFixture(): NonNullable<DreamSessionInput['verdictIntegrity']> {
  const a1 = entry('real', '2026-12-10T10:00:00Z', 'dream-old');
  const a2 = entry('false-positive', '2026-12-11T10:00:00Z', 'dream-old');
  const a3 = entry('real', '2026-12-12T10:00:00Z', 'dream-old');
  const b1 = entry('real', '2026-12-20T10:00:00Z');
  const logText = [verdictLogLine(KEY_A, a1), verdictLogLine(KEY_A, a2, a1), verdictLogLine(KEY_A, a3, a2), 'not a json line', verdictLogLine(KEY_B, b1)].join('\n') + '\n';
  const ledger: FindingVerdicts = { [KEY_A]: a3, [KEY_B]: b1 };
  return { logText, ledger, engineByDream: new Map([['dream-old', '2026-12-01.1']]), currentEngine: '2026-12-16.1' };
}

/**
 * Four paper seeds (papers stay single ideas in ideation). Each idea's tokens:
 * {gateway, cache, invalidation, retry, policy} plus its own gem word. Any two
 * share 5 of 7 tokens: Jaccard 5/7 = 0.71, >= 0.5 (one single-link cluster of
 * 4) and > 0.4 (no two are distinct for the QD yield).
 */
const PAPER_SEEDS: IdeaSeed[] = ['quartz', 'sapphire', 'topaz', 'garnet'].map((w, i) => ({
  kind: 'paper', source: 'docs/research/picks.md', line: i + 1, text: 'Gateway cache invalidation retry policy ' + w, ts: NOW - DAY,
}));

const baseInput = (over: Partial<DreamSessionInput> = {}): DreamSessionInput => ({
  dreamId: 'dream-wiring', now: NOW, lastDreamTs: 0, docs: DOCS, index: INDEX, signals: [], sessionsSinceLast: 1, recentOutcomes: [], full: true, ...over,
});
const fullInput = (over: Partial<DreamSessionInput> = {}) => baseInput({ ...worthEvents(), verdictIntegrity: verdictFixture(), ...over });
const phase = (r: DreamSessionRecord, id: string): DreamPhase | undefined => r.phases.find((p) => p.id === id);

// ─── Session: phases on by default ───────────────────────────────────────────

describe('runDreamSession wiring: phases on by default', () => {
  it('pushes verdict-integrity, then memory-worth, after the existing phases and before lucid', () => {
    const r = runDreamSession(fullInput());
    const ids = r.phases.map((p) => p.id);
    // No survey input, so lucid is last; ledger runs because trace events exist.
    expect(ids.slice(-3)).toEqual(['verdict-integrity', 'memory-worth', 'lucid']);
    expect(ids.indexOf('ledger')).toBeLessThan(ids.indexOf('verdict-integrity'));
    expect(ids).not.toContain('improvement');
  });

  it('verdict-integrity: one flip-flop, one engine change, one line after the cutoff (arXiv 2612.23467, 2505.22954)', () => {
    const p = phase(runDreamSession(fullInput()), 'verdict-integrity')!;
    expect(p.stage).toBe('Hypnagogia');
    expect(p.stats).toMatchObject({
      verdicts: 3, keys: 1, 'flip-flops': 1, bursts: 0, reopened: 0, 'instrument-changed': 1,
      'unknown-dream lines': 0, 'bad lines': 1, 'ledger-only verdicts': 0, 'after cutoff': 1,
    });
    // Finding ids carry the phase prefix once runDreamSession has numbered them.
    expect(p.findings.map((f) => f.id)).toEqual(['verdict-integrity/flip-1', 'verdict-integrity/engine']);
    expect(p.findings.every((f) => f.memoryIds.length === 0)).toBe(true);
    expect(p.papers.map((x) => x.arxiv)).toContain('2612.23467');
  });

  it('memory-worth: ALPHA low-value, BETA high-value, live and bulk sessions not credited (arXiv 2604.12007, 2610.26453)', () => {
    const r = runDreamSession(fullInput());
    const p = phase(r, 'memory-worth')!;
    expect(p.title).toBe('Memory worth');
    expect(p.stage).toBe('Synaptic homeostasis');
    // Hand-worked in worthEvents: 2 memories credited, total credit 22; 'current' and 'bulk' would make it 24.
    expect(p.stats).toMatchObject({ 'memories credited': 2, 'sessions with outcome': 22, 'high-value': 1, 'low-value': 1, mixed: 0, uncertain: 0, 'bulk-pass sessions left out': 1 });
    expect(p.findings.map((f) => f.id)).toEqual(['memory-worth/worth-low']);
    expect(p.findings[0]!.memoryIds).toEqual([ALPHA]);
    expect(p.findings[0]!.severity).toBe('review');
    expect(p.papers.map((x) => x.arxiv).sort()).toEqual(['2509.26354', '2604.12007', '2609.29144', '2610.26453']);
    expect(r.deviations.some((d) => d.startsWith('Memory worth credits only the observe-stream tool traces'))).toBe(true);
  });

  it('memory-worth never lists a withheld id (doc flag or MEMORY.md flag), anywhere in the phase', () => {
    const p = phase(runDreamSession(fullInput()), 'memory-worth')!;
    const text = JSON.stringify(p);
    expect(text).not.toContain(HIDDEN);
    expect(text).not.toContain(FLAGGED);
    // Only visible doc ids: every listed id is a doc that is neither withheld nor index-flagged.
    const visible = new Set([ALPHA, BETA, ...FILLERS]);
    for (const f of p.findings) for (const id of f.memoryIds) expect(visible.has(id)).toBe(true);
  });

  it('memory-worth credits the observe traces, not transcript events whose session ids match no recorded outcome', () => {
    // A transcript read before every trace event: memoryTouchEvents would then hold only it, and the
    // census, which reads that stream, would no longer see the 'bulk' write burst in the traces.
    // Credit must stay as hand-worked above (2 memories, 22, 'bulk' left out), since outcomes are keyed by observe stems.
    const tx: TraceEvent[] = [read('9f0c-store-session', NOW - 20 * DAY, ALPHA)];
    const p = phase(runDreamSession(fullInput({ transcriptEvents: tx })), 'memory-worth')!;
    expect(p.stats).toMatchObject({ 'memories credited': 2, 'sessions with outcome': 22, 'low-value': 1, 'bulk-pass sessions left out': 1 });
    expect(p.findings[0]!.memoryIds).toEqual([ALPHA]);
  });

  it('memory-worth leaves out a read sweep (more than 50 distinct memory reads) and credits a session at the limit', () => {
    // sweepSessions: a session is a sweep when its distinct memory reads exceed sweepReadLimit = 50.
    // Each extra session (failure) reads the 12 visible docs (ALPHA, BETA, 10 fillers) plus unknown files.
    const extra = (session: string, distinct: number): TraceEvent[] => {
      const files = [ALPHA, BETA, ...FILLERS, ...Array.from({ length: distinct - 12 }, (_, i) => 'gone_' + String(i).padStart(2, '0') + '.md')];
      return files.map((f, i) => read(session, NOW - 4 * DAY + i * 1_000, f));
    };
    const base = worthEvents();
    // 51 distinct reads: a sweep, left out, so every stat is as hand-worked in worthEvents.
    const sweep = phase(runDreamSession(fullInput({
      traceEvents: [...base.traceEvents, ...extra('sweep', 51)],
      recordedOutcomes: new Map([...base.recordedOutcomes, ['sweep', 'failure']]),
    })), 'memory-worth')!;
    expect(sweep.stats).toMatchObject({ 'memories credited': 2, 'sessions with outcome': 22, 'high-value': 1, 'low-value': 1, uncertain: 0, 'bulk-pass sessions left out': 2 });
    // 50 distinct reads: not a sweep. Its 12 visible docs get 1/12 each (unknown files map to no doc):
    // total credit 22 + 1 = 23; 12 memories credited; the 10 fillers have evidence 1/12 < 10 (uncertain);
    // ALPHA worth 0/(12 + 1/12) = 0 (low), BETA worth 10/(10 + 1/12) = 0.99 (high).
    const atLimit = phase(runDreamSession(fullInput({
      traceEvents: [...base.traceEvents, ...extra('near', 50)],
      recordedOutcomes: new Map([...base.recordedOutcomes, ['near', 'failure']]),
    })), 'memory-worth')!;
    expect(atLimit.stats).toMatchObject({ 'memories credited': 12, 'sessions with outcome': 23, 'high-value': 1, 'low-value': 1, mixed: 0, uncertain: 10, 'bulk-pass sessions left out': 1 });
  });

  it('runs memory-worth only when touches and recorded outcomes both exist, and verdict-integrity only with its input', () => {
    const { traceEvents } = worthEvents();
    expect(phase(runDreamSession(baseInput({ traceEvents })), 'memory-worth')).toBeUndefined();
    expect(phase(runDreamSession(baseInput({ recordedOutcomes: new Map([['f-01', 'failure']]) })), 'memory-worth')).toBeUndefined();
    expect(phase(runDreamSession(baseInput()), 'verdict-integrity')).toBeUndefined();
  });

  it('lucid carries the idea-archive stats; an empty archive has yield 0, no clusters and nothing to extend', () => {
    // No seeds, no unwritten links, no signals: no ideas, so the summary is the empty one.
    const lucid = phase(runDreamSession(fullInput()), 'lucid')!;
    expect(lucid.stats).toMatchObject({ ideas: 0, 'QD yield': 0, 'strategy clusters': 0, 'saturated clusters': 0, 'extend next': 'none' });
  });

  it('near-identical ideas yield 1, and a saturated family becomes a lucid/archive-0 finding (arXiv 2607.22375, 2604.24372)', () => {
    const first = runDreamSession(fullInput({ seeds: PAPER_SEEDS }));
    expect(first.ideas?.length).toBe(4);
    const l1 = phase(first, 'lucid')!;
    // One cluster of 4 (pairwise 0.71 >= 0.5); every idea seen in one dream only, so not saturated yet.
    // Yield: all four pass the quality bar but no two are distinct (0.71 > 0.4), so the clique is one idea.
    expect(l1.stats).toMatchObject({ 'QD yield': 1, 'strategy clusters': 1, 'saturated clusters': 0 });
    expect(l1.findings.some((f) => f.id.startsWith('lucid/archive-'))).toBe(false);
    const ideaIds = new Set(first.ideas!.map((i) => i.id));
    const shown = String(l1.stats['extend next']).split(', ');
    expect(shown).toHaveLength(3); // three of the four open ideas
    for (const id of shown) expect(ideaIds.has(id)).toBe(true);
    // Second dream: each idea has been listed in 2 dreams (>= 2), 4 members (>= 4), all open: saturated.
    const second = runDreamSession(fullInput({ seeds: PAPER_SEEDS, dreamId: 'dream-wiring-2', ideaHistory: ideaHistory([first]) }));
    const l2 = phase(second, 'lucid')!;
    expect(l2.stats).toMatchObject({ 'QD yield': 1, 'strategy clusters': 1, 'saturated clusters': 1 });
    const archive = l2.findings.filter((f) => f.id.startsWith('lucid/archive-'));
    expect(archive.map((f) => f.id)).toEqual(['lucid/archive-0']);
    expect(archive[0]!.severity).toBe('info');
    // The lucid findings from runIdeation come first; the archive finding is appended after them.
    expect(l2.findings[l2.findings.length - 1]!.id).toBe('lucid/archive-0');
  });

  it('emits the improvement phase from improvementAttempts without changing them; disableImprovement drops it', () => {
    const att: AttemptRecord[] = [{ schema: 1, id: 'aaaaaaaaaaaaaaaa', target: { kind: 'skill', name: 'commit-style' }, parentId: null, createdAt: '2026-12-15T10:00:00.000Z', proposer: 'session-a', changedPaths: ['.claude/skills/commit-style/SKILL.md'], outcome: 'BASELINE' }];
    const before = JSON.stringify(att);
    const r = runDreamSession(fullInput({ improvementAttempts: att, improvementParseErrors: 1 }));
    expect(JSON.stringify(att)).toBe(before);
    const imp = phase(r, 'improvement');
    expect(imp).toBeDefined();
    expect(imp!.stats).toMatchObject({ attempts: 1, BASELINE: 1, 'parse errors': 1 });
    expect(imp!.findings.every((f) => f.memoryIds.length === 0)).toBe(true);
    const off = runDreamSession(fullInput({ improvementAttempts: att }), { disableImprovement: true });
    expect(off.phases.map((p) => p.id)).not.toContain('improvement');
    const none = runDreamSession(fullInput({}));
    expect(none.phases.map((p) => p.id)).not.toContain('improvement');
  });
});

// ─── Session: each switch suppresses its own output only ─────────────────────

describe('runDreamSession wiring: kill switches', () => {
  const ids = (r: DreamSessionRecord) => r.phases.map((p) => p.id);
  const archiveOf = (r: DreamSessionRecord) => phase(r, 'lucid')!;
  const history = () => ideaHistory([runDreamSession(fullInput({ seeds: PAPER_SEEDS }))]);

  it('disableVerdictIntegrity drops only the verdict-integrity phase', () => {
    const r = runDreamSession(fullInput({ seeds: PAPER_SEEDS, ideaHistory: history() }), { disableVerdictIntegrity: true });
    expect(ids(r)).not.toContain('verdict-integrity');
    expect(ids(r)).toContain('memory-worth');
    expect(archiveOf(r).stats['saturated clusters']).toBe(1);
  });

  it('disableMemoryWorth drops only the memory-worth phase and its deviation line', () => {
    const r = runDreamSession(fullInput({ seeds: PAPER_SEEDS, ideaHistory: history() }), { disableMemoryWorth: true });
    expect(ids(r)).not.toContain('memory-worth');
    expect(ids(r)).toContain('verdict-integrity');
    expect(r.deviations.some((d) => d.startsWith('Memory worth'))).toBe(false);
    expect(archiveOf(r).stats['saturated clusters']).toBe(1);
  });

  it('disableIdeaArchive drops the archive stats and findings from lucid only', () => {
    const r = runDreamSession(fullInput({ seeds: PAPER_SEEDS, ideaHistory: history() }), { disableIdeaArchive: true });
    const lucid = archiveOf(r);
    for (const k of ['QD yield', 'strategy clusters', 'saturated clusters', 'extend next']) expect(lucid.stats).not.toHaveProperty(k);
    expect(lucid.findings.some((f) => f.id.startsWith('lucid/archive-'))).toBe(false);
    expect(lucid.stats.ideas).toBe(4);
    expect(ids(r)).toEqual(expect.arrayContaining(['verdict-integrity', 'memory-worth']));
  });

  it('disableImprovement drops only the improvement phase', () => {
    const att: AttemptRecord[] = [attempt('aaaaaaaaaaaaaaaa')];
    const a = runDreamSession(fullInput({ seeds: PAPER_SEEDS, ideaHistory: history(), improvementAttempts: att }));
    const b = runDreamSession(fullInput({ seeds: PAPER_SEEDS, ideaHistory: history(), improvementAttempts: att }), { disableImprovement: true });
    expect(ids(a)).toContain('improvement');
    expect(ids(b)).toEqual(ids(a).filter((id) => id !== 'improvement'));
    expect(ids(b)).toEqual(expect.arrayContaining(['verdict-integrity', 'memory-worth']));
    expect(archiveOf(b).stats['saturated clusters']).toBe(1);
  });
});

// ─── Session: the idea archive sees only the ideas the record keeps ──────────

describe('runDreamSession wiring: idea archive and the record scrub', () => {
  // A memory withheld by its own flag, named "bluebird harbor". The scrub run.ts applies
  // (scrubDreamRecord with withheldIdsOf(docs, index)) drops every idea whose seed text names it.
  const BLUEBIRD = 'project_bluebird_harbor.md';
  const docsB: MemoryDoc[] = [...DOCS, doc(BLUEBIRD, { name: 'bluebird harbor', withheld: true })];
  const withheld = withheldIdsOf(docsB, INDEX);
  /** Paper seeds stay single ideas. Tokens {revisit, bluebird, harbor, rollout, gem}: any two share 4 of 6 (0.67). */
  const hiddenSeeds: IdeaSeed[] = ['quartz', 'topaz', 'garnet', 'beryl'].map((w, i) => ({
    kind: 'paper', source: 'docs/research/picks.md', line: 10 + i, text: 'Revisit bluebird harbor rollout ' + w, ts: NOW - DAY,
  }));
  /** Tokens {revisit, rollout, quartz, sapphire}: shares 3 of 6 (0.5) with the quartz idea above, so one family of 5. */
  const visibleSeed: IdeaSeed = { kind: 'paper', source: 'docs/research/picks.md', line: 20, text: 'Revisit rollout quartz sapphire', ts: NOW - DAY };
  const dreamTwice = (seeds: IdeaSeed[]) => {
    const first = runDreamSession(fullInput({ docs: docsB, seeds }));
    const raw = runDreamSession(fullInput({ docs: docsB, seeds, dreamId: 'dream-wiring-2', ideaHistory: ideaHistory([first]) }));
    return { raw, scrubbed: scrubDreamRecord(raw, withheld) };
  };

  it('stats and findings are computed over the ideas the scrub keeps: one visible idea, no family, nothing named', () => {
    const { raw, scrubbed } = dreamTwice([...hiddenSeeds, visibleSeed]);
    // The scrub keeps the visible idea only; the four that name the withheld memory are dropped.
    expect(raw.ideas).toHaveLength(5);
    expect(scrubbed.ideas).toHaveLength(1);
    const kept = scrubbed.ideas![0]!.id;
    const lucid = phase(scrubbed, 'lucid')!;
    // One open idea: its own score is the largest, a = 1 >= 0.6, so the yield is 1. A single idea is not a cluster.
    expect(lucid.stats).toMatchObject({ 'QD yield': 1, 'strategy clusters': 0, 'saturated clusters': 0, 'extend next': kept });
    expect(lucid.findings.some((f) => f.id.startsWith('lucid/archive-'))).toBe(false);
    // Nothing of a dropped idea reaches the phase: no word of the withheld name, no dropped idea id.
    const text = JSON.stringify(lucid);
    expect(text).not.toMatch(/bluebird|harbor/i);
    for (const i of raw.ideas!) if (i.id !== kept) expect(text).not.toContain(i.id);
  });

  it('a cluster title of visible ideas whose top tokens can be ordered into the withheld name gives a count', () => {
    // Visible seeds that hold both words of the name apart: the scrub keeps all four. Tokens
    // {bluebird, nesting, harbor, census, gem}: any two share 4 of 6 (0.67), one family of 4, listed
    // in 2 dreams after the second run: saturated. Top three by member count, then alphabetically:
    // bluebird, census, harbor; ordered 'bluebird harbor census' they spell the withheld name.
    const apart: IdeaSeed[] = ['quartz', 'topaz', 'garnet', 'beryl'].map((w, i) => ({
      kind: 'paper', source: 'docs/research/picks.md', line: 30 + i, text: 'Bluebird nesting harbor census ' + w, ts: NOW - DAY,
    }));
    const { scrubbed } = dreamTwice(apart);
    expect(scrubbed.ideas).toHaveLength(4);
    const lucid = phase(scrubbed, 'lucid')!;
    expect(lucid.stats['saturated clusters']).toBe(1);
    const archive = lucid.findings.filter((f) => f.id.startsWith('lucid/archive-'));
    expect(archive.map((f) => f.title)).toEqual(['Saturated idea cluster: 4 ideas']);
  });

  it('with no visible idea the archive is the empty one: yield 0, no clusters, nothing to extend', () => {
    const { scrubbed } = dreamTwice(hiddenSeeds);
    expect(scrubbed.ideas).toHaveLength(0);
    expect(phase(scrubbed, 'lucid')!.stats).toMatchObject({ 'QD yield': 0, 'strategy clusters': 0, 'saturated clusters': 0, 'extend next': 'none' });
  });
});

// ─── runDream: flags, inputs and fingerprint ─────────────────────────────────

const md = (name: string, description: string, type: string, body: string) =>
  '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';

function withTmp<T>(fn: (root: string) => T): T {
  const root = mkdtempSync(join(tmpdir(), 'dream-si-wiring-'));
  try { return fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

function store(root: string) {
  const mem = join(root, 'memory');
  const sessions = join(root, 'sessions');
  const out = join(root, 'wiki');
  const repo = join(root, 'repo');
  for (const d of [mem, sessions, out, repo]) mkdirSync(d, { recursive: true });
  writeFileSync(join(mem, 'MEMORY.md'), '- [A](feedback_a.md) — a\n');
  writeFileSync(join(mem, 'feedback_a.md'), md('feedback_a', 'A gotcha about widgets', 'feedback', 'Gotcha: widgets fail when cold.'));
  return { mem, sessions, out, repo };
}

const attempt = (id: string): AttemptRecord => ({
  schema: 1, id, target: { kind: 'skill', name: 'commit-style' }, parentId: null, createdAt: '2026-12-15T10:00:00.000Z',
  proposer: 'session-a', changedPaths: ['.claude/skills/commit-style/SKILL.md'], outcome: 'BASELINE',
});

describe('runDream wiring', () => {
  const dream = (s: ReturnType<typeof store>) =>
    runDream({ memoryDir: s.mem, sessionsDir: s.sessions, outDir: s.out, repoRoot: s.repo, now: NOW, survey: false, dryRun: true }).record;
  // runDream writes the fingerprint with its inputs hash (fingerprint.ts DreamFingerprint).
  const fp = (r: DreamSessionRecord) => r.fingerprint as DreamFingerprint;

  it('bumps ENGINE_VERSION to 2026-12-16.1 and names the four flags', () => {
    expect(ENGINE_VERSION).toBe('2026-12-16.1');
    expect(Object.values(DREAM_SI_FLAGS).sort()).toEqual(['dream_idea_archive_disabled', 'dream_improvement_phase_disabled', 'dream_memory_worth_disabled', 'dream_verdict_integrity_disabled']);
  });

  it('changes the inputs fingerprint when an attempt is added, and keeps attempt ids out of it', () => withTmp((root) => {
    const s = store(root);
    const fp0 = fp(dream(s));
    const path = join(s.repo, DEFAULT_ATTEMPTS_PATH);
    appendAttempt(path, attempt('aaaaaaaaaaaaaaaa'));
    const fp1 = fp(dream(s));
    appendAttempt(path, attempt('bbbbbbbbbbbbbbbb'));
    const fp2 = fp(dream(s));
    expect(fp1.inputs).not.toBe(fp0.inputs);
    expect(fp2.inputs).not.toBe(fp1.inputs);
    // Only the inputs part moves: the memory store and the sessions directory are unchanged.
    expect(fp2.memory).toBe(fp0.memory);
    expect(fp2.sessions).toBe(fp0.sessions);
    // Hashes only: no attempt id is stored in the fingerprint.
    expect(JSON.stringify(fp2)).not.toContain('aaaaaaaaaaaaaaaa');
  }));

  it('a missing attempt ledger is no attempts: the fingerprint is the same as without a repo ledger directory', () => withTmp((root) => {
    const s = store(root);
    const fp0 = fp(dream(s));
    mkdirSync(join(s.repo, '.planning', 'self-improvement'), { recursive: true });
    expect(fp(dream(s)).inputs).toBe(fp0.inputs);
  }));

  it('reads the verdict log and the stored engines: a new verdict line changes the fingerprint and the phase sees it', () => withTmp((root) => {
    const s = store(root);
    const fp0 = fp(dream(s));
    // A stored record of dream-old written by engine 2026-12-01.1 (not the current engine).
    mkdirSync(join(s.out, 'data'), { recursive: true });
    const old = { schema: 1, dreamId: 'dream-old', now: NOW - 5 * DAY, lastDreamTs: 0, full: false, sourceLabel: 'memory directory', gate: { fire: false, reason: 'x' }, counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [], deviations: [], engineVersion: '2026-12-01.1' };
    writeFileSync(join(s.out, 'data', 'dream-old.json'), JSON.stringify(old));
    const e = entry('real', '2026-12-12T10:00:00Z', 'dream-old');
    writeFileSync(join(s.out, 'findings-decisions.json'), JSON.stringify({ [KEY_A]: e }));
    appendFileSync(join(s.out, 'findings-verdict-log.jsonl'), verdictLogLine(KEY_A, e) + '\n');
    const rec = dream(s);
    expect(fp(rec).inputs).not.toBe(fp0.inputs);
    const p = phase(rec, 'verdict-integrity')!;
    // One verdict, on a finding of dream-old, whose engine differs from ENGINE_VERSION: one engine change.
    expect(p.stats).toMatchObject({ verdicts: 1, keys: 1, 'instrument-changed': 1, 'unknown-dream lines': 0 });
    const engine = p.findings.find((f) => f.id === 'verdict-integrity/engine')!;
    expect(engine.detail).toContain('Current engine ' + ENGINE_VERSION);
    expect(engine.detail).toContain('2026-12-01.1 (1)');
  }));

  it('runs verdict-integrity and the archive by default in a real dream', () => withTmp((root) => {
    const s = store(root);
    const rec = dream(s);
    // An empty history still gets the phase: the input is gathered whenever the switch is on.
    expect(phase(rec, 'verdict-integrity')?.stats.verdicts).toBe(0);
    expect(phase(rec, 'lucid')!.stats).toHaveProperty('QD yield');
  }));

  it('dream_verdict_integrity_disabled: no phase, and a verdict line no longer reaches the fingerprint', () => withTmp((root) => {
    flags.on.add('dream_verdict_integrity_disabled');
    const s = store(root);
    const fp0 = fp(dream(s));
    appendFileSync(join(s.out, 'findings-verdict-log.jsonl'), verdictLogLine(KEY_A, entry('real', '2026-12-12T10:00:00Z')) + '\n');
    const rec = dream(s);
    expect(phase(rec, 'verdict-integrity')).toBeUndefined();
    expect(fp(rec).inputs).toBe(fp0.inputs);
  }));

  it('dream_improvement_phase_disabled: attempts are not read, so adding one leaves the fingerprint alone', () => withTmp((root) => {
    flags.on.add('dream_improvement_phase_disabled');
    const s = store(root);
    const fp0 = fp(dream(s));
    appendAttempt(join(s.repo, DEFAULT_ATTEMPTS_PATH), attempt('aaaaaaaaaaaaaaaa'));
    expect(fp(dream(s)).inputs).toBe(fp0.inputs);
  }));

  it('dream_idea_archive_disabled: no archive stats in the lucid phase', () => withTmp((root) => {
    flags.on.add('dream_idea_archive_disabled');
    const rec = dream(store(root));
    expect(phase(rec, 'lucid')!.stats).not.toHaveProperty('QD yield');
  }));

  it('a switch turned off changes the fingerprint, so the next dream is not stubbed against one that ran the phase', () => withTmp((root) => {
    const s = store(root);
    const on = fp(dream(s));
    flags.on.add('dream_memory_worth_disabled');
    const off = fp(dream(s));
    expect(off.inputs).not.toBe(on.inputs);
    expect(off.memory).toBe(on.memory);
  }));
});
