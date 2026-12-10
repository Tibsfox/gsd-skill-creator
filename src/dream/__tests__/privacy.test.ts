import { describe, it, expect } from 'vitest';
import { isWithheldText, parseMemoryDoc, parseMemoryIndex } from '../memory-docs.js';
import { scrubRecord, scrubRecordWithheld, renderDreamWiki, renderMarkdown } from '../wiki.js';
import { scrubHomePaths } from '../session.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry } from '../ideation.js';
import type { BrainstormSession } from '../brainstorm-bridge.js';

const T = Date.parse('2026-12-09T10:00:00Z');

function mem(id: string, over: Partial<MemoryNote> = {}): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'feedback', modifiedMs: T - 1000, withheld: false, indexed: true, findingIds: [], links: [], ...over };
}
function finding(id: string, title: string, memoryIds: string[]): DreamFinding {
  return { id, title, detail: 'detail', memoryIds, evidence: [], action: 'look', severity: 'review' };
}
function phase(id: string, findings: DreamFinding[]): DreamPhase {
  return { id, title: id, stage: 's', summary: '', papers: [], findings, stats: {} };
}
function idea(id: string, title: string): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds: [], support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'd1', timesSeen: 1 };
}
function bs(ideaId: string, ideaTitle: string, rationale = 'fits'): BrainstormSession {
  return { ideaId, ideaTitle, pathway: 'explore', technique: 't', techniqueName: 'T', category: 'c', rationale, prompts: [], expansions: [], nextQuestions: [] } as unknown as BrainstormSession;
}
function record(dreamId: string, now: number, memories: MemoryNote[], extra: Partial<DreamSessionRecord> = {}): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [phase('echo', [finding('echo/e0', 'Echo of two', memories.map((m) => m.id))])], memories, deviations: [], ...extra,
  };
}
const doc = (fm: string, body: string) => '---\n' + fm + '\n---\n' + body;

describe('withheld classes under every spelling', () => {
  it('matches joined, underscored, CamelCase and upper-case spellings', () => {
    for (const s of ['user_private-notes.md', 'user_private_x', 'fox_companies.md', 'FoxCompanies', 'Fox Infrastructure Companies',
      'centercamp.md', 'CenterCamp', 'center_camp', 'neversurface', 'NEVER_SURFACE', 'never_publish', 'Private notes']) {
      expect(isWithheldText(s), s).toBe(true);
    }
  });

  it('leaves ordinary words alone', () => {
    for (const s of ['privately held view', 'campaign notes', 'compute layer', 'feedback_zebra.md']) expect(isWithheldText(s), s).toBe(false);
  });

  it('withholds a memory whose file name is spelled without a separator', () => {
    expect(parseMemoryDoc('centercamp-rota.md', doc('name: Rota\ndescription: who is on shift\ntype: project', 'x'), 0).withheld).toBe(true);
    expect(parseMemoryDoc('user_private_x.md', doc('name: X\ndescription: y\ntype: user', 'x'), 0).withheld).toBe(true);
  });

  it('flags an index line that names a class without a separator', () => {
    const idx = parseMemoryIndex('- [Camp](camp.md) — CenterCamp rules\n- [Plain](plain.md) — ordinary\n');
    expect(idx.entries.map((e) => e.flagged)).toEqual([true, false]);
  });
});

describe('body and frontmatter markers', () => {
  const fm = 'name: Harmless title\ndescription: harmless description\ntype: project';
  it('withholds a memory whose body is marked never-surface or never-publish', () => {
    expect(parseMemoryDoc('a.md', doc(fm, 'Context.\n\nNEVER surface this.'), 0).withheld).toBe(true);
    expect(parseMemoryDoc('b.md', doc(fm, 'Rule: never-publish outside the repo.'), 0).withheld).toBe(true);
  });

  it('withholds a memory whose body carries Fox Companies or Center Camp material', () => {
    expect(parseMemoryDoc('c.md', doc(fm, 'Aligned with the FoxCompanies plan.'), 0).withheld).toBe(true);
    expect(parseMemoryDoc('d.md', doc(fm, 'Notes from center camp.'), 0).withheld).toBe(true);
  });

  it('honours an explicit frontmatter flag', () => {
    expect(parseMemoryDoc('e.md', doc(fm + '\nsurface: never', 'plain body'), 0).withheld).toBe(true);
    expect(parseMemoryDoc('f.md', doc(fm + '\nprivate: true', 'plain body'), 0).withheld).toBe(true);
  });

  it('keeps an ordinary memory visible', () => {
    expect(parseMemoryDoc('g.md', doc(fm, 'A plain body about tests and builds.'), 0).withheld).toBe(false);
  });
});

describe('scrubRecord', () => {
  const a = mem('a.md', { links: ['secret-notes', 'b'] });
  const b = mem('b.md');
  const secret = mem('secret-notes.md');
  const base = () => record('d1', T, [a, b, secret], {
    edges: [{ from: 'a.md', to: 'secret-notes.md', kind: 'link' }, { from: 'a.md', to: 'b.md', kind: 'link' }, { from: 'centercamp-x.md', to: 'b.md', kind: 'link' }] as DreamSessionRecord['edges'],
    ideas: [idea('i1', 'Measure recall'), idea('i2', 'Rotate the secret key')],
    brainstorm: [bs('i1', 'Measure recall'), bs('i2', 'Rotate the secret key'), bs('i1', 'Measure recall', 'never surface this')],
  });

  it('drops edges to withheld memories and brainstorm sessions of withheld ideas', () => {
    const s = scrubRecord(base());
    expect(s.memories.map((m) => m.id)).toEqual(['a.md', 'b.md']);
    expect(s.edges).toEqual([{ from: 'a.md', to: 'b.md', kind: 'link' }]);
    expect(s.brainstorm?.map((x) => [x.ideaId, x.rationale])).toEqual([['i1', 'fits']]);
  });

  it('drops memories withheld now by id, with their edges, links and finding references', () => {
    const r = { ...base(), phases: [...base().phases, phase('perishability', [finding('perish-0', 'Two memories decayed', ['a.md', 'b.md'])])] };
    const s = scrubRecordWithheld(r, new Set(['b.md']));
    expect(s.memories.map((m) => m.id)).toEqual(['a.md']);
    expect(s.memories[0].links).toEqual([]);
    expect(s.edges).toEqual([]);
    // An echo family describes all its members together: one withheld member drops it.
    expect(s.phases[0].findings).toEqual([]);
    // A non-relation finding keeps its visible members.
    expect(s.phases[1].findings[0].memoryIds).toEqual(['a.md']);
  });

  it('drops a finding that names a withheld memory beside a visible one, in any field', () => {
    const z = mem('zebra_notes.md', { name: 'Zebra field notes' });
    const cases: Partial<DreamFinding>[] = [
      { title: 'a.md may derive from zebra_notes.md' },
      { detail: 'zebra_notes.md was read before a.md' },
      { action: 'add derived from [[zebra_notes]]' },
      { evidence: ['zebra_notes.md'] },
      { title: 'See Zebra field notes' },
    ];
    for (const over of cases) {
      const f = { ...finding('prov/p1', 'a.md is related', ['a.md', 'zebra_notes.md']), ...over };
      const r = record('d1', T, [mem('a.md'), z], { phases: [phase('provenance', [f])] });
      const json = JSON.stringify(scrubRecordWithheld(r, new Set(['zebra_notes.md'])));
      expect(json, JSON.stringify(over)).not.toContain('zebra_notes');
      expect(json, JSON.stringify(over)).not.toContain('Zebra field notes');
    }
  });

  it('drops an idea seeded from or titled after a withheld memory', () => {
    const seeded: IdeaEntry = { ...idea('i1', 'Follow up the thread'), seeds: [{ kind: 'memory-thread', source: 'zebra_notes.md', line: 1, text: 'thread', ts: T }] };
    const titled = idea('i2', 'Follow up the zebra_notes thread');
    const linked: IdeaEntry = { ...idea('i3', 'Index line'), seeds: [{ kind: 'memory-thread', source: 'MEMORY.md', line: 4, text: 'see notes', ts: T, files: ['zebra_notes.md'] }] };
    const r = record('d1', T, [mem('a.md'), mem('zebra_notes.md')], { ideas: [seeded, titled, linked, idea('i4', 'Measure recall')] });
    const s = scrubRecordWithheld(r, new Set(['zebra_notes.md']));
    expect(s.ideas?.map((i) => i.id)).toEqual(['i4']);
    expect(JSON.stringify(s)).not.toContain('zebra_notes');
  });

  it('drops a memory flagged withheld in the record', () => {
    const s = scrubRecord(record('d1', T, [a, mem('feedback_zebra.md', { name: 'ZebraQx', withheld: true })]));
    expect(s.memories.map((m) => m.id)).toEqual(['a.md']);
  });

  it('blanks a withheld operator note but keeps the idea', () => {
    const s = scrubRecord(record('d1', T, [a], { ideas: [{ ...idea('i1', 'Measure recall'), note: 'ask about the password' }] }));
    expect(s.ideas?.map((i) => i.id)).toEqual(['i1']);
    expect(s.ideas?.[0].note).toBeUndefined();
  });
});

describe('renderDreamWiki', () => {
  it('cleans every output, earlier records included, of memories withheld now by index flag', () => {
    const z = mem('feedback_zebra.md', { name: 'ZebraQx', description: 'zebra crossing QxDesc' });
    const older = record('dream-1', T - 86_400_000, [mem('a.md', { links: ['feedback_zebra'] }), z], { edges: [{ from: 'a.md', to: 'feedback_zebra.md', kind: 'link' }] as DreamSessionRecord['edges'] });
    const newer = record('dream-2', T, [mem('a.md')]);
    const files = renderDreamWiki([older, newer], { withheldIds: new Set(['feedback_zebra.md']) });
    expect(files.size).toBeGreaterThan(0);
    for (const [path, text] of files) {
      expect(text, path).not.toContain('ZebraQx');
      expect(text, path).not.toContain('feedback_zebra');
      expect(text, path).not.toContain('QxDesc');
    }
  });

  it('writes no withheld edge or brainstorm session to api/latest.json or api/sessions', () => {
    const r = record('dream-1', T, [mem('a.md'), mem('b.md')], {
      edges: [{ from: 'a.md', to: 'zz-fixture-private-note.md', kind: 'link' }, { from: 'a.md', to: 'b.md', kind: 'link' }] as DreamSessionRecord['edges'],
      ideas: [idea('i1', 'Measure recall')],
      brainstorm: [bs('i1', 'Measure recall', 'never surface QxBs')],
    });
    const files = renderDreamWiki([r]);
    const api = [...files].filter(([p]) => p === 'api/latest.json' || p.startsWith('api/sessions/'));
    expect(api.length).toBeGreaterThanOrEqual(2);
    for (const [path, text] of api) {
      expect(text, path).not.toContain('zz-fixture-private-note');
      expect(text, path).not.toContain('QxBs');
      expect(text, path).toMatch(/"to":\s*"b\.md"/);
    }
  });

  it('never writes a decision note in a withheld class', () => {
    const r = record('dream-1', T, [mem('a.md')], { ideas: [idea('i1', 'Measure recall')] });
    const files = renderDreamWiki([r], { decisions: { i1: { status: 'done', note: 'see the credential file' } } });
    for (const [path, text] of files) expect(text, path).not.toContain('credential file');
  });

  it('scrubs absolute user paths from hand-written notes and pieces', () => {
    const md = '# Thresholds\n\nScratch at /media/someone/ai/tmp/x.ts and /home/someone/y.ts.\n';
    const files = renderDreamWiki([record('dream-1', T, [mem('a.md')])], { notes: [{ slug: 'n', markdown: md }], creative: [{ slug: 'w', markdown: md }] });
    for (const [path, text] of files) {
      expect(text, path).not.toContain('/media/someone');
      expect(text, path).not.toContain('/home/someone');
    }
  });
});

describe('scrubHomePaths', () => {
  it('scrubs home directories and per-user mount points', () => {
    expect(scrubHomePaths('/media/someone/ai/x.ts')).toBe('~/ai/x.ts');
    expect(scrubHomePaths('/run/media/someone/disk/x')).toBe('~/disk/x');
    expect(scrubHomePaths('/mnt/someone/x')).toBe('~/x');
    expect(scrubHomePaths('at /home/someone/y.ts')).toBe('at ~/y.ts');
    expect(renderMarkdown('see /media/someone/z')).not.toContain('someone');
    expect(scrubHomePaths('file:///home/someone/y')).toBe('file://~/y');
  });

  it('leaves relative and URL paths that merely contain media or home', () => {
    for (const s of ['docs/media/logo.png', 'https://example.com/media/a.png', '[x](../media/a.png)', 'src/home/page.ts', 'a-/mnt/x']) {
      expect(scrubHomePaths(s), s).toBe(s);
    }
  });
});
