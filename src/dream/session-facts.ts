/**
 * Per-session facts from the code-side conversation store (src/memory
 * ConversationStore, filled by `skill-creator ingest-conversations` from the
 * native Claude Code transcripts): memory-file reads and writes, candidate
 * user corrections, tool-call counts and token totals.
 *
 * READ-ONLY. It reads the store through ConversationStore's read methods
 * (listSessions, readSessionTurns: one session in memory at a time) and
 * writes nothing: no fact file, no store change (a store path that does not
 * exist yields no facts rather than being created).
 *
 * COPIES NO MESSAGE TEXT. A memory touch keeps only the memory file's basename
 * (via memoryBasename, which drops names withheld by name; names in
 * `withheldIds` are dropped too). A candidate correction keeps only a fixed
 * label naming the lexical cue it matched, its session id and its timestamp.
 * Token totals are numbers. Memory basenames go into TraceEvent only (phase
 * code reads those and never persists them), never into a SessionSignal.
 *
 * Corrections are a lexical heuristic on the start of a typed user prompt:
 * every one is marked `status: 'pending'`, `heuristic: true`.
 *
 * Session ids are the transcripts' Claude Code session UUIDs, not the
 * .planning/sessions stream stems the trace and stream readers use, so the
 * two sources must not be merged by id without a mapping.
 *
 * @module dream/session-facts
 */

import { existsSync } from 'node:fs';
import { ConversationStore } from '../memory/conversation-store.js';
import type { ConversationTurn, TokenUsage } from '../memory/conversation-store.js';
import { memoryBasename, type TraceEvent, type TraceTool } from './trace-events.js';
import type { SessionSignal } from './types.js';

/** One memory-file touch in a session. */
export interface MemoryTouch {
  /** Epoch ms. */
  t: number;
  tool: TraceTool;
  /** Basename of the memory file. */
  memoryFile: string;
  /**
   * Position among the session's memory touches, in store order (the order
   * of a turn's tool uses; inside a script, the order paths are first named).
   * Every touch of one turn shares the turn's timestamp, so this is what
   * orders a same-turn read after a write it followed.
   */
  seq?: number;
}

/** A user prompt that starts like a correction. Never carries the prompt text. */
export interface CandidateCorrection {
  /** Epoch ms. */
  t: number;
  /** The lexical cue matched, from a fixed vocabulary. */
  cue: CorrectionCue;
  label: string;
  status: 'pending';
  heuristic: true;
}

/** Facts for one ingested session. */
export interface SessionFacts {
  sessionId: string;
  /** Epoch ms. */
  startedAt: number;
  /** Epoch ms, or null when the store has none. */
  endedAt: number | null;
  /** Turns read back from the store. */
  turnsRead: number;
  /** Turn count the store's index records for the session. */
  turnsIndexed: number;
  /** turnsRead === turnsIndexed (a short read means the counts are partial). */
  complete: boolean;
  /** Typed user prompts (human turns with origin 'prompt'). */
  promptTurns: number;
  /** Human turns with no origin (written by an older parser); not scanned for corrections. */
  unknownOriginTurns: number;
  /** Tool calls in assistant turns. */
  toolCalls: number;
  memoryReads: MemoryTouch[];
  memoryWrites: MemoryTouch[];
  corrections: CandidateCorrection[];
  tokens?: TokenUsage;
}

/** Lexical correction cues, matched case-insensitively at the start of a prompt. */
export const CORRECTION_CUES = ['no', "don't", 'do not', 'stop', "that's wrong", 'that is wrong', 'instead', 'wrong'] as const;
export type CorrectionCue = (typeof CORRECTION_CUES)[number];

const CUE_PATTERNS: ReadonlyArray<[CorrectionCue, RegExp]> = [
  ["that's wrong", /^that['’]s\s+(?:not\s+right|wrong)\b/i],
  ['that is wrong', /^that\s+is\s+(?:not\s+right|wrong)\b/i],
  ["don't", /^don['’]t\b/i],
  ['do not', /^do\s+not\b/i],
  ['no', /^no\s*[,.!;:]/i],
  ['stop', /^stop\b/i],
  ['instead', /^instead\b/i],
  ['wrong', /^wrong\b/i],
];

/** The correction cue a prompt starts with, or null. Pure. */
export function correctionCueOf(text: string): CorrectionCue | null {
  const t = text.trimStart();
  for (const [cue, re] of CUE_PATTERNS) if (re.test(t)) return cue;
  return null;
}

const WRITE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);

function traceToolOf(name: string, via: 'input' | 'command' | undefined, op?: 'write' | 'edit'): TraceTool {
  // A command or code input that writes a memory file (REPL write()/edit(), shell redirection) is a write.
  if (via === 'command') return op === 'write' ? 'Write' : op === 'edit' ? 'Edit' : 'Bash';
  if (name === 'Write') return 'Write';
  if (WRITE_TOOLS.has(name)) return 'Edit';
  return 'Read';
}

export interface SessionFactsOptions {
  /** Only memory dirs of this Claude Code project slug (any slug when absent). */
  projectSlug?: string;
  /** Memory ids (basenames) withheld by privacy.ts / withheldIdsOf; dropped. */
  withheldIds?: ReadonlySet<string>;
  /** Only sessions that started at or after this time (epoch ms). */
  sinceMs?: number;
}

/** Facts of one session's turns. Pure. */
export function factsOfTurns(
  session: { id: string; startedAt: Date; endedAt: Date | null; turnCount: number; tokenUsage?: TokenUsage },
  turns: readonly ConversationTurn[],
  opts: SessionFactsOptions = {},
): SessionFacts {
  const reads: MemoryTouch[] = [];
  const writes: MemoryTouch[] = [];
  const corrections: CandidateCorrection[] = [];
  let toolCalls = 0;
  let promptTurns = 0;
  let unknownOriginTurns = 0;
  let seq = 0;
  for (const turn of turns) {
    const t = turn.timestamp instanceof Date ? turn.timestamp.getTime() : new Date(turn.timestamp as unknown as string).getTime();
    if (turn.role === 'assistant') {
      toolCalls += turn.toolCalls?.length ?? 0;
      for (const use of turn.toolUses ?? []) {
        if (typeof use.path !== 'string') continue;
        const name = memoryBasename(use.path, opts.projectSlug);
        if (!name || opts.withheldIds?.has(name)) continue;
        const tool = traceToolOf(use.name, use.via, use.op);
        (tool === 'Write' || tool === 'Edit' ? writes : reads).push({ t, tool, memoryFile: name, seq: seq++ });
      }
    } else if (turn.role === 'human') {
      if (turn.origin === undefined) { unknownOriginTurns++; continue; }
      if (turn.origin !== 'prompt') continue;
      promptTurns++;
      const cue = correctionCueOf(turn.content);
      if (cue) {
        corrections.push({ t, cue, label: 'candidate correction (heuristic, pending): prompt starts with "' + cue + '"', status: 'pending', heuristic: true });
      }
    }
  }
  return {
    sessionId: session.id,
    startedAt: session.startedAt.getTime(),
    endedAt: session.endedAt ? session.endedAt.getTime() : null,
    turnsRead: turns.length,
    turnsIndexed: session.turnCount,
    complete: turns.length === session.turnCount,
    promptTurns,
    unknownOriginTurns,
    toolCalls,
    memoryReads: reads,
    memoryWrites: writes,
    corrections,
    ...(session.tokenUsage ? { tokens: { ...session.tokenUsage } } : {}),
  };
}

/**
 * Facts for every session in a ConversationStore (or the store at a path).
 * Sessions are processed one at a time, oldest first.
 */
export async function extractSessionFacts(store: ConversationStore | string, opts: SessionFactsOptions = {}): Promise<SessionFacts[]> {
  if (typeof store === 'string') {
    if (!existsSync(store)) return [];
    store = new ConversationStore({ storePath: store });
  }
  const sessions = (await store.listSessions()).slice().reverse();
  const out: SessionFacts[] = [];
  for (const s of sessions) {
    if (opts.sinceMs !== undefined && s.startedAt.getTime() < opts.sinceMs) continue;
    const turns = await store.readSessionTurns(s.id);
    out.push(factsOfTurns(s, turns, opts));
  }
  return out;
}

/**
 * Memory touches as TraceEvents for the provenance and ledger phases (session
 * id = transcript UUID), by session, time, then store order. Until 2026-12-13
 * a session's reads came before its writes at equal times, so a read made
 * after a write in the same turn looked like its premise and the edge pointed
 * the wrong way (provenance-9 in dream session s7: 85 of 806 candidates).
 */
export function factsToTraceEvents(facts: readonly SessionFacts[]): TraceEvent[] {
  const out: { e: TraceEvent; seq: number }[] = [];
  for (const f of facts) {
    const touches = [...f.memoryReads, ...f.memoryWrites];
    touches.forEach((m, i) => out.push({ e: { sessionId: f.sessionId, t: m.t, tool: m.tool, memoryFile: m.memoryFile }, seq: m.seq ?? i }));
  }
  out.sort((a, b) => (a.e.sessionId < b.e.sessionId ? -1 : a.e.sessionId > b.e.sessionId ? 1 : a.e.t - b.e.t || a.seq - b.seq));
  return out.map((x) => x.e);
}

/** Candidate corrections as SessionSignals (kind 'correction', no file locator). */
export function factsToSignals(facts: readonly SessionFacts[]): SessionSignal[] {
  const out: SessionSignal[] = [];
  for (const f of facts) for (const c of f.corrections) out.push({ sessionId: f.sessionId, t: c.t, kind: 'correction', label: c.label });
  return out;
}

/** Aggregate counts over sessions (numbers only). */
export interface SessionFactsSummary {
  sessions: number;
  incompleteSessions: number;
  promptTurns: number;
  unknownOriginTurns: number;
  toolCalls: number;
  memoryReads: number;
  memoryWrites: number;
  distinctMemoryFiles: number;
  candidateCorrections: number;
  sessionsWithTokens: number;
  tokens: Omit<TokenUsage, 'messages'> & { messages: number };
}

export function summarizeSessionFacts(facts: readonly SessionFacts[]): SessionFactsSummary {
  const files = new Set<string>();
  const tokens = { inputTokens: 0, outputTokens: 0, cacheReadInputTokens: 0, cacheCreationInputTokens: 0, messages: 0 };
  let sessionsWithTokens = 0;
  const sum = { incomplete: 0, prompt: 0, unknown: 0, tools: 0, reads: 0, writes: 0, corr: 0 };
  for (const f of facts) {
    if (!f.complete) sum.incomplete++;
    sum.prompt += f.promptTurns;
    sum.unknown += f.unknownOriginTurns;
    sum.tools += f.toolCalls;
    sum.reads += f.memoryReads.length;
    sum.writes += f.memoryWrites.length;
    sum.corr += f.corrections.length;
    for (const m of [...f.memoryReads, ...f.memoryWrites]) files.add(m.memoryFile);
    if (f.tokens) {
      sessionsWithTokens++;
      tokens.inputTokens += f.tokens.inputTokens;
      tokens.outputTokens += f.tokens.outputTokens;
      tokens.cacheReadInputTokens += f.tokens.cacheReadInputTokens;
      tokens.cacheCreationInputTokens += f.tokens.cacheCreationInputTokens;
      tokens.messages += f.tokens.messages;
    }
  }
  return {
    sessions: facts.length,
    incompleteSessions: sum.incomplete,
    promptTurns: sum.prompt,
    unknownOriginTurns: sum.unknown,
    toolCalls: sum.tools,
    memoryReads: sum.reads,
    memoryWrites: sum.writes,
    distinctMemoryFiles: files.size,
    candidateCorrections: sum.corr,
    sessionsWithTokens,
    tokens,
  };
}
