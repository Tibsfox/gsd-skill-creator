import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, normalize } from 'node:path';
import {
  parseMemoryDoc,
  parseMemoryIndex,
  parseSessionStream,
  sessionOutcome,
  safeLocator,
} from '../memory-docs.js';
import { runDreamSession, perishabilityFor } from '../session.js';
import { renderDreamWiki, esc, memorySlug, capPerArea } from '../wiki.js';
import { gatherRecords, gatherProject, gatherCodeNotes, areaOf } from '../gather.js';
import { surveyProject, isUnwired, type AreaStat, type ProjectInput } from '../survey.js';
import { scriptJson, creativePrompts, constellationData, STUDIO_PIECES } from '../studio.js';
import { runDream, dreamIdFor } from '../run.js';
import { parseDreamArgs } from '../../cli/commands/dream.js';
import type { DreamSessionInput, MemoryDoc } from '../types.js';

const DAY = 86_400_000;
const NOW = Date.parse('2026-06-01T00:00:00Z');

function md(name: string, description: string, type: string, body: string): string {
  return '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';
}

function doc(id: string, description: string, type: string, body: string, ageDays = 1): MemoryDoc {
  return parseMemoryDoc(id, md(id.replace(/\.md$/, ''), description, type, body), NOW - ageDays * DAY);
}

const FIXTURE: MemoryDoc[] = [
  doc('feedback_lint-cache-flake.md', 'Lint cache flake breaks the gate under load', 'feedback',
    'Gotcha: the lint cache flake fails the gate when the runner is under load. Clear the lint cache and rerun the gate.'),
  doc('feedback_lint-cache-stale.md', 'Stale lint cache fails the gate after rebase', 'feedback',
    'Gotcha: a stale lint cache fails the gate after a rebase. Clear the lint cache before the gate runs.'),
  doc('feedback_lint-cache-rerun.md', 'Lint cache bug needs a gate rerun', 'feedback',
    'The lint cache bug fails the gate; clear the lint cache and rerun.'),
  doc('reference_weather-station.md', 'Weather station feed format', 'reference',
    'The weather station feed sends barometer readings every minute as CSV rows with a station key.'),
  doc('project_garden-sensors.md', 'Garden sensors project uses barometer rows', 'project',
    'The garden sensors project logs barometer readings and soil moisture with a station key per bed.', 40),
  doc('project_release-alpha.md', 'Release alpha shipped with the parser', 'project',
    'Release alpha shipped the parser, the cli and the docs site; tag alpha-1 on the main line.', 3),
  doc('project_release-beta.md', 'Release beta shipped with the parser', 'project',
    'Release beta shipped the parser, the cli and the docs site; tag beta-1 on the main line.', 2),
  doc('user_private-origins.md', 'PRIVATE origins, never surface', 'user', 'Sensitive personal history that must not appear.'),
  doc('reference_db-credentials.md', 'Database credentials location', 'reference', 'The password lives in a local env file.'),
];

const INDEX = parseMemoryIndex([
  '# Memory',
  '- [Lint flake](feedback_lint-cache-flake.md) — clear and rerun',
  '- [Weather](reference_weather-station.md) — feed format',
  '- [Gone](feedback_deleted.md) — this file no longer exists',
  '',
].join('\n'));

function input(over: Partial<DreamSessionInput> = {}): DreamSessionInput {
  return {
    dreamId: 'dream-test', now: NOW, lastDreamTs: 0, docs: FIXTURE, index: INDEX,
    signals: [
      { sessionId: 's1', t: NOW - 2 * DAY, kind: 'gap', label: 'quantum widget calibration missing from the toolkit' },
      { sessionId: 's2', t: NOW - DAY, kind: 'gap', label: 'quantum widget calibration missing again' },
      { sessionId: 's1', t: NOW - 2 * DAY, kind: 'friction', label: 'Read→Edit cascade ×4 on same file', file: 'src/a.ts' },
      { sessionId: 's2', t: NOW - DAY, kind: 'friction', label: 'Read→Edit cascade ×9 on same file', file: 'src/a.ts' },
      { sessionId: 's3', t: NOW - DAY / 2, kind: 'friction', label: 'Read→Edit cascade ×2 on same file', file: 'src/a.ts' },
    ],
    sessionsSinceLast: 3, recentOutcomes: ['failure', 'neutral', 'success'], full: true,
    ...over,
  };
}

describe('memory-docs parsers', () => {
  it('reads nested metadata type, links and missing fields', () => {
    const d = parseMemoryDoc('x.md', '---\nname: x\nmetadata:\n  type: Feedback\n  modified: 2026-01-02T00:00:00Z\n---\nSee [[other-note]] and [[other-note]] and [[third|alias]].', 5);
    expect(d.type).toBe('feedback');
    expect(d.modifiedMs).toBe(Date.parse('2026-01-02T00:00:00Z'));
    expect(d.links).toEqual(['other-note', 'third']);
    expect(d.missingFields).toEqual(['description']);
  });
  it('falls back to mtime and marks never-surface and credential memories withheld', () => {
    const plain = parseMemoryDoc('a.md', 'no frontmatter', 42);
    expect(plain.modifiedMs).toBe(42);
    expect(plain.missingFields).toEqual(['name', 'description', 'type']);
    expect(FIXTURE.find((d) => d.id === 'user_private-origins.md')?.withheld).toBe(true);
    expect(FIXTURE.find((d) => d.id === 'reference_db-credentials.md')?.withheld).toBe(true);
    expect(FIXTURE.find((d) => d.id === 'reference_weather-station.md')?.withheld).toBe(false);
  });
  it('parses index links with line numbers, skipping URLs', () => {
    const idx = parseMemoryIndex('- [a](a.md)\n- [web](https://x.test/b.md)\n- [c](./c.md)\n');
    expect(idx.entries).toEqual([{ title: 'a', file: 'a.md', line: 1, flagged: false }, { title: 'c', file: 'c.md', line: 3, flagged: false }]);
    expect(idx.lineCount).toBe(3);
  });
  it('keeps only signal kinds and never keeps an absolute path', () => {
    const raw = [
      JSON.stringify({ t: '2026-05-01T00:00:00Z', kind: 'friction', label: 'Write without prior Read', payload: { file: '/repo/root/src/x.ts' } }),
      JSON.stringify({ t: '2026-05-01T00:00:00Z', kind: 'friction', label: 'other', payload: { file: '/elsewhere/home/notes.md' } }),
      JSON.stringify({ t: '2026-05-01T00:00:00Z', kind: 'tool-use', label: 'ignored' }),
      'not json',
      JSON.stringify({ t: 'bad', kind: 'gap', label: 'no time' }),
    ].join('\n');
    const sig = parseSessionStream('s', raw, '/repo/root');
    expect(sig.map((s) => s.file)).toEqual(['src/x.ts', 'notes.md']);
    expect(safeLocator('C:/Users/u/file.txt')).toBe('file.txt');
  });
  it('derives a heuristic session outcome', () => {
    const mk = (kind: 'gap' | 'win' | 'friction') => ({ sessionId: 's', t: 1, kind, label: 'x' });
    expect(sessionOutcome([mk('gap'), mk('gap'), mk('win')])).toBe('failure');
    expect(sessionOutcome([mk('win'), mk('friction')])).toBe('success');
    expect(sessionOutcome([mk('friction')])).toBe('neutral');
  });
});

describe('runDreamSession', () => {
  it('is deterministic and does not mutate its input', () => {
    const inp = input();
    const before = JSON.stringify(inp);
    const a = runDreamSession(inp);
    const b = runDreamSession(input());
    expect(JSON.stringify(inp)).toBe(before);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
  it('never surfaces a withheld memory anywhere in the record', () => {
    const json = JSON.stringify(runDreamSession(input()));
    expect(json).not.toContain('private-origins');
    expect(json).not.toContain('db-credentials');
    expect(json).not.toContain('Sensitive personal history');
  });
  it('withholds a memory flagged only on its index line, and friction on withheld files', () => {
    const index = parseMemoryIndex('- [Garden](project_garden-sensors.md) — never surface\n');
    const signals = [1, 2, 3].map((n) => ({ sessionId: 's' + n, t: NOW - n * 1000, kind: 'friction' as const, label: 'Write without prior Read', file: 'mem/reference_db-credentials.md' }));
    const r = runDreamSession(input({ index, signals }));
    const json = JSON.stringify(r);
    expect(json).not.toContain('garden-sensors');
    expect(json).not.toContain('db-credentials');
    expect(r.counts.withheld).toBe(3);
  });
  it('drops links to withheld memories and scrubs home paths', () => {
    const extra = [...FIXTURE, doc('reference_hooks.md', 'Hook at /home/someone/.claude/hooks/x.sh', 'reference', 'See [[reference_db-credentials]] and [[reference_weather-station.md]].')];
    const r = runDreamSession(input({ docs: extra }));
    const note = r.memories.find((m) => m.id === 'reference_hooks.md')!;
    expect(note.description).toBe('Hook at ~/.claude/hooks/x.sh');
    expect(note.links).toEqual(['reference_weather-station.md']);
    const audit = r.phases.find((p) => p.id === 'index-audit')!;
    expect(audit.findings.some((f) => f.title.includes('weather-station'))).toBe(false);
  });
  it('reports dangling index lines and unindexed memories', () => {
    const r = runDreamSession(input());
    const audit = r.phases.find((p) => p.id === 'index-audit')!;
    expect(audit.findings.some((f) => f.severity === 'attention' && f.evidence.includes('MEMORY.md:4'))).toBe(true);
    const orphans = audit.findings.find((f) => f.title.includes('not in the index'))!;
    expect(orphans.memoryIds).toContain('project_garden-sensors.md');
    expect(orphans.memoryIds).not.toContain('feedback_lint-cache-flake.md');
  });
  it('clusters failure-bearing feedback into a pending rule candidate', () => {
    const r = runDreamSession(input());
    const replay = r.phases.find((p) => p.id === 'replay')!;
    const rule = replay.findings.find((f) => f.title.startsWith('Failure cluster'));
    expect(rule).toBeDefined();
    expect(rule!.memoryIds.length).toBeGreaterThanOrEqual(2);
    expect(rule!.memoryIds.every((id) => id.startsWith('feedback_lint-cache'))).toBe(true);
    expect(rule!.action).toMatch(/lesson-admission-gate/);
  });
  it('groups near-duplicates into an echo family', () => {
    const r = runDreamSession(input());
    const echo = r.phases.find((p) => p.id === 'echo')!;
    expect(echo.findings.some((f) => f.memoryIds.includes('project_release-alpha.md') && f.memoryIds.includes('project_release-beta.md'))).toBe(true);
  });
  it('maps perishability from memory type', () => {
    expect(perishabilityFor({ type: 'user', name: 'x', description: 'today' }).label).toBe('factual');
    expect(perishabilityFor({ type: 'feedback', name: 'x', description: '' }).label).toBe('factual');
    expect(perishabilityFor({ type: 'project', name: 'x', description: 'ticket for the meeting' }).label).toBe('task_specific');
  });
  it('proposes only cross-domain bridges', () => {
    const r = runDreamSession(input());
    const rem = r.phases.find((p) => p.id === 'rem')!;
    expect(rem.findings.length).toBeGreaterThan(0);
    for (const f of rem.findings) {
      const [a, b] = f.memoryIds.map((id) => FIXTURE.find((d) => d.id === id)!.type);
      expect(a).not.toBe(b);
    }
  });
  it('flags a recurring uncaptured theme and a friction hotspot', () => {
    const r = runDreamSession(input());
    const sr = r.phases.find((p) => p.id === 'session-replay')!;
    const theme = sr.findings.find((f) => f.title.startsWith('Uncaptured'));
    expect(theme?.severity).toBe('attention');
    expect(theme?.evidence.length).toBe(2);
    const hot = sr.findings.find((f) => f.title.startsWith('Friction hotspot'));
    expect(hot?.title).toContain('src/a.ts');
    expect(hot?.title).toContain('×N');
  });
  it('replays only signals after the last dream on an incremental pass', () => {
    const r = runDreamSession(input({ full: false, lastDreamTs: NOW - DAY * 1.5 }));
    const sr = r.phases.find((p) => p.id === 'session-replay')!;
    expect(sr.stats.signals).toBe(3);
  });
});

function collectLinks(files: Map<string, string>): { from: string; href: string }[] {
  const out: { from: string; href: string }[] = [];
  for (const [path, content] of files) {
    if (!path.endsWith('.html')) continue;
    for (const m of content.matchAll(/(?:href|src)="([^"]+)"/g)) out.push({ from: path, href: m[1] });
  }
  return out;
}

describe('renderDreamWiki', () => {
  it('escapes HTML', () => {
    expect(esc('<script>&"\'')).toBe('&lt;script&gt;&amp;&quot;&#39;');
    const evil = [...FIXTURE, doc('reference_evil.md', '<script>alert(1)</script>', 'reference', 'body')];
    const files = renderDreamWiki([runDreamSession(input({ docs: evil }))]);
    for (const [k, content] of files) if (k.endsWith('.html')) expect(content).not.toContain('<script>alert(1)');
  });
  it('resolves every relative link and has no page for withheld memories', () => {
    const r1 = runDreamSession(input({ dreamId: 'dream-a', now: NOW - DAY }));
    const r2 = runDreamSession(input({ dreamId: 'dream-b' }));
    const files = renderDreamWiki([r1, r2]);
    expect(files.has('sessions/dream-a.html') && files.has('sessions/dream-b.html')).toBe(true);
    expect(files.has('memories/' + memorySlug('user_private-origins.md') + '.html')).toBe(false);
    const broken: string[] = [];
    for (const { from, href } of collectLinks(files)) {
      if (/^https:\/\/arxiv\.org\/abs\//.test(href)) continue;
      const [pathPart, anchor] = href.split('#');
      if (pathPart === '') {
        if (!files.get(from)!.includes('id="' + anchor + '"')) broken.push(from + ' -> ' + href);
        continue;
      }
      const resolved = normalize(join(dirname(from), pathPart)).replace(/\\/g, '/');
      if (anchor && files.has(resolved) && !files.get(resolved)!.includes('id="' + anchor + '"')) broken.push(from + ' -> ' + href);
      expect(href).not.toMatch(/^(https?:)?\/\//);
      const target = normalize(join(dirname(from), href.split('#')[0])).replace(/\\/g, '/');
      if (!files.has(target)) broken.push(from + ' -> ' + href);
    }
    expect(broken).toEqual([]);
  });
  it('renders an empty wiki without sessions', () => {
    expect(renderDreamWiki([]).get('index.html')).toContain('No dream sessions yet');
  });
});

describe('runDream (IO)', () => {
  function tree(dir: string): Record<string, string> {
    const out: Record<string, string> = {};
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) Object.assign(out, Object.fromEntries(Object.entries(tree(p)).map(([k, v]) => [f + '/' + k, v])));
      else out[f] = readFileSync(p, 'utf8');
    }
    return out;
  }

  it('writes only under the output directory and keeps earlier dreams', () => {
    const root = mkdtempSync(join(tmpdir(), 'dream-'));
    try {
      const mem = join(root, 'memory');
      const sessions = join(root, 'sessions');
      const out = join(root, 'wiki');
      mkdirSync(mem); mkdirSync(sessions);
      writeFileSync(join(mem, 'MEMORY.md'), '- [A](feedback_a.md) — a\n');
      writeFileSync(join(mem, 'feedback_a.md'), md('feedback_a', 'A gotcha about widgets', 'feedback', 'Gotcha: widgets fail when cold.'));
      writeFileSync(join(mem, 'project_b.md'), md('project_b', 'Project B notes', 'project', 'Project B ships widgets.'));
      writeFileSync(join(sessions, '2026-05-30-10-00-00-x.jsonl'), JSON.stringify({ t: '2026-05-30T10:00:00Z', kind: 'gap', label: 'widget docs missing' }) + '\n');
      const memBefore = tree(mem);
      const sesBefore = tree(sessions);
      const first = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW });
      const second = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + DAY });
      expect(tree(mem)).toEqual(memBefore);
      expect(tree(sessions)).toEqual(sesBefore);
      expect(second.previousSessions).toBe(1);
      expect(second.record.lastDreamTs).toBe(NOW);
      expect(second.record.counts.sessionsSinceLast).toBe(0);
      const files = Object.keys(tree(out));
      expect(files).toContain('data/' + dreamIdFor(NOW) + '.json');
      expect(files).toContain('sessions/' + first.record.dreamId + '.html');
      expect(files).toContain('sessions/' + second.record.dreamId + '.html');
      expect(files).toContain('memories/feedback_a.html');
      // A removed record's session page is pruned on the next write; notes survive.
      mkdirSync(join(out, 'notes'), { recursive: true });
      writeFileSync(join(out, 'notes', 'keep.md'), '# Keep me\n');
      rmSync(join(out, 'data', dreamIdFor(NOW) + '.json'));
      runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: NOW + 2 * DAY });
      const after = Object.keys(tree(out));
      expect(after).not.toContain('sessions/' + first.record.dreamId + '.html');
      expect(after).toContain('notes/keep.md');
      expect(after).toContain('notes/keep.html');
      const dry = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: join(root, 'dry'), now: NOW, dryRun: true });
      expect(dry.filesWritten).toBe(0);
      expect(() => statSync(join(root, 'dry'))).toThrow();
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('parseDreamArgs', () => {
  it('parses flags and subcommands', () => {
    expect(parseDreamArgs(['--full', '--out=x', '--memory-dir', 'm', '--json'])).toMatchObject({ subcommand: 'run', full: true, out: 'x', memoryDir: 'm', json: true });
    expect(parseDreamArgs(['render']).subcommand).toBe('render');
    expect(parseDreamArgs(['--bogus']).error).toMatch(/unknown/);
    expect(parseDreamArgs(['--out']).error).toBeDefined();
    expect(parseDreamArgs(['digest', '--limit', '3'])).toMatchObject({ subcommand: 'digest', limit: 3 });
    expect(parseDreamArgs(['digest', '--limit', '0']).error).toBeDefined();
  });
});

import { seedsFromMarkdown, seedsFromPicks, seedsFromIndex, runIdeation, ideaId, type IdeaSeed } from '../ideation.js';
import { renderMarkdown } from '../wiki.js';
import { dreamDigest, formatDigest } from '../digest.js';
import { ideaHistory } from '../run.js';

describe('ideation parsers', () => {
  it('harvests items under open-work headings only, skipping resolved, fenced and withheld items', () => {
    const raw = [
      '# Title', '## Background', '- Not an idea because it sits under background text', '## Open questions',
      '- **Does the widget cache survive restarts?** Nobody measured it across versions.',
      '- [x] Already handled checkbox item that is long enough',
      '- ~~Struck out item that was closed long ago~~',
      '- Fixed in v2 by the rewrite, DONE and shipped',
      '```', '- inside a fence should be ignored entirely', '```',
      '- The password rotation question stays private to the operator',
      '### Sub heading inside keeps the section', '- Can the widget cache be shared between agents safely?',
      '## Results', '- Back outside the section, ignore this line please',
    ].join('\n');
    const s = seedsFromMarkdown('docs/research/x.md', raw, 5, 'open-question');
    expect(s.map((x) => x.text)).toEqual([
      'Does the widget cache survive restarts? Nobody measured it across versions.',
      'Can the widget cache be shared between agents safely?',
    ]);
    expect(s[0]).toMatchObject({ kind: 'open-question', source: 'docs/research/x.md', line: 5, ts: 5 });
  });
  it('harvests study and deferred picks with their arXiv id', () => {
    const raw = [
      '| arXiv | Title | Submitted | Area | Outcome |', '|---|---|---|---|---|',
      '| 2601.00001 | A Study of Widget Caches in Agents | 2026-01-01 | memory | study |',
      '| 2601.00002 | Built Thing Paper Title Here | 2026-01-01 | memory | tool: src/x.ts |',
      '| 3 | [2601.00003](https://arxiv.org/abs/2601.00003) | cs.MA | Weakest Agent Safety Break | skill-input | skill `relay` (deferred by the operator) |',
    ].join('\n');
    const s = seedsFromPicks('.planning/p/PICKS.md', raw, 1);
    expect(s.map((x) => x.arxiv)).toEqual(['2601.00001', '2601.00003']);
    expect(s[0].text).toContain('A Study of Widget Caches in Agents');
  });
  it('takes open threads from index lines but not flagged ones', () => {
    const raw = '- [A](a.md) — top-up Dec 8-31 pending for the campaign\n- [B](b.md) — pending item that is private\n- [C](c.md) — substitute the next candidate at once\n- [D](d.md) — **NEXT NASA = v1.49.1138** clone the previous one\n';
    const s = seedsFromIndex(raw, parseMemoryIndex(raw), 9);
    expect(s.map((x) => x.line)).toEqual([1, 4]);
  });
});

describe('runIdeation', () => {
  const NOW2 = Date.parse('2026-06-01T00:00:00Z');
  const seeds: IdeaSeed[] = [
    { kind: 'open-question', source: 'docs/research/a.md', line: 3, text: 'How should widget cache eviction interact with retraction sweeps?', ts: NOW2 - 5 * DAY },
    { kind: 'followup', source: '.planning/b.md', line: 9, text: 'Measure widget cache eviction against retraction sweeps in production', ts: NOW2 - DAY },
    { kind: 'followup', source: '.planning/old.md', line: 2, text: 'Rename the gizmo build target before the spring demo', ts: NOW2 - 200 * DAY },
    { kind: 'paper', source: '.planning/p/PICKS.md', line: 4, text: 'Retraction sweeps for widget caches (study)', ts: NOW2, arxiv: '2601.00009' },
    { kind: 'open-question', source: 'docs/research/c.md', line: 7, text: 'Can holographic quasar telemetry be compressed losslessly?', ts: NOW2 },
  ];
  const base = { dreamId: 'd1', now: NOW2, seeds, srcTerms: new Set(['holographic', 'quasar', 'telemetry']), recentMemoryTexts: ['widget cache notes'], decisions: {}, history: new Map() };

  it('groups similar seeds, archives stale follow-ups and finds a paper bridge', () => {
    const r = runIdeation(base);
    const widget = r.ideas.find((i) => i.seeds.some((s) => s.source === 'docs/research/a.md'))!;
    expect(widget.support).toBe(2);
    expect(widget.kinds).toEqual(['followup', 'open-question']);
    expect(widget.bridge?.arxiv).toBe('2601.00009');
    expect(widget.momentum).toBeGreaterThan(0);
    expect(r.ideas.some((i) => i.title.includes('gizmo'))).toBe(false);
    expect(r.archived).toBe(1);
    const quasar = r.ideas.find((i) => i.title.includes('quasar'))!;
    expect(quasar.builtOverlap).toBeGreaterThanOrEqual(0.6);
    expect(r.ideas[0].id).toBe(widget.id);
    expect(JSON.stringify(runIdeation(base))).toBe(JSON.stringify(r));
  });
  it('applies operator decisions and history', () => {
    const id = ideaId('docs/research/c.md', 'Can holographic quasar telemetry be compressed losslessly?');
    const old = ideaId('.planning/old.md', 'Rename the gizmo build target before the spring demo');
    const r = runIdeation({ ...base, decisions: { [id]: { status: 'dismissed', note: 'out of scope' }, [old]: { status: 'accepted' } }, history: new Map([[id, { firstSeen: 'd0', timesSeen: 2 }]]) });
    const q = r.ideas.find((i) => i.id === id)!;
    expect(q).toMatchObject({ status: 'dismissed', note: 'out of scope', firstSeen: 'd0', timesSeen: 3 });
    expect(r.ideas.find((i) => i.id === old)?.status).toBe('accepted');
  });
});

describe('lucid phase, report, notes, export and digest', () => {
  const seeds: IdeaSeed[] = [
    { kind: 'open-question', source: 'docs/research/a.md', line: 3, text: 'How should widget cache eviction interact with retraction sweeps?', ts: NOW },
    { kind: 'paper', source: '.planning/p/PICKS.md', line: 4, text: 'Retraction sweeps for widget caches (study)', ts: NOW, arxiv: '2601.00009' },
  ];
  it('adds a lucid phase with memory-gap seeds and keeps withheld text out of the export', () => {
    const r = runDreamSession(input({ seeds, srcTerms: new Set() }));
    expect(r.phases.map((p) => p.id)).toContain('lucid');
    expect(r.ideas!.some((i) => i.kinds.includes('memory-gap'))).toBe(true);
    const files = renderDreamWiki([r], { notes: [{ slug: 'assessment', markdown: '# Where next\n\n- Try **this** <b>x</b>\n- [bad](javascript:alert(1))' }], repoRel: '../..' });
    for (const k of ['report.html', 'ideas.html', 'notes/index.html', 'notes/assessment.html', 'api/index.json', 'api/latest.json', 'api/ideas.json', 'api/memories.json']) expect(files.has(k)).toBe(true);
    for (const [k, v] of files) if (k.startsWith('api/')) { expect(v).not.toContain('private-origins'); expect(v).not.toContain('Sensitive personal history'); }
    expect(files.get('report.html')).toContain('Where to go next');
    expect(files.get('report.html')).toContain('Assessment');
    expect(files.get('ideas.html')).toContain('href="../../docs/research/a.md"');
    expect(files.get('notes/assessment.html')).not.toContain('javascript:');
    expect(files.get('notes/assessment.html')).toContain('&lt;b&gt;x&lt;/b&gt;');
  });
  it('still renders records written before the lucid phase existed', () => {
    const r = runDreamSession(input());
    const old = JSON.parse(JSON.stringify(r));
    delete old.ideas;
    old.phases = old.phases.filter((p: { id: string }) => p.id !== 'lucid');
    const files = renderDreamWiki([old]);
    expect(files.get('ideas.html')).toContain('No ideas yet');
    expect(files.get('report.html')).toContain('Where to go next');
  });
  it('overlays operator decisions at render time', () => {
    const r = runDreamSession(input({ seeds, srcTerms: new Set() }));
    const target = r.ideas![0];
    const files = renderDreamWiki([r], { decisions: { [target.id]: { status: 'done', note: 'verified' } } });
    const html = files.get('ideas.html')!;
    expect(html.indexOf('<h2>Closed</h2>')).toBeGreaterThan(-1);
    expect(html.slice(html.indexOf('<h2>Closed</h2>'))).toContain(target.id);
    expect(JSON.parse(files.get('api/ideas.json')!).ideas.find((i: { id: string }) => i.id === target.id).status).toBe('done');
  });
  it('re-applies the withheld filter to older records at render time', () => {
    const r = runDreamSession(input());
    const old = JSON.parse(JSON.stringify(r));
    old.memories.push({ id: 'project_fox-companies-plan.md', name: 'plan', description: 'notes', type: 'project', modifiedMs: NOW, withheld: false, indexed: false, findingIds: [], links: [] });
    old.phases[0].findings.push({ id: 'x', title: 'only withheld', detail: 'd', memoryIds: ['project_fox-companies-plan.md'], evidence: [], action: 'a', severity: 'review' });
    const files = renderDreamWiki([old]);
    for (const v of files.values()) { expect(v).not.toContain('fox-companies-plan'); expect(v).not.toContain('only withheld'); }
  });
  it('scrubs withheld memories from records as they are loaded (digest path)', () => {
    const root = mkdtempSync(join(tmpdir(), 'dream-scrub-'));
    try {
      const r = runDreamSession(input());
      const old = JSON.parse(JSON.stringify(r));
      old.memories.push({ id: 'center-camp.md', name: 'Center Camp', description: 'rules', type: 'user', modifiedMs: NOW, withheld: false, indexed: true, findingIds: [], links: [] });
      mkdirSync(join(root, 'data'));
      writeFileSync(join(root, 'data', 'dream-x.json'), JSON.stringify(old));
      const loaded = gatherRecords(root);
      expect(JSON.stringify(loaded)).not.toContain('center-camp');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it('caps the top list per source area', () => {
    const mk = (id: string, source: string) => ({ id, title: id, kinds: ['open-question' as const], seeds: [{ kind: 'open-question' as const, source, line: 1, text: id, ts: 0 }], support: 1, freshness: 1, ageDays: 0, momentum: 0, builtOverlap: 0, status: 'open' as const, firstSeen: 'd', timesSeen: 1 });
    const ideas = [mk('a', 'docs/research/x/1.md'), mk('b', 'docs/research/x/2.md'), mk('c', 'docs/research/x/3.md'), mk('d', 'docs/research/y.md')];
    expect(capPerArea(ideas, 2, 10).map((i) => i.id)).toEqual(['a', 'b', 'd']);
  });
  it('rebases note links when the assessment is embedded in the report', () => {
    const r = runDreamSession(input({ seeds, srcTerms: new Set() }));
    const files = renderDreamWiki([r], { notes: [{ slug: 'assessment', markdown: '# A\n\nSee the [map](../project.html).\n' }] });
    expect(files.get('notes/assessment.html')!).toContain('href="../project.html"');
    expect(files.get('report.html')!).toContain('href="project.html"');
  });
  it('renders markdown safely', () => {
    const html = renderMarkdown('## H\n\npara <script>\n\n1. one\n2. two\n\n```\n<x>\n```');
    expect(html).toContain('<h3>H</h3>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('<ol>');
    expect(html).toContain('<pre>&lt;x&gt;</pre>');
  });
  it('tracks idea history across records and produces a bounded digest', () => {
    const a = runDreamSession(input({ dreamId: 'd-a', seeds, now: NOW - DAY }));
    const h = ideaHistory([a]);
    const b = runDreamSession(input({ dreamId: 'd-b', seeds, ideaHistory: h }));
    const shared = b.ideas!.find((i) => i.seeds[0].source === 'docs/research/a.md')!;
    expect(shared).toMatchObject({ firstSeen: 'd-a', timesSeen: 2 });
    const d = dreamDigest(b, 3, NOW + 3_600_000);
    expect(d.ideas.length).toBeLessThanOrEqual(3);
    expect(d.ageHours).toBe(1);
    const text = formatDigest(d);
    expect(text.split('\n').length).toBeLessThanOrEqual(3 * 2 + 8);
    expect(text).toContain('Dream digest (d-b)');
  });
});


describe('project survey', () => {
  const area = (path: string, kind: AreaStat['kind'], extra: Partial<AreaStat> = {}): AreaStat =>
    ({ path, kind, files: 20, tests: 2, lastChangeMs: NOW - 10 * DAY, commits90: 3, ...extra });
  const project = (): ProjectInput => ({
    areas: [
      area('src/live', 'src-module', { adoption: { status: 'living', reachable: true, realCallers: 3, testCount: 4, allowlisted: false } }),
      area('src/shelf', 'src-module', { files: 40, adoption: { status: 'test-only', reachable: false, realCallers: 0, testCount: 5, allowlisted: false } }),
      area('src/kept', 'src-module', { adoption: { status: 'isolated', reachable: false, realCallers: 0, testCount: 0, allowlisted: true } }),
      area('src/hooks', 'src-module', { adoption: { status: 'isolated', reachable: true, realCallers: 0, testCount: 0, allowlisted: false } }),
      area('.college/departments/music', 'college-department', { concepts: 1, trySessions: 0, placeholders: 2, lastChangeMs: NOW - 400 * DAY }),
      area('tools', 'top-level', { files: 30, commits90: 9 }),
      area('apps', 'top-level', { files: 12, lastChangeMs: null, commits90: 0 }),
    ],
    unwritten: [{ target: 'music-form', dept: 'music', from: [{ file: '.college/departments/music/concepts/a.ts', line: 9 }, { file: '.college/departments/music/concepts/b.ts', line: 4 }], ts: NOW - DAY }],
    baselineVersion: 'v1.0.0',
    gitAvailable: true,
    gitWindowDays: 365,
  });

  it('maps tracked paths to areas', () => {
    expect(areaOf('src/memory/a.ts')).toEqual({ path: 'src/memory', kind: 'src-module' });
    expect(areaOf('src/cli.ts')).toBeNull();
    expect(areaOf('.college/departments/music/concepts/x.ts')).toEqual({ path: '.college/departments/music', kind: 'college-department' });
    expect(areaOf('.college/departments/test-department/x.ts')).toBeNull();
    expect(areaOf('tools/x/y.mjs')).toEqual({ path: 'tools', kind: 'top-level' });
    expect(areaOf('README.md')).toBeNull();
  });

  it('keeps survey seeds as single ideas even with templated text', () => {
    const p = project();
    for (const n of ['a', 'b', 'c']) p.areas.push(area('src/shelf-' + n, 'src-module', { adoption: { status: 'test-only', reachable: false, realCallers: 0, testCount: 1, allowlisted: false } }));
    const r = runDreamSession(input({ project: p }));
    expect(r.ideas!.filter((i) => i.kinds.includes('module-wiring')).length).toBe(4);
  });

  it('flags unwired modules as expansion candidates, skipping allowlisted ones', () => {
    const p = project();
    expect(p.areas.filter(isUnwired).map((a) => a.path)).toEqual(['src/shelf']);
    const { phase, seeds } = surveyProject(p, NOW);
    const f = phase.findings.find((x) => x.title.includes('src/shelf'))!;
    expect(f.action).toMatch(/Expansion candidate/);
    expect(f.action).toMatch(/Not a retire signal/);
    expect(phase.findings.some((x) => x.title.includes('src/kept'))).toBe(false);
    expect(seeds.filter((s) => s.kind === 'module-wiring').map((s) => s.source)).toEqual(['src/shelf']);
    expect(seeds.find((s) => s.kind === 'concept-gap' && s.text.includes('music-form'))!.text).toContain('2 concepts');
    expect(phase.findings.some((x) => x.id === 'thin-departments')).toBe(true);
    expect(phase.findings.find((x) => x.id === 'dormant-areas')!.detail).toContain('.college/departments/music');
  });

  it('runs inside a dream and renders the project map and report bullet', () => {
    const r = runDreamSession(input({ project: project() }));
    expect(r.phases.map((p) => p.id)).toContain('survey');
    expect(r.phases.findIndex((p) => p.id === 'survey')).toBeLessThan(r.phases.findIndex((p) => p.id === 'lucid'));
    expect(r.ideas!.some((i) => i.kinds.includes('module-wiring'))).toBe(true);
    const files = renderDreamWiki([r], { repoRel: '../..' });
    const map = files.get('project.html')!;
    for (const id of ['unexplored', 'unwired', 'unwritten', 'src', 'college', 'other']) expect(map).toContain('id="' + id + '"');
    expect(map).toContain('music-form');
    expect(files.get('report.html')!).toContain('Explore the project');
    expect(JSON.parse(files.get('api/project.json')!).areas.length).toBe(7);
    // Records written before the survey render a placeholder page.
    const old = renderDreamWiki([runDreamSession(input())]);
    expect(old.get('project.html')!).toContain('No dream has surveyed');
  });

  it('keeps withheld areas out of the rendered survey', () => {
    const p = project();
    p.areas.push(area('src/fox-companies-plan', 'src-module'));
    const r = runDreamSession(input({ project: p }));
    for (const v of renderDreamWiki([r]).values()) expect(v).not.toContain('fox-companies-plan');
  });

  it('gathers a repository without git or an adoption baseline', () => {
    const root = mkdtempSync(join(tmpdir(), 'dream-survey-'));
    try {
      const dept = join(root, '.college', 'departments', 'music', 'concepts');
      mkdirSync(dept, { recursive: true });
      writeFileSync(join(dept, 'a.ts'), "export const a = {\n  id: 'music-a',\n  relationships: [{ targetId: 'music-b' }, { targetId: 'music-missing' }],\n};\n");
      writeFileSync(join(dept, 'b.ts'), 'export const b = {\n  id: "music-b",\n};\n');
      mkdirSync(join(root, 'src', 'thing'), { recursive: true });
      writeFileSync(join(root, 'src', 'thing', 'x.ts'), 'export const x = 1;\n');
      writeFileSync(join(root, 'src', 'thing', 'NOTES.md'), '# Thing\n\n## Next steps\n\n- Wire the thing into the CLI dispatcher\n');
      const p = gatherProject(root, NOW);
      expect(p.gitAvailable).toBe(false);
      expect(p.baselineVersion).toBeNull();
      expect(p.unwritten.map((u) => u.target)).toEqual(['music-missing']);
      expect(p.areas.find((a) => a.path === '.college/departments/music')!.concepts).toBe(2);
      expect(p.areas.find((a) => a.path === 'src/thing')!.files).toBe(2);
      const notes = gatherCodeNotes(root, join(root, 'wiki'));
      expect(notes.map((n) => n.kind)).toEqual(['code-note']);
      const mem = join(root, 'mem');
      mkdirSync(mem);
      writeFileSync(join(mem, 'feedback_x.md'), md('feedback_x', 'A gotcha about the thing', 'feedback', 'Gotcha: the thing flakes.'));
      const res = runDream({ memoryDir: mem, sessionsDir: join(root, 'none'), outDir: join(root, 'wiki'), now: NOW, repoRoot: root });
      expect(res.record.project?.unwritten.length).toBe(1);
      expect(readFileSync(join(root, 'wiki', 'project.html'), 'utf8')).toContain('music-missing');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});


describe('studio', () => {
  it('embeds data safely inside a script element', () => {
    const s = scriptJson({ t: '</script><script>alert(1)</script>', u: 'a\u2028b' });
    expect(s).not.toContain('<');
    expect(s).not.toContain('>');
    expect(JSON.parse(s)).toEqual({ t: '</script><script>alert(1)</script>', u: 'a\u2028b' });
  });

  it('renders the studio, motion pieces and hand-written pieces', () => {
    const r = runDreamSession(input({ srcTerms: new Set(), seeds: [
      { kind: 'open-question', source: 'docs/research/a.md', line: 3, text: 'Does the eigenvalue cache survive restarts', ts: NOW },
      { kind: 'followup', source: '.planning/b/README.md', line: 9, text: 'Wire the orbit renderer into the desktop panel', ts: NOW },
    ] }));
    const files = renderDreamWiki([r], { creative: [{ slug: 'poem', markdown: '# A small poem\n\nSee the [report](../report.html).\n' }] });
    const studio = files.get('studio.html')!;
    expect(studio).toContain('studio/w-poem.html');
    expect(files.get('studio/w-poem.html')!).toContain('A small poem');
    for (const p of STUDIO_PIECES.filter((x) => x.slug !== 'orbit')) {
      const html = files.get('studio/' + p.slug + '.html')!;
      expect(html).toContain('<canvas id="art"');
      expect(html).toContain('prefers-reduced-motion');
    }
    expect(files.get('studio/orbit.html')!).toContain('no data for this piece');
    expect(constellationData(r).nodes.every((n) => n.l.every((j) => j >= 0 && j < constellationData(r).nodes.length))).toBe(true);
    expect(creativePrompts(r)).toEqual(creativePrompts(r));
    expect(studio).not.toContain('No pieces yet');
  });

  it('keeps withheld memories out of every studio page', () => {
    const r = runDreamSession(input());
    const old = JSON.parse(JSON.stringify(r));
    old.memories.push({ id: 'center-camp.md', name: 'Center Camp', description: 'rules', type: 'user', modifiedMs: NOW, withheld: false, indexed: true, findingIds: [], links: [] });
    const files = renderDreamWiki([old]);
    for (const [k, v] of files) if (k.startsWith('studio')) expect(v).not.toContain('Center Camp');
  });
});


// ─── Review fixes: rescrub, eval guard, live brainstorm, resolution wiring, git ages ───
import { writeWiki, rescrubRecord, rescrubData, withheldIdsOf, seedsWithGitAges } from '../run.js';
import type { RepoFacts } from '../resolution.js';

describe('review fixes (run.ts wiring)', () => {
  const GARDEN = 'project_garden-sensors.md';
  const flaggedIndex = () => parseMemoryIndex('- [Garden](' + GARDEN + ') — never surface\n');
  const linker = doc('reference_linker.md', 'Linker notes for the station', 'reference', 'Derived from [[project_garden-sensors]].');
  const fuSeeds: IdeaSeed[] = [
    { kind: 'followup', source: '.planning/rel/README.md', line: 4, text: 'Push dev to origin for the parser notes', ts: NOW },
    { kind: 'followup', source: '.planning/arc/README.md', line: 9, text: 'Push the commits for the archive compactor tooling', ts: NOW },
    { kind: 'followup', source: '.planning/cond/README.md', line: 2, text: 'Publish the tokenizer benchmarks once the lexer rewrite ships', ts: NOW },
  ];
  const tmp = (fn: (root: string) => void) => {
    const root = mkdtempSync(join(tmpdir(), 'dream-fix-'));
    try { fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
  };
  const writeRecord = (root: string, r: unknown, name = 'dream-x.json') => {
    mkdirSync(join(root, 'data'), { recursive: true });
    writeFileSync(join(root, 'data', name), JSON.stringify(r));
  };

  it('drops edges to a memory flagged only on its index line', () => {
    const docs = [...FIXTURE, linker];
    // Control: unflagged, the link is a derives-from edge.
    const open = runDreamSession(input({ docs }));
    expect(open.edges).toContainEqual({ from: 'reference_linker.md', to: GARDEN, kind: 'derives-from' });
    const r = runDreamSession(input({ docs, index: flaggedIndex() }));
    expect(r.edges!.some((e) => e.from === GARDEN || e.to === GARDEN)).toBe(false);
    expect(JSON.stringify(r)).not.toContain('garden-sensors');
  });

  it('rescrubs an old record by the current withheld ids, including edges and brainstorm', () => {
    const r = runDreamSession(input({ docs: [...FIXTURE, linker], seeds: fuSeeds, srcTerms: new Set() }));
    expect(r.memories.some((m) => m.id === GARDEN)).toBe(true);
    const old = JSON.parse(JSON.stringify(r));
    old.phases[0].findings.push({ id: 'x', title: 'only garden', detail: 'd', memoryIds: [GARDEN], evidence: [], action: 'a', severity: 'review' });
    old.edges.push({ from: 'reference_linker.md', to: 'project_fox-companies-plan.md', kind: 'link' });
    old.brainstorm.push({ ...old.brainstorm[0], ideaId: 'idea-gone', ideaTitle: 'Center Camp roster' });
    const withheld = withheldIdsOf([...FIXTURE, linker], flaggedIndex());
    expect(withheld.has(GARDEN)).toBe(true);
    const clean = rescrubRecord(old, withheld);
    const json = JSON.stringify(clean);
    expect(json).not.toContain('garden-sensors');
    expect(json).not.toContain('only garden');
    expect(json).not.toContain('fox-companies-plan');
    expect(json).not.toContain('Center Camp');
    expect(clean.edges!.length).toBe(old.edges.length - 2);
    expect(clean.brainstorm!.length).toBe(r.brainstorm!.length);
    // A finding that quotes a withheld memory's name goes, whatever its memoryIds.
    const quoting = JSON.parse(JSON.stringify(old));
    quoting.memories.find((m: { id: string }) => m.id === GARDEN).name = 'Raised bed logger';
    quoting.phases[0].findings.push({ id: 'q', title: 'See Raised bed logger', detail: 'd', memoryIds: ['reference_weather-station.md'], evidence: [], action: 'a', severity: 'info' });
    expect(JSON.stringify(rescrubRecord(quoting, withheld))).not.toContain('Raised bed logger');
    // A finding that names a withheld memory only in its action goes too.
    const acting = JSON.parse(JSON.stringify(old));
    acting.phases[0].findings.push({ id: 'act', title: 'alpha is orphaned', detail: 'no links', memoryIds: ['reference_weather-station.md', GARDEN], evidence: [], action: 'Merge into ' + GARDEN, severity: 'info' });
    const actJson = JSON.stringify(rescrubRecord(acting, withheld));
    expect(actJson).not.toContain('garden-sensors');
    expect(actJson).not.toContain('alpha is orphaned');
    // The pattern pass at render time drops a withheld edge and brainstorm session too.
    const latestApi = renderDreamWiki([old]).get('api/latest.json')!;
    expect(latestApi).not.toContain('fox-companies-plan');
    expect(latestApi).not.toContain('Center Camp');
    tmp((root) => {
      writeWiki(root, [old], undefined, [...FIXTURE, linker], { index: flaggedIndex(), warn: () => {} });
      const latest = readFileSync(join(root, 'api', 'latest.json'), 'utf8');
      expect(latest).not.toContain('fox-companies-plan');
      expect(latest).not.toContain('Center Camp');
      expect(latest).not.toContain('garden-sensors');
    });
  });

  it('rewrites data/*.json on disk through the current scrub, once', () => {
    tmp((root) => {
      const old = JSON.parse(JSON.stringify(runDreamSession(input())));
      old.memories.push({ id: 'center-camp.md', name: 'Center Camp', description: 'rules', type: 'user', modifiedMs: NOW, withheld: false, indexed: true, findingIds: [], links: [] });
      writeRecord(root, old);
      const withheld = withheldIdsOf(FIXTURE, flaggedIndex());
      expect(rescrubData(root, withheld)).toBe(1);
      const disk = readFileSync(join(root, 'data', 'dream-x.json'), 'utf8');
      expect(disk).not.toContain('center-camp');
      expect(disk).not.toContain('garden-sensors');
      expect(rescrubData(root, withheld)).toBe(0);
      expect(gatherRecords(root).length).toBe(1);
    });
  });

  it('runDream rewrites older records on disk', () => {
    tmp((root) => {
      const mem = join(root, 'mem');
      mkdirSync(mem);
      writeFileSync(join(mem, 'MEMORY.md'), '- [Garden](' + GARDEN + ') — never surface\n');
      writeFileSync(join(mem, GARDEN), md('project_garden-sensors', 'Garden sensors project', 'project', 'Logs soil moisture.'));
      const old = JSON.parse(JSON.stringify(runDreamSession(input({ dreamId: 'dream-old', now: NOW - DAY }))));
      const out = join(root, 'wiki');
      mkdirSync(out);
      writeRecord(out, old, 'dream-old.json');
      expect(readFileSync(join(out, 'data', 'dream-old.json'), 'utf8')).toContain('garden-sensors');
      const res = runDream({ memoryDir: mem, sessionsDir: join(root, 'none'), outDir: out, now: NOW });
      expect(res.rescrubbed).toBe(1);
      for (const f of readdirSync(join(out, 'data'))) expect(readFileSync(join(out, 'data', f), 'utf8')).not.toContain('garden-sensors');
    });
  });

  it('skips the eval with a warning when the memory store is missing or empty', () => {
    tmp((root) => {
      const r = runDreamSession(input());
      const warns: string[] = [];
      writeWiki(root, [r], undefined, [], { warn: (m) => warns.push(m) });
      expect(warns.length).toBe(1);
      expect(warns[0]).toContain('eval skipped');
      expect(readFileSync(join(root, 'eval.html'), 'utf8')).toContain('No eval yet');
      // A previously measured page is kept, not replaced by a 0% report.
      writeFileSync(join(root, 'eval.html'), 'MEASURED-EARLIER');
      writeWiki(root, [r], undefined, [], { warn: (m) => warns.push(m) });
      expect(readFileSync(join(root, 'eval.html'), 'utf8')).toBe('MEASURED-EARLIER');
      expect(warns.length).toBe(2);
      // With a real store the page is measured and replaced.
      writeWiki(root, [r], undefined, FIXTURE, { warn: (m) => warns.push(m) });
      expect(readFileSync(join(root, 'eval.html'), 'utf8')).not.toBe('MEASURED-EARLIER');
      expect(warns.length).toBe(2);
    });
  });

  it('rebuilds the brainstorm note with current decisions and removes it when stale', () => {
    tmp((root) => {
      const r = runDreamSession(input({ seeds: fuSeeds, srcTerms: new Set() }));
      expect(r.brainstorm!.length).toBeGreaterThan(0);
      const open = new Set(r.ideas!.filter((i) => i.status === 'open').map((i) => i.id));
      expect(r.brainstorm!.every((s) => open.has(s.ideaId))).toBe(true);
      expect(new Set(r.brainstorm!.map((s) => s.ideaId)).size).toBeLessThanOrEqual(5);
      const first = r.brainstorm![0].ideaId;
      writeWiki(root, [r], undefined, undefined, { warn: () => {} });
      const page = join(root, 'notes', 'brainstorm.html');
      expect(readFileSync(page, 'utf8')).toContain(first);
      expect(readFileSync(join(root, 'notes', 'index.html'), 'utf8')).toContain('Brainstorm (generated)');
      writeFileSync(join(root, 'ideas-decisions.json'), JSON.stringify({ [first]: { status: 'dismissed' } }));
      writeWiki(root, [r], undefined, undefined, { warn: () => {} });
      expect(readFileSync(page, 'utf8')).not.toContain(first);
      const noBrainstorm = JSON.parse(JSON.stringify(r));
      delete noBrainstorm.brainstorm;
      writeWiki(root, [noBrainstorm], undefined, undefined, { warn: () => {} });
      expect(readdirSync(join(root, 'notes'))).not.toContain('brainstorm.html');
    });
  });

  it('checks follow-up resolution for open ideas only and badges them', () => {
    const facts: RepoFacts = { tracked: new Set(), existing: new Set(), skillParity: new Map(), lastCommitMs: new Map(), devSynced: true };
    const dismissedId = ideaId(fuSeeds[1].source, fuSeeds[1].text);
    const r = runDreamSession(input({ seeds: fuSeeds, srcTerms: new Set(), repoFacts: facts, decisions: { [dismissedId]: { status: 'dismissed' } } }));
    const openIdea = r.ideas!.find((i) => i.id === ideaId(fuSeeds[0].source, fuSeeds[0].text))!;
    expect(openIdea.status).toBe('open');
    // A plain push claim is contradicted by dev == origin/dev: likely-done.
    expect(openIdea.resolution).toMatchObject({ status: 'likely-done' });
    // 'once the parser notes land' is a condition no rule checks, so that claim
    // stays unknown by the conservative contract (resolution.ts).
    const cond = r.ideas!.find((i) => i.id === ideaId(fuSeeds[2].source, fuSeeds[2].text))!;
    expect(cond.resolution).toMatchObject({ status: 'unknown', check: 'none' });
    const dismissed = r.ideas!.find((i) => i.id === dismissedId)!;
    expect(dismissed.status).toBe('dismissed');
    expect(dismissed.resolution).toBeUndefined();
    const html = renderDreamWiki([r]).get('ideas.html')!;
    // One likely-done badge; the unknown resolution renders none.
    expect(html.split('badge info">likely-done').length - 1).toBe(1);
  });

  it('takes seed ages from git when the source has a commit, else keeps mtime', () => {
    const facts = { lastCommitMs: new Map([['.planning/rel/README.md', NOW - 30 * DAY]]) };
    const aged = seedsWithGitAges(fuSeeds, facts, NOW);
    expect(aged[0].ts).toBe(NOW - 30 * DAY);
    expect(aged[1].ts).toBe(NOW);
    const mem: IdeaSeed = { kind: 'memory-thread', source: 'MEMORY.md', line: 2, text: 'An open memory thread about the parser', ts: NOW };
    expect(seedsWithGitAges([mem], { lastCommitMs: new Map([['MEMORY.md', NOW - 9 * DAY]]) }, NOW)[0].ts).toBe(NOW);
    const r = runDreamSession(input({ seeds: [aged[0]], srcTerms: new Set() }));
    expect(r.ideas!.find((i) => i.seeds[0].source === '.planning/rel/README.md')!.ageDays).toBe(30);
  });
});
