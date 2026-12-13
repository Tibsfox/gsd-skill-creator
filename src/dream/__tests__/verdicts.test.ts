/**
 * Tests for finding verdicts (src/dream/verdicts.ts).
 *
 * Expected behaviour comes from the pre-registered checks H3 and H4 of the
 * verdict-ledger design (dream session notes, 2026-12-10):
 *   H3  editing a judged member's body re-opens its entries; a
 *       frontmatter-only edit re-opens none; a rename re-opens rather than
 *       silently carrying;
 *   H4  a verdict never changes a finding (no severity change, no removal).
 * Fixtures are synthetic.
 */

import { describe, it, expect } from 'vitest';
import {
  bodyHashOf, carryVerdicts, evidenceDigest, findingKey, findingRule, judgeFinding, locateFinding,
  normaliseNumbers, parseVerdicts, rulePrecision, scrubVerdictNotes, unjudgedFindings, type FindingVerdicts,
} from '../verdicts.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';

const NOW = Date.parse('2026-12-10T12:00:00Z');

const note = (id: string, body: string): MemoryNote => ({
  id, name: id.replace(/\.md$/, ''), description: 'd', type: 'feedback', modifiedMs: 1, withheld: false, indexed: true,
  findingIds: [], links: [], bodyHash: bodyHashOf(body),
});
const finding = (id: string, title: string, memoryIds: string[], detail = 'detail', severity: DreamFinding['severity'] = 'review'): DreamFinding => ({
  id, title, detail, memoryIds, evidence: [], action: 'act', severity,
});
const phase = (id: string, findings: DreamFinding[]): DreamPhase => ({ id, title: id, stage: 's', summary: '', papers: [], findings, stats: {} });
function record(bodies: Record<string, string>, phases: DreamPhase[]): Pick<DreamSessionRecord, 'phases' | 'memories' | 'dreamId'> {
  return { dreamId: 'dream-x', phases, memories: Object.entries(bodies).map(([id, b]) => note(id, b)) };
}

const BODIES = { 'a.md': 'alpha body', 'b.md': 'bravo body', 'c.md': 'charlie body' };
const PHASES = () => [
  phase('echo', [finding('echo/echo-0', 'Echo family of 2 memories', ['a.md', 'b.md']), finding('echo/echo-1', 'Echo family of 2 memories', ['b.md', 'c.md'])]),
  phase('thresholds', [finding('thresholds/cliff-0', 'Cliff at clusterThreshold', [], 'count moves from 14 to 9')]),
  phase('authority', [finding('authority/authority-0', 'Approval without a source', ['c.md'], 'x', 'info')]),
];

function judged(): { rec: ReturnType<typeof record>; ledger: FindingVerdicts } {
  const rec = record(BODIES, PHASES());
  let ledger: FindingVerdicts = {};
  for (const [id, v] of [['echo/echo-0', 'false-positive'], ['echo/echo-1', 'real'], ['thresholds/cliff-0', 'stale']] as const) {
    const r = judgeFinding(rec, id, v, { nowMs: NOW, note: 'notes/x.md' }, ledger);
    if ('error' in r) throw new Error(r.error);
    ledger = r.verdicts;
  }
  return { rec, ledger };
}

describe('keys and digests', () => {
  it('the key ignores a count in the title and the order of members, and differs by phase, title and members', () => {
    const k = findingKey('echo', { title: 'Echo family of 2 memories', memoryIds: ['a.md', 'b.md'] });
    expect(k).toMatch(/^fk-[0-9a-f]{20}$/);
    expect(findingKey('echo', { title: 'Echo  family of 3 memories', memoryIds: ['b.md', 'a.md'] })).toBe(k);
    expect(findingKey('replay', { title: 'Echo family of 2 memories', memoryIds: ['a.md', 'b.md'] })).not.toBe(k);
    expect(findingKey('echo', { title: 'Echo family of 2 memories', memoryIds: ['a.md', 'c.md'] })).not.toBe(k);
    expect(findingKey('echo', { title: 'Dead commit abc1234', memoryIds: [] })).not.toBe(findingKey('echo', { title: 'Dead commit abc1235', memoryIds: [] }));
  });

  it('the rule is the finding id without its phase prefix and number', () => {
    expect(findingRule('echo/echo-3')).toBe('echo');
    expect(findingRule('index-drift/drift-12')).toBe('drift');
    expect(findingRule('lone')).toBe('lone');
    // A slugged id names one subject of a rule; a two-part id is the rule itself.
    expect(findingRule('survey/unwired-src-agc')).toBe('unwired');
    expect(findingRule('survey/unwired-src-cloud-ops')).toBe('unwired');
    expect(findingRule('index-promotion/fade-coverage')).toBe('fade-coverage');
    // One survey check, whatever the department slug: a one-word and a two-word subject share the rule.
    expect(findingRule('survey/unwritten-electronics')).toBe('unwritten');
    expect(findingRule('survey/unwritten-agent-systems')).toBe('unwritten');
    expect(findingRule('survey/dormant-areas')).toBe('dormant-areas');
  });

  it('a member-less finding is digested by its detail with numbers normalised', () => {
    const none = () => undefined;
    const d = evidenceDigest({ detail: 'count moves from 14 to 9', memoryIds: [] }, none);
    expect(evidenceDigest({ detail: 'count  moves from 14 to 9 ', memoryIds: [] }, none)).toBe(d);
    expect(evidenceDigest({ detail: 'count moves from 14 to 8', memoryIds: [] }, none)).toBe(d);
    expect(evidenceDigest({ detail: 'count falls from 14 to 8', memoryIds: [] }, none)).not.toBe(d);
  });

  it('normaliseNumbers replaces counts, decimals, percentages and signed changes, and keeps numbers that identify something', () => {
    expect(normaliseNumbers('Outcome coverage: 88 of 354 streams (24.9%) record')).toBe('outcome coverage: # of # streams (#) record');
    expect(normaliseNumbers('freshness 1.00, momentum 0.04.')).toBe('freshness #, momentum #.');
    expect(normaliseNumbers('pairs 14 -> 54 (+286%); families 7 -> 1 (-86%)')).toBe('pairs # -> # (#); families # -> # (#)');
    expect(normaliseNumbers('last change 3 days ago.')).toBe('last change # days ago.');
    expect(normaliseNumbers('Dead commit abc1234 in echo-3')).toBe('dead commit abc1234 in echo-3');
    expect(normaliseNumbers('Tag v1.49.1137 on 1.49.1137 at 2026-12-10')).toBe('tag v1.49.1137 on 1.49.1137 at 2026-12-10');
    expect(normaliseNumbers('arXiv 2606.03979 proposes')).toBe('arxiv 2606.03979 proposes');
  });

  it('member-less findings that share a title are told apart by their detail', () => {
    // Shape taken from the index-drift phase: one title, the subject only in the detail.
    const t = 'Index line 84 names a path that does not exist';
    const a = findingKey('index-drift', { title: t, memoryIds: [], detail: 'MEMORY.md line 84 names docs/alpha, which is not in the working tree.' });
    const b = findingKey('index-drift', { title: t, memoryIds: [], detail: 'MEMORY.md line 84 names docs/bravo.md, which is not in the working tree.' });
    expect(a).not.toBe(b);
    // The same finding after the index line moved keeps its key.
    expect(findingKey('index-drift', { title: 'Index line 91 names a path that does not exist', memoryIds: [], detail: 'MEMORY.md line 91 names docs/alpha, which is not in the working tree.' })).toBe(a);
    // With members, the detail is not part of the key: the members are the subject.
    expect(findingKey('echo', { title: 'x', memoryIds: ['a.md'], detail: 'one' })).toBe(findingKey('echo', { title: 'x', memoryIds: ['a.md'], detail: 'two' }));
  });
});

describe('H3: when a verdict is carried', () => {
  it('unchanged evidence carries every verdict', () => {
    const { ledger } = judged();
    const c = carryVerdicts(record(BODIES, PHASES()), ledger, NOW + 1000);
    expect([...c.values()].map((x) => x.state)).toEqual(['carried', 'carried', 'carried']);
    expect(c.get('echo/echo-0')?.verdict).toBe('false-positive');
    expect(c.has('authority/authority-0')).toBe(false);
  });

  it('editing a member body re-opens every verdict that rests on it, and no other', () => {
    const { ledger } = judged();
    const c = carryVerdicts(record({ ...BODIES, 'b.md': 'bravo body, edited' }, PHASES()), ledger, NOW);
    // echo findings are relations (finding-identity.ts): the pair that touches the edited body is handed out again.
    expect(c.get('echo/echo-0')?.state).toBe('delta');
    expect(c.get('echo/echo-0')?.delta).toEqual({ delta: 1, of: 1, unit: 'pair' });
    expect(c.get('echo/echo-1')?.state).toBe('delta');
    expect(c.get('thresholds/cliff-0')?.state).toBe('carried');
  });

  it('a frontmatter-only edit (same body, new name, description and date) re-opens nothing', () => {
    const { ledger } = judged();
    const rec = record(BODIES, PHASES());
    for (const m of rec.memories) { m.description = 'changed'; m.modifiedMs = 999; m.type = 'project'; }
    expect([...carryVerdicts(rec, ledger, NOW).values()].every((x) => x.state === 'carried')).toBe(true);
  });

  it('a renamed member is not carried: the finding comes back unjudged', () => {
    const { ledger } = judged();
    const phases = [phase('echo', [finding('echo/echo-0', 'Echo family of 2 memories', ['a-renamed.md', 'b.md'])])];
    const rec = record({ 'a-renamed.md': 'alpha body', 'b.md': 'bravo body' }, phases);
    expect(carryVerdicts(rec, ledger, NOW).size).toBe(0);
    expect(unjudgedFindings(rec, ledger, NOW).map((u) => u.finding.id)).toEqual(['echo/echo-0']);
  });

  it('a member-less finding keeps its verdict while only its numbers move, and comes back unjudged when its wording changes', () => {
    // From the real-store check (2026-12-10): counts, ages and percentages drift from one
    // session to the next, and a verdict that re-opened on each would never stand.
    const { ledger } = judged();
    const drift = PHASES();
    drift[1].findings[0].detail = 'count moves from 15 to 3';
    expect(carryVerdicts(record(BODIES, drift), ledger, NOW).get('thresholds/cliff-0')?.state).toBe('carried');
    const reworded = PHASES();
    reworded[1].findings[0].detail = 'count no longer moves';
    const rec = record(BODIES, reworded);
    expect(carryVerdicts(rec, ledger, NOW).has('thresholds/cliff-0')).toBe(false);
    expect(unjudgedFindings(rec, ledger, NOW).map((u) => u.finding.id)).toContain('thresholds/cliff-0');
  });

  it('real-shaped drift: a ledger count, an idea momentum and a survey age do not re-open their verdicts', () => {
    const before = [
      phase('ledger', [finding('ledger/ledger-0', 'Outcome coverage: 88 of 354 streams (24.9%) record a hand-made outcome', [], 'Strict outcomes: 85 success, 3 failure, 266 neutral. 25 streams (7.1%) carry a correction.')]),
      phase('lucid', [finding('lucid/lucid-4', 'Wire the sample module into a shipped entry point', [], 'module-wiring; support 1 source(s), freshness 1.00, momentum 0.04.')]),
      phase('survey', [finding('survey/unwired-src-sample', 'src/sample is not reachable from a shipped entry point', [], 'Adoption test-only; 96 files, 33 test importers, 0 real callers; last change 3 days ago.')]),
    ];
    const after = [
      phase('ledger', [finding('ledger/ledger-0', 'Outcome coverage: 88 of 355 streams (24.8%) record a hand-made outcome', [], 'Strict outcomes: 85 success, 3 failure, 267 neutral. 25 streams (7.0%) carry a correction.')]),
      // The idea moved down the ranking, so its finding id changed; the key does not use the id.
      phase('lucid', [finding('lucid/lucid-9', 'Wire the sample module into a shipped entry point', [], 'module-wiring; support 1 source(s), freshness 0.99, momentum 0.15.')]),
      phase('survey', [finding('survey/unwired-src-sample', 'src/sample is not reachable from a shipped entry point', [], 'Adoption test-only; 97 files, 33 test importers, 0 real callers; last change 4 days ago.')]),
    ];
    const rec0 = record({}, before);
    let ledger: FindingVerdicts = {};
    for (const id of ['ledger/ledger-0', 'lucid/lucid-4', 'survey/unwired-src-sample']) {
      const r = judgeFinding(rec0, id, 'real', { nowMs: NOW }, ledger);
      if ('error' in r) throw new Error(r.error);
      ledger = r.verdicts;
    }
    expect(Object.keys(ledger)).toHaveLength(3);
    const c = carryVerdicts(record({}, after), ledger, NOW + 86_400_000);
    expect([...c.entries()].map(([id, v]) => [id, v.state])).toEqual([['ledger/ledger-0', 'carried'], ['lucid/lucid-9', 'carried'], ['survey/unwired-src-sample', 'carried']]);
  });

  it('judging one of several same-titled member-less findings leaves the others unjudged', () => {
    const t = 'Index line 84 names a path that does not exist';
    const phases = [phase('index-drift', [
      finding('index-drift/drift-0', t, [], 'MEMORY.md line 84 names docs/alpha, which is not in the working tree.'),
      finding('index-drift/drift-1', t, [], 'MEMORY.md line 84 names docs/bravo.md, which is not in the working tree.'),
    ])];
    const rec = record({}, phases);
    const r = judgeFinding(rec, 'index-drift/drift-0', 'stale', { nowMs: NOW });
    if ('error' in r) throw new Error(r.error);
    const c = carryVerdicts(rec, r.verdicts, NOW);
    expect(c.get('index-drift/drift-0')?.state).toBe('carried');
    expect(c.has('index-drift/drift-1')).toBe(false);
    expect(unjudgedFindings(rec, r.verdicts, NOW).map((u) => u.finding.id)).toEqual(['index-drift/drift-1']);
  });

  it('an expired verdict is reported as expired', () => {
    const rec = record(BODIES, PHASES());
    const r = judgeFinding(rec, 'echo/echo-0', 'false-positive', { nowMs: NOW, expiresDays: 30 });
    if ('error' in r) throw new Error(r.error);
    expect(carryVerdicts(rec, r.verdicts, NOW + 29 * 86_400_000).get('echo/echo-0')?.state).toBe('carried');
    expect(carryVerdicts(rec, r.verdicts, NOW + 31 * 86_400_000).get('echo/echo-0')?.state).toBe('expired');
  });
});

describe('H4: a verdict never changes a finding', () => {
  it('carryVerdicts and judgeFinding leave the record and the ledger they were given untouched', () => {
    const rec = record(BODIES, PHASES());
    const before = JSON.stringify(rec);
    const empty: FindingVerdicts = {};
    const r = judgeFinding(rec, 'echo/echo-0', 'false-positive', { nowMs: NOW }, empty);
    if ('error' in r) throw new Error(r.error);
    carryVerdicts(rec, r.verdicts, NOW);
    expect(JSON.stringify(rec)).toBe(before);
    expect(empty).toEqual({});
  });
});

describe('judgeFinding', () => {
  it('accepts a bare id when unambiguous and refuses an unknown id, an ambiguous id or a bad verdict', () => {
    const rec = record(BODIES, PHASES());
    expect('key' in judgeFinding(rec, 'cliff-0', 'stale', { nowMs: NOW })).toBe(true);
    expect(judgeFinding(rec, 'nope-9', 'real', { nowMs: NOW })).toEqual({ error: 'no finding with id nope-9 in the latest dream' });
    const dup = record(BODIES, [phase('a', [finding('a/x-0', 't', [])]), phase('b', [finding('b/x-0', 't', [])])]);
    expect('error' in locateFinding(dup, 'x-0')).toBe(true);
    expect('error' in judgeFinding(rec, 'echo/echo-0', 'maybe' as never, { nowMs: NOW })).toBe(true);
    expect('error' in judgeFinding(rec, 'echo/echo-0', 'real', { nowMs: NOW, expiresDays: 0 })).toBe(true);
  });

  it('stores no memory id or title: only hashes, the phase, the rule, a count, dates and the note', () => {
    const { ledger } = judged();
    const text = JSON.stringify(ledger);
    expect(text).not.toMatch(/a\.md|b\.md|c\.md|Echo family|Cliff/);
    const e = Object.values(ledger)[0];
    expect(Object.keys(e).sort()).toEqual(['digest', 'dreamId', 'identity', 'judgedAt', 'members', 'note', 'phase', 'rule', 'unit', 'units', 'verdict']);
    // Units are hashed member ids with body hashes.
    for (const u of e.units ?? []) expect(u).toMatch(/^[0-9a-f]{16}:[0-9a-f]{16}$/);
    expect(e.judgedAt).toBe('2026-12-10T12:00:00.000Z');
  });

  it('a later verdict on the same finding replaces the earlier one', () => {
    const { rec, ledger } = judged();
    const r = judgeFinding(rec, 'echo/echo-0', 'real', { nowMs: NOW + 5 }, ledger);
    if ('error' in r) throw new Error(r.error);
    expect(Object.keys(r.verdicts).length).toBe(Object.keys(ledger).length);
    expect(r.verdicts[r.key].verdict).toBe('real');
  });
});

describe('ledger file handling', () => {
  it('parseVerdicts keeps well-formed entries and skips everything else', () => {
    const { ledger } = judged();
    const [k, e] = Object.entries(ledger)[0];
    const parsed = parseVerdicts({ [k]: e, 'not-a-key': e, 'fk-00000000000000000000': { verdict: 'perhaps' }, 'fk-11111111111111111111': null });
    expect(Object.keys(parsed)).toEqual([k]);
    expect(parseVerdicts('garbage')).toEqual({});
    expect(parseVerdicts([1, 2])).toEqual({});
    expect(parseVerdicts(null)).toEqual({});
  });

  it('rulePrecision tallies per phase and rule and leaves mixed out of the ratio', () => {
    const { rec, ledger } = judged();
    const r = judgeFinding(rec, 'authority/authority-0', 'mixed', { nowMs: NOW }, ledger);
    if ('error' in r) throw new Error(r.error);
    expect(rulePrecision(r.verdicts)).toEqual([
      { phase: 'authority', rule: 'authority', real: 0, stale: 0, falsePositive: 0, mixed: 1, n: 1, precision: null },
      { phase: 'echo', rule: 'echo', real: 1, stale: 0, falsePositive: 1, mixed: 0, n: 2, precision: 0.5 },
      { phase: 'thresholds', rule: 'cliff', real: 0, stale: 1, falsePositive: 0, mixed: 0, n: 1, precision: 1 },
    ]);
  });

  it('scrubVerdictNotes drops only the notes the withheld check rejects', () => {
    const { ledger } = judged();
    const keys = Object.keys(ledger);
    ledger[keys[0]] = { ...ledger[keys[0]], note: 'see the secret-topic memory' };
    const out = scrubVerdictNotes(ledger, (s) => s.includes('secret-topic'));
    expect(out[keys[0]].note).toBeUndefined();
    expect(out[keys[0]].verdict).toBe(ledger[keys[0]].verdict);
    expect(out[keys[1]].note).toBe('notes/x.md');
  });

  it('unjudgedFindings lists review findings without a standing verdict and skips info findings', () => {
    const { ledger } = judged();
    const rec = record({ ...BODIES, 'a.md': 'alpha body, edited' }, PHASES());
    const u = unjudgedFindings(rec, ledger, NOW);
    expect(u.map((x) => x.finding.id)).toEqual(['echo/echo-0']);
    expect(u[0].previous?.state).toBe('delta');
  });
});
