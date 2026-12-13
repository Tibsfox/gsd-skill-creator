/**
 * Sweep census (sweeps.ts), bulk passes in the provenance and index-promotion
 * phases, store order in transcript events, and the bulk-pass label on a
 * re-opened verdict.
 *
 * Expected values come from the definitions, not from runs:
 *   - a write burst is at least 10 distinct memories (clock.ts SWEEP_MIN_SIZE,
 *     MEMORY.md never counts) written by one session within 5 minutes
 *     (SWEEP_WINDOW_MS);
 *   - a read sweep is more than 50 distinct memory files touched by non-write
 *     tools; a hook-trace sweep marks every transcript session whose events
 *     overlap it in time;
 *   - provenance's headline leaves out the bulk passes, and the candidates
 *     only they support are reported apart: in a pass that writes k memories
 *     in one turn, each write has every earlier one as a premise, so k(k-1)/2
 *     candidates (the dream session s7 explore-connection design, proposal 5);
 *   - within one turn, touches keep store order, so a read made after a write
 *     is not that write's premise.
 * Fixtures are synthetic: invented memory names and times.
 */
import { describe, expect, it } from 'vitest';
import { bulkPassLine, sweepCensus, writeBursts } from '../sweeps.js';
import { analyzeProvenance, phaseProvenance, recoverEdgesFromTraces } from '../provenance.js';
import { factsOfTurns, factsToTraceEvents, type SessionFacts } from '../session-facts.js';
import { parseMemoryDoc } from '../memory-docs.js';
import { runDreamSession } from '../session.js';
import { carryVerdicts, judgeFinding } from '../verdicts.js';
import { verdictText } from '../wiki.js';
import type { TraceEvent } from '../trace-events.js';
import type { DreamSessionRecord, MemoryNote } from '../types.js';
import type { ConversationTurn } from '../../memory/conversation-store.js';

const T0 = Date.parse('2026-12-01T10:00:00Z');
const MIN = 60_000;
const w = (sessionId: string, memoryFile: string, t: number): TraceEvent => ({ sessionId, t, tool: 'Write', memoryFile });
const r = (sessionId: string, memoryFile: string, t: number): TraceEvent => ({ sessionId, t, tool: 'Read', memoryFile });
const names = (n: number, p = 'mem') => Array.from({ length: n }, (_, k) => p + '-' + String(k).padStart(2, '0') + '.md');

describe('writeBursts', () => {
  it('flags a session that writes 10 distinct memories within 5 minutes, and not 9', () => {
    expect([...writeBursts(names(10).map((m, k) => w('s', m, T0 + k * 10_000)))]).toEqual([['s', 10]]);
    expect(writeBursts(names(9).map((m, k) => w('s', m, T0 + k * 10_000))).size).toBe(0);
  });

  it('needs the 10 inside one window: one write every 40 s over 6 minutes is not a burst', () => {
    expect(writeBursts(names(10).map((m, k) => w('s', m, T0 + k * 40_000))).size).toBe(0);
  });

  it('counts distinct memories, never MEMORY.md, and only the given ids', () => {
    const nine = names(9).map((m, k) => w('s', m, T0 + k * 1000));
    expect(writeBursts([...nine, w('s', 'MEMORY.md', T0 + 20_000), w('s', names(9)[0]!, T0 + 30_000)]).size).toBe(0);
    const ten = names(10).map((m, k) => w('s', m, T0 + k * 1000));
    expect(writeBursts(ten, { memoryIds: names(9) }).size).toBe(0);
  });
});

describe('sweepCensus', () => {
  const hook = (sid: string, n: number, start: number) => names(n, 'read').map((m, k) => r(sid, m, start + k * 1000));

  it('maps a hook-trace read sweep to the transcript sessions it overlaps in time', () => {
    const traceEvents = hook('hook-a', 51, T0);
    const transcriptEvents = [r('tx-1', 'mem-00.md', T0 + 20_000), w('tx-1', 'mem-01.md', T0 + 30_000), r('tx-2', 'mem-00.md', T0 + 120 * MIN)];
    const c = sweepCensus({ events: transcriptEvents, traceEvents, transcriptEvents });
    expect(c.hookTraceSweeps).toBe(1);
    expect(c.readSweeps).toEqual([]);
    expect(c.mappedReadSweeps).toEqual(['tx-1']);
    expect(c.writeBursts).toEqual([]);
    expect(c.passes.map((p) => [p.sessionId, p.readSweep, p.writeBurst])).toEqual([['tx-1', true, false]]);
  });

  it('a session must read more than 50 files to be a sweep; ignored sessions and later events never count', () => {
    expect(sweepCensus({ events: hook('s', 50, T0) }).readSweeps).toEqual([]);
    expect(sweepCensus({ events: hook('s', 51, T0) }).readSweeps).toEqual(['s']);
    expect(sweepCensus({ events: hook('current', 60, T0), ignoreSessions: new Set(['current']) }).readSweeps).toEqual([]);
    expect(sweepCensus({ events: hook('s', 51, T0), nowMs: T0 + 10_000 }).readSweeps).toEqual([]);
  });

  it('names passes by start time only in the deviations line, and gives none when nothing was flagged', () => {
    const c = sweepCensus({ events: names(12).map((m) => w('2026-12-01-quokka-task', m, T0)) });
    const line = bulkPassLine(c, 66)!;
    expect(line).toContain('1 session wrote at least 10 memories within 5 minutes (started 2026-12-01T10:00Z)');
    expect(line).toContain('the 66 candidate edges only they support apart');
    expect(line).not.toContain('quokka');
    expect(bulkPassLine(sweepCensus({ events: [w('s', 'a.md', T0)] }))).toBeNull();
  });
});

// ─── Provenance: proposal 5 of the design ────────────────────────────────────

const md = (id: string, body: string) => '---\nname: ' + id.replace(/\.md$/, '') + '\ndescription: "synthetic"\nmetadata:\n  type: project\n---\n\n' + body + '\n';
const doc = (id: string, body = 'Synthetic body of ' + id + '.') => parseMemoryDoc(id, md(id, body), T0 - 86_400_000);
const BURST = names(12, 'pass');

/** S1 writes 12 memories in one turn and reads 60 files that only its hook trace records; S2 reads p.md, then writes m.md. */
function fixture() {
  const s1 = BURST.map((m) => w('S1', m, T0 + MIN));
  const s2 = [r('S2', 'p.md', T0 + 60 * MIN), w('S2', 'm.md', T0 + 61 * MIN)];
  const transcriptEvents = [...s1, ...s2];
  const traceEvents = names(60, 'read').map((m, k) => r('hook-s1', m, T0 + 30_000 + k * 1000));
  return { transcriptEvents, traceEvents, docs: [...BURST, 'p.md', 'm.md', ...names(60, 'read')].map((id) => doc(id)) };
}

describe('provenance with bulk passes', () => {
  it('marks S1 only, scores S2 alone, and reports the 66 candidates S1 alone supports', () => {
    const { transcriptEvents, traceEvents, docs } = fixture();
    const c = sweepCensus({ events: transcriptEvents, traceEvents, transcriptEvents });
    expect(c.writeBursts).toEqual(['S1']);
    expect(c.mappedReadSweeps).toEqual(['S1']);
    const gold = [{ from: 'm.md', to: 'p.md', kind: 'link' as const }];
    const a = analyzeProvenance({ docs, events: transcriptEvents, gold, bulkSessions: new Set(c.writeBursts) });
    expect(a.candidates.map((x) => [x.from, x.to])).toEqual([['m.md', 'p.md']]);
    expect(a.bulkOnly).toHaveLength((12 * 11) / 2);
    expect(a.traced.precision).toBe(1);
    expect(a.tracedAll.predicted).toBe(67);
    // Reported apart, not dropped: headline plus bulk-only is every candidate of every session.
    const every = recoverEdgesFromTraces(transcriptEvents, docs.map((d) => d.id));
    expect(new Set([...a.candidates, ...a.bulkOnly].map((x) => x.from + '>' + x.to))).toEqual(new Set(every.map((x) => x.from + '>' + x.to)));

    const ph = phaseProvenance({ docs, events: transcriptEvents, gold, bulkSessions: new Set(c.writeBursts) });
    expect(ph.stats).toMatchObject({ 'bulk-pass sessions': 1, 'bulk-pass candidates': 66, precision: '100.0%', 'precision (all sessions)': '1.5%' });
    const f = ph.findings.find((x) => x.title === '66 candidate edges only bulk passes support')!;
    expect(f.severity).toBe('info');
    expect(f.memoryIds).toEqual([...BURST].sort());
    expect(ph.findings.filter((x) => x.severity === 'review').every((x) => !BURST.some((m) => x.memoryIds.includes(m)))).toBe(true);
  });

  it('without bulk sessions the phase is as before: no bulk finding, all-session figures equal the headline', () => {
    const { transcriptEvents, docs } = fixture();
    const ph = phaseProvenance({ docs, events: transcriptEvents, gold: [] });
    expect(ph.stats['bulk-pass sessions']).toBe(0);
    expect(ph.stats['precision (all sessions)']).toBe(ph.stats.precision);
    expect(ph.findings.some((x) => x.title.includes('only bulk passes support'))).toBe(false);
  });

  it('a dream record carries the census: deviations line, index promotion, provenance and the bulk-edit flag', () => {
    const { transcriptEvents, traceEvents, docs } = fixture();
    const rec = runDreamSession({ dreamId: 'dream-s', now: T0 + 2 * 60 * MIN, lastDreamTs: 0, docs, index: null, indexRaw: '', signals: [], sessionsSinceLast: 1, recentOutcomes: [], full: true, transcriptEvents, traceEvents });
    expect(rec.deviations.some((l) => l.startsWith('Bulk passes (sweep census, sweeps.ts): 1 session wrote at least 10 memories within 5 minutes (started 2026-12-01T10:01Z); provenance reports the 66 candidate edges'))).toBe(true);
    const ph = (id: string) => rec.phases.find((p) => p.id === id)!;
    expect(ph('provenance').stats['bulk-pass sessions']).toBe(1);
    expect(ph('index-promotion').stats['bulk-pass sessions (census)']).toBe(1);
    const note = (id: string) => rec.memories.find((m) => m.id === id)!;
    expect(BURST.every((m) => note(m).bulkEdit === true)).toBe(true);
    expect(note('m.md').bulkEdit).toBeUndefined();
  });
});

// ─── Store order ─────────────────────────────────────────────────────────────

describe('store order inside a turn', () => {
  const MDIR = '/home/u/.claude/projects/-repo/memory/';
  it('factsOfTurns numbers touches in tool-use order and factsToTraceEvents emits them in that order', () => {
    const turn = { role: 'assistant', timestamp: new Date(T0), content: '', toolCalls: [{}, {}, {}],
      toolUses: [{ name: 'Write', path: MDIR + 'a.md' }, { name: 'Read', path: MDIR + 'b.md' }, { name: 'Write', path: MDIR + 'c.md' }] } as unknown as ConversationTurn;
    const f = factsOfTurns({ id: 'x', startedAt: new Date(T0), endedAt: null, turnCount: 1 }, [turn]);
    expect(f.memoryReads.map((m) => [m.memoryFile, m.seq])).toEqual([['b.md', 1]]);
    expect(f.memoryWrites.map((m) => [m.memoryFile, m.seq])).toEqual([['a.md', 0], ['c.md', 2]]);
    expect(factsToTraceEvents([f]).map((e) => e.memoryFile)).toEqual(['a.md', 'b.md', 'c.md']);
  });

  it('a read made after a write in the same turn is not that write\'s premise (no edge pointing the wrong way)', () => {
    const facts = { sessionId: 'x', memoryReads: [{ t: T0, tool: 'Read', memoryFile: 'b.md', seq: 1 }], memoryWrites: [{ t: T0, tool: 'Write', memoryFile: 'a.md', seq: 0 }, { t: T0, tool: 'Write', memoryFile: 'c.md', seq: 2 }] } as unknown as SessionFacts;
    const edges = recoverEdgesFromTraces(factsToTraceEvents([facts]), ['a.md', 'b.md', 'c.md']).map((c) => c.from + '<' + c.to).sort();
    expect(edges).toEqual(['c.md<a.md', 'c.md<b.md']);
  });
});

// ─── The bulk-edit label on a carried verdict ────────────────────────────────

describe('bulk-edit label', () => {
  const rec = (hash: string, bulkEdit: boolean): Pick<DreamSessionRecord, 'phases' | 'memories' | 'dreamId'> => ({
    dreamId: 'dream-v',
    phases: [{ id: 'thresholds', title: 'T', stage: 'NREM', summary: '', papers: [], stats: {},
      findings: [{ id: 'thresholds/t-0', title: 'Cliff at a threshold', detail: 'a detail', memoryIds: ['a.md'], evidence: [], action: '', severity: 'review' }] }],
    memories: [{ id: 'a.md', name: 'a', description: '', type: 'project', modifiedMs: 1, withheld: false, indexed: true, findingIds: [], links: [], bodyHash: hash, ...(bulkEdit ? { bulkEdit: true as const } : {}) } as MemoryNote],
  });
  const judged = () => { const j = judgeFinding(rec('h-1', false), 'thresholds/t-0', 'real', { nowMs: T0 }, {}); if ('error' in j) throw new Error(j.error); return j.verdicts; };

  it('labels a re-opened verdict whose member was last written in a bulk pass, and says so on the badge', () => {
    const c = carryVerdicts(rec('h-2', true), judged(), T0 + 1)!.get('thresholds/t-0')!;
    expect(c.state).toBe('reopened');
    expect(c.bulkEdit).toBe(true);
    expect(verdictText(c)).toBe('judged real 2026-12-01, evidence changed since (last edited in a bulk pass): review again');
  });

  it('gives no label to a carried verdict or to an edit outside a bulk pass', () => {
    expect(carryVerdicts(rec('h-1', true), judged(), T0 + 1).get('thresholds/t-0')).toMatchObject({ state: 'carried' });
    expect(carryVerdicts(rec('h-1', true), judged(), T0 + 1).get('thresholds/t-0')!.bulkEdit).toBeUndefined();
    expect(carryVerdicts(rec('h-2', false), judged(), T0 + 1).get('thresholds/t-0')!.bulkEdit).toBeUndefined();
  });
});
