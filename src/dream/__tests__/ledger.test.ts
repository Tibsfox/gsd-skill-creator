import { describe, it, expect } from 'vitest';
import {
  AUTOMATIC_LABELS,
  isAutomatic,
  outcomeOf,
  parseLedgerSignals,
  buildLedger,
  summarizeLedger,
  phaseLedger,
  countTraceCalls,
  countWrapperCalls,
  countCutCommands,
  parseCueInjections,
  WRAPPER_TOOLS,
  TRACE_CMD_CUT,
  type LedgerSignal,
  type LedgerTraceEvent,
} from '../ledger.js';

const NOW = Date.parse('2026-12-09T00:00:00Z');
const T = (h: number) => NOW - 100 * 3_600_000 + h * 3_600_000;

const sig = (sessionId: string, h: number, kind: string, label: string): LedgerSignal => ({ sessionId, t: T(h), kind, label });
const ev = (sessionId: string, h: number, tool: string, memoryFile?: string): LedgerTraceEvent => ({ sessionId, t: T(h), tool, memoryFile });

describe('automatic labels', () => {
  it('matches the hook labels, singular and plural bursts, any cascade length', () => {
    expect(isAutomatic({ kind: 'friction', label: 'Write without prior Read' })).toBe(true);
    expect(isAutomatic({ kind: 'friction', label: 'Edit without prior Read' })).toBe(true);
    expect(isAutomatic({ kind: 'friction', label: 'Read→Edit cascade ×17 on same file' })).toBe(true);
    expect(isAutomatic({ kind: 'win', label: '1 parallel tool burst detected' })).toBe(true);
    expect(isAutomatic({ kind: 'win', label: '25 parallel tool bursts detected' })).toBe(true);
  });
  it('does not match hand-written labels that mention the same words', () => {
    expect(isAutomatic({ kind: 'win', label: 'parallel tool bursts detected and the build cut to 4 minutes' })).toBe(false);
    expect(isAutomatic({ kind: 'win', label: 'idempotent pipeline' })).toBe(false);
    // kind matters: a burst label under another kind is not the hook's label
    expect(isAutomatic({ kind: 'decision', label: '3 parallel tool bursts detected' })).toBe(false);
  });
  it('lists four label families', () => {
    expect(AUTOMATIC_LABELS).toHaveLength(4);
  });
});

describe('outcomeOf', () => {
  it('is neutral for a session with only automatic wins and friction', () => {
    const s = [sig('a', 1, 'win', '9 parallel tool bursts detected'), sig('a', 2, 'friction', 'Write without prior Read')];
    expect(outcomeOf(s)).toBe('neutral');
  });
  it('counts a ship as success', () => {
    expect(outcomeOf([sig('a', 1, 'ship', 'v1.2 shipped')])).toBe('success');
  });
  it('counts a hand-written win as success', () => {
    expect(outcomeOf([sig('a', 1, 'win', 'fresh-repo demo worked')])).toBe('success');
  });
  it('is failure when corrections and gaps outnumber hand-written wins, ignoring automatic wins', () => {
    const s = [
      sig('a', 1, 'correction', 'branch rule: dev not main'),
      sig('a', 2, 'gap', 'no batch rewriter'),
      sig('a', 3, 'win', 'demo worked'),
      sig('a', 4, 'win', '5 parallel tool bursts detected'),
      sig('a', 5, 'win', '6 parallel tool bursts detected'),
    ];
    expect(outcomeOf(s)).toBe('failure');
  });
  it('ignores decisions and other kinds', () => {
    expect(outcomeOf([sig('a', 1, 'decision', 'use SQLite'), sig('a', 2, 'checkpoint', 'pass 1')])).toBe('neutral');
  });
});

describe('parseLedgerSignals', () => {
  it('keeps ship events and skips malformed lines', () => {
    const raw = [
      '{"t":"2026-05-21T01:51:03.508Z","kind":"ship","label":"v1 shipped"}',
      'not json',
      '{"t":"2026-05-21T01:52:00Z","kind":"win"}',
      '{"t":"bad","kind":"gap","label":"x"}',
      '{"t":1000,"kind":"gap","label":"no skill"}',
    ].join('\n');
    const out = parseLedgerSignals('s1', raw);
    expect(out.map((s) => s.kind)).toEqual(['ship', 'gap']);
    expect(out[0].t).toBe(Date.parse('2026-05-21T01:51:03.508Z'));
  });
});

describe('buildLedger', () => {
  const signals = [
    sig('s1', 1, 'win', '3 parallel tool bursts detected'),
    sig('s2', 2, 'ship', 'shipped'),
    sig('s2', 2, 'correction', 'fix'),
    sig('s3', 3, 'gap', 'missing'),
  ];
  const trace = [
    ev('s1.tool-trace', 1, 'Read', 'feedback_a.md'),
    ev('s1.tool-trace', 1.1, 'Read', 'MEMORY.md'),
    ev('s1.tool-trace', 1.2, 'Bash'),
    ev('s2', 2, 'Read', 'feedback_b.md'),
    ev('s2', 2.1, 'Write', 'feedback_b.md'),
    ev('s2', 2.2, 'Edit', 'MEMORY.md'),
    ev('s2', 2.3, 'Bash', 'feedback_c.md'),
    ev('s4', 4, 'Write', 'project_new.md'),
    ev('s4', 4.1, 'Read', 'MEMORY.md'),
    ev('s5', 200, 'Read', 'feedback_a.md'), // after now
  ];
  const rows = buildLedger(signals, trace, { now: NOW });

  it('joins streams and traces by stem, sorted by start, ignoring events after now', () => {
    expect(rows.map((r) => r.sessionId)).toEqual(['s1', 's2', 's3', 's4']);
  });
  it('fills the four columns', () => {
    const s1 = rows[0];
    expect(s1.stored.files).toEqual([]);
    expect(s1.delivered).toEqual({ files: ['feedback_a.md'], rawFiles: ['feedback_a.md'], reads: 1, indexReads: 1, otherTouches: 0, shellFiles: [] });
    expect(s1.work).toEqual({ toolCalls: 3, wrapperCalls: 0, cutCommands: 0 });
    expect(s1.outcome.strict).toBe('neutral');
    expect(s1.outcome.legacy).toBe('success');
    const s2 = rows[1];
    expect(s2.stored.files).toEqual(['MEMORY.md', 'feedback_b.md']);
    // reading a file the session itself writes is not a delivery
    expect(s2.delivered!.files).toEqual([]);
    expect(s2.delivered!.rawFiles).toEqual(['feedback_b.md']);
    expect(s2.delivered!.otherTouches).toBe(1);
    // one ship vs one correction: not outnumbered, so success
    expect(s2.outcome.strict).toBe('success');
    const s3 = rows[2];
    expect(s3.hasTrace).toBe(false);
    expect(s3.delivered).toBeNull();
    expect(s3.work).toBeNull();
    expect(s3.outcome.strict).toBe('failure');
    expect(rows[3].hasStream).toBe(false);
  });
  it('summarizes over streams for outcome and traced sessions for delivery', () => {
    const s = summarizeLedger(rows);
    expect(s.streams).toBe(3);
    expect(s.traced).toBe(3);
    expect(s.withOutcome).toBe(2);
    expect(s.outcomeShare).toBeCloseTo(2 / 3);
    expect(s.inflated).toBe(1);
    expect(s.deliveriesPerSession).toBeCloseTo(1 / 3);
    expect(s.storingSessions).toBe(2);
    expect(s.storeWithoutRead).toBe(2); // s2 read only its own file, s4 read only MEMORY.md
    expect(s.storeWithoutRawRead).toBe(0);
  });
  it('leaves out excluded sessions', () => {
    const r = buildLedger(signals, [...trace, ev('current', 5, 'Read', 'feedback_z.md')], { now: NOW, excludeSessionIds: new Set(['current']) });
    expect(r.map((x) => x.sessionId)).toEqual(['s1', 's2', 's3', 's4']);
  });
  it('reports the median and the count of sessions with a delivery', () => {
    const s = summarizeLedger(rows);
    expect(s.medianDeliveries).toBe(0);
    expect(s.sessionsWithDelivery).toBe(1);
  });
  it('takes work and the traced set from toolCalls when trace events hold only memory touches', () => {
    const memOnly = [ev('s1', 1, 'Read', 'feedback_a.md')];
    const r = buildLedger([], memOnly, { now: NOW, toolCalls: new Map([['s1', 40], ['s9.tool-trace', 12]]) });
    expect(r.map((x) => x.sessionId)).toEqual(['s1', 's9']);
    expect(r[0].work).toEqual({ toolCalls: 40, wrapperCalls: 0, cutCommands: 0 });
    expect(r[1].hasTrace).toBe(true);
    expect(r[1].work).toEqual({ toolCalls: 12, wrapperCalls: 0, cutCommands: 0 });
    expect(r[1].delivered!.files).toEqual([]);
    expect(summarizeLedger(r).deliveriesPerSession).toBeCloseTo(0.5);
  });
  it('a recorded outcome (observe.mjs end) wins over the strict heuristic', () => {
    // Spec: gatherSessions and the ledger agree; a hand-recorded outcome is authoritative for its session.
    const ss = [sig('r1', 1, 'correction', 'user corrected the path'), sig('r2', 1, 'decision', 'chose A')];
    const base = buildLedger(ss, [], { now: NOW });
    expect(base.find((x) => x.sessionId === 'r1')!.outcome).toMatchObject({ strict: 'failure', recorded: false });
    const r = buildLedger(ss, [], { now: NOW, recordedOutcomes: new Map([['r1', 'success' as const], ['r2.jsonl', 'failure' as const]]) });
    expect(r.find((x) => x.sessionId === 'r1')!.outcome).toMatchObject({ strict: 'success', recorded: true });
    expect(r.find((x) => x.sessionId === 'r2')!.outcome).toMatchObject({ strict: 'failure', recorded: true });
  });
  it('counts tool calls in a raw trace', () => {
    expect(countTraceCalls('{"t":"x","tool":"Read"}\nbad\n{"t":"y"}\n\n{"tool":"Bash"}\n')).toBe(2);
  });
  it('is empty-safe', () => {
    const s = summarizeLedger([]);
    expect(s.outcomeShare).toBe(0);
    expect(s.deliveriesPerSession).toBe(0);
    const p = phaseLedger({ signals: [], trace: [], now: NOW });
    expect(p.findings).toEqual([]);
    for (const v of Object.values(p.stats)) expect(String(v)).not.toMatch(/NaN|null|undefined/);
  });
});

describe('phaseLedger', () => {
  const signals = [
    sig('s1', 1, 'win', '2 parallel tool bursts detected'),
    sig('s2', 2, 'ship', 'shipped'),
    ...Array.from({ length: 20 }, (_, i) => sig('n' + i, 3 + i, 'friction', 'Write without prior Read')),
    sig('fox-companies-plan', 30, 'ship', 'x'),
  ];
  const trace = [
    ev('s1', 1, 'Write', 'feedback_ftp-pass.md'),
    ev('s1', 1.1, 'Write', 'feedback_visible.md'),
    ev('s1', 1.2, 'Read', '/home/someone/.claude/projects/p/memory/feedback_secret-key.md'),
    ev('fox-companies-plan', 30, 'Write', 'project_plan.md'),
  ];
  const p = phaseLedger({ signals, trace, now: NOW, withheldIds: new Set(['project_plan.md']) });

  it('is the REM ledger phase with the specified stats', () => {
    expect(p.id).toBe('ledger');
    expect(p.stage).toBe('REM');
    expect(p.stats.streams).toBe(23);
    // s2 and the withheld session ship: 2 of 23
    expect(p.stats['outcome share']).toBe('8.7%');
    expect(p.stats['deliveries/session']).toBe('0.50');
    // s1 read a memory file it did not write; the withheld session read nothing
    expect(p.stats['store without other-memory read']).toBe(1);
    expect(p.stats['store without any read']).toBe(1);
    expect(p.stats['hard outcomes']).toBe(2);
  });
  it('flags outcome coverage under 10% for attention', () => {
    const f = p.findings.find((x) => x.title.startsWith('Outcome coverage'));
    expect(f?.severity).toBe('attention');
  });
  it('marks coverage above 10% but with too few failures for review, not as dense enough', () => {
    const many = Array.from({ length: 10 }, (_, i) => sig('w' + i, i, 'win', 'demo ' + i + ' worked'));
    const q = phaseLedger({ signals: many, trace: [], now: NOW });
    const f = q.findings.find((x) => x.title.startsWith('Outcome coverage'))!;
    expect(f.severity).toBe('review');
    expect(f.action).not.toMatch(/dense enough/);
    const withFailures = [...many, ...Array.from({ length: 10 }, (_, i) => sig('f' + i, 20 + i, 'gap', 'missing ' + i))];
    const g = phaseLedger({ signals: withFailures, trace: [], now: NOW }).findings.find((x) => x.title.startsWith('Outcome coverage'))!;
    expect(g.severity).toBe('info');
  });
  it('never renders withheld files, withheld sessions or home paths', () => {
    const out = JSON.stringify(p);
    expect(out).not.toMatch(/ftp-pass|secret-key|project_plan|fox-companies|\/home\//);
    expect(out).toContain('feedback_visible.md');
  });
  it('is deterministic', () => {
    expect(JSON.stringify(phaseLedger({ signals: [...signals].reverse(), trace: [...trace].reverse(), now: NOW, withheldIds: new Set(['project_plan.md']) })))
      .toBe(JSON.stringify(p));
  });
});

// Spec for the tests below: notes/dream-2026-12-10-s3-papers-a.md (papers-1), the
// accepted idea idea-075b23f0. Management work is the memory-file tool calls, not
// every tool call; a Read is one delivery channel of four; a channel nothing logs
// is reported as unobserved, never as zero.
describe('management work and delivery channels', () => {
  const trace = [
    ev('s1.tool-trace', 1, 'Read', 'feedback_a.md'),
    ev('s1.tool-trace', 1.1, 'Read', 'MEMORY.md'),
    ev('s1.tool-trace', 1.2, 'Bash'),
    ev('s2', 2, 'Read', 'feedback_b.md'),
    ev('s2', 2.1, 'Write', 'feedback_b.md'),
    ev('s2', 2.2, 'Edit', 'MEMORY.md'),
    ev('s2', 2.3, 'Bash', 'feedback_c.md'),
    ev('s2', 2.3, 'Bash', 'feedback_d.md'),
  ];
  const rows = buildLedger([], trace, { now: NOW });
  const row = (id: string) => rows.find((r) => r.sessionId === id)!;

  it('counts memory-file tool calls apart from all tool calls', () => {
    // s1: a memory read and an index read; the Bash call names no memory file
    expect(row('s1').management).toEqual({ memoryCalls: 2 });
    expect(row('s1').work!.toolCalls).toBe(3);
  });
  it('counts a shell command that names two memory files as one call and keeps it out of deliveries', () => {
    // s2: Read, Write, Edit and ONE Bash command naming two files
    expect(row('s2').management).toEqual({ memoryCalls: 4 });
    expect(row('s2').delivered!.shellFiles).toEqual(['feedback_c.md', 'feedback_d.md']);
    expect(row('s2').delivered!.files).toEqual([]);
  });
  it('keeps two file-tool calls stamped in the same millisecond apart', () => {
    const same = [ev('p1', 5, 'Read', 'feedback_a.md'), ev('p1', 5, 'Read', 'feedback_b.md'), ev('p1', 5, 'Read', 'feedback_b.md')];
    // two files read in one parallel burst are two calls; the repeated event is the same call
    expect(buildLedger([], same, { now: NOW }).find((r) => r.sessionId === 'p1')!.management).toEqual({ memoryCalls: 2 });
  });
  it('has no management column without a trace', () => {
    const r = buildLedger([sig('only-stream', 1, 'ship', 'x')], [], { now: NOW });
    expect(r[0].management).toBeNull();
  });
  it('summarizes management work as a mean, a median and a share of all tool calls', () => {
    const s = summarizeLedger(rows);
    expect(s.memoryCallsPerSession).toBeCloseTo(3);      // (2 + 4) / 2
    expect(s.medianMemoryCalls).toBeCloseTo(3);
    expect(s.memoryCallShare).toBeCloseTo(6 / 8);        // 3 + 5 trace events are the tool calls here
    expect(s.sessionsWithoutMemoryCall).toBe(0);
    expect(s.sessionsWithShellTouch).toBe(1);
  });
  it('counts script-tool lines, whatever else the line carries', () => {
    const raw = [
      '{"t":"2026-12-01T00:00:00.000Z","tool":"REPL"}',
      '{"t":"2026-12-01T00:00:00.050Z","tool":"REPL"}',               // exact repeat within 200 ms: the hook ran twice
      '{"t":"2026-12-01T00:00:05.000Z","tool":"REPL"}',
      '{"t":"2026-12-01T00:00:07.000Z","tool":"Read","file":"/x/y.md"}', // an inner call: a line of its own
      '{"t":"2026-12-01T00:00:08.000Z","tool":"Bash","cmd":"ls"}',
      'not json',
    ].join('\n');
    expect(countWrapperCalls(raw)).toBe(2);
    expect(countWrapperCalls('')).toBe(0);
    expect([...WRAPPER_TOOLS]).toEqual(['REPL']);
  });
  it('counts shell commands that reached the length cut of the trace hook', () => {
    expect(TRACE_CMD_CUT).toBe(200);
    const cmd = (n: number) => 'x'.repeat(n);
    const raw = [
      '{"t":"2026-12-01T00:00:00.000Z","tool":"Bash","cmd":"' + cmd(199) + '"}',
      '{"t":"2026-12-01T00:00:01.000Z","tool":"Bash","cmd":"' + cmd(200) + '"}',
      '{"t":"2026-12-01T00:00:01.050Z","tool":"Bash","cmd":"' + cmd(200) + '"}', // exact repeat
      '{"t":"2026-12-01T00:00:02.000Z","tool":"Read","file":"/' + cmd(300) + '"}', // a long path is not a cut command
      '{"t":"2026-12-01T00:00:03.000Z","tool":"Bash"}',
    ].join('\n');
    expect(countCutCommands(raw)).toBe(1);
    expect(countCutCommands('')).toBe(0);
  });
  it('carries wrapper and cut counts on the row, never above the tool calls', () => {
    const at = (w: number, c: number) => buildLedger([], [], { now: NOW, toolCalls: new Map([['x', 40]]), wrapperCalls: new Map([['x.tool-trace', w]]), cutCommands: new Map([['x', c]]) });
    expect(at(12, 3)[0].work).toEqual({ toolCalls: 40, wrapperCalls: 12, cutCommands: 3 });
    expect(at(99, 99)[0].work).toEqual({ toolCalls: 40, wrapperCalls: 40, cutCommands: 40 });
    const s = summarizeLedger(at(9, 0));
    expect([s.wrapperCalls, s.sessionsWithWrapper, s.cutCommands, s.sessionsWithCut]).toEqual([9, 1, 0, 0]);
  });
  it('parses the cue hook log into counts and drops the record ids', () => {
    const raw = [
      '{"t":"2026-12-10T10:00:00.000Z","event":"PreToolUse","tool":"Edit","session":"abc","agent":false,"ids":["loader-context","install-force"],"chars":120}',
      '{"t":"2026-12-10T09:00:00.000Z","event":"SessionStart","tool":"","session":"abc","ids":["one"],"chars":40}',
      '{"t":"2026-12-10T11:00:00.000Z","session":"def","ids":[],"chars":10}',   // nothing delivered
      '{"t":"nonsense","session":"def","ids":["x"],"chars":10}',
      '{"session":"def","ids":["x"]}',
      'garbage',
    ].join('\n');
    const got = parseCueInjections(raw);
    expect(got).toEqual([
      { t: Date.parse('2026-12-10T09:00:00.000Z'), session: 'abc', records: 1, chars: 40 },
      { t: Date.parse('2026-12-10T10:00:00.000Z'), session: 'abc', records: 2, chars: 120 },
    ]);
    expect(JSON.stringify(got)).not.toMatch(/loader-context|install-force/);
  });
});

describe('phaseLedger delivery channels', () => {
  const signals = [sig('s1', 1, 'ship', 'shipped')];
  const trace = [ev('s1', 1, 'Read', 'feedback_a.md'), ev('s1', 1.1, 'Bash', 'feedback_b.md')];
  const base = { signals, trace, now: NOW } as const;
  const channel = (p: ReturnType<typeof phaseLedger>) => p.findings.find((f) => f.title.startsWith('Delivery by channel'))!;

  it('reports an unlogged cue channel as unobserved, not as zero', () => {
    const p = phaseLedger({ ...base });
    expect(channel(p).title).toBe('Delivery by channel: Read tool in 1 of 1 traced sessions, shell in 1, cue hook unobserved');
    expect(channel(p).detail).toContain('unknown, not zero');
    expect(p.stats['cue injections']).toBe('unobserved');
    expect(phaseLedger({ ...base, cueInjections: null }).stats['cue injections']).toBe('unobserved');
  });
  it('reports an empty log as observed and empty', () => {
    const p = phaseLedger({ ...base, cueInjections: [] });
    expect(channel(p).title).toContain('cue hook 0 logged');
    expect(channel(p).detail).toContain('holds no injection');
    expect(p.stats['cue injections']).toBe(0);
  });
  it('counts logged injections, facts, characters and sessions inside the window', () => {
    const cue = [
      { t: 10, session: 'h1', records: 2, chars: 100 },
      { t: 20, session: 'h1', records: 1, chars: 50 },
      { t: 30, session: 'h2', records: 1, chars: 25 },
      { t: NOW + 5, session: 'h3', records: 9, chars: 999 },   // after the pass time
    ];
    const p = phaseLedger({ ...base, cueInjections: cue });
    expect(channel(p).detail).toContain('3 injections delivering 4 registry facts (175 characters) in 2 harness sessions');
    expect(p.stats['cue injections']).toBe(3);
  });
  it('states the size of the always-loaded index and an estimate of its tokens', () => {
    const p = phaseLedger({ ...base, index: { bytes: 20000, lines: 120 } });
    expect(channel(p).detail).toContain('20000 bytes in 120 lines, about 5000 tokens at 4 bytes per token');
    expect(p.stats['index bytes']).toBe(20000);
    expect(phaseLedger({ ...base }).stats['index bytes']).toBe('not supplied');
  });
  it('says that script calls are traced through their inner lines, and what the shell channel misses', () => {
    const p = phaseLedger({ ...base, toolCalls: new Map([['s1', 100]]), wrapperCalls: new Map([['s1', 60]]), cutCommands: new Map([['s1', 7]]) });
    expect(channel(p).detail).toContain('Script tool: 60 script calls in 1 sessions; the reads, writes and shell commands inside a script are traced as lines of their own');
    expect(channel(p).detail).toContain('first 200 characters of a command, where the trace hook cuts it (7 commands in 1 sessions reached the cut)');
    expect(p.stats['script-tool calls']).toBe(60);
    expect(p.stats['shell commands cut']).toBe(7);
    // No finding may claim that a script hides its file access: the probe of 2026-12-11 showed the inner calls are traced.
    expect(p.findings.some((f) => /cannot see into|leaves no trace/.test(f.title + ' ' + f.detail))).toBe(false);
  });
  it('reports management work as memory tool calls with their share of all tool calls', () => {
    const p = phaseLedger({ ...base, toolCalls: new Map([['s1', 50]]) });
    const f = p.findings.find((x) => x.title.startsWith('Management work'))!;
    expect(f.severity).toBe('info');
    expect(f.title).toBe('Management work: 2.00 memory tool calls per traced session (4.0% of all tool calls)');
    expect(p.stats['memory calls/session']).toBe('2.00');
    expect(p.stats['memory call share']).toBe('4.0%');
  });
  it('keeps the wording of the judged outcome findings (their verdicts are keyed by title and detail)', () => {
    const p = phaseLedger({ ...base, index: { bytes: 1, lines: 1 }, cueInjections: [] });
    const f = p.findings.find((x) => x.title.startsWith('Outcome coverage'))!;
    expect(f.title).toBe('Outcome coverage: 1 of 1 streams (100.0%) record a hand-made outcome');
    expect(f.detail).toBe('Strict outcomes: 1 success, 0 failure, 0 neutral. Automatic hygiene labels and parallel-burst wins are ignored. 1 streams (100.0%) carry a correction, gap or ship; the rest rest on hand-written wins alone.');
  });
  it('says the frame is borrowed from a within-trajectory study', () => {
    const p = phaseLedger({ ...base });
    expect(p.papers?.map((x) => x.arxiv)).toEqual(['2608.31057']);
    expect(p.papers?.[0].use).toMatch(/inside one coding trajectory/);
    expect(p.summary).toMatch(/management work \(memory tool calls\), task work \(all tool calls\)/);
  });
});
