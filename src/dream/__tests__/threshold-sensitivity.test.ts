import { describe, it, expect } from 'vitest';
import { thresholdSensitivity, echoCounts, isCliff, round3 } from '../threshold-sensitivity.js';
import { runDreamSession } from '../session.js';
import type { MemoryDoc } from '../types.js';

function doc(id: string, body: string, over: Partial<MemoryDoc> = {}): MemoryDoc {
  // One-letter names and empty descriptions add no tokens (tokenize drops 1-char words).
  return { id, name: 'x', description: '', type: 'reference', modifiedMs: 1_000, body, links: [], withheld: false, missingFields: [], ...over };
}

const replay = { dreamId: 'd-test', now: 10_000, lastDreamTs: 0, full: true, sessionsSinceLast: 0, recentOutcomes: [] as never[] };

// Jaccard by construction, groups share no tokens:
//   p1/p2: {aa,bb,cc} vs {aa,bb,dd}             -> 2/4 = 0.5
//   q1/q2: {ee,ff,gg,hh,ii} vs {ee,ff,gg,jj,kk,ll} -> 3/8 = 0.375
//   r1/r2: {mm,nn} vs {mm,oo}                    -> 1/3 = 0.333
const ECHO_DOCS = [
  doc('p1.md', 'aa bb cc'), doc('p2.md', 'aa bb dd'),
  doc('q1.md', 'ee ff gg hh ii'), doc('q2.md', 'ee ff gg jj kk ll'),
  doc('r1.md', 'mm nn'), doc('r2.md', 'mm oo'),
];

describe('isCliff (more than 30% change in one step)', () => {
  it('exactly 30% is not a cliff, just over is', () => {
    expect(isCliff(10, 13)).toBe(false);
    expect(isCliff(10, 7)).toBe(false);
    expect(isCliff(10, 14)).toBe(true);
    expect(isCliff(10, 6)).toBe(true);
    expect(isCliff(20, 26)).toBe(false);
    expect(isCliff(20, 27)).toBe(true);
  });
  it('from 0: any non-zero count is a cliff, 0 to 0 is not', () => {
    expect(isCliff(0, 0)).toBe(false);
    expect(isCliff(0, 1)).toBe(true);
  });
  it('rounds thresholds so the step arithmetic is exact', () => {
    expect(round3(0.35 + 0.05)).toBe(0.4);
    expect(round3(0.35 - 0.05)).toBe(0.3);
    expect(round3(0.12 + 0.01)).toBe(0.13);
  });
});

describe('echoCounts', () => {
  it('counts pairs and families at Jaccard >= threshold', () => {
    const [lo, mid, hi] = echoCounts(ECHO_DOCS, [0.3, 0.35, 0.4]);
    expect([lo.pairs, lo.families]).toEqual([3, 3]);
    expect([mid.pairs, mid.families]).toEqual([2, 2]);
    expect([hi.pairs, hi.families]).toEqual([1, 1]);
  });
  it('a threshold equal to the similarity counts the pair', () => {
    expect(echoCounts(ECHO_DOCS, [0.5])[0].pairs).toBe(1);
  });
  it('chains pairs into one family (single link)', () => {
    // a={aa,bb}, b={aa,bb,cc}, c={bb,cc}: a-b 2/3, b-c 2/3, a-c 1/3. At 0.5: two pairs, one family of three.
    const docs = [doc('a.md', 'aa bb'), doc('b.md', 'aa bb cc'), doc('c.md', 'bb cc')];
    const [p] = echoCounts(docs, [0.5]);
    expect(p).toMatchObject({ pairs: 2, families: 1, members: 3, largest: 3 });
  });
});

describe('thresholdSensitivity', () => {
  it('emits one info finding per threshold and a review finding for a cliff', () => {
    const r = thresholdSensitivity({ docs: ECHO_DOCS, withheldIds: new Set(), replay });
    const echoInfo = r.findings.filter((f) => f.severity === 'info' && f.title.startsWith('echoThreshold'));
    const clusterInfo = r.findings.filter((f) => f.severity === 'info' && f.title.startsWith('clusterThreshold'));
    expect(echoInfo).toHaveLength(1);
    expect(clusterInfo).toHaveLength(1);
    // pairs 2 -> 3 (+50%) and 2 -> 1 (-50%): both steps are cliffs.
    const review = r.findings.filter((f) => f.severity === 'review');
    expect(review).toHaveLength(1);
    expect(review[0].title).toContain('echoThreshold');
    expect(review[0].title).toContain('down to 0.3');
    expect(review[0].title).toContain('up to 0.4');
    expect(r.stats['echo pairs @0.35']).toBe(2);
    expect(r.stats['echo pairs @0.3']).toBe(3);
    // No failure memories: 0 rules everywhere, no cluster cliff.
    expect(r.stats['rule candidates @0.12']).toBe(0);
    expect(r.stats['cluster cliffs']).toBe(0);
    for (const f of r.findings) {
      expect(['info', 'review']).toContain(f.severity);
      expect(f.memoryIds).toEqual([]);
    }
  });

  it('no review finding when no one-step move changes a count by more than 30%', () => {
    // Only p1/p2 (Jaccard 0.5): one pair at 0.3, 0.35 and 0.4.
    const r = thresholdSensitivity({ docs: ECHO_DOCS.slice(0, 2), withheldIds: new Set(), replay });
    expect(r.findings.filter((f) => f.severity === 'review')).toHaveLength(0);
    expect(r.findings).toHaveLength(2);
  });

  it('skips withheld memories and never names them', () => {
    const secretId = 'user_hidden-thing.md';
    const secretName = 'zzsecretname';
    const both = [
      ...ECHO_DOCS,
      doc(secretId, 'aa bb cc', { name: secretName, description: 'qqhiddendesc' }),
      doc('flagged.md', 'ee ff gg hh ii', { name: 'yyflaggedname', withheld: true }),
    ];
    const base = thresholdSensitivity({ docs: ECHO_DOCS, withheldIds: new Set(), replay });
    const r = thresholdSensitivity({ docs: both, withheldIds: new Set([secretId]), replay });
    expect(r.echo).toEqual(base.echo);
    expect(r.stats['withheld (not analysed)']).toBe(2);
    expect(r.stats.analysed).toBe(6);
    const out = JSON.stringify(r);
    for (const s of [secretId, 'user_hidden-thing', secretName, 'qqhiddendesc', 'flagged.md', 'yyflaggedname']) {
      expect(out).not.toContain(s);
    }
  });

  it('defaults to the session thresholds and honours overrides', () => {
    const r = thresholdSensitivity({ docs: ECHO_DOCS, withheldIds: new Set(), replay, echoThreshold: 0.5, clusterThreshold: 0.2 });
    expect(r.echo.map((p) => p.threshold)).toEqual([0.45, 0.5, 0.55]);
    expect(r.cluster.map((p) => p.threshold)).toEqual([0.19, 0.2, 0.21]);
    const d = thresholdSensitivity({ docs: ECHO_DOCS, withheldIds: new Set(), replay });
    expect(d.echo.map((p) => p.threshold)).toEqual([0.3, 0.35, 0.4]);
    expect(d.cluster.map((p) => p.threshold)).toEqual([0.11, 0.12, 0.13]);
  });

  it('matches the echo and replay phase counts of runDreamSession at the defaults (parity guard)', () => {
    const fb = (id: string, body: string, ms: number) =>
      doc(id, body, { type: 'feedback', name: id.replace(/\.md$/, ''), description: 'gotcha ' + body.split(' ').slice(0, 3).join(' '), modifiedMs: ms });
    const docs = [
      ...ECHO_DOCS,
      fb('fb_alpha.md', 'gotcha vitest flake windows rename eperm retry', 2_000),
      fb('fb_beta.md', 'gotcha vitest flake windows rename eperm rerun', 2_100),
      fb('fb_gamma.md', 'footgun clobber install claude settings force', 2_200),
      fb('fb_delta.md', 'footgun clobber install claude settings overwrite', 2_300),
      fb('fb_eps.md', 'bug unrelated tokens here completely different words', 2_400),
    ];
    const rec = runDreamSession({ ...replay, docs, index: null, signals: [] });
    const echo = rec.phases.find((p) => p.id === 'echo')!;
    const rep = rec.phases.find((p) => p.id === 'replay')!;
    expect(rep.stats['rule candidates']).toBeGreaterThan(0);
    const r = thresholdSensitivity({ docs, withheldIds: new Set(), replay });
    expect(r.stats['echo pairs @0.35']).toBe(echo.stats.pairs);
    expect(r.stats['echo families @0.35']).toBe(echo.stats.families);
    expect(r.stats['rule candidates @0.12']).toBe(rep.stats['rule candidates']);
  });
});

describe('thresholdSensitivity: replay-region scope (review findings)', () => {
  const fbd = (id: string, description: string, body: string, ms: number) =>
    doc(id, body, { type: 'feedback', name: id.replace(/\.md$/, ''), description, modifiedMs: ms });
  // Two failure pairs (each pair shares most words), written at 2_000s and 5_000s.
  const OLD_PAIR = [
    fbd('fb_old_one.md', 'gotcha vitest flake windows', 'gotcha vitest flake windows rename eperm retry', 2_000),
    fbd('fb_old_two.md', 'gotcha vitest flake windows', 'gotcha vitest flake windows rename eperm rerun', 2_100),
  ];
  const NEW_PAIR = [
    fbd('fb_new_one.md', 'footgun clobber install claude', 'footgun clobber install claude settings force', 5_000),
    fbd('fb_new_two.md', 'footgun clobber install claude', 'footgun clobber install claude settings overwrite', 5_100),
  ];
  const STORE = [...ECHO_DOCS, ...OLD_PAIR, ...NEW_PAIR];
  const session = (docs: MemoryDoc[], over: Partial<typeof replay>) => runDreamSession({ ...replay, ...over, docs, index: null, signals: [] });
  const phase = (rec: ReturnType<typeof runDreamSession>, id: string) => rec.phases.find((p) => p.id === id)!;

  it('an incremental run whose region holds no failure memory counts over the whole store, not zeros', () => {
    // Rule: an empty replay region must not be reported as "0 rule candidates from 0 failure memories on this store".
    const incremental = { full: false, lastDreamTs: 50_000 };
    expect(phase(session(STORE, incremental), 'replay').stats['rule candidates']).toBe(0);
    const fullRules = phase(session(STORE, {}), 'replay').stats['rule candidates'];
    expect(fullRules).toBe(2); // one rule per pair
    const r = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental } });
    expect(r.stats['rule candidates @0.12']).toBe(fullRules);
    expect(r.cluster.every((p) => p.scope === 'whole store' && p.failures === 4)).toBe(true);
    expect(r.stats['cluster scope']).toBe('whole store');
    const info = r.findings.find((f) => f.title.startsWith('clusterThreshold'))!;
    expect(info.title).toContain('on this store');
    expect(info.title).not.toContain('from 0 failure memories');
    expect(info.detail).toMatch(/fewer than two failure memories/);
  });

  it('older failure memories read since the last dream join the counted region (retrievedIds)', () => {
    // Spec: the counted region matches phaseReplay's, which adds older memories retrieved since the last dream.
    const incremental = { full: false, lastDreamTs: 3_000 };
    const oldIds = OLD_PAIR.map((d) => d.id);
    const without = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental } });
    expect(without.cluster[1].failures).toBe(2);
    const withRead = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental, retrievedIds: oldIds } });
    expect(withRead.cluster.every((p) => p.scope === 'replay region' && p.failures === 4)).toBe(true);
    expect(withRead.stats['rule candidates @0.12']).toBe(2);
    // A full run ignores retrievedIds (its region is already everything).
    const full = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental, full: true, retrievedIds: oldIds } });
    expect(full.stats['rule candidates @0.12']).toBe(2);
  });

  it('a region with a single failure memory cannot form a rule, so it also counts over the whole store', () => {
    // A rule needs at least two failure memories (minClusterSize 2); one new failure gives zeros at any threshold.
    const lone = fbd('fb_lone.md', 'bug in the feed parser', 'bug feed parser drops trailing rows', 60_000);
    const r = thresholdSensitivity({ docs: [...STORE, lone], withheldIds: new Set(), replay: { ...replay, full: false, lastDreamTs: 50_000 } });
    expect(r.stats['cluster scope']).toBe('whole store');
    expect(r.stats['rule candidates @0.12']).toBe(2);
    expect(r.cluster[1].failures).toBe(5);
  });

  it('an incremental run counts only the failures written since the last dream, as the replay phase does', () => {
    const incremental = { full: false, lastDreamTs: 3_000 };
    const rep = phase(session(STORE, incremental), 'replay');
    expect(rep.stats['rule candidates']).toBe(1); // only the new pair is in the region
    const r = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental } });
    expect(r.stats['rule candidates @0.12']).toBe(rep.stats['rule candidates']);
    expect(r.cluster.every((p) => p.scope === 'replay region' && p.failures === 2)).toBe(true);
    expect(r.findings.find((f) => f.title.startsWith('clusterThreshold'))!.title).toContain('replay region');
    // full ignores lastDreamTs: both pairs.
    const full = thresholdSensitivity({ docs: STORE, withheldIds: new Set(), replay: { ...replay, ...incremental, full: true } });
    expect(full.stats['rule candidates @0.12']).toBe(2);
  });

  it('a feedback memory whose failure word is only in its description is a failure memory', () => {
    // FAILURE_VOCAB is applied to description plus body; neither body below has a failure word.
    const docs = [
      fbd('fb_desc_one.md', 'gotcha with the cache', 'cache warm restart order matters here always', 2_000),
      fbd('fb_desc_two.md', 'gotcha with the cache', 'cache warm restart order matters here sometimes', 2_100),
    ];
    const r = thresholdSensitivity({ docs, withheldIds: new Set(), replay });
    expect(r.cluster.map((p) => p.failures)).toEqual([2, 2, 2]);
    expect(r.stats['rule candidates @0.12']).toBe(phase(session(docs, {}), 'replay').stats['rule candidates']);
  });

  it('matches the replay phase when the probe gate holds memories back (parity guard for the hold-back loop)', () => {
    // Every failure memory answers the one-word question "gotcha" equally well; the probe looks at the
    // top 30, oldest first, ties by id. A rule takes its oldest member's time (since 2026-12-10; a rule
    // written "now" used to fall behind the 30 on its own), so a merge can only lose a probe through an
    // id tie at the boundary: 29 older memories, then early_a (30th) and a third memory with the same
    // time whose id sorts before the rule's id. After the merge that memory is 30th and the rule 31st,
    // early_a's probe is lost and early_a is held back. early_b (32nd) and the late pair were never in
    // the top 30, so nothing else is lost and the late pair still merges.
    const L = 'abcdefghijklmnopqrstuvwxyz';
    let k = 0;
    const word = () => { const n = k++; return 'wq' + L[Math.floor(n / 676) % 26] + L[Math.floor(n / 26) % 26] + L[n % 26]; };
    const words = (m: number) => Array.from({ length: m }, word).join(' ');
    const fbg = (id: string, name: string, body: string, ms: number) =>
      doc(id, body, { type: 'feedback', name, description: 'gotcha', modifiedMs: ms });
    const early = words(6);
    const late = words(6);
    const docs = [
      fbg('aa_early_a.md', 'earlya', 'gotcha ' + early + ' ' + words(1), 1_000),
      fbg('aa_early_b.md', 'earlyb', 'gotcha ' + early + ' ' + words(1), 1_001),
      fbg('ab_tie.md', 'tiedoc', 'gotcha ' + words(10), 1_000),
      fbg('fb_late_a.md', 'latea', 'gotcha ' + late + ' ' + words(1), 5_000),
      fbg('fb_late_b.md', 'lateb', 'gotcha ' + late + ' ' + words(1), 5_001),
    ];
    for (let i = 0; i < 29; i++) docs.push(fbg('fb_other_' + i + '.md', 'other' + word(), 'gotcha ' + words(10), 100 + i));
    const rep = phase(session(docs, {}), 'replay');
    expect(rep.stats['held back']).toBe(1);
    expect(rep.stats['rule candidates']).toBe(1);
    const r = thresholdSensitivity({ docs, withheldIds: new Set(), replay });
    const mid = r.cluster[1];
    expect(mid.heldBack).toBe(rep.stats['held back']);
    expect(mid.ruleCandidates).toBe(rep.stats['rule candidates']);
    expect(mid.failures).toBe(rep.stats['failure memories']);
    expect(mid.committed).toBe(true);
  });

  it('flags an echo cliff when only the family count crosses 30%', () => {
    // q1/q2 Jaccard 0.375; t1/t2/t3 pairwise {aa,bb,x} vs {aa,bb,y} = 2/4 = 0.5.
    // 0.35: 4 pairs, 2 families. 0.4: 3 pairs (-25%, no cliff), 1 family (-50%, a cliff).
    const docs = [ECHO_DOCS[2], ECHO_DOCS[3], doc('t1.md', 'aa bb cc'), doc('t2.md', 'aa bb dd'), doc('t3.md', 'aa bb ee')];
    const r = thresholdSensitivity({ docs, withheldIds: new Set(), replay });
    expect([r.stats['echo pairs @0.35'], r.stats['echo pairs @0.4']]).toEqual([4, 3]);
    expect([r.stats['echo families @0.35'], r.stats['echo families @0.4']]).toEqual([2, 1]);
    expect(r.stats['echo cliffs']).toBe(1);
    const review = r.findings.filter((f) => f.severity === 'review');
    expect(review).toHaveLength(1);
    expect(review[0].title).toContain('up to 0.4');
    expect(review[0].detail).toContain('families 2 -> 1');
  });

  it('matches withheld ids by base name (an index line may say sub/x.md)', () => {
    const secret = doc('zz_hiddenthing.md', 'aa bb cc', { name: 'zzhiddenname' });
    const r = thresholdSensitivity({ docs: [...ECHO_DOCS, secret], withheldIds: new Set(['sub/zz_hiddenthing.md']), replay });
    expect(r.stats.analysed).toBe(6);
    expect(r.stats['withheld (not analysed)']).toBe(1);
    expect(r.echo).toEqual(thresholdSensitivity({ docs: ECHO_DOCS, withheldIds: new Set(), replay }).echo);
    expect(JSON.stringify(r)).not.toContain('zzhidden');
  });
});
