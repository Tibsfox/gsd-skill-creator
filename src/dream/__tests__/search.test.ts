import { describe, it, expect } from 'vitest';
import { buildSearchIndex, renderSearchFiles, searchScript, findingAnchor, noteText, SEARCH_CLIENT_JS, type SearchIndex } from '../search.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';
import type { IdeaEntry, IdeaSeed } from '../ideation.js';

const DAY = 86_400_000;
const T1 = Date.parse('2026-11-25T10:00:00Z');
const T2 = Date.parse('2026-12-09T10:00:00Z');

function mem(id: string, over: Partial<MemoryNote> = {}): MemoryNote {
  return { id, name: id.replace(/\.md$/, ''), description: 'about ' + id, type: 'feedback', modifiedMs: T1 - DAY, withheld: false, indexed: true, findingIds: [], links: [], ...over };
}
function finding(id: string, title: string, detail = 'detail', memoryIds: string[] = []): DreamFinding {
  return { id, title, detail, memoryIds, evidence: [], action: 'look', severity: 'review' };
}
function phase(id: string, findings: DreamFinding[]): DreamPhase {
  return { id, title: 'Phase ' + id, stage: 'stage', summary: '', papers: [], findings, stats: {} };
}
function seed(text: string, source = 'docs/plan.md'): IdeaSeed {
  return { kind: 'open-question', source, line: 1, text, ts: T1 };
}
function idea(id: string, title: string, seeds: IdeaSeed[] = []): IdeaEntry {
  return { id, title, kinds: ['open-question'], seeds, support: 1, freshness: 1, ageDays: 1, momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'd1', timesSeen: 1 };
}
function record(dreamId: string, now: number, memories: MemoryNote[], phases: DreamPhase[], ideas: IdeaEntry[] = []): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: false, sourceLabel: 'memory', gate: { fire: false, reason: '' },
    counts: { docs: memories.length, withheld: 0, signals: 0, sessionsSinceLast: 0 }, phases, memories, deviations: [], ideas,
  };
}

function fixture(): DreamSessionRecord[] {
  const old = record('dream-old', T1, [mem('feedback_gone.md')], [phase('echo', [finding('echo-1', 'Echo of consolidation rule', 'old copy'), finding('echo-2', 'Only in old dream', 'zebra crossing')])]);
  const now = record('dream-new', T2, [
    mem('feedback_consolidation.md', { name: 'Consolidation cadence', description: 'run the dream weekly', type: 'feedback' }),
    mem('project_harbor.md', { name: 'Harbor project', description: 'mentions consolidation in passing', type: 'project' }),
    mem('user_hidden.md', { name: 'HiddenFlagQx', withheld: true }),
    mem('reference_db-credentials.md', { name: 'db creds CredQx', type: 'reference' }),
  ], [phase('echo', [finding('echo-1', 'Echo of consolidation rule', 'new copy /home/someone/x'), finding('stale.3', 'Never-surface leak QxLeak', 'x')])],
  [idea('idea-0000abcd', 'Measure recall quality', [seed('sleep replay benchmark')]), idea('idea-0000cafe', 'Innocent title QxSeed', [seed('secret token', 'docs/x.md')]), idea('idea-0000beef', 'Fox Companies plan QxFox')]);
  return [old, now];
}

const NOTES = [
  { slug: 'roadmap', markdown: '# Roadmap ahead\n\nSome **orchestration** plans.\n- a private line QxPriv\n' },
];

/** Run the shipped client code with a fake window and no document. */
function client(): { search: (idx: SearchIndex, q: string, n?: number) => Array<{ doc: { k: string; t: string; u: string }; score: number }> } {
  const win: Record<string, unknown> = {};
  new Function('window', SEARCH_CLIENT_JS)(win);
  return { search: win.dreamSearch as never };
}

describe('buildSearchIndex', () => {
  const idx = buildSearchIndex(fixture(), NOTES);
  const json = JSON.stringify(idx);

  it('indexes memories of the latest dream with name, description and type, linking to memory pages', () => {
    const m = idx.docs.filter((d) => d.k === 'memory');
    expect(m.map((d) => d.u).sort()).toEqual(['memories/feedback_consolidation.html', 'memories/project_harbor.html']);
    const c = m.find((d) => d.u === 'memories/feedback_consolidation.html')!;
    expect(c).toMatchObject({ t: 'Consolidation cadence', s: 'feedback', x: 'run the dream weekly' });
  });

  it('excludes withheld memories, withheld findings, withheld ideas, withheld seeds and withheld note lines', () => {
    for (const s of ['HiddenFlagQx', 'CredQx', 'QxLeak', 'QxFox', 'QxSeed', 'secret token', 'QxPriv']) expect(json).not.toContain(s);
  });

  it('never writes absolute home paths', () => {
    expect(json).not.toMatch(/\/home\//);
  });

  it('links ideas to their anchor on ideas.html with seed texts as body', () => {
    const ideas = idx.docs.filter((d) => d.k === 'idea');
    expect(ideas).toHaveLength(1);
    const i = ideas[0];
    expect(i.u).toBe('ideas.html#idea-0000abcd');
    expect(i.x).toContain('sleep replay benchmark');
  });

  it('links findings to the session page anchor and keeps only the newest copy of a repeated finding', () => {
    const f = idx.docs.filter((d) => d.k === 'finding');
    const echo = f.filter((d) => d.t === 'Echo of consolidation rule');
    expect(echo).toHaveLength(1);
    expect(echo[0].u).toBe('sessions/dream-new.html#f-echo-1');
    expect(echo[0].x).toContain('new copy');
    expect(f.find((d) => d.t === 'Only in old dream')!.u).toBe('sessions/dream-old.html#f-echo-2');
    expect(findingAnchor('stale.3')).toBe('f-stale_3');
  });

  it('keeps same-title findings within one dream as separate documents', () => {
    const r = record('dream-one', T2, [], [phase('replay', [finding('replay-1', 'Friction hotspot', 'a'), finding('replay-2', 'Friction hotspot', 'b')])]);
    const u = buildSearchIndex([r]).docs.map((d) => d.u);
    expect(u).toEqual(['sessions/dream-one.html#f-replay-1', 'sessions/dream-one.html#f-replay-2']);
  });

  it('indexes notes by heading title and plain text', () => {
    const n = idx.docs.find((d) => d.k === 'note')!;
    expect(n).toMatchObject({ t: 'Roadmap ahead', u: 'notes/roadmap.html' });
    expect(n.x).toContain('orchestration');
    expect(n.x).not.toContain('**');
    expect(noteText('- [link text](http://x.invalid/a)')).toBe('link text');
  });

  it('shortens bodies, never titles or links, to fit maxBytes', () => {
    const big = record('dream-big', T2, [], [], Array.from({ length: 50 }, (_, k) => idea('idea-' + String(k).padStart(8, '0'), 'Idea number ' + k, [seed('lorem ipsum dolor '.repeat(15))])));
    const full = searchScript(buildSearchIndex([big], [], { maxBytes: 1e9 }));
    const small = buildSearchIndex([big], [], { maxBytes: 8_000 });
    const s = searchScript(small);
    expect(full.length).toBeGreaterThan(8_000);
    expect(new TextEncoder().encode(s).length).toBeLessThanOrEqual(8_000);
    expect(small.docs).toHaveLength(50);
    expect(small.docs[7].t).toBe('Idea number 7');
  });
});

describe('renderSearchFiles', () => {
  const files = renderSearchFiles(fixture(), NOTES);

  it('writes exactly search.html and api/search.js', () => {
    expect([...files.keys()].sort()).toEqual(['api/search.js', 'search.html']);
  });

  it('api/search.js assigns window.DREAM_SEARCH when evaluated as a script (file:// safe)', () => {
    const js = files.get('api/search.js')!;
    expect(js.startsWith('window.DREAM_SEARCH=')).toBe(true);
    const win: Record<string, unknown> = {};
    new Function('window', js)(win);
    expect((win.DREAM_SEARCH as SearchIndex).dreamId).toBe('dream-new');
  });

  it('cannot close a script tag from data', () => {
    const r = record('dream-x', T2, [mem('feedback_x.md', { name: 'evil </script><b>' })], []);
    const js = renderSearchFiles([r]).get('api/search.js')!;
    expect(js).not.toContain('</script>');
  });

  it('search.html loads the data script by relative path and has the search box', () => {
    const html = files.get('search.html')!;
    expect(html).toContain('<script src="api/search.js"></script>');
    expect(html).toContain('id="q"');
    expect(html).toContain('href="style.css"');
  });
});

describe('client search', () => {
  const idx = buildSearchIndex(fixture(), NOTES);
  const { search } = client();

  it('matches by token prefix', () => {
    expect(search(idx, 'orchestr').map((h) => h.doc.u)).toEqual(['notes/roadmap.html']);
  });

  it('requires every query token to match (AND)', () => {
    expect(search(idx, 'consolidation zzzz')).toEqual([]);
    expect(search(idx, 'harbor consolidation').map((h) => h.doc.u)).toEqual(['memories/project_harbor.html']);
  });

  it('ranks a title hit above a body hit (field weights)', () => {
    const r = search(idx, 'consolidation').map((h) => h.doc.u);
    expect(r[0]).toBe('memories/feedback_consolidation.html');
    expect(r.indexOf('memories/project_harbor.html')).toBeGreaterThan(r.indexOf('sessions/dream-new.html#f-echo-1'));
  });

  it('ranks an exact token above a prefix-only match in the same field', () => {
    const r = buildSearchIndex([record('d', T2, [mem('a.md', { name: 'dreamer' }), mem('b.md', { name: 'dream' })], [])]);
    expect(search(r, 'dream').map((h) => h.doc.t)).toEqual(['dream', 'dreamer']);
  });

  it('renders results into the page from the URL hash (DOM smoke test)', () => {
    type El = { id: string; value: string; textContent: string; className: string; href?: string; children: El[]; appendChild(c: El): void; addEventListener(): void };
    const mk = (id = ''): El => ({ id, value: '', textContent: '', className: '', children: [], appendChild(c) { this.children.push(c); }, addEventListener() {} });
    const els: Record<string, El> = { q: mk('q'), results: mk('results'), info: mk('info') };
    const doc = { getElementById: (id: string) => els[id] ?? null, createElement: () => mk() };
    const win: Record<string, unknown> = {};
    const loc = { hash: '#orchestr' };
    const hist = { replaceState() { throw new Error('file:// refuses'); } };
    new Function('window', renderSearchFiles(fixture(), NOTES).get('api/search.js')!)(win);
    new Function('window', 'document', 'location', 'history', SEARCH_CLIENT_JS)(win, doc, loc, hist);
    expect(els.q.value).toBe('orchestr');
    expect(els.results.children).toHaveLength(1);
    const link = els.results.children[0].children.find((c) => c.href !== undefined)!;
    expect(link.href).toBe('notes/roadmap.html');
    expect(link.textContent).toBe('Roadmap ahead');
    expect(els.info.textContent).toBe('1 results');
  });

  it('returns nothing for an empty query and honours the limit', () => {
    expect(search(idx, '  ')).toEqual([]);
    expect(search(idx, 'e', 2).length).toBeLessThanOrEqual(2);
  });
});
