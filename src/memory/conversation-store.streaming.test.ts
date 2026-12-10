/**
 * ConversationStore: streamed ingest and the structured facts kept per turn.
 * Expected values come from the lane spec (improvements-2026-12-10 item 3):
 * the idempotency hash is the SHA-256 of the transcript's bytes; tool calls keep
 * the tool name and a file path only; token usage is counted once per message.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ConversationStore, TRANSCRIPT_PARSER_VERSION } from './conversation-store.js';

const SID = '11111111-2222-4333-8444-555555555555';
const MEM = '/home/u/.claude/projects/-repo/memory/feedback_alpha.md';

function lines(entries: unknown[]): string {
  return entries.map((e) => JSON.stringify(e)).join('\n');
}

function sha256File(p: string): string {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

describe('ConversationStore streamed ingest', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'conv-stream-')); });
  afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

  it('sourceHash is the SHA-256 of the file bytes (multibyte, no trailing newline, CRLF)', async () => {
    const a = join(dir, 'a.jsonl');
    await writeFile(a, lines([
      { type: 'human', message: 'héllo — wörld ✓ 日本語', timestamp: '2026-12-01T00:00:00Z' },
      { type: 'assistant', message: { content: 'réponse 🦊' }, timestamp: '2026-12-01T00:00:01Z' },
    ]));
    const b = join(dir, 'b.jsonl');
    await writeFile(b, [JSON.stringify({ type: 'human', message: 'crlf line', timestamp: '2026-12-01T00:00:00Z' }), JSON.stringify({ type: 'assistant', message: { content: 'second' }, timestamp: '2026-12-01T00:00:01Z' })].join('\r\n') + '\r\n');
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const ra = await store.ingestSessionLog(a);
    const rb = await store.ingestSessionLog(b);
    expect(ra.session.sourceHash).toBe(sha256File(a));
    expect(rb.session.sourceHash).toBe(sha256File(b));
    expect(ra.turnsWritten).toBe(2);
    expect(rb.turnsWritten).toBe(2);
    expect((await store.ingestSessionLog(a)).status).toBe('skipped');
  });

  it('streams a transcript of many lines and writes every turn', async () => {
    const p = join(dir, 'big.jsonl');
    const entries = [];
    for (let i = 0; i < 3000; i++) entries.push({ type: i % 2 ? 'assistant' : 'human', message: 'turn number ' + i, timestamp: '2026-12-01T00:00:00Z' });
    await writeFile(p, lines(entries) + '\n');
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const r = await store.ingestSessionLog(p);
    expect(r.turnsWritten).toBe(3000);
    expect(r.session.turnCount).toBe(3000);
    expect((await store.getSessionTurns(r.session.id)).length).toBe(3000);
  });

  it('replaces a stale chunk file left without an index entry instead of appending to it', async () => {
    const p = join(dir, 'x.jsonl');
    await writeFile(p, lines([{ type: 'user', sessionId: SID, message: { role: 'user', content: 'only turn' }, timestamp: '2026-12-01T00:00:00Z' }]));
    const storePath = join(dir, 'conv');
    const { mkdir } = await import('node:fs/promises');
    await mkdir(join(storePath, 'chunks'), { recursive: true });
    await writeFile(join(storePath, 'chunks', SID + '.jsonl'), JSON.stringify({ id: 'old', role: 'human', content: 'stale', timestamp: '2026-01-01T00:00:00Z', tags: [] }) + '\n');
    const store = new ConversationStore({ storePath });
    const r = await store.ingestSessionLog(p);
    expect(r.turnsWritten).toBe(1);
    expect((await store.readSessionTurns(SID)).map((t) => t.content)).toEqual(['only turn']);
  });

  it('a missing transcript rejects and leaves the store unchanged', async () => {
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    await expect(store.ingestSessionLog(join(dir, 'nope.jsonl'))).rejects.toThrow();
    expect((await store.listSessions()).length).toBe(0);
  });
});

describe('ConversationStore structured turn facts', () => {
  let dir: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'conv-facts-')); });
  afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

  const usage = { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 7, service_tier: 'standard' };
  const transcript = () => lines([
    { type: 'user', sessionId: SID, message: { role: 'user', content: 'please fix it' }, timestamp: '2026-12-01T00:00:00Z' },
    // one message (msg_1) split over three content-block entries, usage repeated on each
    { type: 'assistant', sessionId: SID, message: { id: 'msg_1', role: 'assistant', usage, content: [{ type: 'thinking', thinking: 'secret thought' }] }, timestamp: '2026-12-01T00:00:01Z' },
    { type: 'assistant', sessionId: SID, message: { id: 'msg_1', role: 'assistant', usage, content: [{ type: 'tool_use', id: 't1', name: 'Read', input: { file_path: MEM } }] }, timestamp: '2026-12-01T00:00:02Z' },
    { type: 'assistant', sessionId: SID, message: { id: 'msg_1', role: 'assistant', usage, content: [{ type: 'tool_use', id: 't2', name: 'Edit', input: { file_path: '/repo/src/a.ts', old_string: 'OLDSTRINGVALUE', new_string: 'NEWSTRINGVALUE' } }] }, timestamp: '2026-12-01T00:00:03Z' },
    { type: 'user', sessionId: SID, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'file body' }] }, timestamp: '2026-12-01T00:00:04Z' },
    { type: 'assistant', sessionId: SID, message: { id: 'msg_2', role: 'assistant', usage: { input_tokens: 1, output_tokens: 2, cache_read_input_tokens: 3, cache_creation_input_tokens: 4 }, content: [
      { type: 'tool_use', id: 't3', name: 'Bash', input: { command: 'cat ~/.claude/projects/-repo/memory/project_beta.md | grep SECRETCMDTEXT' } },
      { type: 'tool_use', id: 't4', name: 'Grep', input: { pattern: 'PATTERNVALUE', path: '/repo/src' } },
      { type: 'tool_use', id: 't5', name: 'NotebookEdit', input: { notebook_path: '/repo/n.ipynb', new_source: 'NBSOURCE' } },
    ] }, timestamp: '2026-12-01T00:00:05Z' },
    { type: 'user', sessionId: SID, isMeta: true, message: { role: 'user', content: 'injected caveat' }, timestamp: '2026-12-01T00:00:06Z' },
    // a prompt typed while the turn ran, and a harness notification queued the same way
    { type: 'attachment', sessionId: SID, attachment: { type: 'queued_command', commandMode: 'prompt', prompt: 'typed while running', timestamp: '2026-12-01T00:00:06Z' } },
    { type: 'attachment', sessionId: SID, attachment: { type: 'queued_command', commandMode: 'task-notification', prompt: '<task-notification>done</task-notification>' }, timestamp: '2026-12-01T00:00:06Z' },
    { type: 'user', sessionId: SID, message: { role: 'user', content: '<command-name>/clear</command-name>' }, timestamp: '2026-12-01T00:00:07Z' },
    // bookkeeping entries carrying a copy of a request: never turns, never tool calls
    { type: 'api-request-blob', sessionId: SID, message: { role: 'assistant', content: [{ type: 'tool_use', id: 'x', name: 'Write', input: { file_path: '/repo/blob.ts' } }, { type: 'text', text: 'blob text copy' }] } },
    { type: 'attachment', sessionId: SID, message: { content: 'attachment text' }, timestamp: '2026-12-01T00:00:08Z' },
  ]) + '\n';

  it('keeps tool-only assistant entries with tool name and path pairs, and nothing else from tool input', async () => {
    const p = join(dir, 's.jsonl');
    await writeFile(p, transcript());
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const r = await store.ingestSessionLog(p);
    const turns = await store.getSessionTurns(r.session.id);
    const uses = turns.flatMap((t) => t.toolUses ?? []);
    expect(uses).toEqual([
      { name: 'Read', path: MEM, via: 'input' },
      { name: 'Edit', path: '/repo/src/a.ts', via: 'input' },
      { name: 'Bash', path: '~/.claude/projects/-repo/memory/project_beta.md', via: 'command' },
      { name: 'Grep', path: '/repo/src', via: 'input' },
      { name: 'NotebookEdit', path: '/repo/n.ipynb', via: 'input' },
    ]);
    expect(turns.flatMap((t) => t.toolCalls ?? [])).toEqual(['Read', 'Edit', 'Bash', 'Grep', 'NotebookEdit']);
    expect(turns.flatMap((t) => t.filesAccessed ?? [])).toEqual([MEM, '/repo/src/a.ts', '~/.claude/projects/-repo/memory/project_beta.md', '/repo/src', '/repo/n.ipynb']);
    const chunk = await readFile(join(dir, 'conv', 'chunks', r.session.id + '.jsonl'), 'utf8');
    for (const s of ['OLDSTRINGVALUE', 'NEWSTRINGVALUE', 'SECRETCMDTEXT', 'PATTERNVALUE', 'NBSOURCE', 'secret thought', 'blob text copy', 'attachment text', '/repo/blob.ts']) {
      expect(chunk).not.toContain(s);
    }
  });

  it('keeps the skill name of a Skill call and marks calls made inside a REPL script', async () => {
    const p = join(dir, 'sk.jsonl');
    await writeFile(p, lines([
      { type: 'assistant', sessionId: SID, message: { id: 'k1', content: [{ type: 'tool_use', id: 't1', name: 'Skill', input: { skill: 'beautiful-commits', args: 'SKILLARGSECRET' } }] }, timestamp: '2026-12-01T00:00:00Z' },
      { type: 'assistant', sessionId: SID, isVirtual: true, message: { id: 'k2', content: [{ type: 'tool_use', id: 'repl_abc', name: 'Skill', input: { skill: 'vision-to-mission:patterns' } }] }, timestamp: '2026-12-01T00:00:01Z' },
      { type: 'assistant', sessionId: SID, message: { id: 'k3', content: [{ type: 'tool_use', id: 't3', name: 'Skill', input: { skill: 'not a name; rm -rf' } }] }, timestamp: '2026-12-01T00:00:02Z' },
    ]));
    const store = new ConversationStore({ storePath: join(dir, 'conv-sk') });
    const r = await store.ingestSessionLog(p);
    const uses = (await store.getSessionTurns(r.session.id)).flatMap((t) => t.toolUses ?? []);
    expect(uses).toEqual([
      { name: 'Skill', skill: 'beautiful-commits' },
      { name: 'Skill', skill: 'vision-to-mission:patterns', inScript: true },
      { name: 'Skill' },
    ]);
    const chunk = await readFile(join(dir, 'conv-sk', 'chunks', r.session.id + '.jsonl'), 'utf8');
    expect(chunk).not.toContain('SKILLARGSECRET');
  });

  it('keeps only path characters in a memory path found in a command', async () => {
    const p = join(dir, 'g.jsonl');
    await writeFile(p, lines([
      { type: 'assistant', sessionId: SID, message: { id: 'g', content: [{ type: 'tool_use', id: '1', name: 'REPL', input: { code: 'const x=SECRETVALUE+"~/.claude/memory/a.md";file(`${HOME}/.claude/projects/-r/memory/b.md`)' } }] }, timestamp: '2026-12-01T00:00:00Z' },
      { type: 'assistant', sessionId: SID, message: { id: 'h', content: [{ type: 'tool_use', id: '2', name: 'Bash', input: { command: 'Z'.repeat(400) + '/.claude/memory/c.md' } }] }, timestamp: '2026-12-01T00:00:01Z' },
    ]));
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const r = await store.ingestSessionLog(p);
    const paths = (await store.getSessionTurns(r.session.id)).flatMap((t) => (t.toolUses ?? []).map((u) => u.path));
    expect(paths).toEqual(['~/.claude/memory/a.md', '/.claude/projects/-r/memory/b.md', '.claude/memory/c.md']);
  });

  it('counts token usage once per assistant message id', async () => {
    const p = join(dir, 's.jsonl');
    await writeFile(p, transcript());
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const r = await store.ingestSessionLog(p);
    expect(r.session.tokenUsage).toEqual({ inputTokens: 11, outputTokens: 7, cacheReadInputTokens: 103, cacheCreationInputTokens: 11, messages: 2 });
  });

  it('marks human-turn origin: typed prompt, tool result, harness-injected', async () => {
    const p = join(dir, 's.jsonl');
    await writeFile(p, transcript());
    const store = new ConversationStore({ storePath: join(dir, 'conv') });
    const r = await store.ingestSessionLog(p);
    const human = (await store.getSessionTurns(r.session.id)).filter((t) => t.role === 'human');
    expect(human.map((t) => t.origin)).toEqual(['prompt', 'tool_result', 'meta', 'prompt', 'meta']);
    expect(human[3].content).toBe('typed while running');
    expect(human[3].timestamp.toISOString()).toBe('2026-12-01T00:00:06.000Z');
  });

  it('new fields survive a fresh store instance (chunk + index round trip)', async () => {
    const p = join(dir, 's.jsonl');
    await writeFile(p, transcript());
    const storePath = join(dir, 'conv');
    const r = await new ConversationStore({ storePath }).ingestSessionLog(p);
    const fresh = new ConversationStore({ storePath });
    const s = (await fresh.listSessions()).find((x) => x.id === r.session.id)!;
    expect(s.tokenUsage?.messages).toBe(2);
    expect(s.parserVersion).toBe(TRANSCRIPT_PARSER_VERSION);
    const turns = await fresh.readSessionTurns(r.session.id);
    expect(turns.length).toBe(s.turnCount);
    expect(turns.some((t) => t.toolUses?.some((u) => u.via === 'command'))).toBe(true);
    expect(turns.filter((t) => t.origin === 'prompt').length).toBe(2);
  });

  it('a session written by an older parser is re-ingested although its bytes are unchanged', async () => {
    const p = join(dir, 's.jsonl');
    await writeFile(p, transcript());
    const storePath = join(dir, 'conv');
    const first = await new ConversationStore({ storePath }).ingestSessionLog(p);
    const indexFile = join(storePath, 'sessions.json');
    const idx = JSON.parse(await readFile(indexFile, 'utf8'));
    for (const s of idx) delete s.parserVersion;
    await writeFile(indexFile, JSON.stringify(idx));
    const again = await new ConversationStore({ storePath }).ingestSessionLog(p);
    expect(again.status).toBe('reingested');
    expect(again.turnsWritten).toBe(first.turnsWritten);
    expect((await new ConversationStore({ storePath }).ingestSessionLog(p)).status).toBe('skipped');
  });
});
