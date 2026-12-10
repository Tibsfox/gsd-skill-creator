/**
 * Lane "inputs" (improvements-2026-12-10, items 1, 4 and 7). Expected values
 * come from the note's spec, not from the code:
 *   1. an exact repeat (same tool, same file/cmd, within 200 ms of the
 *      previous line) is one tool call written twice and is dropped;
 *   4. heuristic friction/win labels count once per session per label in
 *      replay; corrections and gaps keep their own weight;
 *   7. older memories Read (or named by Bash) since the last dream join the
 *      dream-pass region; withheld memories never do; a valid declared
 *      perishability overrides the classified label.
 */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dedupeTraceLines, isTraceRepeat, parseTraceEvents, traceLineKey, TRACE_REPEAT_MS } from '../trace-events.js';
import { countTraceCalls } from '../ledger.js';
import { gatherLedgerInputs } from '../gather.js';
import { parseMemoryDoc } from '../memory-docs.js';
import { runDreamSession, retrievedIdsFrom, perishabilityFor, declaredPerishability } from '../session.js';
import type { DreamSessionInput, MemoryDoc, SessionSignal } from '../types.js';

const MEM = '/home/u/.claude/projects/p/memory/';
const iso = (ms: number) => new Date(Date.parse('2026-12-01T00:00:00Z') + ms).toISOString();
const line = (ms: number, tool: string, extra: Record<string, string> = {}) => JSON.stringify({ t: iso(ms), tool, ...extra });

describe('item 1: exact trace repeats', () => {
  it('drops a repeat within 200 ms and keeps one at 201 ms', () => {
    const raw = [
      line(0, 'Read', { file: MEM + 'a.md' }),
      line(6, 'Read', { file: MEM + 'a.md' }),      // hook ran twice: dropped
      line(1000, 'Bash', { cmd: 'ls' }),
      line(1000 + TRACE_REPEAT_MS + 1, 'Bash', { cmd: 'ls' }), // 201 ms later: a real second call
    ].join('\n');
    const d = dedupeTraceLines(raw);
    expect(TRACE_REPEAT_MS).toBe(200);
    expect(d.total).toBe(4);
    expect(d.dropped).toBe(1);
    expect(d.lines).toHaveLength(3);
    expect(countTraceCalls(raw)).toBe(3);
  });

  it('keeps lines that differ in tool, file or cmd even when close together', () => {
    const raw = [
      line(0, 'Read', { file: MEM + 'a.md' }),
      line(5, 'Read', { file: MEM + 'b.md' }),
      line(10, 'Edit', { file: MEM + 'b.md' }),
      line(15, 'Bash', { cmd: 'ls' }),
      line(20, 'Bash', { cmd: 'ls -la' }),
      line(25, 'Poll'),
      line(30, 'Poll'),                               // same tool, no file or cmd: a repeat
    ].join('\n');
    expect(countTraceCalls(raw)).toBe(6);
  });

  it('a doubled memory Read yields one trace event', () => {
    const raw = [line(0, 'Read', { file: MEM + 'a.md' }), line(4, 'Read', { file: MEM + 'a.md' })].join('\n');
    expect(parseTraceEvents('s', raw)).toHaveLength(1);
    expect(parseTraceEvents('s', raw, { dedupe: false })).toHaveLength(2);
  });

  it('compares with the line just before, not the last memory line', () => {
    const k = (ms: number, file: string) => traceLineKey(line(ms, 'Read', { file }))!;
    expect(isTraceRepeat(k(0, MEM + 'a.md'), k(100, MEM + 'a.md'))).toBe(true);
    // A, other call, A again 100 ms later: no line repeats the one before it.
    const raw = [line(0, 'Read', { file: MEM + 'a.md' }), line(50, 'Bash', { cmd: 'ls' }), line(100, 'Read', { file: MEM + 'a.md' })].join('\n');
    expect(parseTraceEvents('s', raw)).toHaveLength(2);
  });

  it('gatherLedgerInputs counts deduplicated calls and events per trace file', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dream-inputs-'));
    try {
      writeFileSync(join(dir, 'sess.tool-trace.jsonl'), [
        line(0, 'Read', { file: MEM + 'a.md' }),
        line(3, 'Read', { file: MEM + 'a.md' }),
        line(50, 'Bash', { cmd: 'npm test' }),
        line(52, 'Bash', { cmd: 'npm test' }),
        line(100, 'Read', { file: MEM + 'a.md' }),     // not a repeat: the line before is the Bash call
      ].join('\n') + '\n');
      const r = gatherLedgerInputs(dir, { projectSlug: 'p' });
      expect(r.toolCalls.get('sess')).toBe(3);
      expect(r.traceEvents.map((e) => e.memoryFile)).toEqual(['a.md', 'a.md']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-10T00:00:00Z');
const LAST = NOW - 2 * DAY;

function md(name: string, description: string, type: string, body: string, extra = ''): string {
  return '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n' + extra + '---\n\n' + body + '\n';
}
function doc(id: string, type: string, body: string, ageDays: number): MemoryDoc {
  return parseMemoryDoc(id, md(id.replace(/\.md$/, ''), 'About ' + id, type, body), NOW - ageDays * DAY);
}

const DOCS: MemoryDoc[] = [
  doc('reference_old-a.md', 'reference', 'Old reference about barometer rows and station keys.', 30),
  doc('reference_old-b.md', 'reference', 'Old reference about soil moisture sensors in the garden.', 30),
  doc('project_new.md', 'project', 'New project note about the parser release.', 1),
  { ...doc('user_private.md', 'user', 'Private history.', 30), withheld: true },
];

function base(over: Partial<DreamSessionInput> = {}): DreamSessionInput {
  return {
    dreamId: 'dream-inputs', now: NOW, lastDreamTs: LAST, docs: DOCS, index: null,
    signals: [], sessionsSinceLast: 1, recentOutcomes: [], full: false, ...over,
  };
}
const phase = (r: ReturnType<typeof runDreamSession>, id: string) => r.phases.find((p) => p.id === id)!;

describe('item 4: heuristic labels weigh once per session per label', () => {
  const t = NOW - DAY;
  const many = (sessionId: string, n: number, label: string, kind: SessionSignal['kind'] = 'friction'): SessionSignal[] =>
    Array.from({ length: n }, (_, i) => ({ sessionId, t: t + i, kind, label, file: 'src/f' + i + '.ts' }));

  it('1000 automatic frictions in one session replay as one signal beside a correction', () => {
    const signals: SessionSignal[] = [
      ...many('s1', 1000, 'Write without prior Read'),
      ...many('s1', 3, '12 parallel tool bursts detected', 'win'),
      { sessionId: 's1', t, kind: 'correction', label: 'wrong branch used for the release tag' },
      { sessionId: 's2', t, kind: 'gap', label: 'no memory for the flaky windows rename' },
    ];
    const r = runDreamSession(base({ signals }));
    const s = phase(r, 'session-replay').stats;
    // 1 friction aggregate + 1 win aggregate + 1 correction + 1 gap.
    expect(s.signals).toBe(4);
    expect(s.friction).toBe(1);
    expect(s.win).toBe(1);
    expect(s.correction).toBe(1);
    expect(s.gap).toBe(1);
    expect(s['heuristic events']).toBe(1003);
    // Both hand-recorded themes are replayed as their own findings, first.
    const titles = phase(r, 'session-replay').findings.map((f) => f.title);
    expect(titles.slice(0, 2).every((x) => /^(Covered|Uncaptured): /.test(x))).toBe(true);
  });

  it('hotspot findings are capped so they cannot crowd out corrections and gaps', () => {
    const signals: SessionSignal[] = [];
    for (const sid of ['a', 'b', 'c']) for (let f = 0; f < 10; f++) signals.push({ sessionId: sid, t, kind: 'friction', label: 'Edit without prior Read', file: 'src/h' + f + '.ts' });
    signals.push({ sessionId: 'a', t, kind: 'correction', label: 'used the wrong memory directory' });
    const r = runDreamSession(base({ signals }));
    const f = phase(r, 'session-replay').findings;
    expect(phase(r, 'session-replay').stats.hotspots).toBe(10);
    expect(f.filter((x) => x.title.startsWith('Friction hotspot')).length).toBe(5);
    expect(f.filter((x) => /^(Covered|Uncaptured): /.test(x.title)).length).toBe(1);
  });
});

describe('item 7: retrieved ids feed the dream-pass region', () => {
  const ev = (sessionId: string, t: number, tool: 'Read' | 'Write' | 'Edit' | 'Bash', memoryFile: string) => ({ sessionId, t, tool, memoryFile });

  it('takes Reads and Bash reads after the last dream, mapped to visible doc ids', () => {
    const ids = retrievedIdsFrom([
      ev('s1', LAST + 1, 'Read', 'reference_old-a.md'),
      ev('s1', LAST + 2, 'Bash', 'reference_old-b.md'),
      ev('s1', LAST - 1, 'Read', 'project_new.md'),          // before the last dream
      ev('s1', LAST + 3, 'Write', 'project_new.md'),         // a write is not a retrieval
      ev('current', LAST + 4, 'Read', 'project_new.md'),     // the live (dreaming) session
      ev('s1', LAST + 5, 'Read', 'user_private.md'),         // withheld
      ev('s1', LAST + 6, 'Read', 'MEMORY.md'),               // not a doc
      ev('s1', LAST + 7, 'Read', 'feedback_gone.md'),        // not in the store
    ], DOCS, LAST, new Set(['user_private.md']));
    expect(ids).toEqual(['reference_old-a.md', 'reference_old-b.md']);
  });

  it('an incremental dream replays the new write plus the retrieved older memory', () => {
    const traceEvents = [ev('s1', LAST + DAY / 2, 'Read', 'reference_old-a.md'), ev('s1', LAST + DAY / 2, 'Read', 'user_private.md')];
    const withRead = phase(runDreamSession(base({ traceEvents })), 'replay').stats;
    const without = phase(runDreamSession(base({ traceEvents: [] })), 'replay').stats;
    expect(without.region).toBe(1);   // project_new.md only
    expect(withRead.region).toBe(2);  // plus reference_old-a.md; the withheld read is ignored
    expect(withRead.retrieved).toBe(1);
  });

  it('a full dream needs no retrieved ids (the region is the whole store)', () => {
    const traceEvents = [ev('s1', LAST + 1, 'Read', 'reference_old-a.md')];
    const s = phase(runDreamSession(base({ full: true, traceEvents })), 'replay').stats;
    expect(s.region).toBe(3);
    expect(s.retrieved).toBe(0);
  });
});

describe('declared perishability', () => {
  it('a valid declared label overrides the type mapping and the keyword fallback', () => {
    expect(perishabilityFor({ type: 'feedback', name: 'x', description: '', declared: { perishability: 'ephemeral' } }).label).toBe('ephemeral');
    expect(perishabilityFor({ type: 'project', name: 'x', description: 'ticket for the meeting', declared: { perishability: 'factual' } }).label).toBe('factual');
    expect(perishabilityFor({ type: 'user', name: 'x', description: '', declared: { perishability: 'Task-Specific' } }).label).toBe('task_specific');
  });

  it('an invalid or absent declared value leaves the fallback unchanged', () => {
    expect(perishabilityFor({ type: 'feedback', name: 'x', description: '', declared: { perishability: 'forever' } }).label).toBe('factual');
    expect(perishabilityFor({ type: 'project', name: 'x', description: 'ticket for the meeting', declared: {} }).label).toBe('task_specific');
    expect(declaredPerishability('toString')).toBeNull();
    expect(declaredPerishability(undefined)).toBeNull();
  });

  it('the perishability phase uses the declared label', () => {
    const d = { ...doc('feedback_rule.md', 'feedback', 'A standing rule.', 10), declared: { perishability: 'ephemeral' } };
    const r = runDreamSession(base({ docs: [d], full: true }));
    expect(r.memories.find((m) => m.id === 'feedback_rule.md')?.perishability?.label).toBe('ephemeral');
  });
});
