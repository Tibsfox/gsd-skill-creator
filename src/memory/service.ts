/**
 * Unified Memory Service — orchestrator across all LOD tiers.
 *
 * The main entry point for all memory operations. Coordinates across
 * tier stores (LOD 100 RAM, LOD 200 Index, LOD 300 Files, LOD 350 Vectors,
 * LOD 400 Database) and handles cascading queries, promotion/demotion,
 * and maintenance.
 *
 * @module memory/service
 */

import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { LodLevel } from '../lod/types.js';
import type { LodContext } from '../lod/types.js';
import { LodService } from '../lod/service.js';
import type {
  MemoryRecord,
  MemoryType,
  MemoryRelation,
  RelationType,
  MemoryQuery,
  MemoryResult,
  MemoryQueryResponse,
  MemoryStore,
  MemoryStats,
  PromotionRule,
  DemotionRule,
} from './types.js';
import {
  DEFAULT_PROMOTIONS, DEFAULT_DEMOTIONS, inferTemporalClass,
  temporalRelevance, scopeRelevance,
} from './types.js';
import { RamCache } from './ram-cache.js';
import { IndexManager } from './index-manager.js';
import { FileStore } from './file-store.js';
import { FileRelationStore } from './relation-store.js';
import { DerivedMemoryGraph, type ImpactReport } from './derived-memory-graph.js';
import { readBooleanFlag } from '../settings/read-settings.js';
import { ArenaFileStore } from './arena-file-store.js';
import type { RustArena, TierKind } from './rust-arena.js';
import { ChromaStore } from './chroma-store.js';
import type { ChromaPreloadResult } from './chroma-store.js';
import { PgStore } from './pg-store.js';
import type { TurnEmbedder } from './pg-store.js';
import {
  hybridRerank, scoreToDistance, distanceToScore,
} from './hybrid-scorer.js';
import type { ScoredDocument } from './hybrid-scorer.js';

// ─── Config ─────────────────────────────────────────────────────────────────

/**
 * Configuration for the LOD 300 backing store.
 *
 * By default, LOD 300 uses the directory-backed `FileStore` — one markdown
 * file per record. Callers who want the in-RAM Amiga-style arena (checkpoint
 * + journal, O(1) alloc, crash-recoverable) can set `backend: 'arena'` and
 * supply an initialized `RustArena`. See `memory/amiga-ram-storage-design.md`
 * for the rationale.
 *
 * Rollback is a single config flip: remove `lod300` (or set `backend: 'file'`)
 * and the service reverts to FileStore with no data migration — arenas and
 * file directories are independent stores.
 */
export interface Lod300Config {
  /** Which backend to use for LOD 300. Defaults to 'file'. */
  backend: 'file' | 'arena';
  /**
   * The initialized RustArena instance. Required when `backend: 'arena'`.
   * Caller is responsible for calling `arena.init()` before passing it in
   * and for calling `arena.checkpoint()` at idle points.
   */
  arena?: RustArena;
  /**
   * Which tier to store records in. Defaults to 'blob' (arbitrary
   * payload). Ignored when `backend: 'file'`.
   */
  arenaTier?: TierKind;
}

/** Configuration for the unified memory service. */
export interface MemoryServiceConfig {
  /** Directory for LOD 300 memory files. */
  memoryDir: string;

  /**
   * Compute advisory derived-memory impact on each 'supersedes' relate().
   * Default: the `memory_derived_invalidation` feature flag (ships false).
   */
  derivedInvalidation?: boolean;

  /** Filename of the LOD-200 index (e.g. `MEMORY.md`), resolved under `memoryDir`. */
  indexFile: string;

  /** ChromaDB path for LOD 350 (optional). */
  chromaPath?: string;

  /** PostgreSQL connection string for LOD 400 (optional). */
  pgConnectionString?: string;

  /**
   * Embedder for conversation turns stored in the LOD-400 PgStore (MEM-7 step 2).
   * When supplied alongside `pgConnectionString`, turns are vectorized at store
   * time so `searchConversationsByEmbedding` (semantic conversation search) works.
   * `EmbeddingService` satisfies this structurally. Omit for keyword-only.
   */
  conversationEmbedder?: TurnEmbedder;

  /** RAM cache max size for LOD 100. */
  ramCacheSize?: number;

  /**
   * LOD 300 backing store configuration. Omit to use the default
   * directory-backed FileStore. Set `backend: 'arena'` to use the
   * Rust memory arena (requires an initialized RustArena).
   */
  lod300?: Lod300Config;

  /**
   * Path to the durable relation sidecar (MEM-5). Defaults to
   * `<memoryDir>/relations.json`. Relations persisted here survive restarts
   * even when no PostgreSQL tier is configured.
   */
  relationsPath?: string;
}

/** Result of MemoryService.forget: what each tier did, and what it cannot reach. */
export interface ForgetReport {
  id: string;
  /** Per tier, keyed `lod<level>`: removed, absent (nothing held), or failed. */
  tiers: Record<string, 'removed' | 'absent' | 'failed'>;
  /** Index topic files deleted (exact frontmatter id) and kept (unidentified or another id). */
  indexTopicFiles: { deleted: string[]; kept: string[] };
  relationsRemoved: number;
  /** False when any tier or the relation sidecar threw. */
  complete: boolean;
  errors: string[];
  /** Carriers this call cannot reach; a retraction has to sweep them separately. */
  notReached: string[];
}

// ─── Token Estimation ───────────────────────────────────────────────────────

/** Estimate token count from text. Approximately 4 chars per token. */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/** Default filename for the LOD-300-adjacent relation sidecar (MEM-5). */
const RELATIONS_FILE = 'relations.json';

/**
 * Score multiplier applied to memories surfaced by one-hop relation
 * expansion (MEM-5). A related-but-not-directly-matched memory ranks below
 * its seed hit but can still outrank weaker direct matches.
 */
const RELATION_EXPANSION_FACTOR = 0.5;

// ─── Tier Ordering ──────────────────────────────────────────────────────────

/** LOD tiers in cascade order (fastest first). */
const CASCADE_ORDER: LodLevel[] = [
  LodLevel.CONCEPT,       // 100 — RAM cache
  LodLevel.SCHEMATIC,     // 200 — MEMORY.md index
  LodLevel.DETAILED,      // 300 — File store
  LodLevel.CONSTRUCTION,  // 350 — ChromaDB vectors
  LodLevel.FABRICATION,   // 400 — PostgreSQL (when pgConnectionString is set)
];

// ─── Memory Service ─────────────────────────────────────────────────────────

export class MemoryService {
  private stores: Map<LodLevel, MemoryStore>;
  private lodService: LodService;
  /** Durable relation graph (MEM-5) — persisted, survives restarts. */
  private relationStore: FileRelationStore;
  private _lastDerivedImpact: ImpactReport | null = null;
  private readonly derivedInvalidation: boolean;

  constructor(config: MemoryServiceConfig) {
    this.lodService = new LodService();
    this.derivedInvalidation = config.derivedInvalidation ?? readBooleanFlag(['feature_flags', 'memory_derived_invalidation']);
    this.stores = new Map();

    // Relation sidecar — persisted next to the LOD-300 files by default so
    // relations survive restarts even without a PostgreSQL tier (MEM-5).
    this.relationStore = new FileRelationStore(
      config.relationsPath ?? join(config.memoryDir, RELATIONS_FILE),
    );

    // LOD 100 — RAM cache
    const ramCache = new RamCache({ maxSize: config.ramCacheSize ?? 256 });
    this.stores.set(LodLevel.CONCEPT, ramCache);

    // LOD 200 — MEMORY.md index
    const indexManager = new IndexManager({ memoryDir: config.memoryDir, indexFile: config.indexFile });
    this.stores.set(LodLevel.SCHEMATIC, indexManager);

    // LOD 300 — File store (default) or Arena-backed store (opt-in).
    // Rollback: remove config.lod300 and the service reverts to FileStore.
    // Arena and file backends are independent — no data migration path.
    if (config.lod300?.backend === 'arena') {
      if (!config.lod300.arena) {
        throw new Error(
          'MemoryService: lod300.backend="arena" requires lod300.arena (an initialized RustArena)'
        );
      }
      const arenaStore = new ArenaFileStore({
        arena: config.lod300.arena,
        tier: config.lod300.arenaTier,
      });
      this.stores.set(LodLevel.DETAILED, arenaStore);
    } else {
      // MEMORY.md (LOD 200) shares this directory: keep it out of LOD 300.
      const fileStore = new FileStore(config.memoryDir, undefined, config.indexFile ?? 'MEMORY.md');
      this.stores.set(LodLevel.DETAILED, fileStore);
    }

    // LOD 350 — ChromaDB vectors (optional)
    if (config.chromaPath) {
      const chromaStore = new ChromaStore(config.chromaPath);
      this.stores.set(LodLevel.CONSTRUCTION, chromaStore);
    }

    // LOD 400 — PostgreSQL (optional; enabled when a connection string is
    // supplied, mirroring how LOD 350 Chroma is gated on chromaPath). Init is
    // lazy (first use), and a connection failure degrades gracefully. (PG-1)
    if (config.pgConnectionString) {
      const pgStore = new PgStore(
        { connectionString: config.pgConnectionString },
        config.conversationEmbedder,
      );
      this.stores.set(LodLevel.FABRICATION, pgStore);
    }
  }

  /**
   * Return the LOD-400 PgStore when the PostgreSQL tier is active, for callers
   * (the gateway, the `ingest-conversations` command) that need its conversation
   * methods — `storeSession`/`storeTurn`/`searchConversationsByEmbedding`, which
   * are not part of the `MemoryStore` interface. Returns undefined when no
   * `pgConnectionString` was configured. (MEM-7 step 2)
   */
  getPgConversationStore(): PgStore | undefined {
    const store = this.stores.get(LodLevel.FABRICATION);
    return store instanceof PgStore ? store : undefined;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  /**
   * Release any tier resources that hold open handles — currently the LOD-400
   * PostgreSQL connection pool. Safe to call when no such tier is active.
   */
  async close(): Promise<void> {
    for (const store of this.stores.values()) {
      const closable = store as { close?: () => Promise<void> };
      if (typeof closable.close === 'function') {
        await closable.close();
      }
    }
  }

  // ─── Query ──────────────────────────────────────────────────────────────

  /**
   * Unified query across tiers.
   *
   * Uses the LOD service to determine which tiers to search.
   * If `cascade: true`, starts at LOD 100 and searches each tier in order
   * until `minResults` is met. Merges results from all searched tiers,
   * deduplicates by ID (keeping the highest score), and respects `tokenBudget`.
   *
   * @param text - The search text.
   * @param options - Query options (type, tags, cascade, tokenBudget, etc).
   * @returns Aggregated query response with timing and tier metadata.
   */
  async query(text: string, options?: Partial<Omit<MemoryQuery, 'text'>>): Promise<MemoryQueryResponse> {
    const start = performance.now();
    const q: MemoryQuery = { text, ...options };

    const tiersToSearch = this.resolveTiers(q);
    const tiersSearched: LodLevel[] = [];
    const allResults = new Map<string, MemoryResult>(); // dedup by ID, keep highest score
    const resultTier = new Map<string, LodLevel>(); // originating tier per kept result (for access accrual)

    for (const tier of tiersToSearch) {
      const store = this.stores.get(tier);
      if (!store) continue;

      tiersSearched.push(tier);
      const results = await store.query(q);

      for (const result of results) {
        const existing = allResults.get(result.record.id);
        if (!existing || result.score > existing.score) {
          allResults.set(result.record.id, result);
          resultTier.set(result.record.id, tier);
        }
      }

      // Cascade early-out: stop once we have enough results
      if (q.cascade && q.minResults !== undefined && allResults.size >= q.minResults) {
        break;
      }
    }

    // ─── Hybrid Reranking ──────────────────────────────────────────────
    // Convert to ScoredDocuments, run hybrid rerank, convert back.
    // This applies keyword overlap, quoted phrase, person name, and
    // temporal proximity signals — the heuristics that push retrieval
    // from 96.6% to 98.4% on LongMemEval with zero LLM calls.

    let merged = Array.from(allResults.values());

    if (merged.length > 1) {
      const scoredDocs: ScoredDocument[] = merged.map(r => ({
        id: r.record.id,
        text: r.record.content,
        rawDistance: scoreToDistance(r.score),
        date: r.record.createdAt,
      }));

      const reranked = hybridRerank(text, scoredDocs, new Date());

      // Map back to MemoryResult[] preserving the record references
      const idToResult = new Map(merged.map(r => [r.record.id, r]));
      merged = reranked.map(rr => {
        const original = idToResult.get(rr.doc.id)!;
        return {
          ...original,
          score: distanceToScore(rr.fusedDistance),
        };
      });
    }

    // ─── Temporal Decay ───────────────────────────────────────────────
    // Older memories score lower based on their temporal class.
    // Timeless memories are unaffected. Ephemeral memories decay fast.

    if (q.applyTemporalDecay !== false) {
      const now = Date.now();
      merged = merged.map(r => {
        const ageDays = (now - r.record.createdAt.getTime()) / (1000 * 60 * 60 * 24);
        const decay = temporalRelevance(r.record.temporalClass, ageDays);
        return { ...r, score: r.score * decay };
      });
    }

    // ─── Scope Relevance ──────────────────────────────────────────────
    // Memories from the current project/branch score higher than
    // memories from other projects. Global memories always contribute.

    if (q.applyScopeRelevance !== false && q.queryContext) {
      merged = merged.map(r => {
        const proximity = scopeRelevance(r.record.provenance, q.queryContext!);
        return { ...r, score: r.score * proximity };
      });
    }

    // ─── Relation Expansion (MEM-5) ───────────────────────────────────────
    // When requested, surface memories one hop away from the strongest hits —
    // even ones whose own content didn't match the query — using the durable
    // relation graph. Expanded records are fetched via findRecord() (the
    // canonical single-record access, which accrues access on its own), so
    // they're tracked here and skipped by the centralized accrual below to
    // keep a single bump per recall. Default-off: no effect on normal queries.
    const expandedIds = new Set<string>();
    if (q.expandRelations) {
      const seedCount = q.expandSeedCount ?? 5;
      const seeds = [...merged].sort((a, b) => b.score - a.score).slice(0, seedCount);
      const present = new Set(merged.map(r => r.record.id));
      for (const seed of seeds) {
        const neighborIds = await this.relationStore.getRelatedIds(seed.record.id);
        for (const neighborId of neighborIds) {
          if (present.has(neighborId) || expandedIds.has(neighborId)) continue;
          const record = await this.findRecord(neighborId);
          if (!record || record.validTo !== null) continue; // skip missing/deprecated
          expandedIds.add(neighborId);
          merged.push({
            record,
            score: seed.score * RELATION_EXPANSION_FACTOR,
            sourceLod: record.lodCurrent,
            tokenEstimate: estimateTokens(record.content),
          });
        }
      }
    }

    // ─── Sort, Limit, Budget ──────────────────────────────────────────

    // Sort by score descending (after all re-ranking)
    let sorted = merged.sort((a, b) => b.score - a.score);

    // Apply limit
    if (q.limit !== undefined) {
      sorted = sorted.slice(0, q.limit);
    }

    // Apply token budget
    if (q.tokenBudget !== undefined) {
      const budgeted: MemoryResult[] = [];
      let used = 0;
      for (const result of sorted) {
        const tokens = estimateTokens(result.record.content);
        if (used + tokens > q.tokenBudget) break;
        budgeted.push({ ...result, tokenEstimate: tokens });
        used += tokens;
      }
      sorted = budgeted;
    } else {
      sorted = sorted.map(r => ({
        ...r,
        tokenEstimate: r.tokenEstimate || estimateTokens(r.record.content),
      }));
    }

    // ─── Access Accrual (D-4) ─────────────────────────────────────────────
    // A recalled record must accrue accessCount so the promotion gate can fire.
    // Previously only FileStore.get() / RamCache.query() bumped it, but
    // MemoryService.query() reaches stores via query() and FileStore.query()
    // never bumped — so records at the default LOD-300 tier never accrued and
    // runMaintenance() could never promote a hot memory. Centralize accrual here
    // (once per returned record, after dedup) and persist to the originating tier
    // so the count survives to the next maintenance sweep. The per-store query
    // bumps are removed, so this is the single source of truth (no RAM-vs-file
    // divergence / double-count). Best-effort: a persist failure must not fail recall.
    const accrualAt = new Date();
    for (const result of sorted) {
      // Expansion records were fetched via findRecord()'s get(), which already
      // bumped their access count — skip them here to avoid double-counting.
      if (expandedIds.has(result.record.id)) continue;
      result.record.accessCount += 1;
      result.record.lastAccessed = accrualAt;
      const tier = resultTier.get(result.record.id);
      // LOD-200 hits are index stubs (empty content): writing one back would
      // rewrite MEMORY.md and empty the linked file. Count in memory only.
      if (tier === LodLevel.SCHEMATIC) continue;
      const store = tier !== undefined ? this.stores.get(tier) : undefined;
      if (store) {
        try {
          await store.store(result.record);
        } catch {
          // Access accounting is best-effort; ignore persist failures.
        }
      }
    }

    const totalTokens = sorted.reduce((sum, r) => sum + r.tokenEstimate, 0);

    return {
      results: sorted,
      tiersSearched,
      queryTimeMs: performance.now() - start,
      totalTokens,
    };
  }

  // ─── Store ──────────────────────────────────────────────────────────────

  /**
   * Store a new memory record.
   *
   * Assigns a UUID if not present. Stores at LOD 300 (file store) immediately.
   * Queues background promotion to LOD 350 and 400. If high confidence and
   * frequently accessed, also promotes to LOD 200 index.
   *
   * @param record - The memory record to store.
   * @returns The stored record (with ID assigned).
   */
  async store(record: MemoryRecord): Promise<MemoryRecord> {
    // Assign ID if missing
    if (!record.id) {
      record.id = randomUUID();
    }

    // Ensure timestamps
    const now = new Date();
    if (!record.createdAt) record.createdAt = now;
    if (!record.updatedAt) record.updatedAt = now;
    if (!record.validFrom) record.validFrom = now;
    if (!record.lastAccessed) record.lastAccessed = now;

    // Store at LOD 300 (file store) immediately
    const fileStore = this.stores.get(LodLevel.DETAILED);
    if (fileStore) {
      await fileStore.store(record);
      record.lodCurrent = LodLevel.DETAILED;
    }

    // Background promotion to LOD 350 (ChromaDB) if available
    const chromaStore = this.stores.get(LodLevel.CONSTRUCTION);
    if (chromaStore) {
      chromaStore.store(record).catch(() => {
        // Silently fail — vectors are optional enhancement
      });
    }

    // LOD 400 — PostgreSQL, the durable structured tier. Awaited so the tier is
    // populated deterministically (unlike the fire-and-forget Chroma write), but
    // a failure must not lose the LOD-300 write that already succeeded. (PG-1)
    const pgStore = this.stores.get(LodLevel.FABRICATION);
    if (pgStore) {
      try {
        await pgStore.store(record);
      } catch (err) {
        console.error('MemoryService: LOD-400 store failed:', (err as Error).message);
      }
    }

    // If high confidence + frequently accessed, promote to LOD 200 index
    if (record.confidence >= 0.8 && record.accessCount >= 5) {
      const indexStore = this.stores.get(LodLevel.SCHEMATIC);
      if (indexStore) {
        await indexStore.store(record);
        record.lodCurrent = LodLevel.SCHEMATIC;
      }
    }

    return record;
  }

  // ─── Remember ───────────────────────────────────────────────────────────

  /**
   * Convenience method for creating and storing a memory.
   *
   * Creates a MemoryRecord from the parameters and calls `store()`.
   *
   * @param text - The memory content.
   * @param type - Memory classification.
   * @param name - Short name for indexing.
   * @param description - One-line description for relevance matching.
   * @returns The stored memory record.
   */
  async remember(
    text: string,
    type: MemoryType,
    name: string,
    description?: string,
  ): Promise<MemoryRecord> {
    const now = new Date();
    const record: MemoryRecord = {
      id: randomUUID(),
      type,
      name,
      description: description ?? name,
      content: text,
      lodCurrent: LodLevel.DETAILED,
      tags: [],
      confidence: 0.5,
      validFrom: now,
      validTo: null,
      createdAt: now,
      updatedAt: now,
      lastAccessed: now,
      accessCount: 0,
      provenance: { scope: 'project', visibility: 'internal', domains: [] },
      temporalClass: inferTemporalClass(type, 'project'),
      relatedTo: [],
    };
    return this.store(record);
  }

  // ─── Recall ─────────────────────────────────────────────────────────────

  /**
   * Convenience method for querying memories.
   *
   * Wraps `query()` with LodContext-based LOD resolution.
   * Returns just the content strings (not full MemoryResult objects).
   *
   * @param text - The search text.
   * @param context - Optional LOD context for resolution.
   * @returns Array of content strings from matching memories.
   */
  async recall(text: string, context?: LodContext): Promise<string[]> {
    const maxLod = context
      ? this.lodService.resolve(context)
      : undefined;

    const response = await this.query(text, {
      maxLod,
      cascade: true,
      minResults: 3,
    });

    return response.results.map(r => r.record.content);
  }

  // ─── Relate ─────────────────────────────────────────────────────────────

  /**
   * Create a relation between two memories.
   *
   * If the predicate is 'supersedes' or 'contradicts', marks the object
   * memory with a `validTo` timestamp (deprecating it).
   *
   * @param subjectId - The source memory ID.
   * @param predicate - The relation type.
   * @param objectId - The target memory ID.
   */
  async relate(subjectId: string, predicate: RelationType, objectId: string): Promise<void> {
    const now = new Date();
    const relation: MemoryRelation = {
      id: randomUUID(),
      subjectId,
      predicate,
      objectId,
      validFrom: now,
      validTo: null,
      confidence: 1.0,
      createdAt: now,
    };

    // Durable sidecar — the backend-independent source of truth (MEM-5).
    await this.relationStore.add(relation);

    // Mirror into the LOD-400 relation graph when a PostgreSQL tier is present,
    // so its recursive-CTE traversal stays populated for direct-DB consumers.
    // Best-effort: the sidecar above already persisted, and the FK-constrained
    // insert can legitimately fail if the endpoints aren't in the PG tier.
    const pgStore = this.stores.get(LodLevel.FABRICATION);
    if (pgStore instanceof PgStore) {
      try {
        await pgStore.createRelation(subjectId, predicate, objectId, relation.confidence);
      } catch {
        // PG mirror is best-effort — the durable sidecar is authoritative.
      }
    }

    // If supersedes or contradicts, deprecate the object memory
    if (predicate === 'supersedes' || predicate === 'contradicts') {
      await this.deprecate(objectId, `${predicate} by ${subjectId}`);
    }

    // Opt-in (feature flag memory_derived_invalidation): list the derived
    // memories that the supersession leaves without support, in re-derive
    // order. Advisory only: nothing is deprecated here (DUNE, arxiv 2612.03740).
    if (predicate === 'supersedes' && this.derivedInvalidation) {
      try {
        // Evaluate against the graph as it stood before this relation, so the
        // superseded version is still standing and its dependents show up.
        this._lastDerivedImpact = await this.derivedImpact([objectId], relation.id);
      } catch {
        this._lastDerivedImpact = null;
      }
    }
  }

  /**
   * Impact of changed or retracted memories on what was derived from them.
   * Builds a DerivedMemoryGraph from the durable relation sidecar
   * ('supersedes' chains and 'derives-from' support) and returns the derived
   * memories that lose every support set, the ones re-grounded by an
   * independent path, and a topological re-derive order. Read-only. Ids the
   * graph does not know are ignored. `excludeRelationId` evaluates the graph
   * without one relation (relate() uses it to see the state before the change).
   */
  async derivedImpact(changedIds: string[], excludeRelationId?: string): Promise<ImpactReport> {
    const relations = (await this.relationStore.all()).filter((r) => r.id !== excludeRelationId);
    const { graph } = DerivedMemoryGraph.fromRelations(relations);
    const known = changedIds.filter((id) => graph.status(id) !== undefined);
    return graph.impactOf(known);
  }

  /** Last advisory impact computed by relate() under memory_derived_invalidation. */
  get lastDerivedImpact(): ImpactReport | null {
    return this._lastDerivedImpact;
  }

  // ─── Relations Query ──────────────────────────────────────────────────────

  /**
   * Get all active relations touching a memory (as subject or object).
   *
   * Reads from the durable relation sidecar, so results survive restarts and
   * are available in every deployment (no PostgreSQL required). (MEM-5)
   *
   * @param memoryId - The memory whose relations to fetch.
   * @returns Active relations where the memory is the subject or the object.
   */
  async getRelations(memoryId: string): Promise<MemoryRelation[]> {
    return this.relationStore.getForMemory(memoryId);
  }

  // ─── Forget ─────────────────────────────────────────────────────────────

  /**
   * Remove a memory's content from every tier this service holds, unlike
   * `deprecate()` (which keeps it) and `demote()` (which moves it).
   *
   * Per tier: the LOD-300 store's `remove`, then the index tier's `purge`
   * (the index line plus every topic file whose frontmatter id is exactly
   * `id`; `IndexManager.remove` alone keeps that file), then `remove` on
   * the RAM, Chroma and PostgreSQL tiers present, then every relation naming
   * the id in the sidecar. A tier that throws is reported as `failed` and
   * makes the report incomplete; the other tiers still run.
   *
   * Out of reach (listed in `notReached`): ReadWriteReflect, which is a
   * separate subsystem (call its own `forget`); records that state this fact
   * alongside others (no operation removes one clause); files written outside
   * the memory directory; relations mirrored into PostgreSQL by `relate()`;
   * a background Chroma write from `store()` that lands after this call; and
   * deprecation notices that name the id.
   *
   * Measured on a synthetic plant (forget-residue study, 2026-12-10): the
   * service-level `remove` on every tier left every index topic file behind.
   */
  async forget(id: string): Promise<ForgetReport> {
    const tiers: ForgetReport['tiers'] = {};
    const errors: string[] = [];
    let indexTopicFiles: ForgetReport['indexTopicFiles'] = { deleted: [], kept: [] };
    // LOD 300 first, so the index purge's file scan does not take its file.
    const order = [LodLevel.DETAILED, ...[...this.stores.keys()].filter((l) => l !== LodLevel.DETAILED)];
    for (const lod of order) {
      const store = this.stores.get(lod);
      if (!store) continue;
      const key = `lod${lod}`;
      try {
        // A remote tier answers false both for "not held" and for "unreachable";
        // ask first, so an unreachable tier is reported as failed, not absent.
        const probe = store as { isAvailable?: () => Promise<boolean> };
        if (typeof probe.isAvailable === 'function' && !(await probe.isAvailable())) {
          tiers[key] = 'failed';
          errors.push(`${key}: unavailable, not reached`);
          continue;
        }
        if (store instanceof IndexManager) {
          const r = await store.purge(id);
          indexTopicFiles = { deleted: r.filesDeleted, kept: r.filesKept };
          if (r.filesFailed.length > 0) {
            tiers[key] = 'failed';
            errors.push(`${key}: could not delete ${r.filesFailed.join(', ')}`);
          } else {
            tiers[key] = r.indexLines > 0 || r.filesDeleted.length > 0 ? 'removed' : 'absent';
          }
        } else {
          tiers[key] = (await store.remove(id)) ? 'removed' : 'absent';
        }
      } catch (err) {
        tiers[key] = 'failed';
        errors.push(`${key}: ${(err as Error).message}`);
      }
    }
    let relationsRemoved = 0;
    try {
      relationsRemoved = await this.relationStore.removeForMemory(id);
    } catch (err) {
      errors.push(`relations: ${(err as Error).message}`);
    }
    const notReached = [
      'ReadWriteReflect (separate subsystem; call ReadWriteReflect.forget)',
      'records that state this fact together with other facts',
      'files written outside the memory directory',
      'relations mirrored into PostgreSQL by relate()',
      'a background Chroma write from store() still in flight',
      'deprecation notices that name this id',
    ];
    return { id, tiers, indexTopicFiles, relationsRemoved, complete: errors.length === 0, errors, notReached };
  }

  // ─── Deprecate ──────────────────────────────────────────────────────────

  /**
   * Mark a memory as no longer valid. This does NOT remove it: the content
   * stays in every tier. The file, RAM and Chroma tiers skip it only for a
   * query that passes `asOf`, so a plain query there still returns it; the
   * PostgreSQL tier's query skips it by default; relation expansion skips it.
   * Use `forget()` to remove the content.
   *
   * Sets `validTo` to the current time. Optionally creates a new memory
   * explaining the deprecation reason.
   *
   * @param id - The memory ID to deprecate.
   * @param reason - Optional explanation for deprecation.
   */
  async deprecate(id: string, reason?: string): Promise<void> {
    const now = new Date();

    // Update across all tiers
    for (const store of this.stores.values()) {
      const record = await store.get(id);
      if (record) {
        record.validTo = now;
        record.updatedAt = now;
        await store.store(record);
      }
    }

    // Optionally record the reason as a new memory
    if (reason) {
      await this.remember(
        `Memory ${id} deprecated: ${reason}`,
        'semantic',
        `deprecation-${id.slice(0, 8)}`,
        `Deprecation notice for memory ${id}`,
      );
    }
  }

  // ─── Wake-Up Context ────────────────────────────────────────────────────

  /**
   * Get the context string for session start.
   *
   * Pulls from LOD 100 (RAM cache hot memories) and LOD 200 (MEMORY.md index)
   * to build a formatted context string with a token estimate.
   *
   * @returns Formatted context string with token estimate.
   */
  async getWakeUpContext(): Promise<{ context: string; tokenEstimate: number }> {
    const sections: string[] = [];

    // LOD 100 — RAM cache hot memories
    const ramStore = this.stores.get(LodLevel.CONCEPT);
    if (ramStore) {
      const ramResults = await ramStore.query({ text: '', limit: 50 });
      if (ramResults.length > 0) {
        sections.push('## Hot Memory (RAM Cache)');
        for (const r of ramResults) {
          sections.push(`- **${r.record.name}**: ${r.record.description}`);
        }
        sections.push('');
      }
    }

    // LOD 200 — MEMORY.md index
    const indexStore = this.stores.get(LodLevel.SCHEMATIC);
    if (indexStore) {
      const indexResults = await indexStore.query({ text: '', limit: 100 });
      if (indexResults.length > 0) {
        sections.push('## Memory Index');
        for (const r of indexResults) {
          sections.push(`- **${r.record.name}**: ${r.record.description}`);
        }
        sections.push('');
      }
    }

    const context = sections.join('\n');
    return {
      context,
      tokenEstimate: estimateTokens(context),
    };
  }

  // ─── Preload (M10) ──────────────────────────────────────────────────────

  /**
   * Warm up the vector tier at startup so the first semantic query doesn't
   * pay the HNSW cold-load cost.
   *
   * Call this explicitly after constructing the service — typically once at
   * session start, after any arena recovery. It's safe to call multiple
   * times (subsequent calls are cheap). It's safe to call when ChromaDB
   * isn't configured or available (returns `{ available: false }`).
   *
   * See LTM-07 research for the empirical backing: Chroma's HNSW loader
   * runs lazily on first query, and for production corpora that first
   * query can stall multi-seconds. Preloading moves that cost to startup
   * where it's invisible to interactive workflows.
   *
   * @returns Preload result with availability flag, record count, and
   *   elapsed milliseconds. Returns a synthetic "not available" result
   *   when the LOD 350 store isn't configured.
   */
  async preload(): Promise<ChromaPreloadResult> {
    const chromaStore = this.stores.get(LodLevel.CONSTRUCTION);
    if (!chromaStore || !(chromaStore instanceof ChromaStore)) {
      return { available: false, count: 0, warmed: false, elapsedMs: 0 };
    }
    return chromaStore.preload();
  }

  // ─── Promote / Demote ───────────────────────────────────────────────────

  /**
   * Promote a memory to a higher LOD tier.
   *
   * Reads the memory from its current tier and writes it to the target tier.
   *
   * @param id - The memory ID to promote.
   * @param targetLod - The target LOD tier.
   */
  async promote(id: string, targetLod: LodLevel): Promise<void> {
    // Find the record in any tier
    const record = await this.findRecord(id);
    if (!record) return;

    const targetStore = this.stores.get(targetLod);
    if (!targetStore) return;

    await targetStore.store(record);
    record.lodCurrent = targetLod;
  }

  /**
   * Remove a memory from a specific tier (keeps it at lower tiers).
   *
   * @param id - The memory ID to demote.
   * @param sourceLod - The LOD tier to remove from.
   */
  async demote(id: string, sourceLod: LodLevel): Promise<void> {
    const store = this.stores.get(sourceLod);
    if (!store) return;

    await store.remove(id);
  }

  // ─── Maintenance ────────────────────────────────────────────────────────

  /**
   * Run promotion/demotion rules across all memories.
   *
   * Checks all memories against `DEFAULT_PROMOTIONS` and `DEFAULT_DEMOTIONS`,
   * applying automatic tier changes as needed.
   *
   * @returns Stats on what changed (promoted, demoted counts).
   */
  async runMaintenance(): Promise<{ promoted: number; demoted: number }> {
    let promoted = 0;
    let demoted = 0;
    const now = new Date();

    // Collect all unique records from all stores
    const allRecords = await this.collectAllRecords();

    // Check promotion rules
    for (const record of allRecords.values()) {
      for (const rule of DEFAULT_PROMOTIONS) {
        if (this.shouldPromote(record, rule, now)) {
          const targetStore = this.stores.get(rule.targetLod);
          if (targetStore && !(await targetStore.has(record.id))) {
            await targetStore.store(record);
            promoted++;
          }
        }
      }
    }

    // Check demotion rules
    for (const record of allRecords.values()) {
      for (const rule of DEFAULT_DEMOTIONS) {
        if (this.shouldDemote(record, rule, now)) {
          const store = this.stores.get(rule.sourceLod);
          if (store && await store.has(record.id)) {
            await store.remove(record.id);
            demoted++;
          }
        }
      }
    }

    return { promoted, demoted };
  }

  // ─── Stats ──────────────────────────────────────────────────────────────

  /**
   * Return memory system health metrics.
   *
   * @returns Counts per tier, by type, active vs deprecated, and age range.
   */
  /**
   * List all stored memory records (optionally filtered by type). Unlike
   * `query`, this is a NON-semantic full enumeration — for consumers that fold
   * the whole corpus (e.g. the research gap-radar Knowledge Spine, which reads
   * every lesson/finding memory's name/description/tags). Returns [] on an empty
   * or absent store.
   */
  async list(type?: MemoryType): Promise<MemoryRecord[]> {
    const all = Array.from((await this.collectAllRecords()).values());
    return type ? all.filter((r) => r.type === type) : all;
  }

  async getStats(): Promise<MemoryStats> {
    const tierCounts: Record<number, number> = {};
    let totalMemories = 0;
    const typeCounts: Record<MemoryType, number> = {
      user: 0, feedback: 0, project: 0,
      reference: 0, episodic: 0, semantic: 0,
      lesson: 0, finding: 0,
    };
    let activeCount = 0;
    let deprecatedCount = 0;
    let totalAccessCount = 0;
    let oldest: Date | null = null;
    let newest: Date | null = null;

    // Collect unique records to avoid double-counting
    const allRecords = await this.collectAllRecords();

    // Tier counts
    for (const [lod, store] of this.stores) {
      tierCounts[lod] = await store.count();
    }

    // Aggregate from unique records
    for (const record of allRecords.values()) {
      totalMemories++;
      typeCounts[record.type]++;
      totalAccessCount += record.accessCount;

      if (record.validTo === null) {
        activeCount++;
      } else {
        deprecatedCount++;
      }

      if (!oldest || record.createdAt < oldest) oldest = record.createdAt;
      if (!newest || record.createdAt > newest) newest = record.createdAt;
    }

    return {
      tierCounts,
      totalMemories,
      typeCounts,
      activeCount,
      deprecatedCount,
      avgAccessCount: totalMemories > 0 ? totalAccessCount / totalMemories : 0,
      oldestMemory: oldest,
      newestMemory: newest,
    };
  }

  // ─── Private Helpers ────────────────────────────────────────────────────

  /**
   * Determine which tiers to search based on query options.
   */
  private resolveTiers(q: MemoryQuery): LodLevel[] {
    if (q.cascade) {
      // Start from LOD 100, go through each tier in order
      const maxLod = q.maxLod ?? LodLevel.FABRICATION;
      const minLod = q.minLod ?? LodLevel.CONCEPT;
      return CASCADE_ORDER.filter(lod => lod >= minLod && lod <= maxLod);
    }

    if (q.maxLod !== undefined || q.minLod !== undefined) {
      const maxLod = q.maxLod ?? LodLevel.FABRICATION;
      const minLod = q.minLod ?? LodLevel.CONCEPT;
      return CASCADE_ORDER.filter(lod => lod >= minLod && lod <= maxLod);
    }

    // Default: search all available tiers
    return CASCADE_ORDER.filter(lod => this.stores.has(lod));
  }

  /**
   * Find a record by ID across all stores (checks from highest LOD down).
   */
  private async findRecord(id: string): Promise<MemoryRecord | null> {
    // Search from lowest LOD up — bottom tiers are most complete
    for (const lod of [...CASCADE_ORDER].reverse()) {
      const store = this.stores.get(lod);
      if (!store) continue;
      const record = await store.get(id);
      if (record) return record;
    }
    return null;
  }

  /**
   * Collect all unique records across all stores, deduped by ID.
   */
  private async collectAllRecords(): Promise<Map<string, MemoryRecord>> {
    const all = new Map<string, MemoryRecord>();

    for (const store of this.stores.values()) {
      // Prefer a direct enumeration when the store supports it. Keyword-scored
      // stores (e.g. FileStore) return nothing for an empty-text query, which
      // would otherwise hide their records from stats and maintenance.
      const records = store.list
        ? await store.list()
        : (await store.query({ text: '', limit: 10_000 })).map((r) => r.record);
      for (const record of records) {
        if (!all.has(record.id)) {
          all.set(record.id, record);
        }
      }
    }

    return all;
  }

  /**
   * Check if a record should be promoted according to a rule.
   */
  private shouldPromote(record: MemoryRecord, rule: PromotionRule, now: Date): boolean {
    // Skip deprecated memories
    if (record.validTo !== null) return false;

    // Check access count threshold
    if (rule.minAccessCount !== undefined && record.accessCount < rule.minAccessCount) {
      return false;
    }

    // Check recency threshold
    if (rule.maxDaysSinceAccess !== undefined) {
      const daysSince = (now.getTime() - record.lastAccessed.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince > rule.maxDaysSinceAccess) return false;
    }

    // Check confidence threshold
    if (rule.minConfidence !== undefined && record.confidence < rule.minConfidence) {
      return false;
    }

    return true;
  }

  /**
   * Check if a record should be demoted according to a rule.
   */
  private shouldDemote(record: MemoryRecord, rule: DemotionRule, now: Date): boolean {
    const daysSince = (now.getTime() - record.lastAccessed.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince >= rule.daysWithoutAccess;
  }
}
