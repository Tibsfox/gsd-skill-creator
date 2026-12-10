/**
 * M2 Hierarchical Hybrid Memory — Short-Term Store
 *
 * A bounded deque over the RAM cache hot tier. When the deque hits capacity,
 * the oldest entries are evicted to the long-term store (via a pluggable
 * flush callback), after optionally running a reflection pass.
 *
 * Design decisions (OQ-2 resolution):
 *   - Reflection is triggered by COUNT threshold, not by eviction hook.
 *     When the deque hits `reflectAt` entries, a reflection callback fires
 *     before any eviction. This avoids adding an `onEvict` callback to
 *     ram-cache.ts (which stays UNTOUCHED per inventory decision).
 *   - Eviction to long-term is explicit: caller provides `onEvict` callback.
 *
 * @module memory/short-term
 */

import type { MemoryEntry } from '../types/memory.js';
import { MemoryScorer, type ScorerConfig } from './scorer.js';
import { selectEvictions } from './lifecycle-policy.js';

// ─── Config ───────────────────────────────────────────────────────────────────

export interface ShortTermConfig {
  /** Max entries before oldest entries are evicted. Default: 256. */
  capacity?: number;
  /**
   * Reflection threshold: fire `onReflect` when the deque reaches this size.
   * Default: half of capacity (128). Set to 0 to disable auto-reflection.
   */
  reflectAt?: number;
  /** αβγ scorer config forwarded to MemoryScorer. */
  scorer?: ScorerConfig;
  /**
   * Which entries leave when the deque is over capacity. 'fifo' (default)
   * evicts the oldest. 'scored' evicts the lowest feature score via
   * lifecycle-policy selectEvictions (selective retention, arxiv 2606.29178),
   * so an old but important entry can outlive a newer trivial one. Set by
   * ReadWriteReflect from the `memory_scored_eviction` feature flag.
   */
  evictionPolicy?: 'fifo' | 'scored';
  /**
   * Feature extractor for 'scored' eviction. Default: shortTermEvictionFeatures
   * (age rank, importance hint, stored score). Keys match the weights.
   */
  evictionFeatures?: (entry: MemoryEntry, deque: readonly MemoryEntry[]) => Record<string, number>;
}

/**
 * Default eviction features for a short-term entry. `age` is the entry's rank
 * from newest (0) to oldest (1); `specificity` is the writer's importance
 * hint (gamma); `success` is the stored score. All in [0, 1] for typical
 * entries, so the chosen ±1 weights of DEFAULT_EVICTION_WEIGHTS apply.
 */
export function shortTermEvictionFeatures(entry: MemoryEntry, deque: readonly MemoryEntry[]): Record<string, number> {
  const idx = deque.indexOf(entry);
  const age = deque.length > 1 ? (deque.length - 1 - idx) / (deque.length - 1) : 0;
  const clamp01 = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
  return { age, specificity: clamp01(entry.gamma), success: clamp01(entry.score) };
}

// ─── Callback types ───────────────────────────────────────────────────────────

/** Called when entries are evicted from the short-term deque. */
export type EvictCallback = (entries: MemoryEntry[]) => void | Promise<void>;

/** Called when the deque hits the reflectAt threshold. */
export type ReflectCallback = (entries: MemoryEntry[]) => void | Promise<void>;

// ─── ShortTermMemory ──────────────────────────────────────────────────────────

/**
 * Short-term memory: bounded deque of MemoryEntry objects backed by an
 * in-process array. Fast reads (<10ms p95 on 1000-entry fixture per CF-M2-02).
 *
 * @example
 * ```ts
 * const stm = new ShortTermMemory({
 *   capacity: 256,
 *   reflectAt: 128,
 * });
 * stm.onEvict = async (evicted) => await longTerm.appendMany(evicted);
 * stm.onReflect = async (entries) => await reflect(entries);
 *
 * stm.write(entry);
 * const top = stm.read('debugging', 5);
 * ```
 */
export class ShortTermMemory {
  private readonly deque: MemoryEntry[] = [];
  private readonly capacity: number;
  private readonly reflectAt: number;
  private readonly scorer: MemoryScorer;
  private readonly evictionPolicy: 'fifo' | 'scored';
  private readonly evictionFeatures: (entry: MemoryEntry, deque: readonly MemoryEntry[]) => Record<string, number>;

  /** Called when entries are evicted (oldest-first under 'fifo'; deque order under 'scored'). */
  onEvict: EvictCallback | null = null;

  /** Called when deque reaches the reflectAt threshold. */
  onReflect: ReflectCallback | null = null;

  constructor(config: ShortTermConfig = {}) {
    this.capacity  = config.capacity  ?? 256;
    this.reflectAt = config.reflectAt ?? Math.floor(this.capacity / 2);
    this.scorer    = new MemoryScorer(config.scorer);
    this.evictionPolicy   = config.evictionPolicy ?? 'fifo';
    this.evictionFeatures = config.evictionFeatures ?? shortTermEvictionFeatures;
  }

  /** Remove and return the entries over capacity, per the eviction policy. */
  private takeEvicted(): MemoryEntry[] {
    if (this.deque.length <= this.capacity) return [];
    if (this.evictionPolicy === 'fifo') {
      return this.deque.splice(0, this.deque.length - this.capacity);
    }
    const items = this.deque.map((e, i) => ({ id: String(i), features: this.evictionFeatures(e, this.deque) }));
    const drop = new Set(selectEvictions(items, this.capacity).map(Number));
    const evicted: MemoryEntry[] = [];
    const kept: MemoryEntry[] = [];
    this.deque.forEach((e, i) => (drop.has(i) ? evicted : kept).push(e));
    this.deque.splice(0, this.deque.length, ...kept);
    return evicted;
  }

  // ─── Write ──────────────────────────────────────────────────────────────────

  /**
   * Append a new entry. Fires reflection callback when threshold is hit,
   * then evicts oldest entries if capacity is exceeded.
   *
   * Synchronous path — async callbacks are fire-and-forget. Use `writeAsync`
   * when you need to await completion.
   */
  write(entry: MemoryEntry): void {
    this.deque.push(entry);

    // Fire reflection callback when we hit the threshold (sync-fire).
    if (
      this.reflectAt > 0 &&
      this.deque.length === this.reflectAt &&
      this.onReflect
    ) {
      const snapshot = [...this.deque];
      void Promise.resolve(this.onReflect(snapshot));
    }

    // Evict when capacity exceeded (oldest first by default).
    const evicted = this.takeEvicted();
    if (this.onEvict && evicted.length > 0) {
      void Promise.resolve(this.onEvict(evicted));
    }
  }

  /**
   * Async write — awaits both reflection and eviction callbacks.
   */
  async writeAsync(entry: MemoryEntry): Promise<void> {
    this.deque.push(entry);

    if (
      this.reflectAt > 0 &&
      this.deque.length === this.reflectAt &&
      this.onReflect
    ) {
      await this.onReflect([...this.deque]);
    }

    const evicted = this.takeEvicted();
    if (this.onEvict && evicted.length > 0) {
      await this.onEvict(evicted);
    }
  }

  // ─── Read ────────────────────────────────────────────────────────────────────

  /**
   * Score all entries against `query` and return the top-k by αβγ score.
   * Purely synchronous — O(n) over deque.
   *
   * Performance: <10ms p95 on 1000-entry fixture (CF-M2-02) — verified in
   * m2-short-term.test.ts.
   */
  read(query: string, topK = 10): MemoryEntry[] {
    const ranked = this.scorer.rank(this.deque, query, topK);
    return ranked.map(({ entry, components }) => ({
      ...entry,
      score: components.score,
    }));
  }

  /**
   * Return all entries in insertion order (no scoring).
   * Useful for reflection passes that need the raw sequence.
   */
  all(): MemoryEntry[] {
    return [...this.deque];
  }

  /**
   * Return the entry by id, or null.
   */
  getById(id: string): MemoryEntry | null {
    return this.deque.find((e) => e.id === id) ?? null;
  }

  // ─── Housekeeping ────────────────────────────────────────────────────────────

  /** Current entry count. */
  get size(): number {
    return this.deque.length;
  }

  /** Flush all entries to the evict callback and clear the deque. */
  async flush(): Promise<void> {
    if (this.deque.length === 0) return;
    const all = this.deque.splice(0);
    if (this.onEvict) await this.onEvict(all);
  }

  /**
   * Remove every entry matching `pred` without notifying any callback.
   * Returns the removed entries (used by ReadWriteReflect.forget).
   */
  removeWhere(pred: (e: MemoryEntry) => boolean): MemoryEntry[] {
    const removed: MemoryEntry[] = [];
    const kept: MemoryEntry[] = [];
    for (const e of this.deque) (pred(e) ? removed : kept).push(e);
    if (removed.length > 0) this.deque.splice(0, this.deque.length, ...kept);
    return removed;
  }

  /** Clear without notifying the evict callback (e.g. after reflection). */
  clear(): void {
    this.deque.length = 0;
  }
}
