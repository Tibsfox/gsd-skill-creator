/**
 * Lane "ideas", item 8 of the 2026-12-10 review: idea boards, digest quotas,
 * the actionability term, no new memory-thread seeds, and the WIP limit.
 * Expected values come from the review note, not from the implementation.
 */
import { describe, expect, it } from 'vitest';
import { ideaBoard, rankScore, runIdeation, type IdeaEntry, type IdeaSeed, type SeedKind } from '../ideation.js';
import { dreamDigest, formatDigest, selectDigestIdeas, DEFAULT_DIGEST_QUOTAS, IDEA_WIP_DREAMS } from '../digest.js';
import type { DreamSessionRecord } from '../types.js';

const NOW = Date.UTC(2026, 11, 10);

function idea(id: string, kind: SeedKind, extra: Partial<IdeaEntry> = {}): IdeaEntry {
  return {
    id, title: 'Idea ' + id, kinds: [kind],
    seeds: [{ kind, source: 'docs/x.md', line: 1, text: 'Idea ' + id, ts: NOW }],
    support: 1, freshness: 1, ageDays: 0, momentum: 0, builtOverlap: 0,
    status: 'open', firstSeen: 'd0', timesSeen: 1, ...extra,
  };
}

function record(ideas: IdeaEntry[], extra: Partial<DreamSessionRecord> = {}): DreamSessionRecord {
  return {
    schema: 1, dreamId: 'd1', now: NOW, lastDreamTs: 0, full: false, sourceLabel: 'test',
    gate: { fire: false, reason: '' }, counts: { docs: 0, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: [], memories: [], deviations: [], ideas, ...extra,
  };
}

describe('idea boards', () => {
  it('maps each kind to the board the note names', () => {
    const want: Record<string, string> = {
      'module-wiring': 'work', followup: 'work', 'memory-gap': 'work', 'code-note': 'work',
      'open-question': 'research', paper: 'research', 'concept-gap': 'inventory',
    };
    for (const [k, b] of Object.entries(want)) expect(ideaBoard({ kinds: [k as SeedKind] })).toBe(b);
  });

  it('derives the board for records written before boards existed and honours a stored one', () => {
    const old = idea('a', 'open-question');
    expect('board' in old).toBe(false);
    expect(ideaBoard(old)).toBe('research');
    expect(ideaBoard({ kinds: ['concept-gap'], board: 'work' })).toBe('work');
  });

  it('runIdeation puts the board on every idea and seeds nothing from MEMORY.md index lines', () => {
    const seeds: IdeaSeed[] = [
      { kind: 'open-question', source: 'docs/research/a.md', line: 3, text: 'Does retrieval of episodic traces beat consolidation here?', ts: NOW },
      { kind: 'followup', source: '.planning/b.md', line: 5, text: 'Wire the quarantine ledger into the gateway command', ts: NOW },
      { kind: 'concept-gap', source: '.college/c', line: 1, text: 'Write the College concept elec-load-line-analysis (electronics)', ts: NOW },
      { kind: 'memory-thread', source: 'MEMORY.md', line: 9, text: 'Top-up of the December campaign is pending for later', ts: NOW },
    ];
    const { ideas, seedCounts } = runIdeation({ dreamId: 'd1', now: NOW, seeds, srcTerms: new Set(), recentMemoryTexts: [], decisions: {}, history: new Map() });
    expect(ideas.map((i) => i.board).sort()).toEqual(['inventory', 'research', 'work']);
    expect(ideas.some((i) => i.kinds.includes('memory-thread'))).toBe(false);
    expect(seedCounts['memory-thread']).toBeUndefined();
  });
});

describe('actionability in rankScore', () => {
  const base = { kinds: ['followup' as SeedKind], freshness: 1, support: 1, momentum: 0, status: 'open' as const };
  it('ranks an idea that names a locator above the same idea without one', () => {
    const plain = rankScore({ ...base, title: 'Tidy the replay labels someday' });
    expect(rankScore({ ...base, title: 'Tidy the labels in src/dream/replay.ts' })).toBeGreaterThan(plain);
    expect(rankScore({ ...base, title: 'Feed trace reads into selectRegion' })).toBeGreaterThan(plain);
    expect(rankScore({ ...base, title: 'Re-run npx vitest run on the dream suite' })).toBeGreaterThan(plain);
  });
  it('adds more when the idea also names a done-check', () => {
    const loc = rankScore({ ...base, title: 'Tidy the labels in src/dream/replay.ts' });
    expect(rankScore({ ...base, title: 'Tidy the labels in src/dream/replay.ts until the replay tests pass' })).toBeGreaterThan(loc);
  });
  it('reads the seeds too, and leaves the score unchanged when neither title nor seeds are given', () => {
    const withSeed = rankScore({ ...base, title: 'Tidy labels', seeds: [{ kind: 'followup', source: 'x.md', line: 1, text: 'see src/dream/replay.ts', ts: 0 }] });
    expect(withSeed).toBeGreaterThan(rankScore({ ...base, title: 'Tidy labels' }));
    expect(rankScore(base)).toBeCloseTo(0.6 * 1 * 1, 10);
  });
});

describe('digest quotas and WIP limit', () => {
  const many = [
    ...Array.from({ length: 4 }, (_, k) => idea('r' + k, 'open-question')),
    ...Array.from({ length: 8 }, (_, k) => idea('w' + k, k % 2 ? 'followup' : 'module-wiring')),
    ...Array.from({ length: 5 }, (_, k) => idea('c' + k, 'concept-gap')),
  ];

  it('defaults to up to 5 work, 2 research and 0 inventory ideas', () => {
    expect(DEFAULT_DIGEST_QUOTAS).toEqual({ work: 5, research: 2, inventory: 0 });
    const d = dreamDigest(record(many));
    const count = (b: string) => d.ideas.filter((i) => i.board === b).length;
    expect([count('work'), count('research'), count('inventory')]).toEqual([5, 2, 0]);
  });

  it('takes per-board quotas from options', () => {
    const d = dreamDigest(record(many), undefined, undefined, undefined, { quotas: { work: 1, research: 0, inventory: 3 } });
    expect(d.ideas.map((i) => i.board)).toEqual(['work', 'inventory', 'inventory', 'inventory']);
  });

  it('keeps a slot for each board when a limit is smaller than the quota sum', () => {
    const d = dreamDigest(record(many), 3);
    expect(d.ideas.length).toBe(3);
    expect(d.ideas.filter((i) => i.board === 'research').length).toBe(1);
    expect(formatDigest(d).split('\n').length).toBeLessThanOrEqual(3 * 2 + 8);
  });

  it('drops an idea undecided for more than the WIP limit, keeps accepted ones, and does not delete it', () => {
    expect(IDEA_WIP_DREAMS).toBe(5);
    const ideas = [
      idea('stale', 'followup', { timesSeen: IDEA_WIP_DREAMS + 1 }),
      idea('edge', 'followup', { timesSeen: IDEA_WIP_DREAMS }),
      idea('acc', 'followup', { timesSeen: 9, status: 'accepted' }),
    ];
    const rec = record(ideas);
    const d = dreamDigest(rec);
    expect(d.ideas.map((i) => i.id).sort()).toEqual(['acc', 'edge']);
    expect(d.heldBack).toBe(1);
    expect(rec.ideas!.map((i) => i.id)).toContain('stale');
    expect(formatDigest(d)).toContain('1 undecided idea(s) past the WIP limit');
  });

  it('leaves out ideas from old records made only of MEMORY.md index-line seeds', () => {
    const d = dreamDigest(record([idea('thread', 'memory-thread'), idea('fu', 'followup')]));
    expect(d.ideas.map((i) => i.id)).toEqual(['fu']);
  });

  it('does not read prose words or arXiv ids as a locator or a check', () => {
    const base = { kinds: ['open-question' as SeedKind], freshness: 1, support: 1, momentum: 0, status: 'open' as const };
    expect(rankScore({ ...base, title: 'Until arXiv 2605.12978 is read, nobody knows whether it passes' })).toBeCloseTo(1, 10);
  });

  it('skips closed ideas and ranks within a board by the recomputed score', () => {
    const ideas = [
      idea('vague', 'followup', { title: 'Think about the labels' }),
      idea('done', 'followup', { status: 'done' }),
      idea('loc', 'followup', { title: 'Fix the labels in src/dream/replay.ts' }),
    ];
    expect(selectDigestIdeas(ideas).ideas.map((i) => i.id)).toEqual(['loc', 'vague']);
  });
});
