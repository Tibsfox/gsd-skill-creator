import { describe, it, expect } from 'vitest';
import { buildAgenda, markAgendaItem, agendaCoverage, formatAgenda, coveredRefs, MIN_SKIP_NOTE } from '../agenda.js';
import { parseDreamArgs } from '../../cli/commands/dream.js';
import { ideaId } from '../ideation.js';
import { isUnwired, surveyProject } from '../survey.js';
import type { DreamSessionRecord } from '../types.js';
import type { IdeaEntry } from '../ideation.js';
import { identityKeyOf, judgeFinding, type FindingVerdicts } from '../verdicts.js';

const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);

function idea(id: string, board: 'work' | 'research' | 'inventory', extra: Partial<IdeaEntry> = {}): IdeaEntry {
  return { id, title: 'idea ' + id, kinds: [board === 'work' ? 'followup' : board === 'research' ? 'open-question' : 'unwritten-concept'] as IdeaEntry['kinds'],
    seeds: [], support: 1, freshness: 0.5, ageDays: 3, momentum: 0, builtOverlap: 0, status: 'open', board, firstSeen: 'd0', timesSeen: 1, ...extra };
}

function record(): DreamSessionRecord {
  return {
    schema: 1, dreamId: 'dream-x', now: NOW, lastDreamTs: 0, full: true, sourceLabel: 's', gate: { fire: false, reason: '' },
    counts: { docs: 1, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [
      { id: 'authority', title: 'Authority', stage: 'Hypnagogia', summary: '', papers: [{ arxiv: '2608.01679', use: 'labels' }],
        findings: [{ id: 'auth-1', title: 'no why', detail: '', memoryIds: [], evidence: [], action: '', severity: 'review' }], stats: {} },
      { id: 'rem', title: 'REM', stage: 'REM', summary: '', papers: [{ arxiv: '2607.16256', use: 'bridges' }],
        findings: [{ id: 'rem-1', title: 'bridge', detail: '', memoryIds: [], evidence: [], action: '', severity: 'info' }], stats: {} },
      { id: 'survey', title: 'Survey', stage: 'Dream walk', summary: '', papers: [],
        findings: [{ id: 's-1', title: 'unwired', detail: '', memoryIds: [], evidence: [], action: '', severity: 'review' }], stats: {} },
    ],
    memories: [], deviations: [],
    ideas: [idea('idea-00000001', 'work'), idea('idea-00000002', 'work'), idea('idea-00000003', 'research', { bridge: { arxiv: '2601.00001', text: '', source: '' } }),
      idea('idea-00000004', 'inventory'), idea('idea-00000005', 'work', { status: 'done' })],
    project: { areas: [{ path: 'src/foo', kind: 'src', files: 20, tests: 2, lastChangeMs: null, commits90: 0, adoption: { wired: false } as never }], unwritten: [], gitAvailable: true, gitWindowDays: 365 } as never,
  };
}

describe('dream agenda', () => {
  it('builds one item per flagged phase, open ideas per board, papers, notes and the fixed stations', () => {
    const a = buildAgenda(record(), { now: NOW, notes: [{ slug: 'old', markdown: '# Old\nVerdict: FAIL', mtimeMs: 1 }, { slug: 'quiet', markdown: '# Quiet\nall good' }] });
    const by = (s: string) => a.items.filter((i) => i.station === s).map((i) => i.ref);
    expect(by('findings')).toEqual(['authority']); // rem has only info findings; survey goes to the project station
    expect(by('work')).toEqual(['idea-00000001', 'idea-00000002']); // the done idea is not on the agenda
    expect(by('research')).toEqual(['idea-00000003']);
    expect(by('inventory')).toEqual(['idea-00000004']);
    expect(by('papers').sort()).toEqual(['2607.16256', '2608.01679']);
    expect(by('notes')).toEqual(['old']);
    expect(by('explore')).toEqual(['leverage', 'connection']);
    expect(by('synthesis')).toEqual(['index', 'operator']);
    expect(new Set(a.items.map((i) => i.id)).size).toBe(a.items.length);
    expect(a.items.every((i) => i.status === 'open')).toBe(true);
  });

  it('leaves out ideas the operator decided and refs an earlier agenda covered', () => {
    const first = buildAgenda(record(), { now: NOW });
    const marked = markAgendaItem(first, first.items.find((i) => i.ref === 'idea-00000001')!.id, 'skipped', { now: NOW + 60_000, note: 'already shipped in an earlier release' });
    expect(coveredRefs([marked]).get('work')?.has('idea-00000001')).toBe(true);
    const next = buildAgenda(record(), { now: NOW + 1, previous: [marked], decisions: { 'idea-00000002': { status: 'accepted' } } as never });
    expect(next.items.filter((i) => i.station === 'work')).toEqual([]);
    // findings repeat every session
    expect(next.items.some((i) => i.station === 'findings')).toBe(true);
  });

  it('requires an artifact for done and a reason for skip, and tracks coverage', () => {
    let a = buildAgenda(record(), { now: NOW });
    const [x, y] = a.items;
    expect(() => markAgendaItem(a, x!.id, 'done', { now: NOW })).toThrow(/artifact/);
    expect(() => markAgendaItem(a, x!.id, 'skipped', { now: NOW, note: 'short' })).toThrow(String(MIN_SKIP_NOTE));
    expect(() => markAgendaItem(a, 'nope-1', 'done', { now: NOW, artifact: 'a.md' })).toThrow(/no item/);
    a = markAgendaItem(a, x!.id, 'done', { now: NOW + 30 * 60_000, artifact: 'notes/a.md' });
    a = markAgendaItem(a, y!.id, 'skipped', { now: NOW + 90 * 60_000, note: 'nothing to do: the finding is a known false positive' });
    let c = agendaCoverage(a);
    expect([c.done, c.skipped, c.open + 2, c.complete, c.elapsedMin, c.artifacts]).toEqual([1, 1, a.items.length, false, 90, 1]);
    for (const i of a.items) if (i.status === 'open') a = markAgendaItem(a, i.id, 'done', { now: NOW + 100 * 60_000, artifact: 'notes/b.md' });
    c = agendaCoverage(a);
    expect(c.complete).toBe(true);
    expect(formatAgenda(a)).toContain('The session is complete.');
    // reopen clears the mark
    a = markAgendaItem(a, x!.id, 'open', { now: NOW });
    expect(a.items[0]).not.toHaveProperty('artifact');
    expect(agendaCoverage(a).complete).toBe(false);
  });

  it('an earlier agenda moves the findings station past nothing: only verdicts do, by content key', () => {
    // Until 2026-12-13 a finding an earlier agenda handed out was parked without a verdict (path B);
    // now covers only records what an item handed out, under the key the ledger uses.
    const r = record();
    // Word titles: the ledger key normalises numbers, so "flag 0" and "flag 1" would be one finding to it.
    const W = ['alpha', 'bravo', 'charlie', 'delta', 'echo'];
    r.phases[0]!.findings = W.map((w, k) => ({ id: 'auth-' + k, title: 'flag ' + w, detail: '', memoryIds: [], evidence: [], action: '', severity: 'review' as const }));
    let a = buildAgenda(r, { now: NOW });
    const f = a.items.find((i) => i.station === 'findings')!;
    expect(f.covers).toEqual(r.phases[0]!.findings.slice(0, 3).map((x) => identityKeyOf(r, 'authority', x)));
    expect(f.findings).toEqual(['auth-0', 'auth-1', 'auth-2']);
    a = markAgendaItem(a, f.id, 'done', { now: NOW, artifact: 'n.md' });
    // positional ids shift; the content key does not
    r.phases[0]!.findings = [...r.phases[0]!.findings].reverse().map((x, k) => ({ ...x, id: 'auth-' + k }));
    const next = buildAgenda(r, { now: NOW + 1, previous: [a] });
    const g = next.items.find((i) => i.station === 'findings')!;
    expect(g.prompt).toContain('(flag echo)');
    expect(g.title).toContain('2 more waiting');
    // Verdicts on three of them move the station on.
    let ledger: FindingVerdicts = {};
    for (const id of ['auth-4', 'auth-3', 'auth-2']) { const res = judgeFinding(r, id, 'real', { nowMs: NOW + 2 }, ledger); if ('error' in res) throw new Error(res.error); ledger = res.verdicts; }
    const after = buildAgenda(r, { now: NOW + 3, previous: [a], verdicts: ledger }).items.find((i) => i.station === 'findings')!;
    expect(after.findings).toEqual(['auth-0', 'auth-1']); // engine order
    expect(after.prompt).toContain('(flag delta)');
    expect(after.prompt).toContain('(flag echo)');
  });

  it('tells templated findings apart by their members, and keeps memory ids out of the key', () => {
    const r = record();
    r.phases[0]!.findings = Array.from({ length: 4 }, (_, k) => ({ id: 'd-' + k, title: 'Index line 84 names a path that does not exist', detail: '', memoryIds: ['m' + k + '.md'], evidence: ['line 84'], action: '', severity: 'review' as const }));
    let a = buildAgenda(r, { now: NOW });
    const f = a.items.find((i) => i.station === 'findings')!;
    expect(new Set(f.covers).size).toBe(3);
    expect(f.covers!.join(' ')).not.toContain('m0.md');
    a = markAgendaItem(a, f.id, 'done', { now: NOW, artifact: 'n.md' });
    // No verdict was recorded, so the same three come back: marking an item done takes nothing out of review.
    const g = buildAgenda(r, { now: NOW + 1, previous: [a] }).items.find((i) => i.station === 'findings')!;
    expect(g.covers).toEqual(f.covers);
  });

  it('leaves out notes an earlier agenda produced', () => {
    let a = buildAgenda(record(), { now: NOW });
    a = markAgendaItem(a, 'measure-1', 'done', { now: NOW, artifact: '.planning/dream-wiki/notes/s2-measure.md' });
    const notes = [{ slug: 's2-measure', markdown: '# M\nproposal', mtimeMs: 9 }, { slug: 'older-spec', markdown: '# Spec\nnext step', mtimeMs: 1 }];
    expect(buildAgenda(record(), { now: NOW + 1, previous: [a], notes }).items.filter((i) => i.station === 'notes').map((i) => i.ref)).toEqual(['older-spec']);
  });

  it('does not put an area on the project station when a work item already covers it', () => {
    const r = record();
    r.ideas = [idea('idea-0000000a', 'work', { title: 'Wire src/foo into a shipped entry point' })];
    const a = buildAgenda(r, { now: NOW });
    expect(a.items.filter((i) => i.station === 'work').map((i) => i.ref)).toEqual(['idea-0000000a']);
    expect(a.items.filter((i) => i.station === 'project')).toEqual([]);
  });

  it('prints the protocol and station methods', () => {
    const md = formatAgenda(buildAgenda(record(), { now: NOW }), { protocol: true });
    expect(md).toContain('## How to run the session');
    expect(md).toContain('not when time runs out');
    expect(md).toContain('The session is not over.');
    // the session records finding verdicts itself; idea decisions stay with the operator
    expect(md).toContain('dream judge <id> <verdict> --note <note path>');
    expect(md).toContain('never record idea decisions');
  });
});

/**
 * The findings station and the verdict ledger. Expected behaviour comes from
 * the ledger rules (verdicts.ts): a finding whose verdict stands needs no
 * review slot; one with no verdict, or a re-opened or expired one, does; a
 * verdict never removes a finding from the record. Fixtures are synthetic.
 */
describe('dream agenda: findings that carry a verdict', () => {
  const HASH = (k: number, edited = false) => 'hash-' + k + (edited ? '-edited' : '');
  /** authority: five review findings, one member each; echo: one review finding with no member. */
  function judgedRecord(edited: number[] = []): DreamSessionRecord {
    const r = record();
    r.phases[0]!.findings = Array.from({ length: 5 }, (_, k) => ({ id: 'authority/auth-' + k, title: 'flag ' + k, detail: '', memoryIds: ['topic-' + k + '.md'], evidence: [], action: '', severity: 'review' as const }));
    r.phases.push({ id: 'echo', title: 'Echo scan', stage: 'NREM', summary: '', papers: [],
      findings: [{ id: 'echo/echo-0', title: 'family', detail: 'two notes say the same', memoryIds: [], evidence: [], action: '', severity: 'attention' }], stats: {} });
    r.memories = Array.from({ length: 5 }, (_, k) => ({ id: 'topic-' + k + '.md', name: 'topic-' + k, description: '', type: 'feedback', modifiedMs: 1, withheld: false, indexed: true, findingIds: [], links: [], bodyHash: HASH(k, edited.includes(k)) }));
    return r;
  }
  function judge(r: DreamSessionRecord, ids: string[], at = NOW, expiresDays?: number): FindingVerdicts {
    let ledger: FindingVerdicts = {};
    for (const id of ids) {
      const res = judgeFinding(r, id, 'real', { nowMs: at, ...(expiresDays ? { expiresDays } : {}) }, ledger);
      if ('error' in res) throw new Error(res.error);
      ledger = res.verdicts;
    }
    return ledger;
  }
  const findingsOf = (a: ReturnType<typeof buildAgenda>) => a.items.filter((i) => i.station === 'findings');

  it('lists only findings that still need a reviewer and counts the judged ones', () => {
    const r = judgedRecord();
    const a = buildAgenda(r, { now: NOW + 1000, verdicts: judge(r, ['authority/auth-0', 'authority/auth-2']) });
    const item = findingsOf(a).find((i) => i.ref === 'authority')!;
    expect(item.title).toContain('5 flagged');
    expect(item.title).toContain('2 already judged, not listed');
    for (const id of ['authority/auth-1', 'authority/auth-3', 'authority/auth-4']) expect(item.prompt).toContain(id);
    for (const id of ['authority/auth-0', 'authority/auth-2']) expect(item.prompt).not.toContain(id);
    expect(item.covers).toHaveLength(3);
    expect(item.prompt).toContain('dream judge <id> <verdict> --note <note path>');
    // the record still holds all five: a verdict hides nothing
    expect(r.phases[0]!.findings).toHaveLength(5);
  });

  it('creates no item for a phase whose flagged findings are all judged, and says so in the header', () => {
    const r = judgedRecord();
    const all = ['authority/auth-0', 'authority/auth-1', 'authority/auth-2', 'authority/auth-3', 'authority/auth-4'];
    const one = buildAgenda(r, { now: NOW + 1000, verdicts: judge(r, all) });
    expect(findingsOf(one).map((i) => i.ref)).toEqual(['echo']);
    expect(one.judgedPhases).toEqual(['authority']);
    expect(formatAgenda(one)).toContain('findings: 1 phase fully judged, skipped');

    const both = buildAgenda(r, { now: NOW + 1000, verdicts: judge(r, [...all, 'echo/echo-0']) });
    expect(findingsOf(both)).toEqual([]);
    expect(both.judgedPhases).toEqual(['authority', 'echo']);
    expect(formatAgenda(both)).toContain('findings: 2 phases fully judged, skipped');
    // marking an item keeps the count on the agenda
    expect(markAgendaItem(both, 'measure-1', 'done', { now: NOW + 2000, artifact: 'notes/m.md' }).judgedPhases).toEqual(['authority', 'echo']);

    // no ledger, or an empty one: nothing is skipped and the header does not mention it
    for (const plain of [buildAgenda(r, { now: NOW }), buildAgenda(r, { now: NOW, verdicts: {} })]) {
      expect(findingsOf(plain).map((i) => i.ref)).toEqual(['authority', 'echo']);
      expect(plain).not.toHaveProperty('judgedPhases');
      expect(formatAgenda(plain)).not.toContain('fully judged');
    }
  });

  it('hands a finding out again when a member body changed, with what changed since the verdict', () => {
    const r = judgedRecord();
    const all = ['authority/auth-0', 'authority/auth-1', 'authority/auth-2', 'authority/auth-3', 'authority/auth-4'];
    const ledger = judge(r, all);
    let earlier = buildAgenda(r, { now: NOW - 5000 });
    earlier = markAgendaItem(earlier, findingsOf(earlier).find((i) => i.ref === 'authority')!.id, 'done', { now: NOW - 4000, artifact: 'notes/a.md' });

    const edited = judgedRecord([1]); // topic-1.md has a new body hash in the next dream
    const next = buildAgenda(edited, { now: NOW + 86_400_000, verdicts: ledger, previous: [earlier] });
    const item = findingsOf(next).find((i) => i.ref === 'authority')!;
    // These authority findings carry no line evidence, so they are lists of one member: the edited member is the delta.
    expect(item.prompt).toMatch(/authority\/auth-1 \([^)]*1 of 1 members new or edited since real on 2026-12-10[^)]*\)/);
    for (const id of ['authority/auth-0', 'authority/auth-2', 'authority/auth-3', 'authority/auth-4']) expect(item.prompt).not.toContain(id);
    expect(item.title).toContain('4 already judged, not listed');
    expect(next.judgedPhases).toBeUndefined();
  });

  it('hands a finding out again once its verdict has expired', () => {
    const r = judgedRecord();
    const ledger = { ...judge(r, ['authority/auth-0', 'authority/auth-1', 'authority/auth-2', 'authority/auth-3']), ...judge(r, ['authority/auth-4'], NOW, 7) };
    const within = buildAgenda(r, { now: NOW + 6 * 86_400_000, verdicts: ledger });
    expect(within.judgedPhases).toEqual(['authority']);
    const after = buildAgenda(r, { now: NOW + 8 * 86_400_000, verdicts: ledger });
    const item = findingsOf(after).find((i) => i.ref === 'authority')!;
    expect(item.prompt).toMatch(/authority\/auth-4 \([^)]*expired[^)]*\)/);
    expect(item.title).toContain('4 already judged, not listed');
  });

  it('hands out unjudged findings an earlier agenda covered: no exit from review without a verdict', () => {
    const r = judgedRecord();
    let earlier = buildAgenda(r, { now: NOW - 5000 });
    earlier = markAgendaItem(earlier, findingsOf(earlier).find((i) => i.ref === 'authority')!.id, 'done', { now: NOW - 4000, artifact: 'notes/a.md' });
    const next = buildAgenda(r, { now: NOW, verdicts: judge(r, ['authority/auth-4']), previous: [earlier] });
    const item = findingsOf(next).find((i) => i.ref === 'authority')!;
    for (const id of ['authority/auth-0', 'authority/auth-1', 'authority/auth-2']) expect(item.prompt).toContain(id);
    expect(item.prompt).not.toContain('authority/auth-4');
    expect(item.title).toContain('1 already judged, not listed');
    expect(item.title).toContain('1 more waiting');
  });
});

describe('idea ids ignore volatile survey counts', () => {
  it('keeps the id when file, test or reference counts change', () => {
    const w = (t: number, f: number) => 'Wire src/agc into a shipped entry point or record why it stays off (adoption test-only, ' + t + ' test importers, ' + f + ' files).';
    expect(ideaId('src/agc', w(33, 96))).toBe(ideaId('src/agc', w(34, 97)));
    const c = (n: number) => 'Write the College concept elec-x (electronics); ' + n + ' concept' + (n === 1 ? '' : 's') + ' already refer to it.';
    expect(ideaId('d', c(1))).toBe(ideaId('d', c(3)));
    expect(ideaId('d', 'Grow the thin College department x (2 concepts).')).toBe(ideaId('d', 'Grow the thin College department x (5 concepts).'));
    // other text still changes the id
    expect(ideaId('src/agc', w(33, 96))).not.toBe(ideaId('src/aminet', w(33, 96)));
    expect(ideaId('d', 'Rename build target 2')).not.toBe(ideaId('d', 'Rename build target 3'));
  });
});

describe('survey with live reach', () => {
  it('does not list a module the live tool reached as unwired, and counts it', () => {
    const ad = { status: 'test-only', reachable: false, realCallers: 0, testCount: 3, allowlisted: false };
    const areas = [
      { path: 'src/a', kind: 'src-module' as const, files: 5, tests: 1, lastChangeMs: null, commits90: 0, adoption: ad },
      { path: 'src/b', kind: 'src-module' as const, files: 5, tests: 1, lastChangeMs: null, commits90: 0, adoption: { ...ad, reachable: true, reachedLive: true } },
    ];
    expect(areas.map(isUnwired)).toEqual([true, false]);
    const { phase, seeds } = surveyProject({ areas, unwritten: [], baselineVersion: 'v1', gitAvailable: false, gitWindowDays: 365, liveReach: true }, NOW);
    expect(seeds.filter((s) => s.kind === 'module-wiring').map((s) => s.source)).toEqual(['src/a']);
    expect(phase.stats['wired since baseline']).toBe(1);
    expect(phase.stats['adoption baseline']).toBe('v1 + live reach');
  });
});

describe('survey near-miss concepts', () => {
  it('seeds a retarget, not a write, when the target matches an existing id but for the prefix', () => {
    const unwritten = [
      { target: 'elec-bolometer-ppm', dept: 'electronics', nearMiss: 'elc-1.13-bolometer-ppm', from: [{ file: 'a.ts', line: 1 }], ts: 0 },
      { target: 'elec-load-line', dept: 'electronics', from: [{ file: 'b.ts', line: 2 }, { file: 'c.ts', line: 3 }], ts: 0 },
    ];
    const { phase, seeds } = surveyProject({ areas: [], unwritten, baselineVersion: null, gitAvailable: false, gitWindowDays: 365 }, NOW);
    expect(seeds.map((s) => s.text)).toEqual([
      'Retarget elec-bolometer-ppm to the existing College concept elc-1.13-bolometer-ppm (electronics); 1 concept already refer to it.',
      'Write the College concept elec-load-line (electronics); 2 concepts already refer to it.',
    ]);
    expect(phase.findings.find((f) => f.id === 'unwritten-electronics')!.detail).toContain('1 of them differ from an existing concept id only in the prefix');
  });
});

describe('dream agenda arguments', () => {
  it('parses show, new and marks', () => {
    expect(parseDreamArgs(['agenda'])).toMatchObject({ subcommand: 'agenda' });
    expect(parseDreamArgs(['agenda', '--new', '--limit', '3'])).toMatchObject({ subcommand: 'agenda', newAgenda: true, limit: 3 });
    expect(parseDreamArgs(['agenda', 'work-2', 'done', '--artifact', 'notes/x.md'])).toMatchObject({ agendaItem: 'work-2', agendaMark: 'done', artifact: 'notes/x.md' });
    expect(parseDreamArgs(['agenda', 'work-2', 'skip', '--note', 'nothing to do here at all'])).toMatchObject({ agendaMark: 'skipped' });
  });
  it('rejects malformed marks and misplaced flags', () => {
    expect(parseDreamArgs(['agenda', 'work-2']).error).toMatch(/needs an item and a mark/);
    expect(parseDreamArgs(['agenda', 'Work', 'done']).error).toMatch(/not an agenda item id/);
    expect(parseDreamArgs(['agenda', 'work-2', 'maybe']).error).toMatch(/unknown mark/);
    expect(parseDreamArgs(['agenda', 'work-2', 'skip', '--artifact', 'x']).error).toMatch(/--artifact/);
    expect(parseDreamArgs(['digest', '--new']).error).toMatch(/--new/);
    expect(parseDreamArgs(['agenda', '--dry-run']).error).toMatch(/dry-run/);
    expect(parseDreamArgs(['digest', '--note', 'x']).error).toMatch(/--note/);
  });
});
