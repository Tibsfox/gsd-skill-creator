import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isWithheldText, parseMemoryDoc, parseMemoryIndex, withheldIdsOf } from '../memory-docs.js';
import { filterWithheldLines, scrubDecisionsWithheld, scrubDreamRecord, withheldMatcher } from '../privacy.js';
import { renderDreamWiki, scrubRecordWithheld } from '../wiki.js';
import { rescrubRecord } from '../run.js';
import { gatherRecords } from '../gather.js';
import { seedsFromIndex, type IdeaEntry, type IdeaSeed } from '../ideation.js';
import { ideaLineage } from '../lineage.js';
import { displayDir } from '../../cli/commands/dream.js';
import type { DreamSessionRecord, MemoryNote } from '../types.js';

const T = Date.parse('2026-12-09T10:00:00Z');
const doc = (fm: string, body: string) => '---\n' + fm + '\n---\n' + body;
const FM = 'name: Harmless title\ndescription: harmless description\ntype: project';
const mem = (id: string, over: Partial<MemoryNote> = {}): MemoryNote => ({ id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'project', modifiedMs: T, withheld: false, indexed: true, findingIds: [], links: [], ...over });
const idea = (id: string, title: string, seeds: IdeaSeed[] = [], over: Partial<IdeaEntry> = {}): IdeaEntry => ({ id, title, kinds: ['open-question'], seeds, support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'd1', timesSeen: 1, ...over });
const record = (memories: MemoryNote[], extra: Partial<DreamSessionRecord> = {}): DreamSessionRecord => ({
  schema: 1, dreamId: 'dream-1', now: T, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
  counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 },
  phases: [{ id: 'echo', title: 'echo', stage: 's', summary: '', papers: [], stats: {}, findings: [
    { id: 'echo/0', title: 'Echo', detail: 'Newest: project_orchid.md.', memoryIds: ['a.md'], evidence: [], action: 'look', severity: 'review' },
    { id: 'echo/1', title: 'Plain', detail: 'nothing withheld', memoryIds: ['a.md'], evidence: [], action: 'look', severity: 'review' },
  ] }],
  memories, deviations: [], ...extra,
});

// The store: project_orchid.md is withheld by a body marker (not by its name or index line).
const docs = [
  parseMemoryDoc('a.md', doc(FM, 'plain'), T),
  parseMemoryDoc('project_orchid.md', doc('name: Orchid plan rollout\ndescription: the orchid plan\ntype: project', 'NEVER surface this.'), T),
];
const INDEX_RAW = '- [Orchid](project_orchid.md) — rollout pending\n- [A](a.md) — next: pending review of the plain notes\n';
const index = parseMemoryIndex(INDEX_RAW);
const withheld = withheldIdsOf(docs, index);

describe('body markers need marker form', () => {
  it('ordinary prose does not withhold a memory', () => {
    for (const b of ['the flake never surfaced in CI', 'three skills were never published', 'the gate keeps never-surface memories out']) {
      expect(parseMemoryDoc('p.md', doc(FM, b), 0).withheld, b).toBe(false);
    }
  });
  it('labels and protected classes still do', () => {
    for (const b of ['NEVER surface this.', 'Rule: never-publish outside the repo.', '- never-surface', 'Aligned with Fox Companies.']) {
      expect(parseMemoryDoc('p.md', doc(FM, b), 0).withheld, b).toBe(true);
    }
  });
});

describe('index flags are per link', () => {
  it('a sibling hook does not flag the other links on the line', () => {
    const idx = parseMemoryIndex('- [nasa](n.md) (work on dev); [art](a.md), sibling hosts PG .env\n');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['n.md', false], ['a.md', true]]);
  });
});

describe('seedsFromIndex', () => {
  it('skips a line linking a memory withheld by its body and records linked files', () => {
    const seeds = seedsFromIndex(INDEX_RAW, index, 1, withheld);
    expect(seeds.map((s) => s.line)).toEqual([2]);
    expect(seeds[0].files).toEqual(['a.md']);
  });
});

describe('the one scrub', () => {
  const r = () => record([mem('a.md'), mem('project_orchid.md', { name: 'Orchid plan rollout' })], {
    ideas: [
      idea('i1', 'Keep', [], { note: 'see memory/project_orchid.md: quoted' }),
      idea('i2', 'Follow up the Orchid plan rollout'),
      idea('i3', 'Index thread', [{ kind: 'memory-thread', source: 'MEMORY.md', line: 1, text: 'rollout pending', ts: 1, files: ['project_orchid.md'] }]),
      idea('i4', 'Old index thread', [{ kind: 'memory-thread', source: 'MEMORY.md', line: 1, text: 'old text', ts: 1 }]),
    ],
  });
  it('blanks an idea note that names a withheld id and drops ideas quoting or seeded by it', () => {
    for (const s of [scrubDreamRecord(r(), withheld), rescrubRecord(r(), withheld), scrubRecordWithheld(r(), withheld)]) {
      expect(s.ideas?.map((i) => i.id)).toEqual(['i1']);
      expect(s.ideas?.[0].note).toBeUndefined();
      expect(s.memories.map((m) => m.id)).toEqual(['a.md']);
      expect(s.phases[0].findings.map((f) => f.id)).toEqual(['echo/1']);
    }
  });
  it('readers that gather records see the same scrub', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dream-priv-'));
    try {
      mkdirSync(join(dir, 'data'));
      writeFileSync(join(dir, 'data', 'dream-1.json'), JSON.stringify(r()));
      const recs = gatherRecords(dir, withheld);
      expect(recs[0].ideas?.map((i) => i.id)).toEqual(['i1']);
      expect([...ideaLineage(recs, { i1: { note: 'project_orchid.md again' } }, withheld).values()].map((l) => l.title)).toEqual(['Keep']);
      expect(JSON.stringify(recs)).not.toContain('orchid');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
  it('decision notes naming a withheld id are blanked, status kept', () => {
    expect(scrubDecisionsWithheld({ x: { status: 'done', note: 'see project_orchid.md' }, y: { note: 'fine' } }, withheld)).toEqual({ x: { status: 'done' }, y: { note: 'fine' } });
  });
});

describe('hand-written markdown', () => {
  it('drops withheld lines, says how many, never echoes them', () => {
    const f = filterWithheldLines('# Triage\n\nproject_orchid.md: quoted body\nordinary line\nthe password is here\n', withheld);
    expect(f.withheld).toBe(2);
    expect(f.markdown).toContain('ordinary line');
    expect(f.markdown).toContain('2 lines withheld');
    expect(f.markdown).not.toContain('orchid');
    expect(f.markdown).not.toContain('password');
  });
  it('notes, the assessment and studio writing render filtered', () => {
    const md = '# N\n\nsee project_orchid.md for context\nkept text\n';
    const files = renderDreamWiki([record([mem('a.md')])], { withheldIds: withheld, notes: [{ slug: 'x', markdown: md }, { slug: 'assessment', markdown: md }], creative: [{ slug: 'w', markdown: md }] });
    for (const [p, t] of files) expect(t, p).not.toContain('project_orchid');
    expect(files.get('notes/x.html')).toContain('kept text');
  });
  it('a decision note naming a withheld id reaches no rendered file', () => {
    const files = renderDreamWiki([record([mem('a.md')], { ideas: [idea('i1', 'Measure recall')] })], { withheldIds: withheld, decisions: { i1: { status: 'done', note: 'see project_orchid.md' } } });
    for (const [p, t] of files) expect(t, p).not.toContain('project_orchid');
  });
});

describe('displayDir', () => {
  it('prints a path relative to cwd, or only the base name outside it', () => {
    expect(displayDir('/repo/.planning/dream-wiki', '/repo')).toBe('.planning/dream-wiki');
    expect(displayDir('/home/someone/wiki', '/repo')).toBe('wiki');
  });
});

describe('explicit line markers in MEMORY.md (fail closed)', () => {
  it('withholds every link on a line that carries PRIVATE or never surface', async () => {
    const { parseMemoryIndex } = await import('../memory-docs.js');
    const r = parseMemoryIndex('- [A](a.md) — x. [B](b.md) — y. [C PRIVATE](c.md) — never surface.\n- [D](d.md) — sibling dir hosts PG .env; [E](e.md) — ok\n');
    const f = Object.fromEntries(r.entries.map((e) => [e.file, e.flagged]));
    expect(f).toEqual({ 'a.md': true, 'b.md': true, 'c.md': true, 'd.md': true, 'e.md': false });
  });
});

// ─── Review round four: index parsing, names and scrub consistency ───────────

describe('index lists share a trailing hook', () => {
  it('a hook after a list of links flags every link in the list', () => {
    const idx = parseMemoryIndex('- [Vole safe codes](project_vole.md), [Vole rotation plan](project_vole2.md) — the vault password lives here; rotation pending\n');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['project_vole.md', true], ['project_vole2.md', true]]);
  });
  it('a link with a hook of its own is not flagged by a later hook', () => {
    const idx = parseMemoryIndex('- [Plain](plain.md) — ordinary notes; [Vault](vault.md) — the password lives here\n');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['plain.md', false], ['vault.md', true]]);
  });
});

describe('index link targets', () => {
  it('a fragment, an upper-case extension or a bracketed path with spaces still gives an entry', () => {
    const idx = parseMemoryIndex('- [Yak escrow notes](project_yak.md#jade) PRIVATE — jade fund pending\n- [Ox](OX.MD) — ok\n- [Elk notes](<elk notes.md>) — ok\n');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['project_yak.md', true], ['OX.MD', false], ['elk notes.md', false]]);
  });
  it('a marked line whose link does not parse is withheld (fail closed)', () => {
    const idx = parseMemoryIndex('- [A](a.md) — ok\n- [Odd](odd plan.md) PRIVATE — pending\n');
    const ws = withheldIdsOf([], idx);
    expect(ws.indexLines.has(2)).toBe(true);
    expect(ws.has('odd plan.md')).toBe(true);
    expect(ws.has('a.md')).toBe(false);
  });
});

describe('explicit markers', () => {
  it('lower-case prose "private" stays per link; upper-case PRIVATE withholds the line', () => {
    const lower = parseMemoryIndex('- [Actor runtime](actor-runtime.md) — each actor keeps private state; [Release notes](release-notes.md) — pending top-up\n');
    expect(lower.entries.map((e) => [e.file, e.flagged])).toEqual([['actor-runtime.md', true], ['release-notes.md', false]]);
    const upper = parseMemoryIndex('- [Actor runtime](actor-runtime.md) — PRIVATE; [Release notes](release-notes.md) — pending top-up\n');
    expect(upper.entries.map((e) => e.flagged)).toEqual([true, true]);
    const never = parseMemoryIndex('- [Actor runtime](actor-runtime.md) — Never-Surface; [Release notes](release-notes.md) — pending\n');
    expect(never.entries.map((e) => e.flagged)).toEqual([true, true]);
  });
  it('a marked heading withholds the entries under it until a heading of the same or higher level', () => {
    const idx = parseMemoryIndex('# Index\n## Private — never surface\n- [Wren diary](project_wren.md) — amber retreat pending\n### Sub\n- [Sub item](sub.md) — x\n## Open\n- [Plain](plain.md) — y\n');
    expect(idx.entries.map((e) => [e.file, e.flagged])).toEqual([['project_wren.md', true], ['sub.md', true], ['plain.md', false]]);
  });
});

describe('frontmatter after a byte-order mark', () => {
  it('reads the frontmatter and honours surface: never', () => {
    const d = parseMemoryDoc('project_zebu.md', '\uFEFF---\nname: Zebu holding plan\ndescription: the onyx account\ntype: project\nsurface: never\n---\nbody', 0);
    expect(d.name).toBe('Zebu holding plan');
    expect(d.withheld).toBe(true);
  });
  it('a MEMORY.md with a BOM still reads a marked heading on line 1', () => {
    const idx = parseMemoryIndex('\uFEFF## PRIVATE\n- [Q](q.md) — x\n');
    expect(idx.entries[0].flagged).toBe(true);
  });
});

describe('names of withheld memories', () => {
  const raven = parseMemoryDoc('project_raven.md', doc('name: Ravenwood Retreat\ndescription: offsite planning\ntype: project', 'plain'), T);
  const idx = parseMemoryIndex('- [Ravenwood offsite](project_raven.md) — the password list\n- [A](a.md) — plain\n');
  const ws = withheldIdsOf([raven, parseMemoryDoc('a.md', doc(FM, 'plain'), T)], idx);
  it('an index-flagged memory contributes its frontmatter name', () => {
    expect([...ws.names]).toContain('Ravenwood Retreat');
    expect(filterWithheldLines('Ravenwood Retreat budget is 40k, venue chosen.\nkept\n', ws).withheld).toBe(1);
    expect(withheldMatcher(ws).hiddenText('post-Ravenwood Retreat budget')).toBe(true);
    expect(scrubDecisionsWithheld({ x: { status: 'open', note: 'Ravenwood Retreat venue chosen; budget 40k' } }, ws)).toEqual({ x: { status: 'open' } });
  });
  it('the name is withheld from notes and decisions even when the records no longer carry the memory', () => {
    const files = renderDreamWiki([record([mem('a.md')], { ideas: [idea('i1', 'Measure recall')] })], { withheldIds: ws, notes: [{ slug: 'ops', markdown: 'Ravenwood Retreat budget is 40k, venue chosen.\n' }], decisions: { i1: { status: 'open', note: 'Ravenwood Retreat venue chosen; budget 40k' } } });
    for (const [p, t] of files) expect(t, p).not.toContain('Ravenwood Retreat');
  });
  it('a one-word codename of an explicitly withheld memory is a key from 6 characters', () => {
    const k = parseMemoryDoc('project_kestrel.md', doc('name: Brightpay\ndescription: acquisition codename\ntype: project\nsurface: never', 'x'), T);
    const q = parseMemoryDoc('project_quill.md', doc('name: Quill\ndescription: d\ntype: project\nprivate: true', 'x'), T);
    const rel = parseMemoryDoc('project_rel.md', doc('name: Release\ndescription: d\ntype: project\nsurface: never', 'x'), T);
    const pat = parseMemoryDoc('project_kp.md', doc('name: Kestrelpay\ndescription: the credential rotation\ntype: project', 'x'), T);
    const m = withheldMatcher(withheldIdsOf([k, q, rel, pat], null));
    expect(m.hiddenText('Brightpay payroll switch timeline review')).toBe(true);
    expect(m.hiddenText('Brightpay-related timeline')).toBe(true);
    expect(m.hiddenText('Quill notes')).toBe(false);
    expect(m.hiddenText('Release notes for the week')).toBe(false);
    expect(m.hiddenText('Kestrelpay roadmap')).toBe(false);
  });
  it('an explicit index line makes a one-word name a key; a pattern-only index hit does not', () => {
    const d1 = parseMemoryDoc('project_k1.md', doc('name: Ravenwood\ndescription: d\ntype: project', 'x'), T);
    const d2 = parseMemoryDoc('project_k2.md', doc('name: Larkspurx\ndescription: d\ntype: project', 'x'), T);
    const m = withheldMatcher(withheldIdsOf([d1, d2], parseMemoryIndex('- [K1](project_k1.md) PRIVATE\n- [K2](project_k2.md) — the password\n')));
    expect(m.hiddenText('Ravenwood venue chosen; budget 40k')).toBe(true);
    expect(m.hiddenText('Larkspurx venue chosen')).toBe(false);
  });
  it('a link to sub/x.md contributes the name of x.md', () => {
    const d = parseMemoryDoc('project_sub.md', doc('name: Sub plan alpha\ndescription: d\ntype: project', 'x'), T);
    const ws2 = withheldIdsOf([d], parseMemoryIndex('- [S](notes/project_sub.md) PRIVATE\n'));
    expect([...ws2.names]).toEqual(['Sub plan alpha']);
    expect([...ws2.explicitNames]).toEqual(['Sub plan alpha']);
  });
  it('a visible memory that quotes a withheld title keeps its place but not the quote', () => {
    const r = record([mem('a.md'), mem('feedback_beta.md', { description: 'Ravenwood offsite budget saffron venue' })]);
    const s = scrubDreamRecord(r, ws);
    expect(s.memories.map((x) => x.id)).toEqual(['a.md', 'feedback_beta.md']);
    expect(JSON.stringify(s)).not.toContain('Ravenwood offsite');
  });
});

describe('relation findings and finding references', () => {
  it('a pair finding with one withheld member is dropped; an aggregate keeps its visible members', () => {
    const r = record([mem('a.md', { findingIds: ['rem/rem-0', 'perishability/perish-0'] }), mem('project_raven.md')], { phases: [
      { id: 'rem', title: 'rem', stage: 's', summary: '', papers: [], stats: {}, findings: [{ id: 'rem-0', title: 'x', detail: 'share terms: budget, saffron', memoryIds: ['a.md', 'project_raven.md'], evidence: [], action: 'look', severity: 'info' }] },
      { id: 'perishability', title: 'p', stage: 's', summary: '', papers: [], stats: {}, findings: [{ id: 'perish-0', title: 'decayed', detail: 'd', memoryIds: ['a.md', 'project_raven.md'], evidence: [], action: 'look', severity: 'review' }] },
    ] });
    const s = scrubDreamRecord(r, new Set(['project_raven.md']));
    expect(s.phases[0].findings).toEqual([]);
    expect(s.phases[1].findings[0].memoryIds).toEqual(['a.md']);
    expect(s.memories[0].findingIds).toEqual(['perishability/perish-0']);
  });
  it('a memory loses references to findings the scrub dropped', () => {
    const r = record([mem('a.md', { findingIds: ['echo/0', 'echo/1'] }), mem('project_orchid.md')]);
    const s = scrubDreamRecord(r, withheld);
    expect(s.memories[0].findingIds).toEqual(['echo/1']);
  });
});

describe('slug separators glue words', () => {
  it('a withheld title does not match inside another memory id', () => {
    const docsA = [parseMemoryDoc('artemis-ii-launch-day.md', doc(FM, 'plain'), T)];
    const m = withheldMatcher(withheldIdsOf(docsA, parseMemoryIndex('- [artemis-ii](feedback_art_branch.md) — sibling hosts PG .env\n')));
    expect(m.hiddenText('12 memories have decayed: artemis-ii-launch-day.md')).toBe(false);
    expect(m.hiddenText('Sync the artemis-ii sibling repo docs')).toBe(false);
  });
  it('a title still matches as a whole word, a sentence-final period included', () => {
    const m = withheldMatcher(withheldIdsOf([], parseMemoryIndex('- [Heron rollout](feedback_hr.md) — the password\n')));
    expect(m.hiddenText('Finished the Heron rollout.')).toBe(true);
    expect(m.hiddenText('see heron-rollout-plan.md')).toBe(false);
  });
  it('a title that occurs inside a visible memory id is not a key', () => {
    const docs2 = [parseMemoryDoc('nasa-launch-window-notes.md', doc(FM, 'plain'), T)];
    const ws = withheldIdsOf(docs2, parseMemoryIndex('- [launch-window](lw.md) — the password\n'));
    expect([...ws.titles]).toEqual([]);
  });
});

describe('stored seeds', () => {
  it('a seed with files is judged by its files, not by a line number that has moved', () => {
    const ws = withheldIdsOf([], parseMemoryIndex('- [Vault](vault.md) — the password\n- [Plain](plain.md) — pending review\n'));
    const seeded = (files?: string[]) => idea('s', 'Thread', [{ kind: 'memory-thread', source: 'MEMORY.md', line: 1, text: 'pending review of plain', ts: 1, ...(files ? { files } : {}) }]);
    expect(scrubDreamRecord(record([], { ideas: [seeded(['plain.md'])] }), ws).ideas?.length).toBe(1);
    expect(scrubDreamRecord(record([], { ideas: [seeded(['vault.md'])] }), ws).ideas?.length).toBe(0);
    expect(scrubDreamRecord(record([], { ideas: [seeded()] }), ws).ideas?.length).toBe(0);
    expect(scrubDreamRecord(record([], { ideas: [seeded([])] }), ws).ideas?.length).toBe(1);
  });
});

describe('credential pattern on engineering text', () => {
  it('a snake_case flag ending in _pass is not a credential; an env-var password is', () => {
    expect(isWithheldText('set memory_dream_pass on in config')).toBe(false);
    expect(isWithheldText('FTP_PASS has a leading quote')).toBe(true);
    expect(isWithheldText('export DB_PASSWORD first')).toBe(true);
  });
});
