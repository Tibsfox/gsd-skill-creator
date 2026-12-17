/**
 * Tests for one finding identity (src/dream/finding-identity.ts, verdicts.ts,
 * agenda.ts), design C of notes/dream-2026-12-13-s7-explore-leverage.md.
 *
 * Expected values come from that note's definitions (part 2, section 7, the
 * unit test "written from this note's definitions before the code"), not from
 * running the code:
 *   - a provenance pair judged in one direction does not carry onto the reverse edge;
 *   - perish-1's shape (9 judged + 3 added) asks 3;
 *   - replay-4's shape (5 + 1 consolidating member) re-opens with 5 new pairs
 *     (9 of 15 when one old member's body was also edited, as in the replay);
 *   - ledger-3's shape (edits to sample members) carries;
 *   - echo-4's shape (same members, one title term changed) carries;
 *   - authority-7's shape (an edit outside the cited paragraph) carries once
 *     the evidence holds a paragraph hash;
 *   - no finding leaves review without a verdict (agenda path B removed).
 * Fixtures are synthetic.
 */

import { describe, it, expect } from 'vitest';
import {
  bodyHashOf, carryVerdicts, findingKey, identityKeyOf, judgeFinding, migrateVerdicts, parseVerdicts,
  unjudgedFindings, verdictLogLine, type FindingVerdicts,
} from '../verdicts.js';
import { identityKeys, legacyFindingKey, typedFindingKey, unitTypeOf } from '../finding-identity.js';
import { buildAgenda, findingsWithoutVerdict, markAgendaItem, type DreamAgenda } from '../agenda.js';
import { approvalParagraphHash, phaseAuthority } from '../authority.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';

const T0 = Date.parse('2026-12-11T01:00:00Z');
const T1 = Date.parse('2026-12-13T01:00:00Z');

type Rec = Pick<DreamSessionRecord, 'phases' | 'memories' | 'dreamId'>;
const note = (id: string, body: string): MemoryNote => ({
  id, name: id.replace(/\.md$/, ''), description: 'd', type: 'feedback', modifiedMs: 1, withheld: false, indexed: true,
  findingIds: [], links: [], bodyHash: bodyHashOf(body),
});
const finding = (id: string, title: string, memoryIds: string[], extra: Partial<DreamFinding> = {}): DreamFinding => ({
  id, title, detail: 'detail', memoryIds, evidence: [], action: 'act', severity: 'review', ...extra,
});
const phase = (id: string, findings: DreamFinding[]): DreamPhase => ({ id, title: id, stage: 's', summary: '', papers: [], findings, stats: {} });
const ids = (prefix: string, n: number, from = 0) => Array.from({ length: n }, (_, i) => prefix + (from + i) + '.md');
function rec(dreamId: string, bodies: Record<string, string>, phases: DreamPhase[]): Rec {
  return { dreamId, phases, memories: Object.entries(bodies).map(([id, b]) => note(id, b)) };
}
const bodiesOf = (members: string[], edited: string[] = []) => Object.fromEntries(members.map((m) => [m, m + (edited.includes(m) ? ' edited body' : ' body')]));

function judge(r: Rec, id: string, v: 'real' | 'stale' | 'false-positive' | 'mixed', ledger: FindingVerdicts = {}, nowMs = T0): FindingVerdicts {
  const out = judgeFinding(r, id, v, { nowMs, note: 'notes/x.md' }, ledger);
  if ('error' in out) throw new Error(out.error);
  return out.verdicts;
}

describe('unit types', () => {
  it('declares list, relation, statistic and paragraph phases, and refines authority by its evidence', () => {
    expect(unitTypeOf('perishability', { memoryIds: ['a.md'] })).toBe('list');
    expect(unitTypeOf('index-audit', { memoryIds: ['a.md'] })).toBe('list');
    expect(unitTypeOf('replay', { memoryIds: ['a.md'] })).toBe('relation');
    expect(unitTypeOf('echo', { memoryIds: ['a.md'] })).toBe('relation');
    expect(unitTypeOf('provenance', { memoryIds: ['a.md'] })).toBe('relation');
    expect(unitTypeOf('ledger', { memoryIds: ['a.md'] })).toBe('statistic');
    expect(unitTypeOf('authority', { memoryIds: ['a.md'], evidence: ['a.md body line 3'] })).toBe('paragraph');
    expect(unitTypeOf('authority', { memoryIds: ['a.md', 'b.md'], evidence: [] })).toBe('list');
    expect(unitTypeOf('survey', { memoryIds: ['a.md'] })).toBe('whole');
    expect(unitTypeOf('perishability', { memoryIds: [] })).toBe('memberless');
  });

  it('keeps the finding/v2 key for whole, paragraph and memberless findings', () => {
    const f = finding('survey-0', 'Something about 3 memories', ['a.md']);
    expect(typedFindingKey('survey', f)).toBe(legacyFindingKey('survey', f));
    expect(findingKey('survey', f)).toBe(legacyFindingKey('survey', f));
  });
});

describe('the six labelled shapes', () => {
  it('provenance: a pair judged in one direction does not carry onto the reverse edge', () => {
    const before = rec('d0', bodiesOf(['a.md', 'b.md']), [phase('provenance', [finding('provenance-0', 'a derives from b', ['a.md', 'b.md'])])]);
    const ledger = judge(before, 'provenance-0', 'real');
    const after = rec('d1', bodiesOf(['a.md', 'b.md']), [phase('provenance', [finding('provenance-0', 'b derives from a', ['b.md', 'a.md'])])]);
    expect(carryVerdicts(after, ledger, T1).get('provenance-0')).toBeUndefined();
    // The same direction still carries.
    const same = rec('d1', bodiesOf(['a.md', 'b.md']), [phase('provenance', [finding('provenance-3', 'a derives from b', ['a.md', 'b.md'])])]);
    expect(carryVerdicts(same, ledger, T1).get('provenance-3')?.state).toBe('carried');
  });

  it('perishability (perish-1): 9 judged members and 3 added asks about the 3', () => {
    const nine = ids('p', 9);
    const before = rec('d0', bodiesOf(nine), [phase('perishability', [finding('perish-1', '9 memories may be stale', nine)])]);
    const ledger = judge(before, 'perish-1', 'mixed');
    const twelve = ids('p', 12);
    const after = rec('d1', bodiesOf(twelve), [phase('perishability', [finding('perish-0', '12 memories may be stale', twelve)])]);
    const c = carryVerdicts(after, ledger, T1).get('perish-0');
    expect(c?.state).toBe('delta');
    expect(c?.delta).toEqual({ delta: 3, of: 12, unit: 'member' });
    expect(c?.verdict).toBe('mixed');
  });

  it('replay (replay-4): a group of 5 with one consolidating member added re-opens with the 5 new pairs', () => {
    const five = ids('r', 5);
    const before = rec('d0', bodiesOf(five), [phase('replay', [finding('replay-4', 'Replay cluster of 5', five)])]);
    const ledger = judge(before, 'replay-4', 'real');
    const six = ids('r', 6);
    const after = rec('d1', bodiesOf(six), [phase('replay', [finding('replay-4', 'Replay cluster of 6', six)])]);
    const c = carryVerdicts(after, ledger, T1).get('replay-4');
    expect(c?.state).toBe('delta');
    expect(c?.via).toBe('jaccard');
    expect(c?.delta).toEqual({ delta: 5, of: 15, unit: 'pair' });
    // With one old member's body edited too, its 4 pairs with the other old members join the delta: 9 of 15.
    const edited = rec('d1', bodiesOf(six, ['r0.md']), [phase('replay', [finding('replay-4', 'Replay cluster of 6', six)])]);
    expect(carryVerdicts(edited, ledger, T1).get('replay-4')?.delta).toEqual({ delta: 9, of: 15, unit: 'pair' });
  });

  it('ledger (ledger-3): edits to sample members do not re-open a statistic', () => {
    const sample = ids('s', 25);
    const f = (n: number) => finding('ledger-3', n + ' streams written this week', sample, { detail: 'Streams: ' + n + ' of 400 sessions' });
    const before = rec('d0', bodiesOf(sample), [phase('ledger', [f(88)])]);
    const ledger = judge(before, 'ledger-3', 'mixed');
    const after = rec('d1', bodiesOf(sample, sample.slice(0, 4)), [phase('ledger', [f(91)])]);
    expect(carryVerdicts(after, ledger, T1).get('ledger-3')?.state).toBe('carried');
    // New wording of the statistic does re-open it.
    const reworded = rec('d1', bodiesOf(sample), [phase('ledger', [finding('ledger-3', '88 streams written this week', sample, { detail: 'Streams counted another way' })])]);
    expect(carryVerdicts(reworded, ledger, T1).get('ledger-3')?.state).toBe('reopened');
  });

  it('echo (echo-4): the same members under a title with one term changed carry', () => {
    const pair = ['e1.md', 'e2.md'];
    const before = rec('d0', bodiesOf(pair), [phase('echo', [finding('echo-4', 'Echo pair: deploy, rollback', pair)])]);
    const ledger = judge(before, 'echo-4', 'false-positive');
    const after = rec('d1', bodiesOf(pair), [phase('echo', [finding('echo-2', 'Echo pair: deploy, release', pair)])]);
    const c = carryVerdicts(after, ledger, T1).get('echo-2');
    expect(c?.state).toBe('carried');
    expect(c?.verdict).toBe('false-positive');
  });

  it('authority (authority-7): an edit outside the cited paragraph carries once the evidence holds a paragraph hash', () => {
    const bodyA = 'Intro text.\n\nDeploys are approved.';
    const bodyB = 'Intro text with a renamed [[link-target]].\n\nDeploys are approved.';
    const bodyC = 'Intro text.\n\nDeploys are approved for everything.';
    const hA = approvalParagraphHash(bodyA, 3)!;
    expect(hA).toMatch(/^[0-9a-f]{12}$/);
    expect(approvalParagraphHash(bodyB, 3)).toBe(hA);
    expect(approvalParagraphHash(bodyC, 3)).not.toBe(hA);
    const f = (body: string) => finding('authority-7', 'Recorded approval without source, kind, scope', ['m.md'], { evidence: ['m.md body line 3 paragraph ' + approvalParagraphHash(body, 3)] });
    const before = rec('d0', { 'm.md': bodyA }, [phase('authority', [f(bodyA)])]);
    const ledger = judge(before, 'authority-7', 'false-positive');
    expect(carryVerdicts(rec('d1', { 'm.md': bodyB }, [phase('authority', [f(bodyB)])]), ledger, T1).get('authority-7')?.state).toBe('carried');
    expect(carryVerdicts(rec('d1', { 'm.md': bodyC }, [phase('authority', [f(bodyC)])]), ledger, T1).get('authority-7')?.state).toBe('reopened');
  });

  it('a paragraph verdict given on evidence without paragraph hashes carries while the whole body is unchanged', () => {
    const body = 'Intro text.\n\nDeploys are approved.';
    const old = rec('d0', { 'm.md': body }, [phase('authority', [finding('authority-7', 'Recorded approval without scope', ['m.md'], { evidence: ['m.md body line 3'] })])]);
    const ledger = judge(old, 'authority-7', 'false-positive');
    const withHash = (b: string) => rec('d1', { 'm.md': b }, [phase('authority', [finding('authority-7', 'Recorded approval without scope', ['m.md'], { evidence: ['m.md body line 3 paragraph ' + approvalParagraphHash(b, 3)] })])]);
    expect(carryVerdicts(withHash(body), ledger, T1).get('authority-7')?.state).toBe('carried');
    expect(carryVerdicts(withHash(body + '\n\nMore text.'), ledger, T1).get('authority-7')?.state).toBe('reopened');
  });

  it('phaseAuthority writes the paragraph hash into approval evidence', () => {
    const doc = { id: 'm.md', name: 'm', description: 'd', type: 'feedback', body: 'Intro.\n\nDeploys are approved.', modifiedMs: 1, withheld: false } as never;
    const ph = phaseAuthority([doc], new Set());
    const ap = ph.findings.find((x) => x.title.startsWith('Recorded approval'))!;
    expect(ap.evidence[0]).toMatch(/^m\.md body line 3 paragraph [0-9a-f]{12}$/);
  });
});

describe('carry, collisions and the legacy key', () => {
  it('a list member whose body was edited is part of the delta; one that left the list is not', () => {
    const three = ids('p', 3);
    const before = rec('d0', bodiesOf(three), [phase('perishability', [finding('perish-0', '3 memories may be stale', three)])]);
    const ledger = judge(before, 'perish-0', 'real');
    const after = rec('d1', bodiesOf(['p0.md', 'p1.md'], ['p1.md']), [phase('perishability', [finding('perish-0', '2 memories may be stale', ['p0.md', 'p1.md'])])]);
    expect(carryVerdicts(after, ledger, T1).get('perish-0')?.delta).toEqual({ delta: 1, of: 2, unit: 'member' });
  });

  it('two list findings that share a normalised title fall back to their finding/v2 keys', () => {
    const r = rec('d0', bodiesOf(['a.md', 'b.md']), [phase('perishability', [
      finding('perish-0', '1 memory may be stale', ['a.md']), finding('perish-1', '1 memory may be stale', ['b.md']),
    ])]);
    const keys = identityKeys(r);
    const [f0, f1] = r.phases[0]!.findings;
    expect(keys.get(f0!)).toBe(legacyFindingKey('perishability', f0!));
    expect(keys.get(f1!)).toBe(legacyFindingKey('perishability', f1!));
    let ledger = judge(r, 'perish-0', 'real');
    ledger = judge(r, 'perish-1', 'false-positive', ledger);
    const c = carryVerdicts(r, ledger, T1);
    expect(c.get('perish-0')?.verdict).toBe('real');
    expect(c.get('perish-1')?.verdict).toBe('false-positive');
  });

  it('an entry recorded before identity v3 still carries by its finding/v2 key, and migration re-keys it', () => {
    const five = ids('r', 3);
    const r = rec('d0', bodiesOf(five), [phase('echo', [finding('echo-1', 'Echo family: alpha', five)])]);
    const f = r.phases[0]!.findings[0]!;
    const legacy: FindingVerdicts = parseVerdicts({ [legacyFindingKey('echo', f)]: { verdict: 'real', judgedAt: '2026-12-10T00:00:00.000Z', digest: carryLegacyDigest(r, f), phase: 'echo', rule: 'echo', members: 3, dreamId: 'd0' } });
    const c0 = carryVerdicts(r, legacy, T1).get('echo-1');
    expect(c0?.state).toBe('carried');
    expect(c0?.via).toBe('legacy');
    const m = migrateVerdicts(legacy, [r]);
    expect(m.migrated).toBe(1);
    expect(m.unresolved).toBe(0);
    const key = identityKeyOf(r, 'echo', f);
    expect(Object.keys(m.verdicts)).toEqual([key]);
    expect(m.verdicts[key]!.identity).toBe(3);
    expect(m.verdicts[key]!.units).toHaveLength(3);
    const c1 = carryVerdicts(r, m.verdicts, T1).get('echo-1');
    expect(c1?.state).toBe('carried');
    expect(c1?.via).toBe('key');
    // Idempotent; an entry whose record is missing is kept as it was.
    expect(migrateVerdicts(m.verdicts, [r]).migrated).toBe(0);
    expect(migrateVerdicts(legacy, []).unresolved).toBe(1);
  });

  it('a new verdict on a finding replaces its finding/v2 entry', () => {
    const r = rec('d0', bodiesOf(['a.md', 'b.md']), [phase('echo', [finding('echo-1', 'Echo family: alpha', ['a.md', 'b.md'])])]);
    const f = r.phases[0]!.findings[0]!;
    const legacy = parseVerdicts({ [legacyFindingKey('echo', f)]: { verdict: 'real', judgedAt: '2026-12-10T00:00:00.000Z', digest: carryLegacyDigest(r, f), phase: 'echo', rule: 'echo', members: 2, dreamId: 'd0' } });
    const next = judge(r, 'echo-1', 'stale', legacy, T1);
    expect(Object.keys(next)).toEqual([identityKeyOf(r, 'echo', f)]);
  });

  it('parses identity fields and reads a list entry with malformed units as finding/v2', () => {
    const good = parseVerdicts({ ['fk-' + '1'.repeat(20)]: { verdict: 'real', judgedAt: '2026-12-10T00:00:00Z', digest: 'x', phase: 'echo', rule: 'echo', members: 1, identity: 3, unit: 'list', units: ['0123456789abcdef:none'] } });
    expect(Object.values(good)[0]!.units).toEqual(['0123456789abcdef:none']);
    const bad = parseVerdicts({ ['fk-' + '1'.repeat(20)]: { verdict: 'real', judgedAt: '2026-12-10T00:00:00Z', digest: 'x', phase: 'echo', rule: 'echo', members: 1, identity: 3, unit: 'list', units: ['a.md'] } });
    expect(Object.values(bad)[0]!.identity).toBeUndefined();
  });

  it('the stored units name no memory', () => {
    const r = rec('d0', bodiesOf(['secret-name.md']), [phase('perishability', [finding('perish-0', '1 memory may be stale', ['secret-name.md'])])]);
    const ledger = judge(r, 'perish-0', 'real');
    expect(JSON.stringify(ledger)).not.toContain('secret-name');
  });

  it('the log line keeps the verdict it replaced', () => {
    const line = JSON.parse(verdictLogLine('fk-x', { verdict: 'stale', judgedAt: '2026-12-13T00:00:00Z', digest: 'd', phase: 'replay', rule: 'replay', members: 6 }, { verdict: 'real', judgedAt: '2026-12-11T00:00:00Z', digest: 'd0', phase: 'replay', rule: 'replay', members: 5 }));
    expect(line).toMatchObject({ key: 'fk-x', verdict: 'stale', previous: { verdict: 'real', judgedAt: '2026-12-11T00:00:00Z' } });
  });
});

describe('no exit from review without a verdict', () => {
  const findingsRecord = (): DreamSessionRecord => ({
    schema: 1, dreamId: 'dream-2026-12-13T00-00-00Z', now: T1, memories: Object.entries(bodiesOf(ids('a', 4))).map(([id, b]) => note(id, b)),
    phases: [phase('authority', ids('a', 4).map((m, i) => finding('authority-' + i, 'Recorded approval without scope', [m], { evidence: [m + ' body line 1 paragraph 00000000000' + i] })))],
  } as unknown as DreamSessionRecord);

  it('hands out an unjudged finding again although an earlier finished agenda covered it', () => {
    const r = findingsRecord();
    const first = buildAgenda(r, { now: T1 });
    const item = first.items.find((i) => i.station === 'findings')!;
    expect(item.covers).toHaveLength(3);
    expect(item.findings).toEqual(['authority-0', 'authority-1', 'authority-2']);
    const finished: DreamAgenda = { ...first, items: first.items.map((i) => ({ ...i, status: 'done' as const, artifact: 'x.md' })) };
    const second = buildAgenda(r, { now: T1 + 60_000, previous: [finished] });
    expect(second.items.find((i) => i.station === 'findings')!.findings).toEqual(['authority-0', 'authority-1', 'authority-2']);
  });

  it('covers holds the keys the ledger records verdicts under', () => {
    const r = findingsRecord();
    const item = buildAgenda(r, { now: T1 }).items.find((i) => i.station === 'findings')!;
    const ledger = judge(r, 'authority-0', 'real', {}, T1 + 1);
    expect(Object.keys(ledger)).toEqual([item.covers![0]]);
  });

  it('a findings item is done only when each finding it hands out has a verdict since the agenda was built', () => {
    const r = findingsRecord();
    const a = buildAgenda(r, { now: T1 });
    const item = a.items.find((i) => i.station === 'findings')!;
    let ledger = judge(r, 'authority-0', 'real', {}, T1 - 86_400_000); // before the agenda: does not count
    ledger = judge(r, 'authority-1', 'real', ledger, T1 + 1);
    const judgedAt = (k: string) => ledger[k]?.judgedAt;
    expect(findingsWithoutVerdict(a, item, judgedAt)).toEqual(['authority-0', 'authority-2']);
    expect(() => markAgendaItem(a, item.id, 'done', { now: T1 + 2, artifact: 'n.md', judgedAt })).toThrow(/authority-0, authority-2/);
    const left = markAgendaItem(a, item.id, 'done', { now: T1 + 2, artifact: 'n.md', judgedAt, leaveOpen: true });
    expect(left.items.find((i) => i.id === item.id)!.note).toContain('left open without a verdict: authority-0, authority-2');
    ledger = judge(r, 'authority-0', 'real', ledger, T1 + 3);
    ledger = judge(r, 'authority-2', 'stale', ledger, T1 + 3);
    const done = markAgendaItem(a, item.id, 'done', { now: T1 + 4, artifact: 'n.md', judgedAt: (k) => ledger[k]?.judgedAt });
    expect(done.items.find((i) => i.id === item.id)!.status).toBe('done');
    // A judged finding is not handed out again.
    expect(unjudgedFindings(r, ledger, T1 + 5).map((u) => u.finding.id)).toEqual(['authority-3']);
  });

  it('does not check items written before identity keys', () => {
    const old: DreamAgenda = { schema: 1, id: 'agenda-old', dreamId: 'd', createdAt: '2026-12-10T00:00:00.000Z', stations: [], items: [{ id: 'findings-1', station: 'findings', ref: 'authority', title: 't', prompt: 'p', status: 'open', covers: ['authority|flag 0|abc'] }] };
    expect(findingsWithoutVerdict(old, old.items[0]!, () => undefined)).toEqual([]);
  });
});


describe('release review: collisions, shared relation verdicts and migration conflicts', () => {
  it('a verdict judged while two list findings shared a typed key is found once the collision is gone', () => {
    const title = '1 memory may be stale';
    const r0 = rec('d0', bodiesOf(['a.md', 'b.md']), [phase('perishability', [finding('perish-0', title, ['a.md']), finding('perish-1', title, ['b.md'])])]);
    const ledger = judge(r0, 'perish-0', 'real');
    const legacyKey = legacyFindingKey('perishability', r0.phases[0]!.findings[0]!);
    expect(Object.keys(ledger)).toEqual([legacyKey]);
    const r1 = rec('d1', bodiesOf(['a.md']), [phase('perishability', [finding('perish-0', title, ['a.md'])])]);
    const f1 = r1.phases[0]!.findings[0]!;
    const typedKey = identityKeyOf(r1, 'perishability', f1);
    expect(typedKey).not.toBe(legacyKey);
    // Same member, same body: the verdict stands and the finding is not asked again.
    const c = carryVerdicts(r1, ledger, T1).get('perish-0');
    expect(c?.verdict).toBe('real');
    expect(c?.state).toBe('carried');
    expect(unjudgedFindings(r1, ledger, T1).map((u) => u.finding.id)).toEqual([]);
    // A new verdict replaces it: one entry for the finding, the old key kept as a former key.
    const next = judgeFinding(r1, 'perish-0', 'stale', { nowMs: T1 }, ledger);
    if ('error' in next) throw new Error(next.error);
    expect(Object.keys(next.verdicts)).toEqual([typedKey]);
    expect(next.verdicts[typedKey]!.formerKeys).toEqual([legacyKey]);
    expect(next.replaced?.verdict).toBe('real');
  });

  it('a v3 entry under the finding/v2 key with another unit type is not taken', () => {
    const r0 = rec('d0', bodiesOf(['a.md']), [phase('perishability', [finding('perish-0', '1 memory may be stale', ['a.md'])])]);
    const f = r0.phases[0]!.findings[0]!;
    const legacyKey = legacyFindingKey('perishability', f);
    const stored = parseVerdicts({ [legacyKey]: { verdict: 'real', judgedAt: '2026-12-10T00:00:00.000Z', digest: 'x', phase: 'perishability', rule: 'perish', members: 1, identity: 3, unit: 'statistic' } });
    expect(carryVerdicts(r0, stored, T1).get('perish-0')).toBeUndefined();
  });

  it('one relation verdict is claimed by one finding of a record, the one whose members overlap it most', () => {
    const judged = ['a.md', 'b.md', 'c.md', 'd.md'];
    const all = bodiesOf([...judged, 'e.md', 'f.md']);
    const ledger = judge(rec('d0', all, [phase('echo', [finding('echo-0', 'Echo family', judged)])]), 'echo-0', 'real');
    // Jaccard against the judged group: {a,b,c,e} 3/5, {a,b,c,d,f} 4/5; both pass the minimum, the first comes first in the record.
    const r1 = rec('d1', all, [phase('echo', [finding('echo-0', 'Echo family', ['a.md', 'b.md', 'c.md', 'e.md']), finding('echo-1', 'Echo family', ['a.md', 'b.md', 'c.md', 'd.md', 'f.md'])])]);
    const c = carryVerdicts(r1, ledger, T1);
    expect(c.get('echo-1')?.via).toBe('jaccard');
    expect(c.get('echo-1')?.verdict).toBe('real');
    expect(c.get('echo-0')).toBeUndefined();
  });

  it('migration keeps the later of two verdicts that land on one key, lists the conflict and keeps both old keys', () => {
    const title = '1 memory may be stale';
    const rA = rec('dA', bodiesOf(['a.md']), [phase('perishability', [finding('perish-0', title, ['a.md'])])]);
    const rB = rec('dB', bodiesOf(['b.md']), [phase('perishability', [finding('perish-0', title, ['b.md'])])]);
    const fA = rA.phases[0]!.findings[0]!;
    const fB = rB.phases[0]!.findings[0]!;
    const kA = legacyFindingKey('perishability', fA);
    const kB = legacyFindingKey('perishability', fB);
    const at = { A: '2026-12-10T00:00:00.000Z', B: '2026-12-11T00:00:00.000Z' };
    const legacy = parseVerdicts({
      [kA]: { verdict: 'real', judgedAt: at.A, digest: 'x', phase: 'perishability', rule: 'perish', members: 1, dreamId: 'dA' },
      [kB]: { verdict: 'false-positive', judgedAt: at.B, digest: 'y', phase: 'perishability', rule: 'perish', members: 1, dreamId: 'dB' },
    });
    const key = identityKeyOf(rA, 'perishability', fA);
    expect(identityKeyOf(rB, 'perishability', fB)).toBe(key);
    const m = migrateVerdicts(legacy, [rA, rB]);
    expect(Object.keys(m.verdicts)).toEqual([key]);
    expect(m.verdicts[key]!.verdict).toBe('false-positive');
    expect(m.superseded).toBe(1);
    expect(m.conflicts).toEqual([{ key, phase: 'perishability', rule: 'perish', kept: { verdict: 'false-positive', judgedAt: at.B }, dropped: { verdict: 'real', judgedAt: at.A } }]);
    expect([...m.verdicts[key]!.formerKeys!].sort()).toEqual([kA, kB].sort());
    // The former keys survive a read of the ledger file.
    expect(parseVerdicts(JSON.parse(JSON.stringify(m.verdicts)))[key]!.formerKeys).toEqual(m.verdicts[key]!.formerKeys);
  });
});

function carryLegacyDigest(r: Rec, f: DreamFinding): string {
  const m = new Map(r.memories.map((n) => [n.id, n.bodyHash]));
  return evidenceDigestOf(f, (id) => m.get(id));
}
import { evidenceDigest as evidenceDigestOf } from '../verdicts.js';
