import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseMemoryDoc } from '../memory-docs.js';
import { runDreamSession } from '../session.js';
import { renderDreamWiki, ABOUT_STAGES } from '../wiki.js';
import { DREAM_PAPERS } from '../citations.js';
import { gatherProject } from '../gather.js';
import * as barrel from '../index.js';
import { parseDreamArgs, dreamCommand } from '../../cli/commands/dream.js';
import type { DreamSessionInput, DreamSessionRecord } from '../types.js';

// Specs come from the review findings: the CLI never writes under --dry-run,
// about.html describes every phase runDreamSession emits with the papers it
// cites, a paper's chapter mentions it, api/index.json lists only files the
// render wrote, generated notes are kept apart from hand-written ones, and the
// barrel exports the withheld-material scrub.

const NOW = Date.parse('2026-06-01T00:00:00Z');
const REPO = resolve(__dirname, '..', '..', '..');
const md = (name: string, description: string, type: string, body: string) =>
  '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';
const doc = (id: string, description: string, type: string, body: string) => parseMemoryDoc(id, md(id.replace(/\.md$/, ''), description, type, body), NOW - 86_400_000);
const DOCS = [
  doc('feedback_cache-flake.md', 'Cache flake breaks the gate', 'feedback', 'Gotcha: the cache flake fails the gate. Clear the cache and rerun.'),
  doc('reference_feed.md', 'Feed format', 'reference', 'The feed sends readings every minute as CSV rows.'),
];
const input = (over: Partial<DreamSessionInput> = {}): DreamSessionInput => ({
  dreamId: 'dream-c', now: NOW, lastDreamTs: 0, docs: DOCS, index: null, signals: [], sessionsSinceLast: 1, recentOutcomes: [], full: true, ...over,
});
const tmp = (fn: (root: string) => void | Promise<void>) => async () => {
  const root = mkdtempSync(join(tmpdir(), 'dream-complete-'));
  try { await fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
};
const listAll = (d: string): string[] => existsSync(d) ? readdirSync(d, { recursive: true }).map(String).sort() : [];

afterEach(() => { vi.restoreAllMocks(); });

describe('dream CLI: --dry-run never writes', () => {
  const quiet = () => { vi.spyOn(console, 'log').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {}); };

  it('dream render --dry-run writes nothing to the output directory', tmp(async (root) => {
    quiet();
    const out = join(root, 'wiki');
    const mem = join(root, 'mem');
    mkdirSync(mem);
    writeFileSync(join(mem, 'feedback_x.md'), md('feedback_x', 'A gotcha', 'feedback', 'Gotcha: x.'));
    const code = await dreamCommand(['render', '--dry-run', '--out', out, '--memory-dir', mem]);
    expect(code).not.toBe(0);
    expect(listAll(out)).toEqual([]);
    // Flag order does not matter.
    expect(await dreamCommand(['--dry-run', 'render', '--out', out, '--memory-dir', mem])).not.toBe(0);
    expect(listAll(out)).toEqual([]);
  }));

  it('dream rescrub --dry-run leaves data/*.json byte-identical', tmp(async (root) => {
    quiet();
    const out = join(root, 'wiki');
    const mem = join(root, 'mem');
    mkdirSync(mem);
    mkdirSync(join(out, 'data'), { recursive: true });
    writeFileSync(join(mem, 'MEMORY.md'), '# Memory\n- [Q](zz_quokka.md) — never surface\n');
    writeFileSync(join(mem, 'zz_quokka.md'), md('zz_quokka', 'Quokka notes', 'project', 'Quokka body.'));
    const rec = runDreamSession(input({ docs: [...DOCS, doc('zz_quokka.md', 'Quokka notes', 'project', 'Quokka body.')] }));
    const before = JSON.stringify(rec);
    expect(before).toContain('zz_quokka');
    writeFileSync(join(out, 'data', 'dream-c.json'), before);
    const code = await dreamCommand(['rescrub', '--dry-run', '--out', out, '--memory-dir', mem]);
    expect(code).not.toBe(0);
    expect(readFileSync(join(out, 'data', 'dream-c.json'), 'utf8')).toBe(before);
    expect(listAll(out)).toEqual(['data', join('data', 'dream-c.json')]);
  }));

  it('parseDreamArgs rejects flags a subcommand does not honour, and a second subcommand', () => {
    expect(parseDreamArgs(['render', '--dry-run']).error).toBeDefined();
    expect(parseDreamArgs(['--dry-run', 'rescrub']).error).toBeDefined();
    expect(parseDreamArgs(['render', '--full']).error).toBeDefined();
    expect(parseDreamArgs(['render', 'eval']).error).toBeDefined();
    expect(parseDreamArgs(['run', 'run']).error).toBeDefined();
    // Honoured or harmless combinations stay accepted.
    expect(parseDreamArgs(['--dry-run'])).toMatchObject({ subcommand: 'run', dryRun: true });
    expect(parseDreamArgs(['run', '--full', '--dry-run']).error).toBeUndefined();
    expect(parseDreamArgs(['eval', '--json']).error).toBeUndefined();
    expect(parseDreamArgs(['render']).error).toBeUndefined();
  });

  it('documents the run subcommand in --help', async () => {
    const lines: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((m: unknown) => { lines.push(String(m)); });
    expect(await dreamCommand(['--help'])).toBe(0);
    const help = lines.join('\n');
    expect(help).toMatch(/^\s+dream run\b/m);
    expect(help).not.toContain('Print the session record as JSON');
  });
});

describe('about.html describes every phase', () => {
  // From the finding: every phase, and the papers the conditional and authority phases cite.
  const PHASES = ['index-audit', 'authority', 'index-drift', 'verifier-census', 'replay', 'echo', 'provenance', 'perishability', 'rem', 'session-replay', 'thresholds', 'ledger', 'index-promotion', 'runtime-passes', 'survey', 'lucid'];
  const CONDITIONAL = ['index-drift', 'verifier-census', 'provenance', 'ledger', 'index-promotion', 'runtime-passes', 'survey'];
  // One audit line of a runtime dream pass (counts and reasons only), so the runtime-passes phase runs.
  const RUNTIME_PASS = {
    schema: 1 as const, passId: 'pass', now: NOW - 1000, fired: true, committed: true,
    counts: { bank: 4, region: 4, deferred: 0, merged: 2, droppedRoutine: 0, kept: 2, rules: 1, proposals: 0, refusedMerges: 0 },
    refusalReasons: {}, probe: { probes: 0, lost: 0, distortion: 0 }, facts: { checked: 1, refused: 0, missingByKind: {}, routineKept: 0 },
    ledger: [], undoAvailable: true,
  };
  const DRIFT_FACTS = { shaExists: () => null, shaOnDev: () => null, tags: new Set<string>(), tagSha: new Map<string, string>(), pathExists: () => false };
  const fullInput = (root: string) => input({ traceEvents: [], ledgerSignals: [], project: gatherProject(root, NOW), indexRaw: '', indexDriftFacts: DRIFT_FACTS, verifierFacts: {}, tracedDays: [], runtimePasses: [RUNTIME_PASS] });

  it('lists the gate and every phase, in emission order', () => {
    expect(ABOUT_STAGES[0]!.phase).toBeNull();
    expect(ABOUT_STAGES.slice(1).map((s) => s.phase)).toEqual(PHASES);
  });

  it('cites the papers the finding names for authority, provenance, ledger and echo', () => {
    const papers = (id: string) => [...ABOUT_STAGES.find((s) => s.phase === id)!.papers].sort();
    expect(papers('authority')).toEqual(['2605.28009', '2608.01679', '2610.20927']);
    expect(papers('provenance')).toEqual(['2611.02912', '2612.03740']);
    expect(papers('ledger')).toEqual(['2608.31057']);
    expect(papers('echo')).toEqual(['2607.26637', '2610.17763']);
  });

  it('marks the conditional phases as conditional', () => {
    for (const id of CONDITIONAL) expect(ABOUT_STAGES.find((s) => s.phase === id)!.when).toMatch(/only when/i);
  });

  it('matches the phases and papers a session actually emits', tmp((root) => {
    mkdirSync(join(root, 'src', 'thing'), { recursive: true });
    writeFileSync(join(root, 'src', 'thing', 'x.ts'), 'export const x = 1;\n');
    const r = runDreamSession(fullInput(root));
    const emitted = r.phases.map((p) => p.id);
    expect(emitted).toEqual(PHASES);
    for (const ph of r.phases) {
      const st = ABOUT_STAGES.find((s) => s.phase === ph.id);
      expect(st, ph.id).toBeDefined();
      expect([...st!.papers].sort(), ph.id).toEqual(ph.papers.map((p) => p.arxiv).sort());
    }
    const about = renderDreamWiki([r]).get('about.html')!;
    for (const id of PHASES) expect(about).toContain('id="stage-' + id + '"');
  }));

  it('skips each conditional phase when its input is missing', () => {
    const r = runDreamSession(input());
    const emitted = r.phases.map((p) => p.id);
    expect(emitted).toEqual(PHASES.filter((id) => !CONDITIONAL.includes(id)));
    // The raw index alone, without traces or drift facts, adds neither index phase.
    expect(runDreamSession(input({ indexRaw: '' })).phases.map((p) => p.id)).toEqual(emitted);
  });

  it('names an experiment note as evidence for each new phase', () => {
    for (const id of ['index-drift', 'verifier-census', 'thresholds', 'index-promotion']) {
      const ev = ABOUT_STAGES.find((s) => s.phase === id)!.evidence ?? [];
      expect(ev.length, id).toBeGreaterThan(0);
      for (const e of ev) expect(e).toMatch(/^notes\/experiment-[a-z0-9-]+\.md$/);
    }
  });

  it('the Run it block covers eval, history, rescrub then render, and the gateway dream tools', () => {
    const about = renderDreamWiki([]).get('about.html')!;
    for (const s of ['dream eval', 'dream history', 'dream rescrub', 'gateway --dream', '--dream-memory-dir']) expect(about).toContain(s);
    expect(about.indexOf('dream rescrub')).toBeLessThan(about.lastIndexOf('dream render'));
  });
});

describe('DREAM_PAPERS chapters', () => {
  it('every paper id occurs in the chapter it names', () => {
    for (const p of DREAM_PAPERS) {
      const path = p.chapter.includes('/') ? join(REPO, p.chapter) : join(REPO, 'docs', 'research', 'memory-systems-2025-2026', p.chapter);
      expect(existsSync(path), p.arxiv + ' -> ' + p.chapter).toBe(true);
      expect(readFileSync(path, 'utf8').includes(p.arxiv), p.arxiv + ' -> ' + p.chapter).toBe(true);
    }
  });
});

describe('api/index.json names exactly the files written', () => {
  const check = (files: Map<string, string>) => {
    const idx = JSON.parse(files.get('api/index.json')!);
    for (const [k, v] of Object.entries(idx.files as Record<string, unknown>)) {
      const paths = Array.isArray(v) ? v : v === null ? [] : [v];
      for (const p of paths) expect(files.has(String(p)), k + ': ' + p).toBe(true);
    }
    for (const key of ['latest', 'ideas', 'memories', 'project']) {
      const path = 'api/' + key + '.json';
      expect(idx.files[key], key).toBe(files.has(path) ? path : null);
    }
    expect(idx.files.graph).toBe('api/graph.js');
    expect(idx.files.search).toBe('api/search.js');
    return idx;
  };

  it('with no records', () => {
    const idx = check(renderDreamWiki([]));
    expect(idx.files.latest).toBeNull();
    expect(idx.files.project).toBeNull();
  });

  it('with a record that has no survey', () => {
    const files = renderDreamWiki([runDreamSession(input())]);
    const idx = check(files);
    expect(idx.files.latest).toBe('api/latest.json');
    expect(idx.files.project).toBeNull();
  });

  it('with a surveyed record', tmp((root) => {
    mkdirSync(join(root, 'src', 'thing'), { recursive: true });
    writeFileSync(join(root, 'src', 'thing', 'x.ts'), 'export const x = 1;\n');
    const r: DreamSessionRecord = runDreamSession(input({ project: gatherProject(root, NOW) }));
    expect(r.project).toBeDefined();
    const idx = check(renderDreamWiki([r]));
    expect(idx.files.project).toBe('api/project.json');
  }));
});

describe('generated notes are kept apart from hand-written ones', () => {
  it('notes/index.html and api/index.json separate them', () => {
    const files = renderDreamWiki([runDreamSession(input())], { notes: [
      { slug: 'mine', markdown: '# My page\n\nText.\n' },
      { slug: 'brainstorm', markdown: '# Brainstorm (generated)\n\nText.\n', generated: true },
    ] });
    const html = files.get('notes/index.html')!;
    const handAt = html.indexOf('Hand-written');
    const genAt = html.indexOf('Generated');
    expect(handAt).toBeGreaterThanOrEqual(0);
    expect(genAt).toBeGreaterThan(handAt);
    expect(html.indexOf('mine.html')).toBeLessThan(genAt);
    expect(html.indexOf('brainstorm.html')).toBeGreaterThan(genAt);
    const idx = JSON.parse(files.get('api/index.json')!);
    expect(idx.files.notes).toEqual(['notes/mine.html']);
    expect(idx.files.generatedNotes).toEqual(['notes/brainstorm.html']);
  });
});

describe('dream barrel', () => {
  it('exports the withheld-material scrub and the memory-docs helpers', () => {
    for (const k of ['scrubDreamRecord', 'scrubDecisionsWithheld', 'filterWithheldLines', 'withheldMatcher', 'withheldNamesIn', 'bodyWithheld', 'EXPLICIT_LINE_MARKER', 'withheldIdsOf']) {
      expect((barrel as Record<string, unknown>)[k], k).toBeDefined();
    }
  });
});

describe('conditional-phase gating and argument wiring (review findings)', () => {
  const ids = (r: DreamSessionRecord) => r.phases.map((p) => p.id);
  const ph = (r: DreamSessionRecord, id: string) => r.phases.find((p) => p.id === id)!;
  const DRIFT = { shaExists: () => null, shaOnDev: () => null, tags: new Set<string>(), tagSha: new Map<string, string>(), pathExists: () => false };
  const read = (sessionId: string, memoryFile: string) => ({ sessionId, t: NOW - 3_600_000, tool: 'Read' as const, memoryFile });

  it('index-promotion needs both traces and the raw index', () => {
    expect(ids(runDreamSession(input({ traceEvents: [] })))).not.toContain('index-promotion');
    expect(ids(runDreamSession(input({ traceEvents: [], indexRaw: '' })))).toContain('index-promotion');
  });

  it('index-drift needs both drift facts and the raw index', () => {
    expect(ids(runDreamSession(input({ indexDriftFacts: DRIFT })))).not.toContain('index-drift');
    expect(ids(runDreamSession(input({ indexDriftFacts: DRIFT, indexRaw: '' })))).toContain('index-drift');
  });

  it('index-promotion uses the gathered traced days as its coverage source when given', () => {
    const withDays = runDreamSession(input({ traceEvents: [], indexRaw: '', tracedDays: ['2026-05-31'] }));
    expect(ph(withDays, 'index-promotion').stats['coverage source']).toBe('trace files');
    const without = runDreamSession(input({ traceEvents: [], indexRaw: '' }));
    expect(ph(without, 'index-promotion').stats['coverage source']).toBe('memory events');
  });

  it('reads by the live dream session do not count toward promotion', () => {
    // Promotion needs two distinct counted sessions; 'current' is the dream's own session.
    const live = runDreamSession(input({ indexRaw: '', traceEvents: [read('current', 'reference_feed.md'), read('s1', 'reference_feed.md')] }));
    expect(ph(live, 'index-promotion').stats['promotion candidates']).toBe(0);
    expect(ph(live, 'index-promotion').stats['ignored sessions']).toBe(1);
    const two = runDreamSession(input({ indexRaw: '', traceEvents: [read('s2', 'reference_feed.md'), read('s1', 'reference_feed.md')] }));
    expect(ph(two, 'index-promotion').stats['promotion candidates']).toBe(1);
  });

  it('passes the configured echo and cluster thresholds to the thresholds phase', () => {
    const r = runDreamSession(input(), { echoThreshold: 0.5, clusterThreshold: 0.2 });
    const titles = ph(r, 'thresholds').findings.map((f) => f.title);
    expect(titles.some((t) => t.startsWith('echoThreshold 0.5 '))).toBe(true);
    expect(titles.some((t) => t.startsWith('clusterThreshold 0.2 '))).toBe(true);
    expect(ph(r, 'thresholds').stats['rule candidates @0.21']).toBeDefined();
  });

  it('passes the replay window (lastDreamTs, full) to the thresholds phase', () => {
    // An old and a new failure pair; an incremental dream after the old pair clusters only the new one.
    const fb = (id: string, desc: string, body: string, ageDays: number) => parseMemoryDoc(id, md(id.replace(/\.md$/, ''), desc, 'feedback', body), NOW - ageDays * 86_400_000);
    const docs = [
      fb('feedback_old-a.md', 'Gotcha vitest flake windows', 'Gotcha vitest flake windows rename eperm retry.', 10),
      fb('feedback_old-b.md', 'Gotcha vitest flake windows', 'Gotcha vitest flake windows rename eperm rerun.', 10),
      fb('feedback_new-a.md', 'Footgun clobber install claude', 'Footgun clobber install claude settings force.', 1),
      fb('feedback_new-b.md', 'Footgun clobber install claude', 'Footgun clobber install claude settings overwrite.', 1),
    ];
    const inc = runDreamSession(input({ docs, full: false, lastDreamTs: NOW - 5 * 86_400_000 }));
    const full = runDreamSession(input({ docs, full: true }));
    expect(ph(inc, 'replay').stats['rule candidates']).toBe(1);
    expect(ph(full, 'replay').stats['rule candidates']).toBe(2);
    expect(ph(inc, 'thresholds').stats['rule candidates @0.12']).toBe(1);
    expect(ph(full, 'thresholds').stats['rule candidates @0.12']).toBe(2);
  });

  it('withholds a memory flagged on an index line that names it by a sub-path, and the reverse', () => {
    const secret = doc('zz_quokka.md', 'Quokka notes', 'project', 'Quokka body.');
    const index = (file: string) => ({ entries: [{ title: 'Q', file, line: 2, flagged: true }], lineCount: 2, bytes: 40 });
    const a = runDreamSession(input({ docs: [...DOCS, secret], index: index('sub/zz_quokka.md') }));
    expect(a.counts.withheld).toBe(1);
    expect(a.memories.map((m) => m.id)).not.toContain('zz_quokka.md');
    const subDoc = doc('sub/zz_quokka.md', 'Quokka notes', 'project', 'Quokka body.');
    const b = runDreamSession(input({ docs: [...DOCS, subDoc], index: index('zz_quokka.md') }));
    expect(b.counts.withheld).toBe(1);
    expect(b.memories.map((m) => m.id)).not.toContain('sub/zz_quokka.md');
  });
});
