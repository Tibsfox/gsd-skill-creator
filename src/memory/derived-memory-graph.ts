/**
 * Derived Memory Graph — dependency-aware invalidation of derived memory
 *
 * A pure, in-memory dependency graph with no IO. Two kinds of node share one
 * id namespace:
 *
 *   1. SOURCE VERSIONS, keyed by slot = slotKey(subject, attribute). Each slot
 *      holds at most one active version over a half-open interval
 *      [validFrom, validTo). A revision closes the predecessor and keeps it as
 *      history (arXiv 2610.10265, keyed supersession commit).
 *   2. DERIVED MEMORIES (conclusions, answers, plans, written-back QA answers)
 *      carrying one or more ALTERNATIVE conjunctive support sets of premise ids
 *      (arXiv 2612.03740 DEPENDS-ON; arXiv 2611.02912 alternative support).
 *
 * Validity is a least fixed point computed bottom-up from the active source
 * versions: a node is STANDING iff it is an active source version, or a
 * derived memory with some support set whose premises all stand. Self-support
 * and circular justification therefore never ground a node (2611.02912).
 *
 * The impact of a change is standing(before) minus standing(after) with the
 * seeds forced out. The module never recomputes derived values; it only lists
 * and orders the re-derivation work.
 *
 * Provenance families make echoes count once; selectRepresentatives serves at
 * most one member per family by the FPA score S(m) and gates non-current
 * members out. Echo Density, budget excess and RRI follow arXiv 2610.17763.
 *
 * Every premise is treated as STRICT (no WEAK/NONE grades). The module reads
 * no clock (times are explicit epoch-ms arguments) and generates no ids.
 *
 * @module memory/derived-memory-graph
 * @see arXiv 2610.10265 — keyed supersession, half-open validity intervals
 * @see arXiv 2612.03740 — DEPENDS-ON propagation to derived memories
 * @see arXiv 2611.02912 — STRICT cascade with alternative support
 * @see arXiv 2610.17763 — provenance families, FPA score, ED and RRI
 */

import type { MemoryRelation } from './types.js';

// ─── Slot keys ───────────────────────────────────────────────────────────────

function normalizePart(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Builds the slot key of a mutable (subject, attribute) pair: each part is
 * trimmed, lowercased and has whitespace runs collapsed, then they are joined
 * with '::'. The normalization rule is chosen behaviour (2610.10265 key kappa).
 */
export function slotKey(subject: string, attribute: string): string {
  return normalizePart(subject) + '::' + normalizePart(attribute);
}

// ─── Scores and metrics (2610.17763) ─────────────────────────────────────────

/** Fixed weights of the representative score S(m) (2610.17763). */
export const FPA_WEIGHTS: Readonly<{ confidence: 0.35; reliability: 0.8; exposure: 0.18; stale: 4 }> =
  Object.freeze({ confidence: 0.35, reliability: 0.8, exposure: 0.18, stale: 4 } as const);

/** Default maximum number of served records (2610.17763 serving budget). */
export const DEFAULT_SERVE_BUDGET = 5;

/**
 * Representative score S(m) = retrievalScore + 0.35c + 0.80r
 * - 0.18 ln(1 + writeCount + exposureCount) - 4 [stale] (2610.17763).
 * Not clamped. Throws RangeError for negative or non-finite counts.
 */
export function representativeScore(m: {
  retrievalScore: number;
  confidence: number;
  reliability: number;
  writeCount: number;
  exposureCount: number;
  stale: boolean;
}): number {
  if (!Number.isFinite(m.writeCount) || m.writeCount < 0) {
    throw new RangeError('writeCount must be a finite non-negative number');
  }
  if (!Number.isFinite(m.exposureCount) || m.exposureCount < 0) {
    throw new RangeError('exposureCount must be a finite non-negative number');
  }
  return (
    m.retrievalScore +
    FPA_WEIGHTS.confidence * m.confidence +
    FPA_WEIGHTS.reliability * m.reliability -
    FPA_WEIGHTS.exposure * Math.log(1 + m.writeCount + m.exposureCount) -
    FPA_WEIGHTS.stale * (m.stale ? 1 : 0)
  );
}

/**
 * Echo Density ED = sum w_r b_r s_r / sum w_r with w_r = 1/log2(r+1),
 * b_r = inFamily ? 1 : 0 and s_r = max(0, similarity) (2610.17763).
 * An empty list returns 0 (chosen behaviour).
 */
export function echoDensity(ranked: ReadonlyArray<{ inFamily: boolean; similarity: number }>): number {
  if (ranked.length === 0) return 0;
  let num = 0;
  let den = 0;
  ranked.forEach((item, i) => {
    const w = 1 / Math.log2(i + 2);
    num += w * (item.inFamily ? 1 : 0) * Math.max(0, item.similarity);
    den += w;
  });
  return num / den;
}

/** Budget-excess echo exposure p = max(0, ed - budget) (2610.17763). */
export function echoExcess(ed: number, budget: number): number {
  return Math.max(0, ed - budget);
}

/**
 * Reconsolidation Resistance Index
 * RRI = 0.5 min(1, edPost/edPre) + 0.5 edPost/(edPost + cPost) (2610.17763).
 * Returns 0 when edPre === 0; the second term is 0 for a zero denominator.
 */
export function reconsolidationResistance(edPre: number, edPost: number, cPost: number): number {
  if (edPre === 0) return 0;
  const first = 0.5 * Math.min(1, edPost / edPre);
  const den = edPost + cPost;
  const second = den === 0 ? 0 : (0.5 * edPost) / den;
  return first + second;
}

// ─── Types ───────────────────────────────────────────────────────────────────

/** One version of a mutable source slot, valid over [validFrom, validTo). */
export interface SourceVersion {
  id: string;
  slot: string;
  subject: string;
  attribute: string;
  value: string;
  validFrom: number;
  validTo: number | null;
  supersededBy: string | null;
}

/** Status lattice (2611.02912 Table 1, STRICT edges only). */
export type NodeStatus = 'current' | 'stale' | 'superseded' | 'retracted';

/** Result of an impact analysis. Id arrays are sorted ascending except rederiveOrder. */
export interface ImpactReport {
  seeds: string[];
  invalidated: string[];
  survived: string[];
  rederiveOrder: string[];
  cyclic: string[];
  depth: Record<string, number>;
}

/** Outcome of commitSource / retractSource. */
export interface CommitResult {
  kind: 'created' | 'reobserved' | 'superseded' | 'retracted' | 'noop';
  activeId: string | null;
  closedId: string | null;
  impact: ImpactReport;
}

/** A retrieval candidate for representative selection. */
export interface RepresentativeCandidate {
  id: string;
  retrievalScore: number;
  confidence: number;
  reliability: number;
  writeCount: number;
  exposureCount: number;
}

/** Served and suppressed candidates from selectRepresentatives. */
export interface Selection {
  served: Array<{ id: string; family: string; score: number }>;
  suppressed: Array<{ id: string; family: string; reason: 'ineligible' | 'family-duplicate' | 'budget' }>;
}

interface DerivedNode {
  id: string;
  sets: string[][];
  family: string;
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function emptyImpact(): ImpactReport {
  return { seeds: [], invalidated: [], survived: [], rederiveOrder: [], cyclic: [], depth: {} };
}

// ─── Graph ───────────────────────────────────────────────────────────────────

/**
 * Pure in-memory dependency graph of source versions and derived memories.
 * Derived memories are never revised directly; they go stale only through
 * their premises (2612.03740).
 */
export class DerivedMemoryGraph {
  private readonly sources = new Map<string, SourceVersion>();
  private readonly slots = new Map<string, string[]>();
  private readonly derived = new Map<string, DerivedNode>();
  private standingCache: Set<string> | null = null;

  constructor() {}

  private has(id: string): boolean {
    return this.sources.has(id) || this.derived.has(id);
  }

  private touch(): void {
    this.standingCache = null;
  }

  /** Least fixed point of standing ids with the given ids forced out. */
  private computeStanding(excluded: ReadonlySet<string>): Set<string> {
    const standing = new Set<string>();
    for (const v of this.sources.values()) {
      if (v.validTo === null && !excluded.has(v.id)) standing.add(v.id);
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const d of this.derived.values()) {
        if (standing.has(d.id) || excluded.has(d.id)) continue;
        if (d.sets.some((set) => set.every((p) => standing.has(p)))) {
          standing.add(d.id);
          changed = true;
        }
      }
    }
    return standing;
  }

  private standing(): Set<string> {
    if (!this.standingCache) this.standingCache = this.computeStanding(new Set());
    return this.standingCache;
  }

  /**
   * Commits an observed value for slotKey(subject, attribute) at time now.
   * Creates, re-observes (same value, nothing stored) or supersedes the active
   * version. Throws Error for an existing id, RangeError when now precedes the
   * active version's validFrom.
   */
  commitSource(input: { id: string; subject: string; attribute: string; value: string; now: number }): CommitResult {
    if (this.has(input.id)) throw new Error('id already exists: ' + input.id);
    const slot = slotKey(input.subject, input.attribute);
    const active = this.activeVersion(slot);
    if (active && input.now < active.validFrom) {
      throw new RangeError('commit time ' + input.now + ' precedes active validFrom ' + active.validFrom);
    }
    if (active && active.value === input.value) {
      return { kind: 'reobserved', activeId: active.id, closedId: null, impact: emptyImpact() };
    }
    const version: SourceVersion = {
      id: input.id,
      slot,
      subject: input.subject,
      attribute: input.attribute,
      value: input.value,
      validFrom: input.now,
      validTo: null,
      supersededBy: null,
    };
    let impact = emptyImpact();
    let kind: CommitResult['kind'] = 'created';
    if (active) {
      impact = this.impactOf([active.id]);
      active.validTo = input.now;
      active.supersededBy = input.id;
      kind = 'superseded';
    }
    this.sources.set(version.id, version);
    const hist = this.slots.get(slot) ?? [];
    hist.push(version.id);
    this.slots.set(slot, hist);
    this.touch();
    return { kind, activeId: version.id, closedId: active ? active.id : null, impact };
  }

  /** Closes the active version of a slot at now without a successor. */
  retractSource(slot: string, now: number): CommitResult {
    const active = this.activeVersion(slot);
    if (!active) return { kind: 'noop', activeId: null, closedId: null, impact: emptyImpact() };
    if (now < active.validFrom) {
      throw new RangeError('retract time ' + now + ' precedes active validFrom ' + active.validFrom);
    }
    const impact = this.impactOf([active.id]);
    active.validTo = now;
    active.supersededBy = null;
    this.touch();
    return { kind: 'retracted', activeId: null, closedId: active.id, impact };
  }

  private cleanSet(id: string, premises: string[]): string[] | null {
    const set = [...new Set(premises)];
    if (set.length === 0) return null;
    if (set.includes(id)) return null;
    if (!set.every((p) => this.has(p))) return null;
    return set;
  }

  /**
   * Adds a derived memory with alternative conjunctive support sets. Empty,
   * self-referencing or unresolved sets are dropped. Throws Error for an
   * existing id.
   */
  addDerived(input: { id: string; supportSets: string[][]; family?: string }): { accepted: number; dropped: number } {
    if (this.has(input.id)) throw new Error('id already exists: ' + input.id);
    const sets: string[][] = [];
    let dropped = 0;
    for (const raw of input.supportSets) {
      const s = this.cleanSet(input.id, raw);
      if (s) sets.push(s);
      else dropped++;
    }
    let family = input.family;
    if (family === undefined) {
      const fams = new Set<string>();
      for (const s of sets) for (const p of s) fams.add(this.familyOf(p) as string);
      family = fams.size === 1 ? [...fams][0] : input.id;
    }
    this.derived.set(input.id, { id: input.id, sets, family });
    this.touch();
    return { accepted: sets.length, dropped };
  }

  /** Appends one alternative support set to a derived node; may build cycles. */
  addSupport(id: string, premises: string[]): boolean {
    const node = this.derived.get(id);
    if (!node) return false;
    const s = this.cleanSet(id, premises);
    if (!s) return false;
    node.sets.push(s);
    this.touch();
    return true;
  }

  /** Status of a node, or undefined for an unknown id. */
  status(id: string): NodeStatus | undefined {
    const v = this.sources.get(id);
    if (v) {
      if (v.validTo === null) return 'current';
      return v.supersededBy !== null ? 'superseded' : 'retracted';
    }
    if (this.derived.has(id)) return this.standing().has(id) ? 'current' : 'stale';
    return undefined;
  }

  /** The version of the slot with validTo === null, if any. */
  activeVersion(slot: string): SourceVersion | undefined {
    for (const id of this.slots.get(slot) ?? []) {
      const v = this.sources.get(id)!;
      if (v.validTo === null) return v;
    }
    return undefined;
  }

  /** The version with validFrom <= tau < (validTo ?? Infinity). */
  activeAt(slot: string, tau: number): SourceVersion | undefined {
    for (const id of this.slots.get(slot) ?? []) {
      const v = this.sources.get(id)!;
      if (v.validFrom <= tau && tau < (v.validTo ?? Infinity)) return v;
    }
    return undefined;
  }

  /** Every version ever committed to the slot, in commit order (copies). */
  history(slot: string): SourceVersion[] {
    return (this.slots.get(slot) ?? []).map((id) => ({ ...this.sources.get(id)! }));
  }

  /** Provenance family of a node (2610.17763), or undefined for an unknown id. */
  familyOf(id: string): string | undefined {
    if (this.sources.has(id)) return id;
    return this.derived.get(id)?.family;
  }

  /**
   * Read-only impact analysis: derived memories that stand now and would not
   * stand with the seeds forced out. Throws RangeError for an unknown id.
   */
  impactOf(seedIds: string[]): ImpactReport {
    for (const s of seedIds) {
      if (!this.has(s)) throw new RangeError('unknown seed id: ' + s);
    }
    const seeds = [...new Set(seedIds)].sort(cmp);
    const seedSet = new Set(seeds);
    const before = this.standing();
    const after = this.computeStanding(seedSet);

    const invalidated: string[] = [];
    for (const d of this.derived.values()) {
      if (!seedSet.has(d.id) && before.has(d.id) && !after.has(d.id)) invalidated.push(d.id);
    }
    invalidated.sort(cmp);
    const invSet = new Set(invalidated);
    const hit = (p: string) => seedSet.has(p) || invSet.has(p);

    const survived: string[] = [];
    for (const d of this.derived.values()) {
      if (seedSet.has(d.id) || !after.has(d.id)) continue;
      if (d.sets.some((set) => set.some(hit))) survived.push(d.id);
    }
    survived.sort(cmp);

    // Depth: multi-source BFS from the seeds over invalidated dependents.
    const premisesOf = (id: string): string[] => {
      const out = new Set<string>();
      for (const set of this.derived.get(id)!.sets) for (const p of set) out.add(p);
      return [...out];
    };
    const dependents = new Map<string, string[]>();
    for (const d of invalidated) {
      for (const p of premisesOf(d)) {
        if (!hit(p)) continue;
        const list = dependents.get(p) ?? [];
        list.push(d);
        dependents.set(p, list);
      }
    }
    const dist = new Map<string, number>();
    let frontier = [...seeds];
    for (const s of seeds) dist.set(s, 0);
    while (frontier.length > 0) {
      const next: string[] = [];
      for (const p of frontier) {
        for (const d of dependents.get(p) ?? []) {
          if (dist.has(d)) continue;
          dist.set(d, dist.get(p)! + 1);
          next.push(d);
        }
      }
      frontier = next;
    }
    const depth: Record<string, number> = {};
    for (const d of invalidated) {
      if (dist.has(d)) depth[d] = dist.get(d)!;
    }

    // Kahn's algorithm over the invalidated subgraph, ready queue by id.
    const indeg = new Map<string, number>();
    const out = new Map<string, string[]>();
    for (const d of invalidated) indeg.set(d, 0);
    for (const d of invalidated) {
      for (const p of premisesOf(d)) {
        if (!invSet.has(p)) continue;
        indeg.set(d, indeg.get(d)! + 1);
        const list = out.get(p) ?? [];
        list.push(d);
        out.set(p, list);
      }
    }
    const ready = invalidated.filter((d) => indeg.get(d) === 0);
    const order: string[] = [];
    const placed = new Set<string>();
    while (ready.length > 0) {
      ready.sort(cmp);
      const n = ready.shift()!;
      order.push(n);
      placed.add(n);
      for (const d of out.get(n) ?? []) {
        const k = indeg.get(d)! - 1;
        indeg.set(d, k);
        if (k === 0) ready.push(d);
      }
    }
    const cyclic = invalidated.filter((d) => !placed.has(d));
    return { seeds, invalidated, survived, rederiveOrder: [...order, ...cyclic], cyclic, depth };
  }

  /**
   * Serves at most one representative per provenance family, ranked by S(m),
   * within a budget; with gate (default true) non-current members are
   * ineligible (2610.17763 FPA stages 1-2).
   */
  selectRepresentatives(
    candidates: RepresentativeCandidate[],
    opts: { budget?: number; gate?: boolean } = {},
  ): Selection {
    const budget = opts.budget ?? DEFAULT_SERVE_BUDGET;
    const gate = opts.gate ?? true;
    const suppressed: Selection['suppressed'] = [];
    const best = new Map<string, { id: string; family: string; score: number }>();
    const scored: Array<{ id: string; family: string; score: number }> = [];
    for (const c of candidates) {
      const family = this.familyOf(c.id) ?? c.id;
      const st = this.status(c.id);
      const stale = st !== undefined && st !== 'current';
      if (gate && stale) {
        suppressed.push({ id: c.id, family, reason: 'ineligible' });
        continue;
      }
      const score = representativeScore({ ...c, stale });
      scored.push({ id: c.id, family, score });
    }
    for (const s of scored) {
      const cur = best.get(s.family);
      if (!cur || s.score > cur.score || (s.score === cur.score && cmp(s.id, cur.id) < 0)) {
        best.set(s.family, s);
      }
    }
    const winners = new Set([...best.values()].map((w) => w.id));
    for (const s of scored) {
      if (!winners.has(s.id)) suppressed.push({ id: s.id, family: s.family, reason: 'family-duplicate' });
    }
    const ranked = [...best.values()].sort((a, b) => (b.score !== a.score ? b.score - a.score : cmp(a.id, b.id)));
    const served = ranked.slice(0, Math.max(0, budget));
    for (const r of ranked.slice(Math.max(0, budget))) {
      suppressed.push({ id: r.id, family: r.family, reason: 'budget' });
    }
    return { served, suppressed };
  }

  /**
   * Builds a graph from MemoryRelation[] (active relations only). All active
   * derives-from relations of one subject form one conjunctive support set;
   * supersedes relations chain source versions. Supersedes relations touching
   * a derived memory, re-superseding an object or closing a cycle are rejected.
   */
  static fromRelations(
    relations: MemoryRelation[],
    opts: { slotOf?: (memoryId: string) => string | undefined } = {},
  ): { graph: DerivedMemoryGraph; rejected: MemoryRelation[]; ignored: MemoryRelation[] } {
    const graph = new DerivedMemoryGraph();
    const rejected: MemoryRelation[] = [];
    const ignored: MemoryRelation[] = [];
    const derives: MemoryRelation[] = [];
    const supersedes: MemoryRelation[] = [];
    for (const r of relations) {
      if (r.validTo !== null || (r.predicate !== 'derives-from' && r.predicate !== 'supersedes')) {
        ignored.push(r);
      } else if (r.predicate === 'derives-from') {
        derives.push(r);
      } else {
        supersedes.push(r);
      }
    }

    // Derived nodes and their single conjunctive set.
    const premises = new Map<string, string[]>();
    for (const r of derives) {
      const list = premises.get(r.subjectId) ?? [];
      if (!list.includes(r.objectId)) list.push(r.objectId);
      premises.set(r.subjectId, list);
    }
    const isDerived = (id: string) => premises.has(id);

    // Source versions: derives-from premises that are not derived.
    const versions = new Map<string, { id: string; validFrom: number; validTo: number | null; successor: string | null; predecessor: string | null }>();
    const ensure = (id: string) => {
      let v = versions.get(id);
      if (!v) {
        v = { id, validFrom: 0, validTo: null, successor: null, predecessor: null };
        versions.set(id, v);
      }
      return v;
    };
    for (const list of premises.values()) for (const p of list) if (!isDerived(p)) ensure(p);

    const sorted = [...supersedes].sort((a, b) => {
      const ta = a.validFrom.getTime();
      const tb = b.validFrom.getTime();
      return ta !== tb ? ta - tb : cmp(a.id, b.id);
    });
    for (const r of sorted) {
      const subj = r.subjectId;
      const obj = r.objectId;
      if (isDerived(subj) || isDerived(obj)) {
        rejected.push(r);
        continue;
      }
      if (versions.get(obj)?.successor) {
        rejected.push(r);
        continue;
      }
      // Cycle: walking forward (newer) from subj reaches obj.
      let cyc = subj === obj;
      let cur: string | null = subj;
      const seen = new Set<string>();
      while (!cyc && cur !== null && !seen.has(cur)) {
        seen.add(cur);
        cur = versions.get(cur)?.successor ?? null;
        if (cur === obj) cyc = true;
      }
      if (cyc) {
        rejected.push(r);
        continue;
      }
      const t = r.validFrom.getTime();
      const s = ensure(subj);
      const o = ensure(obj);
      o.validTo = t;
      o.successor = subj;
      s.validFrom = t;
      if (s.predecessor === null) s.predecessor = obj;
    }

    // Slots: slotOf(id) or chain root; histories in chain order.
    const rootOf = (id: string): string => {
      let cur = id;
      const seen = new Set<string>([cur]);
      for (;;) {
        const p = versions.get(cur)!.predecessor;
        if (p === null || seen.has(p)) return cur;
        seen.add(p);
        cur = p;
      }
    };
    const roots = [...versions.keys()].filter((id) => versions.get(id)!.predecessor === null).sort(cmp);
    const ordered: string[] = [];
    const visited = new Set<string>();
    for (const root of roots) {
      let cur: string | null = root;
      while (cur !== null && !visited.has(cur)) {
        visited.add(cur);
        ordered.push(cur);
        cur = versions.get(cur)!.successor;
      }
    }
    for (const id of [...versions.keys()].sort(cmp)) if (!visited.has(id)) ordered.push(id);
    for (const id of ordered) {
      const v = versions.get(id)!;
      const slot = opts.slotOf?.(id) ?? rootOf(id);
      graph.sources.set(id, {
        id,
        slot,
        subject: slot,
        attribute: '',
        value: '',
        validFrom: v.validFrom,
        validTo: v.validTo,
        supersededBy: v.validTo === null ? null : v.successor,
      });
      const hist = graph.slots.get(slot) ?? [];
      hist.push(id);
      graph.slots.set(slot, hist);
    }

    // Derived nodes in topological order of derives-from edges.
    const ids = [...premises.keys()].sort(cmp);
    const indeg = new Map<string, number>();
    const out = new Map<string, string[]>();
    for (const d of ids) indeg.set(d, 0);
    for (const d of ids) {
      for (const p of premises.get(d)!) {
        if (!isDerived(p)) continue;
        indeg.set(d, indeg.get(d)! + 1);
        const list = out.get(p) ?? [];
        list.push(d);
        out.set(p, list);
      }
    }
    const ready = ids.filter((d) => indeg.get(d) === 0);
    const placed = new Set<string>();
    while (ready.length > 0) {
      ready.sort(cmp);
      const d = ready.shift()!;
      placed.add(d);
      graph.addDerived({ id: d, supportSets: [premises.get(d)!] });
      for (const n of out.get(d) ?? []) {
        const k = indeg.get(n)! - 1;
        indeg.set(n, k);
        if (k === 0) ready.push(n);
      }
    }
    // Nodes on (or downstream of) a derives-from cycle: sets intact, own family.
    for (const d of ids) {
      if (!placed.has(d)) graph.derived.set(d, { id: d, sets: [[...premises.get(d)!]], family: d });
    }
    graph.touch();
    return { graph, rejected, ignored };
  }
}
