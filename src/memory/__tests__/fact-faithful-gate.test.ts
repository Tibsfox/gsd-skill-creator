/**
 * Damage harness for the dream pass's fact-presence check
 * (src/memory/dream-pass.ts, src/memory/fact-tokens.ts).
 *
 * The bars are the acceptance lines of the Fact-Faithful Consolidation Gate
 * specification (2026-12-10), not values read off the implementation:
 *   - merges that strip store-unique tokens, swap a number or truncate a
 *     member are refused at least 80% of the time;
 *   - a lossless plan (the default token union, or a plain concatenation) is
 *     never refused by the fact check;
 *   - the verdict on a lossless plan is the same at two pass times.
 * A dropped negation is this suite's own addition (the scorer's tokenizer
 * drops "not" and "no"), held to the same 80% bar.
 *
 * The store is synthetic (pseudo-words); no real memory text is used. The
 * certificate's coverage and length gates are switched off (tauR 0, eta 1e9)
 * so that the fact check is measured alone, as in the prototype.
 */

import { describe, it, expect } from 'vitest';
import { runDreamPass, type DreamRecord } from '../dream-pass.js';
import { tokenize } from '../scorer.js';
import type { MemoryEntry } from '../../types/memory.js';

// ─── Synthetic store ─────────────────────────────────────────────────────────

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SYL = ['ka', 'zo', 'ri', 'mu', 'te', 'van', 'qui', 'lor', 'pex', 'dun', 'sha', 'bri', 'tol', 'gex', 'num', 'fae'];
const TOPIC = ['build', 'release', 'hook', 'cache', 'index', 'memory', 'probe', 'skill', 'agent', 'test', 'deploy', 'config', 'schema', 'router', 'ledger', 'shader', 'vitest', 'commit', 'branch', 'wiki'];
const VERB = ['breaks', 'needs', 'skips', 'rewrites', 'blocks', 'retries', 'pins', 'drops', 'logs', 'checks'];

interface Doc { id: string; text: string; blocks: string[]; failure: boolean }

function synthStore(seed: number, plain = 60, clusters = 8, size = 4): Doc[] {
  const r = rng(seed);
  const used = new Set<string>();
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const pseudo = (): string => {
    for (;;) {
      let w = '';
      const n = 3 + Math.floor(r() * 2);
      for (let i = 0; i < n; i++) w += pick(SYL);
      if (!used.has(w)) { used.add(w); return w; }
    }
  };
  const docs: Doc[] = [];
  const mk = (i: number, tA: string, tB: string, shared: string[], failure: boolean): Doc => {
    const head = tA + ' ' + pseudo() + ' ' + tB + '. ' + tA + ' ' + pick(VERB) + ' ' + tB + (failure ? ' gotcha ' + shared.slice(0, 3).join(' ') : '') + '.';
    const p1 = 'The ' + tA + ' ' + pick(VERB) + ' the ' + tB + '. Seen in v1.49.' + (1000 + Math.floor(r() * 200)) + ' on port ' + (8000 + Math.floor(r() * 900)) + ' after ' + (2 + Math.floor(r() * 7)) + ' retries.';
    const p2 = 'Fact: ' + pseudo() + ' ' + pick(VERB) + ' ' + pick(TOPIC) + '. Also ' + pseudo() + ' ' + pick(VERB) + ' ' + pick(TOPIC) + '.';
    const p3 = 'Rule: never ' + pick(VERB).replace(/s$/, '') + ' the ' + pseudo() + ' ' + pick(TOPIC) + '. Why: ' + pick(TOPIC) + ' ' + pick(VERB) + ' ' + pick(TOPIC) + ' ' + shared.join(' ') + '.';
    const blocks = [head, p1, p2, p3];
    return { id: 'syn_' + String(i).padStart(4, '0'), text: blocks.join('\n\n'), blocks, failure };
  };
  let i = 0;
  for (; i < plain; i++) docs.push(mk(i, pick(TOPIC), pick(TOPIC), [], false));
  for (let c = 0; c < clusters; c++) {
    const shared = Array.from({ length: 12 }, pseudo);
    const tA = pick(TOPIC);
    const tB = pick(TOPIC);
    for (let k = 0; k < size; k++, i++) docs.push(mk(i, tA, tB, shared, true));
  }
  return docs;
}

function records(docs: readonly Doc[]): DreamRecord[] {
  return docs.map((d, i) => ({
    entry: { id: d.id, content: d.text, ts: 1_700_000_000_000 + i * 1000, alpha: 1, beta: 1, gamma: 0.5, score: 0.5 },
    outcome: d.failure ? 'failure' : 'neutral',
    domain: 'feedback',
    context: 'ctx-' + (i % 4),
  }));
}

// ─── Summarizers: one lossless, four that damage one member ──────────────────

type Damage = 'concat' | 'strip-unique' | 'number-swap' | 'truncate' | 'drop-negation';

function uniqueTokens(docs: readonly Doc[]): Map<string, Set<string>> {
  const df = new Map<string, number>();
  const sets = docs.map((d) => tokenize(d.text));
  for (const s of sets) for (const t of s) df.set(t, (df.get(t) ?? 0) + 1);
  return new Map(docs.map((d, i) => [d.id, new Set([...sets[i]].filter((t) => df.get(t) === 1))]));
}

/** A summarizer that concatenates the members after damaging one of them; records which merges it changed. */
function summarizer(docs: readonly Doc[], kind: Damage, trial: number, changed: Set<string>) {
  const uniq = uniqueTokens(docs);
  const byId = new Map(docs.map((d) => [d.id, d]));
  return (members: MemoryEntry[]): string => {
    const key = members.map((m) => m.id).sort().join('|');
    const r = rng(trial * 7919 + members.length * 31 + key.length);
    const victim = Math.floor(r() * members.length);
    const parts = members.map((m, idx) => {
      if (idx !== victim || kind === 'concat') return m.content;
      const doc = byId.get(m.id) as Doc;
      let out = m.content;
      if (kind === 'strip-unique') {
        const drop = uniq.get(m.id) as Set<string>;
        out = m.content.split(/(\s+)/).filter((w) => { for (const t of tokenize(w)) if (drop.has(t)) return false; return true; }).join('');
      } else if (kind === 'number-swap') {
        const ms = [...m.content.matchAll(/\d+/g)];
        const hit = ms[Math.floor(r() * ms.length)];
        out = m.content.slice(0, hit.index) + String(Number(hit[0]) + 1) + m.content.slice((hit.index as number) + hit[0].length);
      } else if (kind === 'truncate') {
        out = doc.blocks[0];
      } else if (kind === 'drop-negation') {
        out = m.content.replace(/\bnever /g, '');
      }
      if (out !== m.content) changed.add(key);
      return out;
    });
    return parts.join('\n');
  };
}

// clusterThreshold 0.3 separates the eight planted clusters; at the dream's 0.12 the
// greedy centroid absorbs them into two, which leaves too few merges to measure.
const CFG = { maxRegionTokens: 1_000_000, clusterThreshold: 0.3, tauR: 0, eta: 1e9 };
const INPUT = { passId: 'ffg', now: 2e12, lastPassTs: 0, sessionsSinceLast: 10, recentOutcomes: [] as const, probes: [], force: true };

function detection(kind: Damage, seeds: number[], trials: number): { damaged: number; refused: number; clusters: number } {
  let damaged = 0, refused = 0, clusters = 0;
  for (const seed of seeds) {
    const docs = synthStore(seed);
    for (let t = 0; t < trials; t++) {
      const changed = new Set<string>();
      const res = runDreamPass(records(docs), { ...INPUT, recentOutcomes: [] }, { ...CFG, summarize: summarizer(docs, kind, t, changed) });
      const refusedKeys = new Set(res.refusedMerges.filter((m) => m.reasons.includes('fact-presence')).map((m) => [...m.sourceIds].sort().join('|')));
      clusters += res.rules.length + res.refusedMerges.length;
      for (const k of changed) { damaged++; if (refusedKeys.has(k)) refused++; }
      if (kind === 'concat') refused += refusedKeys.size;
    }
  }
  return { damaged, refused, clusters };
}

const SEEDS = [42, 43, 44, 45, 46];

describe('fact-presence gate: lossless plans', () => {
  it('the default token union is never refused by the fact check', () => {
    let merges = 0;
    for (const seed of SEEDS) {
      const res = runDreamPass(records(synthStore(seed)), { ...INPUT, recentOutcomes: [] }, CFG);
      expect(res.refusedMerges.filter((m) => m.reasons.includes('fact-presence'))).toEqual([]);
      expect(res.factReport.refused).toBe(0);
      expect(res.factReport.checked).toBe(res.rules.length + res.refusedMerges.length);
      merges += res.rules.length;
    }
    expect(merges).toBeGreaterThanOrEqual(SEEDS.length * 6);
  });

  it('a plain concatenation of the members is never refused by the fact check', () => {
    const d = detection('concat', SEEDS, 1);
    expect(d.clusters).toBeGreaterThanOrEqual(SEEDS.length * 6);
    expect(d.refused).toBe(0);
  });

  it('the verdict on the lossless plan is the same at two pass times', () => {
    const docs = synthStore(42);
    const at = (now: number) => {
      const res = runDreamPass(records(docs), { ...INPUT, now, recentOutcomes: [] }, CFG);
      return { committed: res.committed, rules: res.rules.length, refused: res.refusedMerges.length, lost: res.probeReport.lostIds.length };
    };
    expect(at(1_700_000_000_000 + 60_000)).toEqual(at(2e12));
  });
});

describe('fact-presence gate: damaged merges are refused (spec bar: at least 80%)', () => {
  for (const kind of ['strip-unique', 'number-swap', 'truncate', 'drop-negation'] as const) {
    it(kind, () => {
      const d = detection(kind, SEEDS, 10);
      expect(d.damaged).toBeGreaterThanOrEqual(200);
      expect(d.refused / d.damaged).toBeGreaterThanOrEqual(0.8);
    });
  }
});

describe('fact-presence gate: switches and reporting', () => {
  it('factCheck false restores the earlier behaviour: a number swap is committed', () => {
    const docs = synthStore(42);
    const changed = new Set<string>();
    const res = runDreamPass(records(docs), { ...INPUT, recentOutcomes: [] }, { ...CFG, factCheck: false, summarize: summarizer(docs, 'number-swap', 0, changed) });
    expect(changed.size).toBeGreaterThan(0);
    expect(res.refusedMerges.filter((m) => m.reasons.includes('fact-presence'))).toEqual([]);
    expect(res.factReport).toEqual({ checked: 0, refused: 0, missingByKind: {}, routineKept: 0 });
  });

  it('the report carries counts by kind and no token', () => {
    const docs = synthStore(43);
    const res = runDreamPass(records(docs), { ...INPUT, recentOutcomes: [] }, { ...CFG, summarize: summarizer(docs, 'truncate', 0, new Set()) });
    expect(res.factReport.refused).toBeGreaterThan(0);
    for (const [k, n] of Object.entries(res.factReport.missingByKind)) {
      expect(['number', 'version', 'date', 'path', 'sha', 'identifier', 'negation', 'unique', 'error']).toContain(k);
      expect(n).toBeGreaterThan(0);
    }
  });

  it('a routine record whose number its neighbours do not hold is kept, not dropped', () => {
    const mk = (id: string, content: string, ts: number): DreamRecord => ({ entry: { id, content, ts, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success' });
    const bank = [
      mk('old', 'gateway listens port 8100 default config', 10),
      mk('same', 'gateway listens port 8100 default config', 200),
      mk('diff', 'gateway listens port 8200 default config', 210),
    ];
    const res = runDreamPass(bank, { passId: 'r', now: 1000, lastPassTs: 100, sessionsSinceLast: 10, recentOutcomes: [], probes: [], force: true }, { evokeTau: 0.5 });
    expect(res.droppedRoutineIds).toEqual(['same']);
    expect(res.factReport.routineKept).toBe(1);
    expect(res.bank.map((r) => r.entry.id)).toContain('diff');
  });
});
