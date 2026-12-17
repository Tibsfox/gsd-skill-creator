/**
 * Records lane (improvements note 2026-12-10, items 5 and 6).
 *
 * Expected values come from the note, not from the code:
 * - item 5: a memory page shows only the latest dream's findings that touch
 *   the memory, earlier dreams as a compact table (dream, phase, finding
 *   title, link to the session page anchor) with no inline cards, and a
 *   store-wide finding (more than STORE_WIDE_FINDING_MIN = 25 memories) as a
 *   link to the session page instead of a card with chips;
 * - item 6: every record carries a hashes-only input fingerprint and the
 *   engine version; when both match the latest full record a stub is written
 *   (schema 1, no phases, memories or deviations, stubOf the earlier dream);
 *   force always writes a full record; no reader resolves "latest" to a stub.
 */

import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runDream, dreamIdFor, ENGINE_VERSION, unchangedSince } from '../run.js';
import { memoryFingerprint, sessionsFingerprint, inputsFingerprint, sameFingerprint } from '../fingerprint.js';
import { renderDreamWiki, STORE_WIDE_FINDING_MIN, sessionSlug } from '../wiki.js';
import { buildSearchIndex } from '../search.js';
import { buildDreamGraph, journalEntries, renderExtraViews } from '../views.js';
import { formatHistoryMarkdown } from '../lineage.js';
import { scrubDreamRecord } from '../privacy.js';
import { parseMemoryDoc } from '../memory-docs.js';
import { isStubRecord, type DreamFinding, type DreamSessionRecord, type MemoryNote } from '../types.js';

const DAY = 86_400_000;
const NOW = Date.parse('2026-06-01T00:00:00Z');

function md(name: string, description: string, type: string, body: string): string {
  return '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';
}

function withTmp<T>(fn: (root: string) => T): T {
  const root = mkdtempSync(join(tmpdir(), 'dream-records-'));
  try { return fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

function store(root: string) {
  const mem = join(root, 'memory');
  const sessions = join(root, 'sessions');
  const out = join(root, 'wiki');
  mkdirSync(mem); mkdirSync(sessions);
  writeFileSync(join(mem, 'MEMORY.md'), '- [A](feedback_a.md) — a\n');
  writeFileSync(join(mem, 'feedback_a.md'), md('feedback_a', 'A gotcha about widgets', 'feedback', 'Gotcha: widgets fail when cold.'));
  writeFileSync(join(mem, 'project_b.md'), md('project_b', 'Project B notes', 'project', 'Project B ships widgets.'));
  writeFileSync(join(sessions, '2026-05-30-10-00-00-x.jsonl'), JSON.stringify({ t: '2026-05-30T10:00:00Z', kind: 'gap', label: 'widget docs missing' }) + '\n');
  return { mem, sessions, out };
}

const readRecord = (out: string, now: number) => JSON.parse(readFileSync(join(out, 'data', dreamIdFor(now) + '.json'), 'utf8')) as DreamSessionRecord;

// ─── Item 6: fingerprint ────────────────────────────────────────────────────

describe('input fingerprint (hashes only)', () => {
  const a = parseMemoryDoc('feedback_secret-name.md', md('feedback_secret-name', 'Desc one', 'feedback', 'Body one.'), NOW);
  const b = parseMemoryDoc('project_other.md', md('project_other', 'Desc two', 'project', 'Body two.'), NOW);

  it('is a sha256 hex digest that does not depend on doc order', () => {
    const f = memoryFingerprint([a, b], '- index\n');
    expect(f).toMatch(/^[0-9a-f]{64}$/);
    expect(memoryFingerprint([b, a], '- index\n')).toBe(f);
  });

  it('changes when a body, a description or the MEMORY.md text changes', () => {
    const f = memoryFingerprint([a, b], '- index\n');
    const a2 = parseMemoryDoc('feedback_secret-name.md', md('feedback_secret-name', 'Desc one', 'feedback', 'Body one, edited.'), NOW);
    const a3 = parseMemoryDoc('feedback_secret-name.md', md('feedback_secret-name', 'Desc changed', 'feedback', 'Body one.'), NOW);
    expect(memoryFingerprint([a2, b], '- index\n')).not.toBe(f);
    expect(memoryFingerprint([a3, b], '- index\n')).not.toBe(f);
    expect(memoryFingerprint([a, b], '- index edited\n')).not.toBe(f);
  });

  it('hashes the whole sessions directory (jsonl only)', () => withTmp((root) => {
    const dir = join(root, 's');
    mkdirSync(dir);
    writeFileSync(join(dir, 'one.jsonl'), '{}\n');
    const f = sessionsFingerprint(dir);
    writeFileSync(join(dir, 'notes.txt'), 'ignored');
    expect(sessionsFingerprint(dir)).toBe(f);
    writeFileSync(join(dir, 'two.tool-trace.jsonl'), '{}\n');
    expect(sessionsFingerprint(dir)).not.toBe(f);
  }));

  it('matches only when every key matches', () => {
    const fp = { memory: 'm', sessions: 's', repoHead: 'abc1234', inputs: inputsFingerprint({ full: false }) };
    expect(sameFingerprint(fp, { ...fp })).toBe(true);
    expect(sameFingerprint(fp, { ...fp, repoHead: 'def5678' })).toBe(false);
    expect(sameFingerprint(fp, { ...fp, inputs: inputsFingerprint({ full: true }) })).toBe(false);
    expect(sameFingerprint(fp, undefined)).toBe(false);
  });
});

// ─── Item 6: stub records in runDream ───────────────────────────────────────

describe('runDream stub records', () => {
  it('writes the fingerprint and engine version into every record, with no memory id or path in the fingerprint', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    const res = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    const rec = readRecord(out, NOW);
    expect(typeof ENGINE_VERSION).toBe('string');
    expect(ENGINE_VERSION.length).toBeGreaterThan(0);
    expect(rec.engineVersion).toBe(ENGINE_VERSION);
    expect(rec.fingerprint?.memory).toMatch(/^[0-9a-f]{64}$/);
    expect(rec.fingerprint?.sessions).toMatch(/^[0-9a-f]{64}$/);
    const fpText = JSON.stringify(rec.fingerprint);
    for (const leak of ['feedback_a', 'project_b', 'widgets', root, '2026-05-30-10-00-00-x']) expect(fpText).not.toContain(leak);
    expect(res.unchangedSince).toBeUndefined();
    expect(isStubRecord(rec)).toBe(false);
  }));

  it('writes a stub when inputs and engine match the latest full record, and still re-renders', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    const first = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    const second = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY });
    expect(second.unchangedSince).toBe(first.record.dreamId);
    const stub = readRecord(out, NOW + DAY);
    expect(stub.schema).toBe(1);
    expect(stub.dreamId).toBe(dreamIdFor(NOW + DAY));
    expect(stub.now).toBe(NOW + DAY);
    expect(stub.lastDreamTs).toBe(NOW);
    expect(stub.stubOf).toBe(first.record.dreamId);
    expect(stub.phases).toEqual([]);
    expect(stub.memories).toEqual([]);
    expect(stub.deviations).toEqual([]);
    expect(stub.ideas).toBeUndefined();
    expect(stub.engineVersion).toBe(ENGINE_VERSION);
    expect(stub.fingerprint).toEqual(first.record.fingerprint);
    expect(stub.counts.docs).toBe(first.record.counts.docs);
    expect(typeof stub.gate.fire).toBe('boolean');
    expect(isStubRecord(stub)).toBe(true);
    // The wiki was re-rendered and "latest" is the full dream, not the stub.
    const latest = JSON.parse(readFileSync(join(out, 'api', 'latest.json'), 'utf8')) as DreamSessionRecord;
    expect(latest.dreamId).toBe(first.record.dreamId);
    const index = JSON.parse(readFileSync(join(out, 'api', 'index.json'), 'utf8'));
    expect(index.latest).toBe(first.record.dreamId);
    expect(index.unchanged).toEqual([{ dreamId: stub.dreamId, now: NOW + DAY, stubOf: first.record.dreamId }]);
    expect(existsSync(join(out, 'memories', 'feedback_a.html'))).toBe(true);
    const stubPage = readFileSync(join(out, 'sessions', sessionSlug(stub.dreamId) + '.html'), 'utf8');
    expect(stubPage).toContain('unchanged');
    expect(stubPage).toContain(first.record.dreamId);
    const home = readFileSync(join(out, 'index.html'), 'utf8');
    expect(home).toContain('Latest dream: <a href="sessions/' + sessionSlug(first.record.dreamId) + '.html"');
    // A third unchanged dream is again a stub of the full record, not of the stub.
    const third = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + 2 * DAY });
    expect(third.unchangedSince).toBe(first.record.dreamId);
  }));

  it('writes a full record when a memory changes', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    writeFileSync(join(mem, 'project_b.md'), md('project_b', 'Project B notes', 'project', 'Project B ships widgets and gears.'));
    const second = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY });
    expect(second.unchangedSince).toBeUndefined();
    expect(readRecord(out, NOW + DAY).stubOf).toBeUndefined();
    expect(readRecord(out, NOW + DAY).phases.length).toBeGreaterThan(0);
  }));

  it('writes a full record when a session stream is added', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    writeFileSync(join(sessions, '2026-05-31-10-00-00-y.jsonl'), JSON.stringify({ t: '2026-05-31T10:00:00Z', kind: 'gap', label: 'gear docs missing' }) + '\n');
    expect(runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY }).unchangedSince).toBeUndefined();
  }));

  it('a re-run with the same time keeps a full record (never a stub of itself)', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    const again = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    expect(again.unchangedSince).toBeUndefined();
    const rec = readRecord(out, NOW);
    expect(rec.stubOf).toBeUndefined();
    expect(rec.phases.length).toBeGreaterThan(0);
    expect(existsSync(join(out, 'memories', 'feedback_a.html'))).toBe(true);
  }));

  it('force always writes a full record', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    const forced = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY, force: true });
    expect(forced.unchangedSince).toBeUndefined();
    const rec = readRecord(out, NOW + DAY);
    expect(rec.stubOf).toBeUndefined();
    expect(rec.phases.length).toBeGreaterThan(0);
    expect(rec.engineVersion).toBe(ENGINE_VERSION);
  }));

  it('does not stub across full and incremental dreams or under a config override', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    expect(runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY, full: true }).unchangedSince).toBeUndefined();
    expect(runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + 2 * DAY, full: true, config: { echoThreshold: 0.5 } as never }).unchangedSince).toBeUndefined();
  }));

  it('a dry run reports the match and writes nothing', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    const first = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
    const before = readdirSync(join(out, 'data')).sort();
    const dry = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY, dryRun: true });
    expect(dry.unchangedSince).toBe(first.record.dreamId);
    expect(dry.filesWritten).toBe(0);
    expect(readdirSync(join(out, 'data')).sort()).toEqual(before);
  }));

  it('does not match a previous record written by another engine version', () => {
    const fp = { memory: 'm', sessions: 's', inputs: 'i' };
    const prev = { ...rec('dream-a', NOW, []), fingerprint: fp, engineVersion: 'older' };
    expect(unchangedSince([prev], fp, { full: true })).toBeUndefined();
    expect(unchangedSince([{ ...prev, engineVersion: ENGINE_VERSION }], fp, { full: true })).toBe('dream-a');
  });
});

// ─── Item 5: memory pages ───────────────────────────────────────────────────

function note(id: string): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'project', modifiedMs: NOW, withheld: false, indexed: true, findingIds: [], links: [] };
}

function finding(id: string, title: string, memoryIds: string[]): DreamFinding {
  return { id, title, detail: 'detail of ' + title, memoryIds, evidence: [], action: 'look', severity: 'review' };
}

function rec(dreamId: string, now: number, findings: DreamFinding[], mems: MemoryNote[] = []): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: true, sourceLabel: 'memory', gate: { fire: false, reason: 'test' },
    counts: { docs: mems.length, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [{ id: 'index-audit', title: 'Index audit', stage: 'Hypnagogia', summary: '', papers: [], findings, stats: {} }],
    memories: mems, deviations: [],
  };
}

const MANY = Array.from({ length: 40 }, (_, i) => 'project_m' + String(i).padStart(2, '0') + '.md');

describe('memory pages (item 5)', () => {
  it('names the store-wide threshold 25', () => {
    expect(STORE_WIDE_FINDING_MIN).toBe(25);
  });

  const mems = MANY.map(note);
  const old = rec('dream-old', NOW - DAY, [finding('f-old-1', 'Old local finding', ['project_m00.md']), finding('f-old-wide', 'Old store-wide finding', MANY)], mems);
  const latest = rec('dream-new', NOW, [
    finding('new-local', 'New local finding', ['project_m00.md', 'project_m01.md']),
    finding('new-wide', 'Forty memories are not in the index', MANY),
    finding('new-25', 'Exactly twenty-five', MANY.slice(0, 25)),
    finding('new-26', 'Exactly twenty-six', MANY.slice(0, 26)),
  ], mems);
  const files = renderDreamWiki([old, latest]);
  const pageM00 = files.get('memories/project_m00.html') as string;

  it('shows the latest local findings as cards and no card from an earlier dream', () => {
    expect(pageM00).toContain('id="f-new-local"');
    expect(pageM00).toContain('id="f-new-25"');
    expect(pageM00).not.toContain('id="f-f-old-1"');
    expect(pageM00).not.toContain('id="f-f-old-wide"');
    expect(pageM00).not.toContain('detail of Old local finding');
  });

  it('renders a store-wide finding as a link to its session page anchor, without chips', () => {
    expect(pageM00).toContain('href="../sessions/dream-new.html#f-new-wide"');
    expect(pageM00).toContain('href="../sessions/dream-new.html#f-new-26"');
    expect(pageM00).not.toContain('id="f-new-wide"');
    expect(pageM00).not.toContain('id="f-new-26"');
    // No chip for a memory the page's memory shares only a store-wide finding with.
    expect(pageM00).not.toContain('memories/project_m39.html');
  });

  it('lists earlier dreams as a table row with dream, phase, title and anchor link', () => {
    expect(pageM00).toContain('href="../sessions/dream-old.html#f-f-old-1"');
    expect(pageM00).toContain('Old local finding');
    expect(pageM00).toContain('href="../sessions/dream-old.html"');
    expect(pageM00).toMatch(/<tr><td[^>]*><a href="\.\.\/sessions\/dream-old\.html">dream-old<\/a><\/td><td[^>]*>Index audit<\/td>/);
  });

  it('keeps the full card on the session page', () => {
    const sess = files.get('sessions/dream-new.html') as string;
    expect(sess).toContain('id="f-new-wide"');
    expect(sess).toContain('memories/project_m39.html');
  });

  it('keeps each memory page small even with many dreams', () => {
    const many = Array.from({ length: 30 }, (_, k) => rec('dream-' + String(k).padStart(2, '0'), NOW - (30 - k) * DAY, [finding('wide', 'Store-wide', MANY)], mems));
    const big = renderDreamWiki(many).get('memories/project_m00.html') as string;
    // 30 store-wide cards with 40 chips each would be far larger than this bound.
    expect(big.length).toBeLessThan(30_000);
  });
});

// ─── Item 6: readers skip stubs ─────────────────────────────────────────────

describe('readers never resolve latest to a stub', () => {
  const full = rec('dream-full', NOW - DAY, [finding('x', 'Visible finding', ['project_m00.md'])], [note('project_m00.md')]);
  full.ideas = [];
  const stub: DreamSessionRecord = { schema: 1, dreamId: 'dream-stub', now: NOW, lastDreamTs: NOW - DAY, full: true, sourceLabel: 'memory', gate: { fire: false, reason: 'test' },
    counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases: [], memories: [], deviations: [],
    fingerprint: { memory: 'm', sessions: 's' }, engineVersion: ENGINE_VERSION, stubOf: 'dream-full' };

  it('wiki: latest, memory pages and api skip the stub; the stub is listed as unchanged inputs', () => {
    const files = renderDreamWiki([full, stub]);
    expect(JSON.parse(files.get('api/latest.json') as string).dreamId).toBe('dream-full');
    expect(files.has('memories/project_m00.html')).toBe(true);
    expect(files.has('api/sessions/dream-stub.json')).toBe(false);
    expect(files.get('sessions/index.html')).toContain('Unchanged inputs');
    expect(files.get('sessions/dream-stub.html')).toContain('href="dream-full.html"');
    expect(files.get('timeline.html')).toContain('dream-stub (unchanged inputs)');
  });

  it('search, graph and journal use the full record', () => {
    expect(buildSearchIndex([full, stub]).dreamId).toBe('dream-full');
    expect(buildDreamGraph([full, stub]).dreamId).toBe('dream-full');
    expect(journalEntries([full, stub]).length).toBe(0);
    expect(renderExtraViews([stub]).get('graph.html')).toBeDefined();
  });

  it('history lists the stub as unchanged inputs', () => {
    const md = formatHistoryMarkdown([full, stub]);
    expect(md).toContain('**dream-stub**');
    expect(md).toContain('unchanged inputs (same as dream-full)');
  });

  it('the scrub keeps fingerprint, engine version and stubOf', () => {
    const s = scrubDreamRecord(stub, new Set(['project_m00.md']));
    expect(s.fingerprint).toEqual(stub.fingerprint);
    expect(s.engineVersion).toBe(ENGINE_VERSION);
    expect(s.stubOf).toBe('dream-full');
  });
});


// ─── Release review: the verdict ledger is an input ─────────────────────────

describe('runDream: the verdict ledger is part of the inputs fingerprint', () => {
  // Specification: verdict-integrity reads the ledger, so a ledger changed without a new log line (a
  // `dream judge --migrate` or a hand edit) must make the next dream over unchanged memory a full record;
  // an unchanged ledger, or the same ledger written with other formatting, still gives a stub.
  const KEY = 'fk-' + '0'.repeat(19) + '1';
  const ledgerText = (verdict: string) => JSON.stringify({ [KEY]: { verdict, judgedAt: '2026-05-31T00:00:00.000Z', digest: 'd', phase: 'echo', rule: 'echo', members: 0 } }, null, 2) + '\n';

  it('a ledger edit with no log line gives a full record; an unchanged or reformatted ledger a stub', () => withTmp((root) => {
    const { mem, sessions, out } = store(root);
    mkdirSync(out, { recursive: true });
    const dream = (now: number) => { runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now }); return readRecord(out, now); };
    writeFileSync(join(out, 'findings-decisions.json'), ledgerText('real'));
    expect(isStubRecord(dream(NOW))).toBe(false);
    expect(isStubRecord(dream(NOW + DAY))).toBe(true);
    writeFileSync(join(out, 'findings-decisions.json'), ledgerText('false-positive'));
    const edited = dream(NOW + 2 * DAY);
    expect(isStubRecord(edited)).toBe(false);
    expect(edited.phases.some((p) => p.id === 'verdict-integrity')).toBe(true);
    expect(existsSync(join(out, 'findings-verdict-log.jsonl'))).toBe(false);
    writeFileSync(join(out, 'findings-decisions.json'), JSON.stringify(JSON.parse(ledgerText('false-positive'))));
    expect(isStubRecord(dream(NOW + 3 * DAY))).toBe(true);
  }));
});
