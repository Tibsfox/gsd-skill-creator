import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { evaluateDreams, formatEvalMarkdown, renderEvalPage, retrieveTopK, REVERSAL_NOTE, EVAL_PAGE_NAV } from '../eval.js';
import { renderDreamWiki } from '../wiki.js';
import { dreamDigest, formatDigest, DEFAULT_DIGEST_WIKI } from '../digest.js';
import { dreamCommand, digestWikiLink } from '../../cli/commands/dream.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryDoc, MemoryNote } from '../types.js';
import type { IdeaEntry, IdeaStatus } from '../ideation.js';

const T0 = Date.parse('2026-06-01T00:00:00Z');

function doc(id: string, name: string, description: string, body = '', withheld = false): MemoryDoc {
  return { id, name, description, type: 'project', modifiedMs: T0, body, links: [], withheld, missingFields: [] };
}

function note(id: string, name: string, description: string, withheld = false): MemoryNote {
  return { id, name, description, type: 'project', modifiedMs: T0, withheld, indexed: true, findingIds: [], links: [] };
}

function finding(id: string, title: string): DreamFinding {
  return { id, title, detail: 'd', memoryIds: [], evidence: [], action: 'a', severity: 'info' };
}

function phase(id: string, titles: string[]): DreamPhase {
  return { id, title: id.toUpperCase(), stage: 's', summary: '', papers: [], findings: titles.map((t, i) => finding(id + '-' + i, t)), stats: {} };
}

function idea(id: string, title: string, status: IdeaStatus = 'open'): IdeaEntry {
  return { id, title, kinds: ['followup'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status, firstSeen: 'x', timesSeen: 1 };
}

function rec(n: number, memories: MemoryNote[], phases: DreamPhase[], ideas?: IdeaEntry[]): DreamSessionRecord {
  return {
    schema: 1, dreamId: 'dream-' + n, now: T0 + n * 3_600_000, lastDreamTs: 0, full: false, sourceLabel: 'memory',
    gate: { fire: true, reason: 'r' }, counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases, memories, deviations: [], ...(ideas ? { ideas } : {}),
  };
}

const DOCS: MemoryDoc[] = [
  doc('a.md', 'barometer station feed', 'Weather station sends barometer readings', 'csv rows every minute'),
  doc('b.md', 'garden soil moisture', 'Garden sensors log soil moisture per bed'),
  doc('c2.md', 'release alpha checklist', 'Release alpha checklist renamed file'),
  doc('d.md', 'kitchen timer', 'Kitchen timer beeps'),
];

describe('retrieveTopK', () => {
  it('ranks by overlap count, ties by id, drops zero-overlap docs and caps at k', () => {
    const docs = [
      { id: 'z', tokens: new Set(['alpha', 'beta']), nameTokens: new Set<string>() },
      { id: 'a', tokens: new Set(['alpha', 'beta']), nameTokens: new Set<string>() },
      { id: 'm', tokens: new Set(['alpha', 'beta', 'gamma']), nameTokens: new Set<string>() },
      { id: 'q', tokens: new Set(['delta']), nameTokens: new Set<string>() },
    ];
    const top = retrieveTopK(new Set(['alpha', 'beta', 'gamma']), docs, 2).map((d) => d.id);
    expect(top).toEqual(['m', 'a']);
    expect(retrieveTopK(new Set(['alpha']), docs, 10).map((d) => d.id)).not.toContain('q');
  });
});

describe('probe answerability', () => {
  it('answers by id, by carried name tokens, and counts misses, missing ids and unprobed notes', () => {
    const r = rec(1, [
      note('a.md', 'barometer station feed', 'Weather station barometer readings'), // exact
      note('c.md', 'release alpha checklist', 'Release alpha checklist'), // renamed to c2.md: by name
      note('gone.md', 'pottery wheel', 'Pottery wheel glaze temperatures'), // nothing answers
      note('e.md', 'empty', ''), // unprobed
    ], []);
    const rep = evaluateDreams([r], { docs: DOCS }, {});
    const p = rep.probes.perRecord[0];
    expect(p.probes).toBe(3);
    expect(p.answered).toBe(2);
    expect(p.exact).toBe(1);
    expect(p.byName).toBe(1);
    expect(p.missing).toBe(2); // c.md and gone.md are not in the current store
    expect(p.unprobed).toBe(1);
    expect(p.rate).toBeCloseTo(2 / 3, 3);
    expect(rep.probes.unanswered.map((u) => u.id)).toEqual(['gone.md']);
  });

  it('holds descriptions out of the index, so a probe cannot match its own text', () => {
    // Name and body share no token with the description: only the description could answer it.
    const docs = [doc('t.md', 'gauge station', 'Harbour tide levels logged hourly', 'wiring diagram')];
    const rep = evaluateDreams([rec(1, [note('t.md', 'gauge station', 'Harbour tide levels logged hourly')], [])], { docs }, {});
    const p = rep.probes.perRecord[0];
    expect(p.probes).toBe(1);
    expect(p.answered).toBe(0);
    expect(p.exact).toBe(0);
    expect(p.rate).toBe(0);
    expect(rep.probes.unanswered.map((u) => u.id)).toEqual(['t.md']);
  });

  it('answers a probe from the memory body', () => {
    const docs = [doc('t.md', 'gauge station', 'Harbour tide levels logged hourly', 'Harbour tide levels are logged hourly by the gauge')];
    const rep = evaluateDreams([rec(1, [note('t.md', 'gauge station', 'Harbour tide levels logged hourly')], [])], { docs }, {});
    expect(rep.probes.perRecord[0].exact).toBe(1);
  });

  it('reports the trend across records in time order', () => {
    const good = note('a.md', 'barometer station feed', 'Weather station barometer readings');
    const bad = note('x.md', 'pottery wheel', 'Pottery wheel glaze');
    const later = rec(2, [good, good], []);
    const earlier = rec(1, [good, bad], []);
    const rep = evaluateDreams([later, earlier], { docs: DOCS }, {});
    expect(rep.dreams).toEqual(['dream-1', 'dream-2']);
    expect(rep.probes.trend.first).toBe(0.5);
    expect(rep.probes.trend.last).toBe(1);
    expect(rep.probes.trend.direction).toBe('up');
  });

  it('never probes withheld notes nor retrieves withheld docs', () => {
    const docs = [...DOCS, doc('s.md', 'vault', 'the ftp password lives here', '', true)];
    const r = rec(1, [note('p.md', 'private origins', 'private origins story'), note('w.md', 'w', 'anything', true)], []);
    const rep = evaluateDreams([r], { docs }, {});
    expect(rep.probes.perRecord[0].probes).toBe(0);
    expect(rep.probes.perRecord[0].rate).toBeNull();
    expect(rep.currentDocs).toBe(4);
  });
});

describe('idea churn', () => {
  it('counts added, closed, faded, persistent per consecutive pair', () => {
    const r1 = rec(1, [], [], [idea('i1', 'one'), idea('i2', 'two'), idea('i3', 'three'), idea('i4', 'four', 'done')]);
    const r2 = rec(2, [], [], [idea('i1', 'one'), idea('i2', 'two', 'dismissed'), idea('i5', 'five'), idea('i4', 'four', 'done')]);
    const rep = evaluateDreams([r1, r2], { docs: [] }, {});
    expect(rep.churn).toEqual([{ from: 'dream-1', to: 'dream-2', cause: 'unknown', comparable: true, added: 1, closed: 1, faded: 1, persistent: 1, stillClosed: 1 }]);
  });

  it('marks a pair with a pre-ideation record as not comparable', () => {
    const rep = evaluateDreams([rec(1, [], []), rec(2, [], [], [idea('i1', 'one')])], { docs: [] }, {});
    expect(rep.churn[0].comparable).toBe(false);
    expect(rep.churn[0].added).toBe(0);
  });
});

describe('decision reversals', () => {
  it('flags reversal notes, re-opens of closed ideas, reopened ideas and restated closed ideas', () => {
    const r1 = rec(1, [], [], [idea('i1', 'wire the dream eval into the cli', 'accepted'), idea('i2', 'fix flaky gate', 'done'), idea('i7', 'tune the cache', 'done')]);
    const r2 = rec(2, [], [], [idea('i1', 'wire the dream eval into the cli', 'open'), idea('i2', 'fix flaky gate', 'done'), idea('i9', 'fix flaky gate again')]);
    const rep = evaluateDreams([r1, r2], { docs: [] }, {
      i2: { status: 'done', note: 'Reverted: the fix was rolled back' }, // closed, but the note opens with a reversal
      i7: { status: 'open', note: 'Went back to open after review' }, // done in dream-1, now open
      i8: { status: 'done', note: 'Verified and shipped' },
    });
    const kinds = rep.reversals.map((r) => r.kind + ':' + r.ideaId).sort();
    expect(kinds).toEqual(['note:i2', 'reopened:i1', 'resurfaced:i9', 'status:i7'].sort());
  });

  it('does not report ordinary notes as reversals', () => {
    const r1 = rec(1, [], [], [idea('i1', 'cache layer'), idea('i2', 'drop the cache'), idea('i3', 'undo stack'), idea('i4', 'hook header')]);
    const rep = evaluateDreams([r1], { docs: [] }, {
      i1: { status: 'open', note: 'Keep open; worth doing next quarter' }, // never closed in any record
      i2: { status: 'done', note: 'Done: the cache is no longer used' },
      i3: { status: 'dismissed', note: 'Not worth it: undo stack is fine' },
      i4: { status: 'done', note: 'Verified 2026-12-09: the hook header now reads "the gate no longer blocks"' },
    });
    expect(rep.reversals).toEqual([]);
  });

  it('does not count template words as a restatement', () => {
    const r1 = rec(1, [], [], [
      idea('a', 'Write the missing memory nasa-filter-phrasing (Linked from 1 memory in the index)', 'dismissed'),
      idea('b', 'Write the missing memory kitchen-timer-notes (Linked from 2 memories in the index)'),
      idea('d', 'Write the College concept tidal-pools', 'dismissed'),
    ]);
    const r2 = rec(2, [], [], [
      ...r1.ideas!,
      idea('c', 'Write the missing memory nasa-brief-budget (Linked from 1 memory in the index)'),
      idea('e', 'Write the College concept river-deltas'),
    ]);
    const rep = evaluateDreams([r1, r2], { docs: [] }, {});
    expect(rep.reversals.filter((r) => r.kind === 'resurfaced')).toEqual([]);
  });

  it('an open or status-less decision on an idea no record ever settled is no reversal, whatever its note', () => {
    const r1 = rec(1, [], [], [idea('i1', 'parser notes'), idea('i2', 'cache warmup')]);
    const rep = evaluateDreams([r1], { docs: [] }, {
      i1: { status: 'open', note: 'Not done yet; keep tracking' },
      i2: { note: 'Reopening is not needed, was wrong to ask' },
      i5: { status: 'open', note: 'Reopened: never in any record' },
    });
    expect(rep.reversals).toEqual([]);
  });

  it('a status-less decision with a reversal note counts once the idea was settled', () => {
    const r1 = rec(1, [], [], [idea('i1', 'parser notes', 'done')]);
    const rep = evaluateDreams([r1], { docs: [] }, { i1: { note: 'Reverted after review' } });
    expect(rep.reversals.map((r) => r.kind + ':' + r.ideaId)).toEqual(['note:i1']);
  });

  it('keeps withheld decision notes out of the report', () => {
    // Without the withheld filter this note would be reported (done in dream-1, open decision, reopen verb).
    const r1 = rec(1, [], [], [idea('i1', 'rotate keys', 'done')]);
    const rep = evaluateDreams([r1], { docs: [] }, { i1: { status: 'open', note: 'reopened; see the credential file' } });
    expect(rep.reversals).toEqual([]);
    // The same shape with a plain note is reported, so the filter is what keeps it out.
    expect(evaluateDreams([r1], { docs: [] }, { i1: { status: 'open', note: 'reopened; see the parser file' } }).reversals.map((r) => r.kind)).toEqual(['note']);
  });

  it('recognises reversal vocabulary and not ordinary words', () => {
    expect(REVERSAL_NOTE.test('Reopened after the regression')).toBe(true);
    expect(REVERSAL_NOTE.test('Reverted the fix')).toBe(true);
    expect(REVERSAL_NOTE.test('Verified 2026-12-09: tracked in git')).toBe(false);
    expect(REVERSAL_NOTE.test('the cache is no longer used')).toBe(false);
    expect(REVERSAL_NOTE.test('undo stack is fine')).toBe(false);
  });
});

describe('finding stability', () => {
  it('reports the share of the newer dream titles repeated from the previous dream', () => {
    const r1 = rec(1, [], [phase('echo', ['A', 'B', 'C', 'D']), phase('rem', [])]);
    const r2 = rec(2, [], [phase('echo', ['a', 'B', 'X', 'Y']), phase('rem', ['Q'])]);
    const r3 = rec(3, [], [phase('echo', ['a', 'B', 'X', 'Y'])]);
    const rep = evaluateDreams([r1, r2, r3], { docs: [] }, {});
    const echo = rep.stability.find((s) => s.phaseId === 'echo')!;
    expect(echo.pairs.map((p) => p.fraction)).toEqual([0.5, 1]); // A~a (case) and B repeat; then all four
    expect(echo.mean).toBe(0.75);
    const rem = rep.stability.find((s) => s.phaseId === 'rem')!;
    expect(rem.pairs.map((p) => p.fraction)).toEqual([null, null]);
    expect(rem.mean).toBeNull();
  });

  it('treats titles that differ only in counts as the same finding', () => {
    const r1 = rec(1, [], [phase('index-audit', ['304 memories are not in the index', 'Index is stale'])]);
    const r2 = rec(2, [], [phase('index-audit', ['298 memories are not in the index', 'Index is stale'])]);
    const s = evaluateDreams([r1, r2], { docs: [] }, {}).stability.find((x) => x.phaseId === 'index-audit')!;
    expect(s.pairs[0].fraction).toBe(1);
    expect(s.pairs[0].repeated).toBe(2);
  });
});

describe('rendering', () => {
  // Hostile text sits in the LATEST record (unanswerable note), in an idea title
  // that is reopened, and in a decision note: all three are rendered.
  const hostile = note('x.md', '<b>pottery</b> /home/someone/x', 'Pottery wheel glaze temperatures');
  const r1 = rec(1, [], [phase('echo', ['<script>alert(1)</script>'])], [idea('i1', '<i>kiln</i> idea', 'accepted')]);
  const r2 = rec(2, [hostile], [phase('echo', ['<script>alert(1)</script>'])], [idea('i1', '<i>kiln</i> idea', 'open')]);
  // i1 was accepted in r1, so its open decision with a reversal note counts (rule in evalReversals).
  const rep = evaluateDreams([r1, r2], { docs: DOCS }, { i1: { status: 'open', note: 'Reopened: <img src=x> see /home/someone/notes' } });

  it('lists the hostile note as unanswered in the latest record', () => {
    expect(rep.probes.unanswered.map((u) => u.id)).toEqual(['x.md']);
    expect(rep.reversals.map((r) => r.kind + ':' + r.ideaId).sort()).toEqual(['note:i1', 'reopened:i1']);
  });

  it('renders a full wiki-style HTML page with escaped text and no home paths', () => {
    const html = renderEvalPage(rep);
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('href="style.css"');
    expect(html).toContain('<h2>Probe answerability</h2>');
    expect(html).toContain('<h2>Finding stability</h2>');
    expect(html).toContain('&lt;b&gt;pottery&lt;/b&gt; ~/x');
    expect(html).toContain('&lt;i&gt;kiln&lt;/i&gt;');
    expect(html).toContain('&lt;img src=x&gt; see ~/notes');
    expect(html).not.toContain('<b>pottery');
    expect(html).not.toContain('<i>kiln');
    expect(html).not.toMatch(/<img|<script/);
    expect(html).not.toContain('/home/');
  });

  it('formats markdown with each section and no home paths', () => {
    const md = formatEvalMarkdown(rep);
    for (const h of ['# Dream eval', '## Probe answerability', '## Idea churn', '## Decision reversals', '## Finding stability']) expect(md).toContain(h);
    expect(md).toContain('~/x');
    expect(md).toContain('~/notes');
    expect(md).not.toContain('/home/');
  });

  it('uses the same nav as the rest of the wiki', () => {
    const labels = (html: string) => [...(/<nav>(.*?)<\/nav>/.exec(html)?.[1] ?? '').matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]);
    const expected = ['Home', 'Report', 'Ideas', 'Lineage', 'Project', 'Studio', 'Sessions', 'Memories', 'Graph', 'Timeline', 'Journal', 'Eval', 'Papers', 'Notes', 'Search', 'How dreaming works'];
    expect(labels(renderEvalPage(rep))).toEqual(expected);
    expect(EVAL_PAGE_NAV.map(([, t]) => t)).toEqual(expected);
    const placeholder = renderDreamWiki([r1, r2], {}).get('eval.html')!;
    expect(labels(placeholder)).toEqual(expected);
  });
});

describe('digest wiki link', () => {
  it('defaults to the standard wiki and accepts the wiki it was read from', () => {
    const r = rec(1, [], []);
    expect(dreamDigest(r).wiki).toBe(DEFAULT_DIGEST_WIKI);
    expect(formatDigest(dreamDigest(r, 5, undefined, '.planning/w2/report.html'))).toContain('Report: .planning/w2/report.html');
    expect(dreamDigest(r, 5, undefined, '/home/someone/w/report.html').wiki).not.toContain('/home/');
  });

  it('links relative to cwd inside it and neutrally outside it', () => {
    expect(digestWikiLink('/repo/.planning/w2', '/repo')).toBe('.planning/w2/report.html');
    expect(digestWikiLink('/elsewhere/w2', '/repo')).toBe('report.html in the wiki directory');
  });
});

describe('dream CLI with a missing memory directory', () => {
  let root = '';
  afterEach(() => { vi.restoreAllMocks(); if (root) rmSync(root, { recursive: true, force: true }); root = ''; });

  function setup(): string {
    root = mkdtempSync(join(tmpdir(), 'dream-eval-cli-'));
    const out = join(root, 'wiki');
    mkdirSync(join(out, 'data'), { recursive: true });
    const r = rec(1, [note('a.md', 'barometer station feed', 'Weather station barometer readings')], [], [idea('i1', 'one')]);
    writeFileSync(join(out, 'data', 'dream-1.json'), JSON.stringify(r));
    return out;
  }

  it('dream eval reports the missing directory and exits non-zero', async () => {
    const out = setup();
    const logs: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((...a) => { logs.push(a.join(' ')); });
    const errs: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...a) => { errs.push(a.join(' ')); });
    const code = await dreamCommand(['eval', '--json', '--out', out, '--memory-dir', join(root, 'nonexistent')]);
    expect(code).not.toBe(0);
    expect(errs.join('\n')).toContain('memory directory not found');
    expect(logs.join('\n')).not.toContain('"rate"');
  });

  it('dream render keeps the eval placeholder', async () => {
    const out = setup();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const code = await dreamCommand(['render', '--out', out, '--memory-dir', join(root, 'nonexistent')]);
    expect(code).toBe(0);
    const html = readFileSync(join(out, 'eval.html'), 'utf8');
    expect(html).toContain('No eval yet');
    expect(html).not.toContain('Probe answerability');
  });

  it('dream digest links the wiki it read, never an absolute path', async () => {
    const out = setup();
    const logs: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((...a) => { logs.push(a.join(' ')); });
    // The memory directory is named, as in the tests above: the default is the real one under the home directory.
    expect(await dreamCommand(['digest', '--out', out, '--memory-dir', join(root, 'nonexistent')])).toBe(0);
    const text = logs.join('\n');
    expect(text).toContain('Report: report.html in the wiki directory');
    expect(text).not.toContain('.planning/dream-wiki');
    expect(text).not.toContain(root);
  });
});
