/**
 * ConversationStore — Private local-only store for session logs and conversation memory.
 *
 * Role: NOT a `MemoryStore` (src/memory/types.ts) tier. ConversationStore persists
 * `ConversationTurn` records keyed by session, not `MemoryRecord` instances at an
 * LOD tier. Different record shape, different lifecycle, different consumers.
 *
 * VISIBILITY: ALWAYS PRIVATE. This data never leaves the local machine.
 * Storage: .gitignored local JSONL + JSON files (no database dependency).
 *
 * Problem solved: Currently, resuming context requires scanning .jsonl session
 * logs manually — slow, unstructured, and context-window expensive.
 * This store indexes conversation data for fast retrieval.
 *
 * Storage layout (under the configured storePath, which MUST be gitignored; the
 * gateway defaults it to .claude/conversations):
 *   <storePath>/sessions.json     — session index (JSON, not a SQL database)
 *   <storePath>/chunks/<id>.jsonl — verbatim conversation turns, one file per session
 *
 * Retrieval: keyword search across all sessions (in-memory index + on-disk scan).
 * Semantic/vector search over conversation history is NOT implemented here — it
 * lives separately in the PgStore conversation tables (opt-in LOD-400, --pg).
 *
 * HARD RULES:
 *   - NEVER synced to external databases
 *   - NEVER committed to git
 *   - NEVER included in public-visibility queries
 *   - Storage path MUST be in .gitignore
 *
 * @module memory/conversation-store
 */

import { readFile, writeFile, mkdir, readdir, stat, rm } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { ensureAllowed, type LoaderContext } from '../security/loader-context.js';

const LOADER_SOURCE = 'memory/conversation-store';

// ─── Types ───────────────────────────────────────────────────────────────────

/** A single conversation turn (human or assistant). */
export interface ConversationTurn {
  /** Unique turn ID. */
  id: string;

  /** The session this turn belongs to. */
  sessionId: string;

  /** Who said it. */
  role: 'human' | 'assistant' | 'system';

  /** The message content (verbatim). */
  content: string;

  /** When this turn occurred. */
  timestamp: Date;

  /** Tool calls made during this turn (assistant only). */
  toolCalls?: string[];

  /** Files read or modified during this turn. */
  filesAccessed?: string[];

  /** Tags extracted from content. */
  tags: string[];
}

/** A conversation session. */
export interface ConversationSession {
  /** Session UUID. */
  id: string;

  /** When the session started. */
  startedAt: Date;

  /** When the session ended (null if active). */
  endedAt: Date | null;

  /** Project being worked on. */
  project?: string;

  /** Branch at session start. */
  branch?: string;

  /** Number of turns. */
  turnCount: number;

  /** Brief summary (auto-generated or from handoff). */
  summary?: string;

  /** Key topics discussed. */
  topics: string[];

  /**
   * SHA-256 of the source transcript's bytes at ingest time. Used as the
   * idempotency key: re-ingesting an identical transcript is a no-op, and a
   * changed one triggers a clean replace rather than duplicate turns. (MEM-7)
   */
  sourceHash?: string;

  /** Path of the transcript this session was ingested from (provenance). */
  sourcePath?: string;
}

/** Outcome of ingesting a transcript into the store (MEM-7 idempotency). */
export interface IngestSessionResult {
  /** The session that was ingested, skipped, or replaced. */
  session: ConversationSession;
  /**
   * `ingested` — a new session; `skipped` — an identical transcript was already
   * present (no-op); `reingested` — content changed, `reingest` was forced, or
   * the same source path re-ingested under a different derived id, so the prior
   * turns were purged and re-ingested.
   */
  status: 'ingested' | 'skipped' | 'reingested';
  /** Turns written this call (0 for a skip). */
  turnsWritten: number;
  /**
   * Id of a PRIOR session at the same source path that this ingest superseded
   * (set only when the derived id changed for a fixed path — e.g. the transcript
   * gained or lost its embedded sessionId). The caller drops it from the PG
   * mirror so the transcript maps to exactly one session, not two. (MEM-7)
   */
  replacedId?: string;
}

/** Result from conversation search. */
export interface ConversationSearchResult {
  /** The matching turn. */
  turn: ConversationTurn;

  /** Session metadata. */
  session: ConversationSession;

  /** Relevance score (0-1). */
  score: number;

  /** Snippet with match highlighted (for display). */
  snippet: string;
}

/** Configuration for the conversation store. */
export interface ConversationStoreConfig {
  /** Root directory for conversation storage. MUST be gitignored (the gateway
   *  defaults it to .claude/conversations). */
  storePath: string;

  /** Maximum turns to keep per session before archiving. Default: unlimited. */
  maxTurnsPerSession?: number;

  /** Maximum sessions to keep in active index. Default: 100. */
  maxActiveSessions?: number;
}

// ─── Claude Code transcript parsing ──────────────────────────────────────────

/**
 * Flatten a Claude Code message `content` to text. Real transcripts carry
 * `content` as a string OR an array of content blocks; older/simple logs use a
 * bare string. Kept blocks: `{type:'text', text}` and `{type:'tool_result',
 * content}` (the tool's output — itself a string or a nested block array, so we
 * recurse). Other blocks (`tool_use`, images) are dropped; kept text is joined.
 * Capturing tool_result makes tool outputs searchable in conversation memory. (MEM-7)
 */
function extractTranscriptText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    const parts: string[] = [];
    for (const b of content) {
      if (!b || typeof b !== 'object') continue;
      const type = (b as { type?: unknown }).type;
      if (type === 'text' && typeof (b as { text?: unknown }).text === 'string') {
        parts.push((b as { text: string }).text);
      } else if (type === 'tool_result') {
        // tool_result.content is a string OR a nested block array — recurse.
        const nested = extractTranscriptText((b as { content?: unknown }).content);
        if (nested) parts.push(nested);
      }
    }
    return parts.join('\n');
  }
  return '';
}

/**
 * Extract tool-call names from a transcript entry — from `tool_use` blocks in an
 * array `message.content`, or a flat top-level `tool_calls` array.
 */
function extractToolNames(entry: {
  message?: { content?: unknown };
  tool_calls?: Array<{ name?: unknown }>;
}): string[] {
  const names: string[] = [];
  const content = entry?.message?.content;
  if (Array.isArray(content)) {
    for (const b of content) {
      if (b && typeof b === 'object' && (b as { type?: unknown }).type === 'tool_use' &&
          typeof (b as { name?: unknown }).name === 'string') {
        names.push((b as { name: string }).name);
      }
    }
  }
  if (Array.isArray(entry?.tool_calls)) {
    for (const tc of entry.tool_calls) {
      if (tc && typeof tc.name === 'string') names.push(tc.name);
    }
  }
  return names;
}

/** Canonical UUID string shape (any version/variant; PG `uuid` accepts it). */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The transcript's own Claude Code session id, if present. Real transcripts
 * stamp `sessionId` (a UUID matching the filename) on every entry; it's the
 * natural stable identity for idempotent re-ingest. Returns undefined for
 * older/synthetic logs that lack it, and for subagent (sidechain) transcripts:
 * those carry their PARENT's sessionId, so keying on it would make each
 * subagent file replace the parent session. The caller then falls back to the
 * path-derived identity, which is distinct per file.
 */
function parseTranscriptSessionId(lines: string[]): string | undefined {
  for (const line of lines) {
    try {
      const e = JSON.parse(line) as { sessionId?: unknown; isSidechain?: unknown };
      if (typeof e.sessionId === 'string' && UUID_RE.test(e.sessionId)) {
        return e.isSidechain === true ? undefined : e.sessionId;
      }
    } catch {
      // skip malformed lines
    }
  }
  return undefined;
}

/**
 * A deterministic UUID-shaped id derived from a seed (the transcript path). Used
 * as the session identity fallback when a transcript carries no `sessionId`, so
 * re-ingesting the same file is idempotent. Not a real v4 UUID — the bits are a
 * SHA-256 prefix — but a valid, stable key that PG's `uuid` type accepts.
 */
function deterministicUuid(seed: string): string {
  const h = createHash('sha256').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

// ─── ConversationStore ───────────────────────────────────────────────────────

/**
 * Private, local-only conversation memory.
 *
 * Indexes session logs for fast keyword search and retrieval.
 * All data stays on the local machine — never synced externally.
 */
export class ConversationStore {
  private readonly storePath: string;
  private readonly chunksDir: string;
  private readonly indexFile: string;
  private readonly maxActiveSessions: number;

  // In-memory index for fast search (loaded from disk on init)
  private sessions: Map<string, ConversationSession> = new Map();
  private turnIndex: Map<string, ConversationTurn[]> = new Map(); // sessionId → turns
  private initialized = false;

  /**
   * Optional LoaderContext (Tier-E security chokepoint, v1.49.782).
   * Class-multi-method consolidated-gate wire (v1.49.908) — 3rd instance of
   * v902 sub-variant; PROMOTES to ESTABLISHED at 3-instance per #10448
   * catalog promotion discipline. Public read methods (`search`,
   * `listSessions`, `getStats`) gate on `this.storePath` scope; the
   * `ingestSessionLog` mixed-mode method gates on its `logPath` parameter
   * (the read-side disk touch) before the read-then-write loop. Write-only
   * methods (`ingestTurn`, `endSession`, `init` mkdirs) out-of-scope per
   * #10457. Class-stored ctx per #10455 idiom.
   */
  private readonly ctx?: LoaderContext;

  constructor(config: ConversationStoreConfig, ctx?: LoaderContext) {
    this.storePath = config.storePath;
    this.chunksDir = join(config.storePath, 'chunks');
    this.indexFile = join(config.storePath, 'sessions.json');
    this.maxActiveSessions = config.maxActiveSessions ?? 100;
    this.ctx = ctx;
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  /** Initialize the store — create directories and load existing index. */
  async init(): Promise<void> {
    if (this.initialized) return;

    await mkdir(this.storePath, { recursive: true });
    await mkdir(this.chunksDir, { recursive: true });

    // Load existing session index
    try {
      const data = await readFile(this.indexFile, 'utf-8');
      const parsed = JSON.parse(data) as ConversationSession[];
      for (const session of parsed) {
        session.startedAt = new Date(session.startedAt);
        session.endedAt = session.endedAt ? new Date(session.endedAt) : null;
        this.sessions.set(session.id, session);
      }
    } catch {
      // No existing index — fresh start
    }

    this.initialized = true;
  }

  // ─── Ingest ─────────────────────────────────────────────────────────────

  /**
   * Ingest a conversation turn.
   * Stores the turn and updates the session index.
   */
  async ingestTurn(turn: ConversationTurn): Promise<void> {
    await this.init();

    // Ensure session exists
    if (!this.sessions.has(turn.sessionId)) {
      this.sessions.set(turn.sessionId, {
        id: turn.sessionId,
        startedAt: turn.timestamp,
        endedAt: null,
        turnCount: 0,
        topics: [],
      });
    }

    // Add turn to in-memory index
    if (!this.turnIndex.has(turn.sessionId)) {
      this.turnIndex.set(turn.sessionId, []);
    }
    this.turnIndex.get(turn.sessionId)!.push(turn);

    // Update session metadata
    const session = this.sessions.get(turn.sessionId)!;
    session.turnCount++;

    // Persist turn to chunk file
    const chunkFile = join(this.chunksDir, `${turn.sessionId}.jsonl`);
    const line = JSON.stringify({
      id: turn.id,
      role: turn.role,
      content: turn.content,
      timestamp: turn.timestamp.toISOString(),
      toolCalls: turn.toolCalls,
      filesAccessed: turn.filesAccessed,
      tags: turn.tags,
    }) + '\n';
    await writeFile(chunkFile, line, { flag: 'a' });

    // Persist session index periodically (every 10 turns)
    if (session.turnCount % 10 === 0) {
      await this.saveSessionIndex();
    }
  }

  /**
   * Ingest a complete JSONL session log file (Claude Code format). Parses the
   * log, extracts turns, and indexes them — idempotently (MEM-7):
   *
   *   - identity is stable: the caller's `sessionId`, else the transcript's own
   *     `sessionId`, else a deterministic hash of the PATH (content is NOT in the
   *     id, so a grown transcript keeps its identity); a prior session at the same
   *     path under a different derived id is reconciled (superseded);
   *   - re-ingesting an IDENTICAL transcript is a no-op (`skipped`);
   *   - a CHANGED transcript (or `reingest: true`) purges the prior turns and
   *     re-ingests fresh (`reingested`) rather than appending duplicates.
   *
   * @param logPath - Path to the JSONL transcript.
   * @param opts.sessionId - Force a specific session id (overrides derivation).
   * @param opts.reingest  - Replace even when the content hash is unchanged.
   */
  async ingestSessionLog(
    logPath: string,
    opts: { sessionId?: string; reingest?: boolean } = {},
  ): Promise<IngestSessionResult> {
    // Gate on logPath BEFORE the readFile that's about to fire. The
    // ingestTurn loop below performs writes that are out-of-scope per
    // #10457; only the read of the external log file gates.
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-file', logPath);
    await this.init();

    const content = await readFile(logPath, 'utf-8');
    const lines = content.trim().split('\n').filter(l => l.trim());
    const sourceHash = createHash('sha256').update(content).digest('hex');

    // Stable identity: explicit override → the transcript's own sessionId → a
    // deterministic hash of the PATH (the file *is* the session): a grown
    // transcript keeps its identity and re-ingests cleanly; distinct paths stay
    // distinct. Content changes drive skip-vs-replace via sourceHash below.
    const sid = opts.sessionId
      ?? parseTranscriptSessionId(lines)
      ?? deterministicUuid(logPath);

    const existing = this.sessions.get(sid);
    let replacedId: string | undefined;
    if (existing) {
      if (existing.sourceHash === sourceHash && !opts.reingest) {
        // Identical transcript already ingested — true no-op.
        return { session: existing, status: 'skipped', turnsWritten: 0 };
      }
      // Changed content or a forced re-ingest: drop the prior turns so we
      // rebuild the session cleanly instead of appending duplicates.
      await this.purgeSession(sid);
    } else {
      // Reconcile by source path: the same file previously ingested under a
      // DIFFERENT derived id (it gained or lost its embedded sessionId). Purge
      // that prior session so the transcript maps to exactly one session, not
      // two. `replacedId` lets the caller drop the superseded PG mirror too.
      const prior = [...this.sessions.values()].find(
        (s) => s.sourcePath === logPath && s.id !== sid,
      );
      if (prior) {
        replacedId = prior.id;
        await this.purgeSession(prior.id);
      }
    }

    let turnCount = 0;
    let lastTimestamp: Date | undefined;

    for (const line of lines) {
      try {
        const entry = JSON.parse(line);
        // Claude Code JSONL: {type, message, timestamp, ...}. `type` is
        // "user"/"human" | "assistant" | "system"/"summary"/other. Content is a
        // bare string, {role, content} where content is a string or block array,
        // or — for system/summary entries — a top-level `content`/`summary`.
        const role: ConversationTurn['role'] =
          entry.type === 'user' || entry.type === 'human' ? 'human'
          : entry.type === 'assistant' ? 'assistant'
          : 'system';

        const rawContent =
          typeof entry.message === 'string' ? entry.message
          : entry.message?.content !== undefined ? entry.message.content
          : typeof entry.content === 'string' ? entry.content      // system entries
          : typeof entry.summary === 'string' ? entry.summary      // summary entries
          : undefined;
        const messageContent = extractTranscriptText(rawContent);

        if (!messageContent || messageContent.length < 2) continue;

        const toolCalls = extractToolNames(entry);
        const timestamp = new Date(entry.timestamp ?? Date.now());

        const turn: ConversationTurn = {
          id: `${sid}-${turnCount}`,
          sessionId: sid,
          role,
          content: messageContent.slice(0, 10000), // Cap at 10K chars per turn
          timestamp,
          toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
          filesAccessed: entry.files_accessed,
          tags: [],
        };

        await this.ingestTurn(turn);
        lastTimestamp = timestamp;
        turnCount++;
      } catch {
        // Skip malformed lines
      }
    }

    let session = this.sessions.get(sid);
    if (!session) {
      // No valid turns parsed (empty transcript, or only non-text/tool blocks):
      // record an empty session rather than throwing on a non-null assertion.
      session = { id: sid, startedAt: new Date(), endedAt: null, turnCount: 0, topics: [] };
      this.sessions.set(sid, session);
    }
    // Deterministic end time (last turn) keeps re-ingested rows stable; the
    // hash + path stamp the idempotency provenance.
    session.endedAt = lastTimestamp ?? new Date();
    session.topics = [];
    // A non-empty transcript that yields no turns usually means the transcript
    // format drifted. Leave it unstamped so a later run (after a parser fix)
    // re-reads it instead of skipping it as unchanged.
    if (turnCount === 0 && lines.length > 0) delete session.sourceHash;
    else session.sourceHash = sourceHash;
    session.sourcePath = logPath;
    await this.saveSessionIndex();

    return {
      session,
      status: existing || replacedId ? 'reingested' : 'ingested',
      turnsWritten: turnCount,
      replacedId,
    };
  }

  /**
   * Drop a session's turns (in-memory index + on-disk chunk file) so it can be
   * rebuilt from scratch on re-ingest. Write-side, so no LoaderContext gate
   * (out-of-scope per #10457); the caller already gated the transcript read.
   */
  private async purgeSession(sessionId: string): Promise<void> {
    this.turnIndex.delete(sessionId);
    this.sessions.delete(sessionId);
    const chunkFile = join(this.chunksDir, `${sessionId}.jsonl`);
    try {
      await rm(chunkFile, { force: true });
    } catch {
      // Chunk file may not exist — nothing to purge.
    }
  }

  /** End a session (set endedAt, save index). */
  async endSession(sessionId: string, summary?: string): Promise<void> {
    await this.init();
    const session = this.sessions.get(sessionId);
    if (session) {
      session.endedAt = new Date();
      if (summary) session.summary = summary;
      await this.saveSessionIndex();
    }
  }

  // ─── Search ─────────────────────────────────────────────────────────────

  /**
   * Search across all conversation history.
   * Uses keyword matching on the in-memory index + on-disk chunk files.
   *
   * @param query — search text
   * @param limit — max results (default 20)
   * @param sessionFilter — limit to specific session(s)
   * @returns ranked search results
   */
  async search(
    query: string,
    limit = 20,
    sessionFilter?: string[]
  ): Promise<ConversationSearchResult[]> {
    // Class-multi-method consolidated-gate on storePath scope. Covers
    // transitive readFile (in init) + readdir (in searchChunkFiles via
    // loadSessionFromDisk).
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-dir', this.storePath);
    await this.init();

    const queryLower = query.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 2);
    const results: ConversationSearchResult[] = [];

    // Search in-memory index first
    const sessionsToSearch = sessionFilter
      ? sessionFilter.filter(id => this.turnIndex.has(id))
      : Array.from(this.turnIndex.keys());

    for (const sessionId of sessionsToSearch) {
      const turns = this.turnIndex.get(sessionId) ?? [];
      const session = this.sessions.get(sessionId);
      if (!session) continue;

      for (const turn of turns) {
        const contentLower = turn.content.toLowerCase();

        // Score: exact phrase match > all terms present > partial terms
        let score = 0;
        if (contentLower.includes(queryLower)) {
          score = 1.0;
        } else {
          const hits = queryTerms.filter(t => contentLower.includes(t));
          score = queryTerms.length > 0 ? hits.length / queryTerms.length : 0;
        }

        if (score > 0) {
          // Extract snippet around first match
          const matchIdx = contentLower.indexOf(queryTerms[0] ?? queryLower);
          const start = Math.max(0, matchIdx - 80);
          const end = Math.min(turn.content.length, matchIdx + 200);
          const snippet = (start > 0 ? '...' : '') +
            turn.content.slice(start, end) +
            (end < turn.content.length ? '...' : '');

          results.push({ turn, session, score, snippet });
        }
      }
    }

    // If in-memory didn't have enough, search chunk files on disk
    if (results.length < limit) {
      await this.searchChunkFiles(queryLower, queryTerms, results, limit, sessionFilter);
    }

    // Sort by score descending, then by recency
    results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.turn.timestamp.getTime() - a.turn.timestamp.getTime();
    });

    return results.slice(0, limit);
  }

  /**
   * Get recent conversation context — the last N turns across sessions.
   * Useful for "what was I working on?" type queries.
   */
  async getRecentContext(turnCount = 50): Promise<ConversationTurn[]> {
    await this.init();

    const allTurns: ConversationTurn[] = [];
    for (const turns of this.turnIndex.values()) {
      allTurns.push(...turns);
    }

    // Sort by timestamp descending, take the most recent
    allTurns.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return allTurns.slice(0, turnCount);
  }

  /**
   * Get all turns for a specific session.
   */
  async getSessionTurns(sessionId: string): Promise<ConversationTurn[]> {
    await this.init();

    // Try in-memory first
    if (this.turnIndex.has(sessionId)) {
      return this.turnIndex.get(sessionId)!;
    }

    // Fall back to chunk file
    return this.loadSessionFromDisk(sessionId);
  }

  /**
   * List all sessions, most recent first.
   */
  async listSessions(): Promise<ConversationSession[]> {
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-dir', this.storePath);
    await this.init();
    const sessions = Array.from(this.sessions.values());
    sessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
    return sessions;
  }

  /** Get stats about the conversation store. */
  async getStats(): Promise<{
    totalSessions: number;
    totalTurns: number;
    oldestSession: Date | null;
    newestSession: Date | null;
    diskUsageBytes: number;
  }> {
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-dir', this.storePath);
    await this.init();

    let totalTurns = 0;
    for (const turns of this.turnIndex.values()) {
      totalTurns += turns.length;
    }

    let oldest: Date | null = null;
    let newest: Date | null = null;
    for (const session of this.sessions.values()) {
      if (!oldest || session.startedAt < oldest) oldest = session.startedAt;
      if (!newest || session.startedAt > newest) newest = session.startedAt;
    }

    // Estimate disk usage
    let diskUsageBytes = 0;
    try {
      const files = await readdir(this.chunksDir);
      for (const f of files) {
        const s = await stat(join(this.chunksDir, f));
        diskUsageBytes += s.size;
      }
    } catch {
      // Directory may not exist yet
    }

    return {
      totalSessions: this.sessions.size,
      totalTurns,
      oldestSession: oldest,
      newestSession: newest,
      diskUsageBytes,
    };
  }

  // ─── Private Helpers ────────────────────────────────────────────────────

  private async saveSessionIndex(): Promise<void> {
    const sessions = Array.from(this.sessions.values());
    await writeFile(this.indexFile, JSON.stringify(sessions, null, 2));
  }

  private async loadSessionFromDisk(sessionId: string): Promise<ConversationTurn[]> {
    const chunkFile = join(this.chunksDir, `${sessionId}.jsonl`);
    const turns: ConversationTurn[] = [];

    try {
      const content = await readFile(chunkFile, 'utf-8');
      for (const line of content.trim().split('\n')) {
        try {
          const data = JSON.parse(line);
          turns.push({
            id: data.id,
            sessionId,
            role: data.role,
            content: data.content,
            timestamp: new Date(data.timestamp),
            toolCalls: data.toolCalls,
            filesAccessed: data.filesAccessed,
            tags: data.tags ?? [],
          });
        } catch {
          // Skip malformed lines
        }
      }
    } catch {
      // File doesn't exist
    }

    // Cache in memory for subsequent queries
    if (turns.length > 0) {
      this.turnIndex.set(sessionId, turns);
    }

    return turns;
  }

  private async searchChunkFiles(
    queryLower: string,
    queryTerms: string[],
    results: ConversationSearchResult[],
    limit: number,
    sessionFilter?: string[]
  ): Promise<void> {
    try {
      const files = await readdir(this.chunksDir);
      for (const file of files) {
        if (!file.endsWith('.jsonl')) continue;
        const sessionId = basename(file, '.jsonl');

        // Skip if already searched in memory or filtered out
        if (this.turnIndex.has(sessionId)) continue;
        if (sessionFilter && !sessionFilter.includes(sessionId)) continue;
        if (results.length >= limit) break;

        const turns = await this.loadSessionFromDisk(sessionId);
        const session = this.sessions.get(sessionId);
        if (!session) continue;

        for (const turn of turns) {
          if (results.length >= limit) break;
          const contentLower = turn.content.toLowerCase();
          let score = 0;
          if (contentLower.includes(queryLower)) {
            score = 1.0;
          } else {
            const hits = queryTerms.filter(t => contentLower.includes(t));
            score = queryTerms.length > 0 ? hits.length / queryTerms.length : 0;
          }
          if (score > 0) {
            const matchIdx = contentLower.indexOf(queryTerms[0] ?? queryLower);
            const start = Math.max(0, matchIdx - 80);
            const end = Math.min(turn.content.length, matchIdx + 200);
            const snippet = (start > 0 ? '...' : '') +
              turn.content.slice(start, end) +
              (end < turn.content.length ? '...' : '');
            results.push({ turn, session, score, snippet });
          }
        }
      }
    } catch {
      // Chunks directory may not exist
    }
  }
}
