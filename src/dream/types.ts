/**
 * Shared types for the dream session (src/dream).
 *
 * A dream session is an offline, advisory pass over the project's memory
 * substrates: the file-based memory directory (one markdown file per memory
 * plus a MEMORY.md index) and the session observation streams under
 * .planning/sessions. It never writes to any memory store; its only outputs
 * are a session record (JSON) and the static dream wiki rendered from it.
 *
 * @module dream/types
 */

import type { IdeaSeed, IdeaDecisions, IdeaEntry } from './ideation.js';
import type { ProjectInput, ProjectSurvey } from './survey.js';
import type { RepoFacts } from './resolution.js';
import type { MemoryEdge } from './authority.js';
import type { BrainstormSession } from './brainstorm-bridge.js';
import type { TraceEvent } from './trace-events.js';
import type { LedgerSignal, CueInjection } from './ledger.js';
import type { IndexDriftFacts } from './index-drift.js';
import type { VerifierFacts } from './verifier-census.js';
import type { DreamPassLogRecord } from '../memory/dream-pass-log.js';
import type { FindingVerdicts } from './verdicts.js';
import type { AttemptRecord } from '../self-improvement/types.js';

/** One memory file, parsed. Bodies are analysed but never rendered. */
export interface MemoryDoc {
  /** File name, e.g. `feedback_foo.md`; unique within the directory. */
  id: string;
  name: string;
  description: string;
  /** Frontmatter type (user | feedback | project | reference | ...), 'unknown' if absent. */
  type: string;
  /** Last modification, epoch ms (frontmatter `modified`, else file mtime). */
  modifiedMs: number;
  /** Markdown body without frontmatter. */
  body: string;
  /** `[[slug]]` link targets found in the body, in order, de-duplicated. */
  links: string[];
  /** True when the doc must not be surfaced (never-surface, credentials). */
  withheld: boolean;
  /** Frontmatter fields that were missing (name, description, type). */
  missingFields: string[];
  /** Optional structured keys declared in frontmatter (absent when none). */
  declared?: DeclaredMemoryKeys;
}

/** One link line of MEMORY.md. */
export interface MemoryIndexEntry {
  title: string;
  file: string;
  line: number;
  /** The index line itself marks the memory never-surface, private or credential. */
  flagged: boolean;
}

/** The parsed MEMORY.md index. */
export interface MemoryIndex {
  entries: MemoryIndexEntry[];
  lineCount: number;
  bytes: number;
}

/** Signal kinds harvested from session streams. */
export type SignalKind = 'friction' | 'correction' | 'gap' | 'decision' | 'win';

/** One observation event from a session stream. */
export interface SessionSignal {
  sessionId: string;
  /** Epoch ms. */
  t: number;
  kind: SignalKind;
  label: string;
  /** Repo-relative or base-name file locator, never an absolute path. */
  file?: string;
}

/** Everything a dream session reads. */
export interface DreamSessionInput {
  dreamId: string;
  /** Pass time, epoch ms. Supplied by the caller; the engine reads no clock. */
  now: number;
  /** Time of the previous dream, epoch ms (0 = never dreamed). */
  lastDreamTs: number;
  docs: MemoryDoc[];
  index: MemoryIndex | null;
  signals: SessionSignal[];
  /** Session streams started since the last dream. */
  sessionsSinceLast: number;
  /** Per-session outcome, oldest first, for the failure-spike trigger. */
  recentOutcomes: Array<'success' | 'failure' | 'neutral'>;
  /** Consolidate the whole store instead of the region since the last dream. */
  full?: boolean;
  /** Label of the memory source, for the wiki (never an absolute home path). */
  sourceLabel?: string;
  /** Idea seeds from research, planning and picks (lucid phase; optional). */
  seeds?: IdeaSeed[];
  /** Tokens naming src modules and files, for the looks-built check. */
  srcTerms?: ReadonlySet<string>;
  /** Operator idea decisions (ideas-decisions.json). */
  decisions?: IdeaDecisions;
  /** Earlier ideas: first-seen dream and times seen. */
  ideaHistory?: ReadonlyMap<string, { firstSeen: string; timesSeen: number }>;
  /** Project survey facts (src, College, other areas); optional. */
  project?: ProjectInput;
  /** Repository facts for follow-up resolution checks and git seed ages; optional. */
  repoFacts?: RepoFacts;
  /**
   * Memory-file touches from the tool traces (provenance and ledger phases).
   * Read by phase code only; never persisted or rendered, since a basename
   * of a memory withheld for its content can appear here.
   */
  traceEvents?: TraceEvent[];
  /**
   * Memory-file touches from the code-side ConversationStore (native
   * transcripts, src/dream/session-facts.ts). Where present they replace
   * trace events in the window the transcripts cover, for the phases that
   * ask which memories sessions opened (replay region, provenance, index
   * promotion). The ledger stays on the observe traces. Never persisted.
   */
  transcriptEvents?: TraceEvent[];
  /** Every labelled stream event, all kinds, no time window (ledger phase). */
  ledgerSignals?: LedgerSignal[];
  /** Tool calls per session stem, from the tool traces (ledger phase). */
  toolCalls?: ReadonlyMap<string, number>;
  /** Outcomes recorded by `observe.mjs end <outcome>`, by session stem (ledger phase). */
  recordedOutcomes?: ReadonlyMap<string, 'success' | 'failure' | 'neutral'>;
  /** Script-tool lines, and shell commands at the trace hook's length cut, per session stem (ledger phase). */
  wrapperCalls?: ReadonlyMap<string, number>;
  cutCommands?: ReadonlyMap<string, number>;
  /** The cue hook's injection log as counts; null when no log exists (ledger phase). */
  cueInjections?: readonly CueInjection[] | null;
  /** Raw MEMORY.md text (index-drift and index-promotion phases; the ledger takes only its size); never rendered. */
  indexRaw?: string;
  /** Git and path facts for the shas, tags and paths on visible index lines (index-drift phase). */
  indexDriftFacts?: IndexDriftFacts;
  /** Repo paths, hooks, verifiedBy and resolved shas for feedback memories (verifier-census phase). */
  verifierFacts?: VerifierFacts;
  /** UTC days ('YYYY-MM-DD') with any tool trace, for trace coverage (index-promotion phase). */
  tracedDays?: readonly string[];
  /** Audit lines of the runtime memory's own dream pass (counts and reasons only; runtime-passes phase). */
  runtimePasses?: readonly DreamPassLogRecord[];
  /**
   * Inputs of the verdict-integrity phase (verdict-integrity.ts): the text of
   * <outDir>/findings-verdict-log.jsonl ('' when there is none), the finding
   * verdict ledger, the engine version of each stored dream record by
   * dreamId, and the running engine (ENGINE_VERSION). Absent: the phase does
   * not run. Never persisted; the phase reads no reviewer note.
   */
  verdictIntegrity?: {
    logText: string;
    ledger: FindingVerdicts;
    engineByDream: ReadonlyMap<string, string>;
    currentEngine: string;
  };
  /**
   * Records of the self-improvement attempt ledger
   * (.planning/self-improvement/attempts.jsonl). runDreamSession reads them
   * into the improvement phase (improvement-phase.ts), unless
   * disableImprovement is set, and never changes them. Absent: no
   * improvement phase.
   */
  improvementAttempts?: readonly AttemptRecord[];
  /** Lines of the attempt ledger that did not parse (counted, not fatal). */
  improvementParseErrors?: number;
}

/** A citation of a paper idea used by a phase. */
export interface PaperRef {
  arxiv: string;
  /** What this phase takes from the paper. */
  use: string;
}

/** A single finding, rendered as one row in the wiki. */
export interface DreamFinding {
  /** Stable within a session, e.g. `echo-3`. */
  id: string;
  title: string;
  detail: string;
  /** Memory doc ids this finding concerns (links to memory pages). */
  memoryIds: string[];
  /** Evidence pointers (session ids, index line numbers). */
  evidence: string[];
  /** What a human should do; everything is advisory. */
  action: string;
  severity: 'info' | 'review' | 'attention';
}

/** One phase of the dream. */
export interface DreamPhase {
  id: string;
  title: string;
  /** Sleep-stage metaphor shown in the wiki. */
  stage: string;
  summary: string;
  papers: PaperRef[];
  findings: DreamFinding[];
  /** Small numeric facts, shown as stat tiles. */
  stats: Record<string, number | string>;
}

/** Per-memory annotation accumulated across phases. */
export interface MemoryNote {
  id: string;
  name: string;
  description: string;
  type: string;
  modifiedMs: number;
  withheld: boolean;
  indexed: boolean;
  perishability?: { label: string; utility: number };
  findingIds: string[];
  links: string[];
  /**
   * Short sha256 of the body (frontmatter excluded), so a later dream or a
   * finding verdict can tell a content edit from a metadata-only edit. A
   * digest, never text; absent in records written before 2026-12-10.10.
   */
  bodyHash?: string;
  /**
   * The memory's latest traced write at or before the dream was made inside
   * a bulk write pass (sweeps.ts). Lets a re-opened verdict say that the edit
   * came from a maintenance pass. Absent before engine 2026-12-13.2.
   */
  bulkEdit?: true;
}

/**
 * What a dream read, hashed, so eval can tell an engine change from an input
 * change. Hashes only: no memory id, path or text is stored, so a withheld
 * memory cannot be recovered from it.
 */
export interface DreamInputFingerprint {
  /** sha256 over the sorted (id, body hash) pairs of every memory doc, withheld included. */
  memory: string;
  /** sha256 over the session streams and tool traces read (name, size, mtime). */
  sessions: string;
  /** Repo HEAD sha, when a repo root was given. */
  repoHead?: string;
}

/**
 * Optional structured keys a memory may declare in its frontmatter. When
 * present the dream checks the declared value instead of guessing from text.
 */
export interface DeclaredMemoryKeys {
  /** Who said it: user-instruction | one-time-approval | user-fact | observation | own-inference | external. */
  source?: string;
  /** Scope the statement was given for. */
  scope?: string;
  /** Mechanical verifier (hook, test, command) that enforces the rule. */
  verifiedBy?: string;
  /** Memory ids this one replaces. */
  supersedes?: string[];
  /** Perishability label (factual | task_specific | ... as lifecycle-policy defines). */
  perishability?: string;
  /** Outcome the memory rests on: success | failure | neutral. */
  outcome?: string;
}

/** True for a stub record: a dream whose inputs and engine matched the previous one. */
export function isStubRecord(r: Pick<DreamSessionRecord, 'stubOf'>): boolean {
  return typeof r.stubOf === 'string' && r.stubOf.length > 0;
}

/** The persisted record of one dream session. */
export interface DreamSessionRecord {
  schema: 1;
  dreamId: string;
  now: number;
  lastDreamTs: number;
  full: boolean;
  sourceLabel: string;
  gate: { fire: boolean; reason: string };
  counts: { docs: number; withheld: number; signals: number; sessionsSinceLast: number };
  phases: DreamPhase[];
  memories: MemoryNote[];
  /** Chosen deviations from paper-sourced defaults, stated for the reader. */
  deviations: string[];
  /** Ranked ideas from the lucid phase (absent in records before it existed). */
  ideas?: IdeaEntry[];
  /** Project survey (absent in records written before the survey existed). */
  project?: ProjectSurvey;
  /** Typed edges between memories (link, derives-from, supersedes). */
  edges?: MemoryEdge[];
  /** Structured brainstorm sessions over the top open ideas (no model ran). */
  brainstorm?: BrainstormSession[];
  /** Hashed inputs (absent in records before fingerprints existed). */
  fingerprint?: DreamInputFingerprint;
  /** Engine version (ENGINE_VERSION in run.ts) that wrote the record. */
  engineVersion?: string;
  /** Set on a stub: the dreamId of the earlier record with the same fingerprint and engine. Stub records carry no phases, memories or ideas. */
  stubOf?: string;
}
