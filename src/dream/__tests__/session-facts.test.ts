/**
 * session-facts: per-session facts from the code-side ConversationStore.
 * Expected values follow the lane spec: memory reads and writes as basenames
 * of files in a .claude memory dir (withheld names dropped), lexical candidate
 * corrections at the start of a typed prompt marked pending/heuristic with no
 * message text, and token totals.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ConversationStore } from '../../memory/conversation-store.js';
import {
  correctionCueOf,
  extractSessionFacts,
  factsToSignals,
  factsToTraceEvents,
  summarizeSessionFacts,
} from '../session-facts.js';

const SID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const MDIR = '/home/u/.claude/projects/-repo/memory/';

function lines(entries: unknown[]): string {
  return entries.map((e) => JSON.stringify(e)).join('\n') + '\n';
}
const at = (s: number) => new Date(Date.UTC(2026, 11, 1, 0, 0, s)).toISOString();
const asst = (s: number, id: string, content: unknown[], usage?: unknown) =>
  ({ type: 'assistant', sessionId: SID, message: { id, role: 'assistant', content, ...(usage ? { usage } : {}) }, timestamp: at(s) });
const prompt = (s: number, text: string) => ({ type: 'user', sessionId: SID, message: { role: 'user', content: text }, timestamp: at(s) });

describe('correctionCueOf', () => {
  it('matches the spec cues at the start of a prompt only', () => {
    expect(correctionCueOf('no, use the other file')).toBe('no');
    expect(correctionCueOf("  Don't touch that")).toBe("don't");
    expect(correctionCueOf('stop editing')).toBe('stop');
    expect(correctionCueOf("that's wrong, it is 3")).toBe("that's wrong");
    expect(correctionCueOf('instead use vitest')).toBe('instead');
    expect(correctionCueOf('nothing to add')).toBeNull();
    expect(correctionCueOf('notes: no, really')).toBeNull();
    expect(correctionCueOf('please do it instead')).toBeNull();
  });
});

describe('extractSessionFacts', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'session-facts-')); });
  afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

  async function storeWith(entries: unknown[]): Promise<{ store: ConversationStore; storePath: string }> {
    const p = join(dir, 't.jsonl');
    await writeFile(p, lines(entries));
    const storePath = join(dir, 'conv');
    const store = new ConversationStore({ storePath });
    await store.ingestSessionLog(p);
    return { store, storePath };
  }

  const entries = [
    prompt(0, 'QUOKKA_PROMPT_TEXT fix the bug'),
    asst(1, 'm1', [{ type: 'tool_use', id: '1', name: 'Read', input: { file_path: MDIR + 'feedback_alpha.md' } }], { input_tokens: 100, output_tokens: 20, cache_read_input_tokens: 1000, cache_creation_input_tokens: 50 }),
    asst(2, 'm1', [{ type: 'tool_use', id: '2', name: 'Edit', input: { file_path: MDIR + 'project_beta.md', old_string: 'a', new_string: 'b' } }], { input_tokens: 100, output_tokens: 20, cache_read_input_tokens: 1000, cache_creation_input_tokens: 50 }),
    asst(3, 'm2', [
      { type: 'tool_use', id: '3', name: 'Write', input: { file_path: MDIR + 'credentials_secret.md', content: 'x' } },
      { type: 'tool_use', id: '4', name: 'Read', input: { file_path: '/repo/src/not-memory.md' } },
      { type: 'tool_use', id: '5', name: 'Bash', input: { command: 'grep x ' + MDIR + 'reference_gamma.md' } },
      { type: 'tool_use', id: '6', name: 'Read', input: { file_path: MDIR + 'user_withheld_by_content.md' } },
    ], { input_tokens: 1, output_tokens: 2, cache_read_input_tokens: 3, cache_creation_input_tokens: 4 }),
    { type: 'user', sessionId: SID, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: '1', content: 'no, this is tool output' }] }, timestamp: at(4) },
    prompt(5, "no, QUOKKA_CORRECTION_TEXT that's the wrong file"),
    prompt(6, 'stop'),
    { type: 'user', sessionId: SID, isMeta: true, message: { role: 'user', content: "don't (injected)" }, timestamp: at(7) },
  ];

  it('extracts memory reads and writes, candidate corrections and token totals', async () => {
    const { store } = await storeWith(entries);
    const [f] = await extractSessionFacts(store, { withheldIds: new Set(['user_withheld_by_content.md']) });
    expect(f.sessionId).toBe(SID);
    expect(f.complete).toBe(true);
    expect(f.memoryReads.map((m) => [m.tool, m.memoryFile])).toEqual([['Read', 'feedback_alpha.md'], ['Bash', 'reference_gamma.md']]);
    // credentials_secret.md is withheld by name (memoryBasename drops it)
    expect(f.memoryWrites.map((m) => [m.tool, m.memoryFile])).toEqual([['Edit', 'project_beta.md']]);
    expect(f.corrections.map((c) => [c.cue, c.status, c.heuristic, c.t])).toEqual([
      ['no', 'pending', true, Date.parse(at(5))],
      ['stop', 'pending', true, Date.parse(at(6))],
    ]);
    expect(f.promptTurns).toBe(3);
    expect(f.toolCalls).toBe(6);
    expect(f.tokens).toEqual({ inputTokens: 101, outputTokens: 22, cacheReadInputTokens: 1003, cacheCreationInputTokens: 54, messages: 2 });
  });

  it('copies no message text and no withheld name into any output', async () => {
    const { storePath } = await storeWith(entries);
    const facts = await extractSessionFacts(storePath, { withheldIds: new Set(['user_withheld_by_content.md']) });
    const all = JSON.stringify([facts, factsToSignals(facts), summarizeSessionFacts(facts)]);
    for (const s of ['QUOKKA_PROMPT_TEXT', 'QUOKKA_CORRECTION_TEXT', 'wrong file', 'credentials_secret', 'user_withheld_by_content', 'tool output', '/home/u']) {
      expect(all).not.toContain(s);
    }
    // memory basenames reach TraceEvents only, never SessionSignals
    expect(JSON.stringify(factsToSignals(facts))).not.toContain('.md');
  });

  it('converts to TraceEvent and SessionSignal shapes', async () => {
    const { store } = await storeWith(entries);
    const facts = await extractSessionFacts(store, { withheldIds: new Set(['user_withheld_by_content.md']) });
    expect(factsToTraceEvents(facts)).toEqual([
      { sessionId: SID, t: Date.parse(at(1)), tool: 'Read', memoryFile: 'feedback_alpha.md' },
      { sessionId: SID, t: Date.parse(at(2)), tool: 'Edit', memoryFile: 'project_beta.md' },
      { sessionId: SID, t: Date.parse(at(3)), tool: 'Bash', memoryFile: 'reference_gamma.md' },
    ]);
    const sig = factsToSignals(facts);
    expect(sig.map((s) => [s.sessionId, s.t, s.kind, s.file])).toEqual([
      [SID, Date.parse(at(5)), 'correction', undefined],
      [SID, Date.parse(at(6)), 'correction', undefined],
    ]);
    expect(sig[0].label).toContain('pending');
  });

  it('summarizes counts only', async () => {
    const { store } = await storeWith(entries);
    const s = summarizeSessionFacts(await extractSessionFacts(store, { withheldIds: new Set(['user_withheld_by_content.md']) }));
    expect(s).toMatchObject({ sessions: 1, incompleteSessions: 0, memoryReads: 2, memoryWrites: 1, distinctMemoryFiles: 3, candidateCorrections: 2, sessionsWithTokens: 1 });
    expect(s.tokens.outputTokens).toBe(22);
  });

  it('a store path that does not exist yields no facts and is not created', async () => {
    const missing = join(dir, 'absent');
    expect(await extractSessionFacts(missing)).toEqual([]);
    const { existsSync } = await import('node:fs');
    expect(existsSync(missing)).toBe(false);
  });
});

describe('session-facts: memory writes made from command or code inputs', () => {
  it('counts REPL write()/edit() and shell redirection of a literal memory path as writes, and naming it as a read', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sf-op-'));
    try {
      const storePath = join(dir, 'store');
      const store = new ConversationStore({ storePath });
      const p = join(dir, SID + '.jsonl');
      await writeFile(p, lines([
        prompt(0, 'go'),
        asst(1, 'r1', [{ type: 'tool_use', id: 'a', name: 'REPL', input: { code: "await write('" + MDIR + "project_delta.md', body);\nawait edit(\"" + MDIR + "project_eps.md\", 'a', 'b');\nconst x = await $\`cat " + MDIR + "reference_zeta.md\`;" } }]),
        asst(2, 'r2', [{ type: 'tool_use', id: 'b', name: 'Bash', input: { command: 'echo hi > ' + MDIR + 'project_eta.md && grep y ' + MDIR + 'project_theta.md 2>&1' } }]),
      ]));
      await store.ingestSessionLog(p);
      const [f] = await extractSessionFacts(store);
      expect(f.memoryWrites.map((m) => [m.tool, m.memoryFile])).toEqual([['Write', 'project_delta.md'], ['Edit', 'project_eps.md'], ['Write', 'project_eta.md']]);
      expect(f.memoryReads.map((m) => [m.tool, m.memoryFile])).toEqual([['Bash', 'reference_zeta.md'], ['Bash', 'project_theta.md']]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
