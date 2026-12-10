import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  brainstormIdeas,
  renderBrainstormMarkdown,
  recommendPathwayFor,
  PATHWAY_TABLE,
  BRIDGE_TECHNIQUES,
} from '../brainstorm-bridge.js';
import { PathwayRouter } from '../../brainstorm/pathways/router.js';
import type { IdeaEntry, IdeaSeed, SeedKind } from '../ideation.js';

function seed(kind: SeedKind, source: string, text: string, arxiv?: string): IdeaSeed {
  const s: IdeaSeed = { kind, source, line: 3, text, ts: 0 };
  if (arxiv) s.arxiv = arxiv;
  return s;
}

function idea(id: string, title: string, kinds: SeedKind[], extra: Partial<IdeaEntry> = {}): IdeaEntry {
  return {
    id, title, kinds,
    seeds: kinds.map((k, i) => seed(k, 'docs/research/note-' + i + '.md', title)),
    support: 1, freshness: 0.9, ageDays: 2, momentum: 0, builtOverlap: 0,
    status: 'open', firstSeen: 'dream-1', timesSeen: 1,
    ...extra,
  };
}

const IDEAS: IdeaEntry[] = [
  idea('idea-0001', 'Why does the gate flake under load on the runner?', ['open-question']),
  idea('idea-0002', 'Adaptive retrieval budgets for vector memory recall', ['paper'], {
    bridge: { arxiv: '2611.12345', text: 'Budgeted recall for agents', source: 'docs/picks.md:4' }, support: 2,
  }),
  idea('idea-0003', 'Wire the orbit planner into the CLI', ['module-wiring']),
  idea('idea-0004', 'Dismissed thing about colour themes', ['followup'], { status: 'dismissed' }),
  idea('idea-0005', 'Accepted thing about release notes', ['followup'], { status: 'accepted' }),
  idea('idea-0006', 'Write the missing concept page for tidal forcing', ['concept-gap']),
];

afterEach(() => vi.restoreAllMocks());

describe('brainstormIdeas', () => {
  it('is deterministic for a given seed and reads no clock', () => {
    vi.spyOn(Date, 'now').mockImplementation(() => { throw new Error('clock read'); });
    const a = brainstormIdeas(IDEAS, { limit: 10, seed: 's1' });
    const b = brainstormIdeas(IDEAS, { limit: 10, seed: 's1' });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.length).toBeGreaterThan(0);
  });

  it('lets the seed vary prompt variants', () => {
    const paper = [idea('idea-p', 'Contrastive skill embeddings for routing', ['paper'])];
    const outs = new Set(['a', 'b', 'c', 'd', 'e', 'f'].map((s) => JSON.stringify(brainstormIdeas(paper, { limit: 1, seed: s }))));
    expect(outs.size).toBeGreaterThan(1);
  });

  it('takes only open ideas, in input order, up to the limit', () => {
    const ids = (limit: number) => [...new Set(brainstormIdeas(IDEAS, { limit, seed: 'x' }).map((s) => s.ideaId))];
    expect(ids(2)).toEqual(['idea-0001', 'idea-0002']);
    expect(ids(10)).toEqual(['idea-0001', 'idea-0002', 'idea-0003', 'idea-0006']);
    expect(brainstormIdeas(IDEAS, { limit: 0, seed: 'x' })).toEqual([]);
    expect(brainstormIdeas(IDEAS, { limit: Number.NaN, seed: 'x' })).toEqual([]);
  });

  it('runs each idea through two or three distinct supported techniques', () => {
    const out = brainstormIdeas(IDEAS, { limit: 10, seed: 'x' });
    const by = new Map<string, string[]>();
    for (const s of out) by.set(s.ideaId, [...(by.get(s.ideaId) ?? []), s.technique]);
    // single kind, one source, no bridge: two techniques
    expect(by.get('idea-0001')).toHaveLength(2);
    // bridge and two sources: three techniques
    expect(by.get('idea-0002')).toHaveLength(3);
    for (const ts of by.values()) {
      expect(new Set(ts).size).toBe(ts.length);
      for (const t of ts) expect(BRIDGE_TECHNIQUES).toContain(t);
    }
  });

  it('fits techniques to the idea kind', () => {
    const out = brainstormIdeas(IDEAS, { limit: 10, seed: 'x' });
    const techs = (id: string) => out.filter((s) => s.ideaId === id).map((s) => s.technique);
    expect(techs('idea-0001')).toContain('five-whys');
    expect(techs('idea-0002')).toContain('scamper');
    expect(techs('idea-0003')).toContain('storyboarding');
    expect(techs('idea-0006')).toContain('mind-mapping');
  });

  it('folds a bridged paper into SCAMPER through the combine lens', () => {
    const s = brainstormIdeas(IDEAS, { limit: 2, seed: 'x' }).find((x) => x.ideaId === 'idea-0002' && x.technique === 'scamper');
    expect(s).toBeDefined();
    expect(s!.techniqueName).toBe('SCAMPER');
    expect(s!.category).toBe('analytical');
    expect(s!.prompts.some((p) => p.startsWith('combine:'))).toBe(true);
    expect(s!.expansions.some((e) => e.includes('2611.12345'))).toBe(true);
  });

  it('adds Six Thinking Hats when the idea may already be built', () => {
    const built = idea('idea-b', 'Paper on skill routing graphs', ['paper'], { builtOverlap: 0.8 });
    const s = brainstormIdeas([built], { limit: 1, seed: 'x' }).find((x) => x.technique === 'six-thinking-hats');
    expect(s).toBeDefined();
    expect(s!.prompts).toHaveLength(6);
    expect(s!.expansions.some((e) => e.startsWith('Black:') && e.includes('80%'))).toBe(true);
  });

  it('gives every session prompts, expansions and next questions', () => {
    for (const s of brainstormIdeas(IDEAS, { limit: 10, seed: 'y' })) {
      expect(s.prompts.length).toBeGreaterThan(0);
      expect(s.expansions.length).toBeGreaterThan(0);
      expect(s.nextQuestions.length).toBeGreaterThan(0);
      expect(s.rationale.length).toBeGreaterThan(0);
    }
  });

  it('skips withheld ideas and scrubs home paths', () => {
    const ideas = [
      idea('idea-w1', 'Plan the center camp rota', ['followup']),
      { ...idea('idea-w2', 'Rotate the deploy key', ['followup']), seeds: [seed('followup', 'notes.md', 'move the credential file')] },
      idea('idea-h', 'Clean up /home/alice/work/tmp leftovers', ['code-note']),
    ];
    const out = brainstormIdeas(ideas, { limit: 1, seed: 'x' });
    expect([...new Set(out.map((s) => s.ideaId))]).toEqual(['idea-h']);
    const text = JSON.stringify(out);
    expect(text).not.toContain('/home/');
    expect(text).not.toMatch(/center camp|credential/i);
  });
});

describe('pathway mirror', () => {
  const router = new PathwayRouter();
  it('matches the router configs', () => {
    for (const p of PATHWAY_TABLE) {
      expect(router.getTechniqueQueue(p.id)).toEqual(p.sequence);
      expect(router.getPathway(p.id).recommended_for).toEqual(p.recommendedFor);
    }
  });
  it('recommends the same pathway as the router', () => {
    for (const t of ['Why is this happening to the gate', 'improve the existing product feature', 'decide which option', 'imagine new possibilities', 'colour of the sky', 'fix the problem and decide']) {
      expect(recommendPathwayFor(t)).toBe(router.recommendPathway(t));
    }
  });
});

describe('renderBrainstormMarkdown', () => {
  it('groups sessions by idea and says no model ran', () => {
    const out = brainstormIdeas(IDEAS, { limit: 2, seed: 'x' });
    const md = renderBrainstormMarkdown(out, { seed: 'x' });
    expect(md.startsWith('# Brainstorm\n')).toBe(true);
    expect(md).toContain('no model ran');
    expect(md).toContain('## Why does the gate flake under load on the runner?');
    expect(md).toContain('### SCAMPER (analytical)');
    expect(md).toContain('**Next questions**');
    expect(md.indexOf('idea-0001')).toBeLessThan(md.indexOf('idea-0002'));
  });

  it('renders an empty state', () => {
    expect(renderBrainstormMarkdown([])).toContain('No open ideas to brainstorm.');
  });

  it('neutralises links and drops withheld sessions', () => {
    const out = brainstormIdeas([idea('idea-l', 'Read [this](javascript:alert) about routing', ['open-question'])], { limit: 1, seed: 'x' });
    const leak = { ...out[0], ideaId: 'idea-z', ideaTitle: 'the secret plan' };
    const md = renderBrainstormMarkdown([...out, leak]);
    expect(md).not.toContain('](');
    expect(md).not.toContain('secret');
  });
});
