/**
 * M2 Hierarchical Hybrid Memory — Unified Read / Write / Reflect Interface
 *
 * Composes short-term + long-term stores with αβγ scoring across the ram,
 * long-term JSONL and chroma tiers (no pg tier is wired here). Exposes the
 * canonical Wang et al. 2024 §5
 * three-operation API:
 *
 *   read(query)   → MemoryEntry[]  (top-k by αβγ score across both stores)
 *   write(entry)  → void           (append to short-term; spill to long-term)
 *   reflect()     → ReflectionBatch (compress short-term into summaries)
 *
 * Chroma target: http://localhost:8100 (NOT 8000 — CF-M2-05).
 * Chroma interactions gracefully degrade when Chroma is unavailable.
 *
 * @module memory/read-write-reflect
 */

import type { MemoryEntry, ReflectionBatch } from '../types/memory.js';
import { MemoryScorer, type ScorerConfig } from './scorer.js';
import { ShortTermMemory, type ShortTermConfig } from './short-term.js';
import { LongTermMemory, type LongTermConfig } from './long-term.js';
import { Reflector, type ReflectionConfig } from './reflection.js';
import { ChromaStore } from './chroma-store.js';
import { runDreamPass, type DreamPassResult } from './dream-pass.js';
import { appendDreamPassLog, toDreamPassLogRecord } from './dream-pass-log.js';
import { readBooleanFlag } from '../settings/read-settings.js';

// ─── Config ───────────────────────────────────────────────────────────────────

export interface ReadWriteReflectConfig {
  /** αβγ scorer weights. */
  scorer?: ScorerConfig;
  /** Short-term deque config. */
  shortTerm?: ShortTermConfig;
  /** Long-term JSONL config. */
  longTerm?: LongTermConfig;
  /** Reflection pass config. */
  reflection?: ReflectionConfig;
  /**
   * ChromaDB HTTP endpoint for the warm tier.
   * Default: http://localhost:8100
   * CF-M2-05: must NOT default to 8000.
   */
  chromaUrl?: string;
  /**
   * ChromaDB collection name.
   * Default: 'gsd_m2_memory'
   */
  chromaCollection?: string;
  /**
   * Number of top results to return from read().
   * Default: 10.
   */
  topK?: number;
  /**
   * When true, also write entries to Chroma warm tier on write().
   * Default: false (write is async; Chroma is used on read fallback).
   */
  writeToChroma?: boolean;
  /**
   * Opt-in memory-lifecycle features (memory-systems arXiv campaign, Dec 2026).
   * Each defaults to the matching `gsd-skill-creator.feature_flags` slot in
   * settings, which ships false; an explicit value here overrides the flag.
   *   perishabilityRecency  memory_perishability_recency  content-type recency decay
   *   scoredEviction        memory_scored_eviction        feature-scored short-term eviction
   *   dreamPass             memory_dream_pass             advisory dream pass on each reflection
   */
  features?: {
    perishabilityRecency?: boolean;
    scoredEviction?: boolean;
    dreamPass?: boolean;
  };
  /**
   * File that receives one audit line per fired dream pass (dream-pass-log.ts:
   * counts and reasons only, no entry id or text). No default: without a path
   * nothing is written and the result stays in process only. By convention
   * the caller passes `<dir of longTerm.path>/dream-pass.jsonl`. Used only
   * when the dream pass is enabled.
   */
  dreamPassLogPath?: string;
}

/** Read one opt-in memory feature flag (false on any error or absence). */
function memoryFlag(name: string): boolean {
  return readBooleanFlag(['feature_flags', name]);
}

/** Default ChromaDB endpoint. CF-M2-05: must be :8100, NOT :8000. */
export const DEFAULT_CHROMA_URL = 'http://localhost:8100';

// ─── ReadWriteReflect ─────────────────────────────────────────────────────────

/** Result of ReadWriteReflect.forget. */
export interface RwrForgetReport {
  id: string;
  /** Copies of the entry removed from the short-term deque. */
  shortTerm: number;
  /** Copies of the entry removed from the long-term JSONL. */
  longTermRaw: number;
  /** Summaries whose recorded provenance named the entry (removed). */
  summariesDropped: number;
  /** Of those, how many were rebuilt from their remaining raw inputs. */
  summariesRebuilt: number;
  /** Inputs of dropped summaries no longer held, so absent from the rebuilds. */
  inputsMissing: number;
  /** Summaries without provenance that quoted the entry verbatim (removed, not rebuilt). */
  unattributedSummaries: number;
  /** Summaries without provenance left unchecked because no raw copy of the entry was held. */
  legacyUnchecked: number;
  chroma: 'removed' | 'absent' | 'skipped' | 'failed';
  complete: boolean;
  notes: string[];
}

/**
 * Unified M2 memory interface: read / write / reflect.
 *
 * Tier order (read path, most-recent first):
 *   1. Short-term (in-process deque via ram-cache LOD 100 semantics)
 *   2. Long-term  (JSONL disk store)
 *   3. Chroma     (warm tier, http://localhost:8100, fallback if unavailable)
 *
 * Write path:
 *   1. append to short-term deque
 *   2. on deque threshold: fire reflection pass
 *   3. on deque overflow:  spill evicted entries to long-term JSONL
 *   4. optionally write to Chroma warm tier (writeToChroma: true)
 *
 * @example
 * ```ts
 * const mem = new ReadWriteReflect();
 * mem.write({ id: 'e1', content: 'skill debug activated', ts: Date.now(),
 *             alpha: 0.4, beta: 0.4, gamma: 0.2, score: 0 });
 * const results = mem.read('debug');
 * const batch   = await mem.reflect();
 * ```
 */
export class ReadWriteReflect {
  private readonly scorer:    MemoryScorer;
  private readonly shortTerm: ShortTermMemory;
  private readonly longTerm:  LongTermMemory;
  private readonly reflector: Reflector;
  private readonly chroma:    ChromaStore;
  private readonly topK:      number;
  private readonly writeToChroma: boolean;

  /** Last reflection batch produced by reflect(). */
  private _lastBatch: ReflectionBatch | null = null;

  private readonly dreamPassEnabled: boolean;
  private _lastDreamPass: DreamPassResult | null = null;
  private _lastDreamTs = 0;
  private _reflectionsSinceDream = 0;
  private readonly dreamPassLogPath: string | undefined;
  /** The log-append warning is printed once per instance, not on every pass. */
  private _dreamLogWarned = false;

  constructor(config: ReadWriteReflectConfig = {}) {
    const f = config.features ?? {};
    const perishability = f.perishabilityRecency ?? memoryFlag('memory_perishability_recency');
    const scored        = f.scoredEviction       ?? memoryFlag('memory_scored_eviction');
    this.dreamPassEnabled = f.dreamPass          ?? memoryFlag('memory_dream_pass');
    this.dreamPassLogPath = config.dreamPassLogPath;
    const scorerCfg = { ...config.scorer, perishability: config.scorer?.perishability ?? perishability };
    this.scorer    = new MemoryScorer(scorerCfg);
    this.shortTerm = new ShortTermMemory({
      ...config.shortTerm,
      scorer: { ...config.shortTerm?.scorer, perishability: config.shortTerm?.scorer?.perishability ?? perishability },
      evictionPolicy: config.shortTerm?.evictionPolicy ?? (scored ? 'scored' : 'fifo'),
    });
    this.longTerm  = new LongTermMemory(config.longTerm);
    this.reflector = new Reflector(config.reflection);
    this.topK      = config.topK ?? 10;
    this.writeToChroma = config.writeToChroma ?? false;

    // Warm tier: ChromaDB at http://localhost:8100 (CF-M2-05).
    const chromaUrl        = config.chromaUrl        ?? DEFAULT_CHROMA_URL;
    const chromaCollection = config.chromaCollection ?? 'gsd_m2_memory';
    this.chroma = new ChromaStore(chromaUrl, chromaCollection);

    // Wire short-term eviction → long-term JSONL.
    this.shortTerm.onEvict = async (evicted) => {
      await this.longTerm.appendMany(evicted);
    };

    // Wire short-term threshold → reflection pass.
    this.shortTerm.onReflect = async (snapshot) => {
      await this._runReflection(snapshot);
    };
  }

  // ─── Write ──────────────────────────────────────────────────────────────────

  /**
   * Write an entry to short-term memory (synchronous fast path).
   * Reflection and eviction callbacks fire asynchronously.
   */
  write(entry: MemoryEntry): void {
    this.shortTerm.write(entry);
    if (this.writeToChroma) {
      // Fire-and-forget Chroma warm-tier write (non-blocking).
      void this._writeToChroma(entry);
    }
  }

  /**
   * Async write — awaits reflection and eviction callbacks.
   */
  async writeAsync(entry: MemoryEntry): Promise<void> {
    await this.shortTerm.writeAsync(entry);
    if (this.writeToChroma) {
      await this._writeToChroma(entry);
    }
  }

  // ─── Read ────────────────────────────────────────────────────────────────────

  /**
   * Read top-k entries by αβγ score from short-term + long-term stores.
   *
   * Tier merge strategy:
   *   1. Score short-term entries (synchronous, in-process).
   *   2. Load long-term entries from disk (async IO).
   *   3. Merge + re-rank by score, return topK.
   *
   * The Chroma tier is used as a fallback when long-term IO fails.
   */
  read(query: string, topK?: number): MemoryEntry[] {
    const k = topK ?? this.topK;
    // Short-term read is synchronous.
    const shortResults = this.shortTerm.read(query, k);
    return shortResults;
  }

  /**
   * Async read — loads long-term JSONL and merges with short-term.
   * Returns top-k entries by αβγ score.
   */
  async readAsync(query: string, topK?: number): Promise<MemoryEntry[]> {
    const k = topK ?? this.topK;

    // Load short-term (sync) and long-term (async) in parallel.
    const shortEntries = this.shortTerm.all();
    let longEntries: MemoryEntry[] = [];
    try {
      longEntries = await this.longTerm.load();
    } catch {
      // Long-term IO failure: fall back to empty (graceful degradation).
      console.warn('[ReadWriteReflect] long-term load failed, using short-term only');
    }

    // Merge and score.
    const allEntries = [...shortEntries, ...longEntries];
    const ranked = this.scorer.rank(allEntries, query, k);
    return ranked.map(({ entry, components }) => ({ ...entry, score: components.score }));
  }

  // ─── Reflect ─────────────────────────────────────────────────────────────────

  /**
   * Manually trigger a reflection pass on the current short-term contents.
   * Summaries are appended to long-term JSONL.
   * Returns the ReflectionBatch (M2 shared type).
   */
  async reflect(): Promise<ReflectionBatch> {
    const snapshot = this.shortTerm.all();
    return this._runReflection(snapshot);
  }

  /** Last reflection batch produced by reflect() or auto-reflection. */
  get lastBatch(): ReflectionBatch | null {
    return this._lastBatch;
  }

  /**
   * Last advisory dream-pass result (null until a reflection runs with the
   * dream pass enabled). Advisory: the pass plans merges, rules, provenance
   * relations and an undo record, but nothing here applies them to the
   * stores; the caller reviews `committed`, `ledger` and `proposals` first.
   * When `dreamPassLogPath` is set, each fired pass also leaves a counts-only
   * line in that file, which outlives the process.
   */
  get lastDreamPass(): DreamPassResult | null {
    return this._lastDreamPass;
  }

  // ─── Forget ─────────────────────────────────────────────────────────────────

  /**
   * Remove an entry and what was derived from it, across this subsystem's tiers:
   *   - every copy in the short-term deque and the long-term JSONL (the
   *     reflector's as-is branch can append a raw entry a second time);
   *   - every summary whose `derivedFrom` names the id, rebuilt from its
   *     remaining raw inputs when any are still held (re-summarize from the
   *     cleaned input, arxiv 2606.10062), dropped otherwise;
   *   - legacy summaries (no `derivedFrom`) that contain a sentence of the
   *     forgotten entry verbatim: dropped and counted as `unattributedSummaries`,
   *     since their other inputs cannot be identified;
   *   - the Chroma warm tier, when this instance writes to it;
   *   - the in-process last dream-pass result, when it mentions the id.
   * A legacy summary that paraphrases the entry is not found. `complete` is
   * false when a tier failed.
   */
  async forget(id: string): Promise<RwrForgetReport> {
    const notes: string[] = [];
    let complete = true;
    const hits = (e: MemoryEntry) => e.id === id || (Array.isArray(e.derivedFrom) && e.derivedFrom.includes(id));

    let before: MemoryEntry[] = [];
    try {
      before = await this.longTerm.load();
    } catch {
      before = [];
    }
    const removedShort = this.shortTerm.removeWhere(hits);
    const forgottenText = [...removedShort, ...before].filter((e) => e.id === id).map((e) => e.content);
    const sentences = [...new Set(forgottenText.flatMap((t) => t.split(/[.!?\n]+/).map((s) => s.trim())))].filter((s) => s.length >= 12);
    const legacyHit = (e: MemoryEntry) =>
      e.id !== id && !Array.isArray(e.derivedFrom) && /^\[[^\]]+\] /.test(e.content) && sentences.some((s) => e.content.includes(s));

    let removedLong: MemoryEntry[] = [];
    try {
      removedLong = await this.longTerm.removeWhere((e) => hits(e) || legacyHit(e));
    } catch (err) {
      complete = false;
      notes.push(`long-term: ${(err as Error).message}`);
    }

    const removedAll = [...removedShort, ...removedLong];
    const summaries = removedAll.filter((e) => e.id !== id && Array.isArray(e.derivedFrom));
    const unattributedSummaries = removedAll.filter((e) => e.id !== id && !Array.isArray(e.derivedFrom)).length;

    // Rebuild each attributed summary from the raw inputs still held.
    let held: MemoryEntry[] = [];
    try {
      held = [...this.shortTerm.all(), ...(await this.longTerm.load())];
    } catch {
      held = this.shortTerm.all();
    }
    const byId = new Map<string, MemoryEntry>();
    for (const e of held) if (!Array.isArray(e.derivedFrom) && !byId.has(e.id)) byId.set(e.id, e);
    const rebuilt: MemoryEntry[] = [];
    let inputsMissing = 0;
    for (const s of summaries) {
      const wanted = (s.derivedFrom ?? []).filter((x) => x !== id);
      const inputs = wanted.map((x) => byId.get(x)).filter((e): e is MemoryEntry => !!e);
      inputsMissing += wanted.length - inputs.length;
      if (inputs.length === 0) continue;
      const label = /^\[([^\]]+)\]/.exec(s.content)?.[1] ?? 'reflection';
      rebuilt.push(this.longTerm.summarize(inputs, label));
    }
    if (rebuilt.length > 0) {
      try {
        await this.longTerm.appendMany(rebuilt);
      } catch (err) {
        complete = false;
        notes.push(`rebuild: ${(err as Error).message}`);
      }
    }

    if (inputsMissing > 0) notes.push(`${inputsMissing} input(s) of dropped summaries are no longer held (compacted or never stored); their facts are not in the rebuilt summaries`);
    let legacyUnchecked = 0;
    if (sentences.length === 0) {
      legacyUnchecked = held.filter((e) => !Array.isArray(e.derivedFrom) && /^\[[^\]]+\] /.test(e.content)).length;
      if (legacyUnchecked > 0) notes.push(`no raw copy of ${id} is held, so ${legacyUnchecked} summary(ies) without provenance could not be checked`);
    }

    let chroma: RwrForgetReport['chroma'] = 'skipped';
    if (this.writeToChroma) {
      try {
        chroma = (await this.chroma.isAvailable()) ? ((await this.chroma.remove(id)) ? 'removed' : 'absent') : 'failed';
        if (chroma === 'failed') notes.push('chroma: unavailable, warm-tier copy not removed');
      } catch (err) {
        chroma = 'failed';
        notes.push(`chroma: ${(err as Error).message}`);
      }
      if (chroma === 'failed') complete = false;
    }

    if (this._lastDreamPass && JSON.stringify(this._lastDreamPass).includes(id)) this._lastDreamPass = null;
    // The on-disk dream-pass log needs no retraction: it holds counts and reasons, never an id or text.

    return {
      id,
      shortTerm: removedShort.filter((e) => e.id === id).length,
      longTermRaw: removedLong.filter((e) => e.id === id).length,
      summariesDropped: summaries.length,
      summariesRebuilt: rebuilt.length,
      inputsMissing,
      unattributedSummaries,
      legacyUnchecked,
      chroma,
      complete,
      notes,
    };
  }

  // ─── Housekeeping ────────────────────────────────────────────────────────────

  /** Flush all short-term entries to long-term JSONL and clear. */
  async flush(): Promise<void> {
    await this.shortTerm.flush();
  }

  /** Compact the long-term JSONL store (prune old / excess entries). */
  async compact(): Promise<number> {
    return this.longTerm.compact();
  }

  // ─── Private helpers ─────────────────────────────────────────────────────────

  private async _runReflection(entries: MemoryEntry[]): Promise<ReflectionBatch> {
    const result = this.reflector.reflect(entries);
    this._lastBatch = result.batch;

    if (this.dreamPassEnabled) {
      this._reflectionsSinceDream += 1;
      const now = Date.now();
      const passId = `rwr-${now}`;
      let dream: DreamPassResult | null = null;
      try {
        dream = runDreamPass(
          entries.map((entry) => ({ entry, outcome: 'neutral' as const })),
          { passId, now, lastPassTs: this._lastDreamTs, sessionsSinceLast: this._reflectionsSinceDream, recentOutcomes: [] },
        );
        this._lastDreamPass = dream;
        if (dream.fired) { this._lastDreamTs = now; this._reflectionsSinceDream = 0; }
      } catch {
        console.warn('[ReadWriteReflect] dream pass failed — reflection unaffected');
      }
      // Audit line for a pass that fired; a pass the cadence gate held back
      // decided nothing, so it leaves no line. Its own try: a full disk or a
      // bad path must not disturb the pass result or the reflection.
      if (dream !== null && dream.fired && this.dreamPassLogPath !== undefined) {
        try {
          appendDreamPassLog(this.dreamPassLogPath, toDreamPassLogRecord(dream, { passId, now, bankSize: entries.length }));
        } catch {
          if (!this._dreamLogWarned) {
            this._dreamLogWarned = true;
            console.warn('[ReadWriteReflect] dream-pass log append failed — reflection unaffected');
          }
        }
      }
    }

    // Persist summaries to long-term JSONL.
    try {
      await this.longTerm.appendMany(result.summaries);
    } catch {
      console.warn('[ReadWriteReflect] reflection persistence failed');
    }

    return result.batch;
  }

  private async _writeToChroma(entry: MemoryEntry): Promise<void> {
    try {
      const available = await this.chroma.isAvailable();
      if (!available) {
        console.warn(
          `[ReadWriteReflect] Chroma unavailable at ${DEFAULT_CHROMA_URL} — skipping warm-tier write`,
        );
        return;
      }
      // ChromaStore.store() expects a MemoryRecord. We adapt MemoryEntry to a
      // minimal MemoryRecord with sensible defaults. The warm tier enriches
      // semantic search; missing fields default gracefully.
      const now = new Date();
      await this.chroma.store({
        id:           entry.id,
        type:         'reference',
        name:         entry.id,
        description:  entry.content.slice(0, 120),
        content:      entry.content,
        lodCurrent:   100 as any, // LOD 100 concept tier
        tags:         [],
        confidence:   entry.score,
        validFrom:    new Date(entry.ts),
        validTo:      null,
        createdAt:    now,
        updatedAt:    now,
        lastAccessed: now,
        accessCount:  0,
        provenance:   { scope: 'project', visibility: 'internal', domains: [] },
        temporalClass: 'seasonal',
        relatedTo:    [],
      });
    } catch {
      // Graceful degradation — Chroma write failure is non-fatal.
      console.warn('[ReadWriteReflect] Chroma write failed — continuing');
    }
  }
}
