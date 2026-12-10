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
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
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

  /** Files read or modified during this turn (paths only, de-duplicated). */
  filesAccessed?: string[];

  /**
   * Tool calls of an assistant turn paired with the file path each one named.
   * Only the tool name, a path and (for a Skill call) the skill name are kept,
   * never any other tool input: `path`
   * comes from a `file_path` / `path` / `notebook_path` input (`via:
   * 'input'`), or, for a tool whose input is a command or code (Bash, REPL),
   * from a Claude Code memory-file path named in it (`via: 'command'`).
   */
  toolUses?: ToolUse[];

  /**
   * Where a human turn came from: `prompt` — typed by the user; `tool_result`
   * — a tool's output returned to the model; `meta` — harness-injected
   * (isMeta, compact summaries, command and notification wrappers).
   */
  origin?: TurnOrigin;

  /** Tags extracted from content. */
  tags: string[];
}

/** One tool call: its name and, when it named one, a file path. */
export interface ToolUse {
  name: string;
  path?: string;
  via?: 'input' | 'command';
  /**
   * For a path found in a command or code input: 'write' when the text
   * writes the whole file there (REPL write(), writeFileSync, shell `>`),
   * 'edit' when it changes it in place (REPL edit(), `>>`, `sed -i`, tee -a).
   * Absent when the path is only named (read, listed, grepped).
   */
  op?: 'write' | 'edit';
  /** For a Skill call: the skill's name (a name-shaped string only; its arguments are never kept). */
  skill?: string;
  /** The call was made from inside a REPL script (a virtual entry or a `repl_` tool_use id). */
  inScript?: true;
}

/** Origin of a human turn (see {@link ConversationTurn.origin}). */
export type TurnOrigin = 'prompt' | 'tool_result' | 'meta';

/**
 * Token usage summed over a session's distinct assistant messages. Claude Code
 * repeats one message's usage block on every content-block entry of that
 * message, so usage is counted once per `message.id`.
 */
export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadInputTokens: number;
  cacheCreationInputTokens: number;
  /** Distinct assistant messages that carried a usage block. */
  messages: number;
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

  /** Token usage over the session (absent when the transcript carried none). */
  tokenUsage?: TokenUsage;

  /**
   * Version of the transcript parser that wrote this session. A session written
   * by an older parser is re-ingested even when its sourceHash is unchanged.
   */
  parserVersion?: number;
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
 * Version of the transcript parser below. Bump it when a change makes the same
 * transcript parse to different turns, so sessions written by the old parser
 * are re-ingested instead of skipped as unchanged.
 *   2 — tool_use-only entries kept, tool + path pairs, human-turn origin,
 *       token usage, Claude Code bookkeeping entry types skipped.
 *   3 — prompts typed while a turn ran (queued_command attachments) kept as
 *       human turns; a stale chunk file is replaced, never appended to.
 *   4 — a memory path named in a command or code input carries op
 *       'write' | 'edit' when the text writes it (REPL write()/edit(), shell
 *       redirection, sed -i), so those writes stop counting as reads.
 *   5 — a Skill call keeps the skill name, and calls made from inside a
 *       REPL script are marked inScript (skill-use observability).
 */
export const TRANSCRIPT_PARSER_VERSION = 5;

/** Entry types that carry conversation; other typed entries are Claude Code bookkeeping. */
const CONVERSATION_TYPES = new Set(['user', 'human', 'assistant', 'system', 'summary']);

/** Tool input keys whose value is a file path (the only inputs ever copied). */
const PATH_INPUT_KEYS = ['file_path', 'path', 'notebook_path'] as const;

/** The tail of a Claude Code memory-file path, matched at a `.claude/` occurrence. */
const MEMORY_PATH_TAIL = /\.claude\/(?:projects\/[^/\s"'`]+\/)?memory\/[A-Za-z0-9][A-Za-z0-9._-]*\.md(?![A-Za-z0-9._-])/y;

/** Characters a path prefix may hold when scanning back from `.claude/`. */
const PATH_PREFIX_CHAR = /[A-Za-z0-9._~\/-]/;
/** Longest path prefix kept before `.claude/` (longer runs are not a path). */
const MAX_PATH_PREFIX = 256;

/**
 * Memory-file paths named in a command or code string. Linear in the text:
 * anchored on each `.claude/` occurrence, then scanned back to the token start
 * (an unanchored leading wildcard backtracks quadratically on long tokens).
 */
function memoryPathsInText(text: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (;;) {
    const i = text.indexOf('.claude/', from);
    if (i < 0) break;
    from = i + 8;
    MEMORY_PATH_TAIL.lastIndex = i;
    const m = MEMORY_PATH_TAIL.exec(text);
    if (!m) continue;
    let s = i;
    while (s > 0 && i - s < MAX_PATH_PREFIX && PATH_PREFIX_CHAR.test(text[s - 1])) s--;
    // A prefix that hit the cap is not a path start: keep the memory-dir part only.
    if (i - s >= MAX_PATH_PREFIX && s > 0 && PATH_PREFIX_CHAR.test(text[s - 1])) s = i;
    const p = text.slice(s, i) + m[0];
    if (!out.includes(p)) out.push(p);
  }
  return out;
}

const WRITE_BEFORE_PATH: ReadonlyArray<[RegExp, 'write' | 'edit']> = [
  [/\b(?:edit|appendFileSync|appendFile)\s*\(\s*[`'"]?[^,()\n]*$/, 'edit'],
  [/\b(?:write|writeFileSync|writeFile)\s*\(\s*[`'"]?[^,()\n]*$/, 'write'],
  [/>>\s*[`'"]?[^\s|;&]*$/, 'edit'],
  [/\btee\s+-a\s+[`'"]?[^\s|;&]*$/, 'edit'],
  [/\bsed\s+-i\b[^\n|;&]*$/, 'edit'],
  [/(?:^|[^>0-9&=-])>\s*[`'"]?[^\s|;&>]*$/, 'write'],
  [/\btee\s+[`'"]?[^\s|;&]*$/, 'write'],
];

/**
 * How a command or code text changes the memory path `p` it names: 'write',
 * 'edit', or undefined when no occurrence of `p` is the target of a write
 * form on its own line. Literal paths only: a path built from variables
 * (`dir + 'x.md'`) is not seen. Exported for tests.
 */
export function writeOpOfPath(text: string, p: string): 'write' | 'edit' | undefined {
  let op: 'write' | 'edit' | undefined;
  for (let i = text.indexOf(p); i >= 0; i = text.indexOf(p, i + p.length)) {
    const lineStart = text.lastIndexOf('\n', i - 1) + 1;
    const before = text.slice(Math.max(lineStart, i - 200), i);
    for (const [re, kind] of WRITE_BEFORE_PATH) {
      if (re.test(before)) { if (kind === 'write') return 'write'; op = 'edit'; break; }
    }
  }
  return op;
}

/** Command-like inputs scanned for memory-file paths (the strings themselves are never kept). */
const COMMAND_INPUT_KEYS = ['command', 'code'] as const;

/**
 * Tool calls of a transcript entry, each paired with the file path it named.
 * From `tool_use` blocks in an array `message.content`, or a flat top-level
 * `tool_calls` array (names only). Copies no tool input except a path and,
 * for a Skill call, the skill name.
 */
const SKILL_NAME = /^[A-Za-z0-9][\w:.-]{0,79}$/;
function extractToolUses(entry: {
  isVirtual?: unknown;
  message?: { content?: unknown };
  tool_calls?: Array<{ name?: unknown }>;
}): ToolUse[] {
  const uses: ToolUse[] = [];
  const content = entry?.message?.content;
  if (Array.isArray(content)) {
    for (const b of content) {
      if (!b || typeof b !== 'object') continue;
      const block = b as { type?: unknown; id?: unknown; name?: unknown; input?: unknown };
      if (block.type !== 'tool_use' || typeof block.name !== 'string') continue;
      const input = (block.input && typeof block.input === 'object' ? block.input : {}) as Record<string, unknown>;
      if (block.name === 'Skill') {
        const inScript = entry.isVirtual === true || (typeof block.id === 'string' && block.id.startsWith('repl_'));
        const skill = typeof input.skill === 'string' && SKILL_NAME.test(input.skill) ? input.skill : undefined;
        uses.push({ name: 'Skill', ...(skill ? { skill } : {}), ...(inScript ? { inScript: true as const } : {}) });
        continue;
      }
      const pathKey = PATH_INPUT_KEYS.find((k) => typeof input[k] === 'string' && (input[k] as string).length > 0);
      if (pathKey) {
        uses.push({ name: block.name, path: input[pathKey] as string, via: 'input' });
        continue;
      }
      const found = new Map<string, 'write' | 'edit' | undefined>();
      for (const k of COMMAND_INPUT_KEYS) {
        const text = input[k];
        if (typeof text !== 'string') continue;
        for (const p of memoryPathsInText(text)) {
          const op = writeOpOfPath(text, p);
          const prev = found.get(p);
          found.set(p, prev === 'write' || op === 'write' ? 'write' : prev ?? op);
        }
      }
      if (found.size === 0) uses.push({ name: block.name });
      else for (const [p, op] of found) uses.push({ name: block.name, path: p, via: 'command', ...(op ? { op } : {}) });
    }
  }
  if (Array.isArray(entry?.tool_calls)) {
    for (const tc of entry.tool_calls) {
      if (tc && typeof tc.name === 'string') uses.push({ name: tc.name });
    }
  }
  return uses;
}

/** Origin of a human entry: typed prompt, tool output, or harness-injected. */
function humanOrigin(entry: { isMeta?: unknown; isCompactSummary?: unknown; toolUseResult?: unknown }, rawContent: unknown, text: string): TurnOrigin {
  if (entry.isMeta === true || entry.isCompactSummary === true) return 'meta';
  if (Array.isArray(rawContent) && rawContent.some((b) => b && typeof b === 'object' && (b as { type?: unknown }).type === 'tool_result')) {
    return 'tool_result';
  }
  if (entry.toolUseResult !== undefined) return 'tool_result';
  const t = text.trimStart();
  if (t.startsWith('<') || t.startsWith('[Request interrupted') || t.startsWith('Caveat:')) return 'meta';
  return 'prompt';
}

/** Usage numbers of an assistant message, or undefined when it carries none. */
function readUsage(u: unknown): Omit<TokenUsage, 'messages'> | undefined {
  if (!u || typeof u !== 'object') return undefined;
  const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  const o = u as Record<string, unknown>;
  return {
    inputTokens: n(o.input_tokens),
    outputTokens: n(o.output_tokens),
    cacheReadInputTokens: n(o.cache_read_input_tokens),
    cacheCreationInputTokens: n(o.cache_creation_input_tokens),
  };
}

/** Canonical UUID string shape (any version/variant; PG `uuid` accepts it). */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The transcript's own Claude Code session id from one line: a string when the
 * line carries one, null when it carries one that must not be used (a subagent
 * (sidechain) transcript carries its PARENT's sessionId, so keying on it would
 * make each subagent file replace the parent session), undefined when the line
 * says nothing. The first line that says something decides; the caller then
 * falls back to the path-derived identity, which is distinct per file.
 */
function transcriptSessionIdOf(line: string): string | null | undefined {
  try {
    const e = JSON.parse(line) as { sessionId?: unknown; isSidechain?: unknown };
    if (typeof e.sessionId === 'string' && UUID_RE.test(e.sessionId)) {
      return e.isSidechain === true ? null : e.sessionId;
    }
  } catch {
    // skip malformed lines
  }
  return undefined;
}

/**
 * Stream a file line by line (any size: no whole-file string), calling onLine
 * for each line and, when `hash` is given, feeding every raw byte chunk to it
 * so the digest equals a hash of the whole file. Rejects on a read error.
 */
async function streamLines(path: string, onLine: (line: string) => void | Promise<void>, hash?: ReturnType<typeof createHash>): Promise<void> {
  const input = createReadStream(path);
  if (hash) input.on('data', (chunk) => hash.update(chunk as Buffer));
  const failed = new Promise<never>((_, reject) => input.once('error', reject));
  failed.catch(() => {});
  const rl = createInterface({ input, crlfDelay: Infinity });
  const consume = (async () => {
    for await (const line of rl) await onLine(line);
  })();
  try {
    await Promise.race([consume, failed]);
  } finally {
    rl.close();
    input.destroy();
  }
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

/** One chunk-file line for a turn (the sessionId is the file's name). */
function serializeTurn(turn: ConversationTurn): string {
  return JSON.stringify({
    id: turn.id,
    role: turn.role,
    content: turn.content,
    timestamp: turn.timestamp.toISOString(),
    toolCalls: turn.toolCalls,
    filesAccessed: turn.filesAccessed,
    toolUses: turn.toolUses,
    origin: turn.origin,
    tags: turn.tags,
  }) + '\n';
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
    await writeFile(chunkFile, serializeTurn(turn), { flag: 'a' });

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
    // Gate on logPath BEFORE the first read of it. The turn writes below are
    // out-of-scope per #10457; only the read of the external log file gates.
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-file', logPath);
    await this.init();

    // Pass 1 — stream the transcript once to hash its bytes (the idempotency
    // key: the same SHA-256 a whole-file read gave), find its own sessionId and
    // count its non-blank lines. Streaming keeps memory flat, so transcripts
    // larger than the maximum string length ingest too. Nothing in the store
    // changes until this pass has succeeded.
    const hasher = createHash('sha256');
    let embeddedId: string | null | undefined;
    let nonBlankLines = 0;
    await streamLines(logPath, (line) => {
      if (!line.trim()) return;
      nonBlankLines++;
      if (embeddedId === undefined) embeddedId = transcriptSessionIdOf(line);
    }, hasher);
    const sourceHash = hasher.digest('hex');

    // Stable identity: explicit override → the transcript's own sessionId → a
    // deterministic hash of the PATH (the file *is* the session): a grown
    // transcript keeps its identity and re-ingests cleanly; distinct paths stay
    // distinct. Content changes drive skip-vs-replace via sourceHash below.
    const sid = opts.sessionId
      ?? embeddedId
      ?? deterministicUuid(logPath);

    const existing = this.sessions.get(sid);
    let replacedId: string | undefined;
    if (existing) {
      if (existing.sourceHash === sourceHash && existing.parserVersion === TRANSCRIPT_PARSER_VERSION && !opts.reingest) {
        // Identical transcript already ingested by this parser — true no-op.
        return { session: existing, status: 'skipped', turnsWritten: 0 };
      }
      // Changed content, an older parser, or a forced re-ingest: drop the prior
      // turns so we rebuild the session cleanly instead of appending duplicates.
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

    // Pass 2 — parse turns. They are appended to the chunk file in batches and
    // not cached in memory (getSessionTurns reads them back from disk), so a
    // very long transcript does not accumulate in the process.
    let turnCount = 0;
    let firstTimestamp: Date | undefined;
    let lastTimestamp: Date | undefined;
    const usageById = new Map<string, Omit<TokenUsage, 'messages'>>();
    let usageAnon = 0;
    const chunkFile = join(this.chunksDir, `${sid}.jsonl`);
    // The session is rebuilt whole: drop a chunk file left without an index
    // entry (an interrupted run) so turns are never appended to stale ones.
    await rm(chunkFile, { force: true });
    let pending: string[] = [];
    const flush = async (): Promise<void> => {
      if (pending.length === 0) return;
      const data = pending.join('');
      pending = [];
      await writeFile(chunkFile, data, { flag: 'a' });
    };

    await streamLines(logPath, async (line) => {
      if (!line.trim()) return;
      let entry;
      try {
        entry = JSON.parse(line);
      } catch {
        return; // Skip malformed lines
      }
      if (!entry || typeof entry !== 'object') return;
      // Claude Code JSONL: {type, message, timestamp, ...}. `type` is
      // "user"/"human" | "assistant" | "system"/"summary" | bookkeeping types
      // (attachments, request blobs, snapshots), which are skipped. Content is
      // a bare string, {role, content} where content is a string or block
      // array, or — for system/summary entries — a top-level `content`/`summary`.
      // A prompt the user typed while a turn was running is recorded as a
      // queued_command attachment; keep it as a human turn.
      const queued = entry.type === 'attachment' && entry.attachment?.type === 'queued_command'
        && entry.attachment.commandMode === 'prompt' && typeof entry.attachment.prompt === 'string';
      if (queued) {
        entry = {
          ...entry,
          type: 'user',
          timestamp: entry.timestamp ?? entry.attachment.timestamp,
          message: { role: 'user', content: entry.attachment.prompt },
        };
      }
      else if (typeof entry.type === 'string' && !CONVERSATION_TYPES.has(entry.type)) return;
      const role: ConversationTurn['role'] =
        entry.type === 'user' || entry.type === 'human' ? 'human'
        : entry.type === 'assistant' ? 'assistant'
        : 'system';

      // Token usage: once per assistant message id, whether or not the entry
      // becomes a turn (thinking-only entries carry usage too).
      if (role === 'assistant') {
        const u = readUsage(entry.message?.usage);
        if (u) {
          const mid = typeof entry.message?.id === 'string' ? entry.message.id : undefined;
          if (mid) usageById.set(mid, u);
          else usageById.set(`anon-${usageAnon++}`, u);
        }
      }

      const rawContent =
        typeof entry.message === 'string' ? entry.message
        : entry.message?.content !== undefined ? entry.message.content
        : typeof entry.content === 'string' ? entry.content      // system entries
        : typeof entry.summary === 'string' ? entry.summary      // summary entries
        : undefined;
      const messageContent = extractTranscriptText(rawContent);
      const toolUses = role === 'assistant' || entry.tool_calls ? extractToolUses(entry) : [];

      // Keep an entry with text, or an assistant entry whose only content is
      // tool calls (most of a real session's tool activity).
      if ((!messageContent || messageContent.length < 2) && toolUses.length === 0) return;

      const ts = new Date(entry.timestamp ?? Date.now());
      const timestamp = Number.isNaN(ts.getTime()) ? new Date() : ts;
      const paths = [...new Set(toolUses.map((u) => u.path).filter((p): p is string => typeof p === 'string'))];
      const legacyFiles = Array.isArray(entry.files_accessed)
        ? (entry.files_accessed as unknown[]).filter((p): p is string => typeof p === 'string')
        : [];
      const filesAccessed = [...new Set([...paths, ...legacyFiles])];

      const turn: ConversationTurn = {
        id: `${sid}-${turnCount}`,
        sessionId: sid,
        role,
        content: (messageContent ?? '').slice(0, 10000), // Cap at 10K chars per turn
        timestamp,
        toolCalls: toolUses.length > 0 ? toolUses.map((u) => u.name) : undefined,
        filesAccessed: filesAccessed.length > 0 ? filesAccessed : undefined,
        toolUses: toolUses.length > 0 ? toolUses : undefined,
        origin: role === 'human' ? humanOrigin(entry, rawContent, messageContent ?? '') : undefined,
        tags: [],
      };
      pending.push(serializeTurn(turn));
      if (pending.length >= 500) await flush();
      firstTimestamp ??= timestamp;
      lastTimestamp = timestamp;
      turnCount++;
    });
    await flush();

    let session = this.sessions.get(sid);
    if (!session) {
      session = { id: sid, startedAt: firstTimestamp ?? new Date(), endedAt: null, turnCount: 0, topics: [] };
      this.sessions.set(sid, session);
    }
    session.turnCount = turnCount;
    // Deterministic end time (last turn) keeps re-ingested rows stable; the
    // hash + path stamp the idempotency provenance.
    session.endedAt = lastTimestamp ?? new Date();
    session.topics = [];
    if (usageById.size > 0) {
      const total: TokenUsage = { inputTokens: 0, outputTokens: 0, cacheReadInputTokens: 0, cacheCreationInputTokens: 0, messages: usageById.size };
      for (const u of usageById.values()) {
        total.inputTokens += u.inputTokens;
        total.outputTokens += u.outputTokens;
        total.cacheReadInputTokens += u.cacheReadInputTokens;
        total.cacheCreationInputTokens += u.cacheCreationInputTokens;
      }
      session.tokenUsage = total;
    } else {
      delete session.tokenUsage;
    }
    // A non-empty transcript that yields no turns usually means the transcript
    // format drifted. Leave it unstamped so a later run (after a parser fix)
    // re-reads it instead of skipping it as unchanged.
    if (turnCount === 0 && nonBlankLines > 0) delete session.sourceHash;
    else session.sourceHash = sourceHash;
    session.parserVersion = TRANSCRIPT_PARSER_VERSION;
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

  /**
   * Read one session's turns from its chunk file without caching them, so a
   * caller walking every session keeps only one session in memory at a time.
   */
  async readSessionTurns(sessionId: string): Promise<ConversationTurn[]> {
    ensureAllowed(this.ctx, LOADER_SOURCE, 'read-dir', this.storePath);
    await this.init();
    return this.readChunk(sessionId);
  }

  private async loadSessionFromDisk(sessionId: string): Promise<ConversationTurn[]> {
    const turns = await this.readChunk(sessionId);
    // Cache in memory for subsequent queries
    if (turns.length > 0) {
      this.turnIndex.set(sessionId, turns);
    }
    return turns;
  }

  private async readChunk(sessionId: string): Promise<ConversationTurn[]> {
    const chunkFile = join(this.chunksDir, `${sessionId}.jsonl`);
    const turns: ConversationTurn[] = [];

    // Streamed line by line: a chunk file of a very long session can exceed
    // the maximum string length, which a whole-file read would hit.
    try {
      await streamLines(chunkFile, (line) => {
        if (!line.trim()) return;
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
            toolUses: data.toolUses,
            origin: data.origin,
            tags: data.tags ?? [],
          });
        } catch {
          // Skip malformed lines
        }
      });
    } catch {
      // File doesn't exist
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
