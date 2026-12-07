/**
 * ConversationStore.ingestSessionLog — review findings a13-memory-rag-5 and -6.
 *
 *  - A subagent (sidechain) transcript carries its parent's sessionId. Ingesting
 *    it must not replace the parent session: both transcripts keep their turns.
 *  - A non-empty transcript that yields zero turns (format drift) must not be
 *    recorded as ingested-and-unchanged, so a later run re-reads it instead of
 *    skipping it.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ConversationStore } from './conversation-store.js';

function jsonl(lines: object[]): string {
  return lines.map((l) => JSON.stringify(l)).join('\n') + '\n';
}

const PARENT_SID = '11111111-2222-4333-8444-555555555555';

describe('ConversationStore.ingestSessionLog — sidechain identity (a13-memory-rag-5)', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'conv-sidechain-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('a subagent transcript sharing the parent sessionId does not purge the parent session', async () => {
    const parentPath = join(dir, `${PARENT_SID}.jsonl`);
    const subDir = join(dir, PARENT_SID, 'subagents');
    await mkdir(subDir, { recursive: true });
    const subPath = join(subDir, 'agent-a1.jsonl');

    await writeFile(parentPath, jsonl([
      { type: 'user', sessionId: PARENT_SID, isSidechain: false, message: { role: 'user', content: 'parent question' }, timestamp: '2026-12-01T00:00:00Z' },
      { type: 'assistant', sessionId: PARENT_SID, isSidechain: false, message: { role: 'assistant', content: 'parent answer' }, timestamp: '2026-12-01T00:00:01Z' },
    ]));
    await writeFile(subPath, jsonl([
      { type: 'user', sessionId: PARENT_SID, isSidechain: true, agentId: 'a1', message: { role: 'user', content: 'subagent brief' }, timestamp: '2026-12-01T00:00:02Z' },
      { type: 'assistant', sessionId: PARENT_SID, isSidechain: true, agentId: 'a1', message: { role: 'assistant', content: 'subagent report' }, timestamp: '2026-12-01T00:00:03Z' },
      { type: 'assistant', sessionId: PARENT_SID, isSidechain: true, agentId: 'a1', message: { role: 'assistant', content: 'subagent done' }, timestamp: '2026-12-01T00:00:04Z' },
    ]));

    const store = new ConversationStore({ storePath: join(dir, 'conversations') });
    const parent = await store.ingestSessionLog(parentPath);
    const sub = await store.ingestSessionLog(subPath);

    expect(sub.session.id).not.toBe(parent.session.id);
    expect((await store.getSessionTurns(parent.session.id)).map((t) => t.content))
      .toEqual(['parent question', 'parent answer']);
    expect((await store.getSessionTurns(sub.session.id)).length).toBe(3);
    expect((await store.listSessions()).length).toBe(2);
  });
});

describe('ConversationStore.ingestSessionLog — zero-turn transcripts (a13-memory-rag-6)', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'conv-zero-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('a non-empty transcript that parses to no turns is not skipped on the next run', async () => {
    const logPath = join(dir, 'drifted.jsonl');
    await writeFile(logPath, jsonl([
      { kind: 'future-format', payload: { text: 'unrecognised entry one' } },
      { kind: 'future-format', payload: { text: 'unrecognised entry two' } },
    ]));
    const store = new ConversationStore({ storePath: join(dir, 'conversations') });

    const first = await store.ingestSessionLog(logPath);
    expect(first.turnsWritten).toBe(0);

    const second = await store.ingestSessionLog(logPath);
    expect(second.status).not.toBe('skipped');
  });

  it('an empty transcript is still skipped on the next run', async () => {
    const logPath = join(dir, 'empty.jsonl');
    await writeFile(logPath, '');
    const store = new ConversationStore({ storePath: join(dir, 'conversations') });
    await store.ingestSessionLog(logPath);
    const second = await store.ingestSessionLog(logPath);
    expect(second.status).toBe('skipped');
  });
});
