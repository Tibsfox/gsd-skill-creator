/**
 * Tests for the 2026-12-10 additions to the replay and perishability phases:
 * the null-store probe control, the fact-check counts, and the structural-load
 * split of stale memories.
 *
 * Expected values come from the stated rules, not from running the code:
 *   - a description probe guards its memory only if no other memory holds its
 *     answer terms (here: the memory's own slug);
 *   - the default union merge keeps every fact token, so it is never refused
 *     for facts (fact-faithful gate spec, bar "lossless union never refused");
 *   - load-bearing = linked from 3 or more visible memories; leaf = linked
 *     from none; a declared supersession is neither; an edge from a withheld
 *     memory is not counted (privacy: edges touching a withheld memory drop).
 * Fixtures are synthetic.
 */

import { describe, it, expect } from 'vitest';
import { runDreamSession, structuralLoad, LOAD_BEARING_IN_LINKS } from '../session.js';
import { parseMemoryDoc } from '../memory-docs.js';
import type { MemoryDoc } from '../types.js';
import { bodyHashOf } from '../verdicts.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');
const DAY = 86_400_000;
function md(name: string, type: string, text: string, extra = '', description = name + ' notes'): string {
  return '---\nname: ' + name + '\ndescription: "' + description + '"\n' + extra + 'metadata:\n  type: ' + type + '\n---\n\n' + text + '\n';
}
const doc = (name: string, type: string, text: string, ageDays: number, extra = ''): MemoryDoc =>
  parseMemoryDoc(name + '.md', md(name, type, text, extra), NOW - ageDays * DAY);
const session = (docs: MemoryDoc[]) =>
  runDreamSession({ dreamId: 'd', now: NOW, lastDreamTs: 0, docs, index: null, signals: [], sessionsSinceLast: 0, recentOutcomes: [], full: true });

describe('structuralLoad', () => {
  it('counts distinct linking memories and keeps supersession apart from load', () => {
    const load = structuralLoad([
      { from: 'a.md', to: 'hub.md', kind: 'link' },
      { from: 'a.md', to: 'hub.md', kind: 'derives-from' },
      { from: 'b.md', to: 'hub.md', kind: 'link' },
      { from: 'new.md', to: 'old.md', kind: 'supersedes' },
    ]);
    expect(load.inLinks.get('hub.md')).toBe(2);
    expect(load.inLinks.has('old.md')).toBe(false);
    expect([...load.superseded]).toEqual(['old.md']);
    expect(load.supersededBy.get('old.md')).toEqual(['new.md']);
    expect(LOAD_BEARING_IN_LINKS).toBe(3);
  });
});

describe('perishability: stale memories split by structural load', () => {
  const EPH = 'perishability: ephemeral\n';
  const docs = (): MemoryDoc[] => [
    doc('project_hub-topic', 'project', 'The hub topic and its state.', 700, EPH),
    doc('project_mid-topic', 'project', 'The mid topic and its state.', 700, EPH),
    doc('project_leaf-topic', 'project', 'The leaf topic and its state.', 700, EPH),
    doc('project_old-topic', 'project', 'The old topic and its state.', 700, EPH),
    doc('reference_first', 'reference', 'See [[project_hub-topic]] and [[project_mid-topic]].', 1),
    doc('reference_second', 'reference', 'See [[project_hub-topic]] and [[project_mid-topic]].', 1),
    doc('reference_third', 'reference', 'See [[project_hub-topic]].', 1),
    doc('reference_newer', 'reference', 'The newer statement of the old topic.', 1, 'supersedes:\n  - project_old-topic.md\n'),
  ];

  it('names the load-bearing ones and the leaves in the review finding, moves the superseded one to an info finding, and counts them', () => {
    const p = session(docs()).phases.find((x) => x.id === 'perishability')!;
    const f = p.findings.find((x) => x.memoryIds.includes('project_hub-topic.md'))!;
    expect(f.severity).toBe('review');
    // The superseded memory needs no re-verification, so it is not a member of the review finding.
    expect([...f.memoryIds].sort()).toEqual(['project_hub-topic.md', 'project_leaf-topic.md', 'project_mid-topic.md']);
    expect(f.title).toMatch(/^3 ephemeral memories have decayed/);
    expect(f.detail).toContain('Load-bearing (1, linked from 3 or more memories): project_hub-topic.md (3).');
    expect(f.detail).toContain('Leaves (1, linked from no memory): project_leaf-topic.md.');
    expect(f.detail).toContain('Not listed: 1 more that a later memory already supersedes.');
    const info = p.findings.find((x) => x.memoryIds.includes('project_old-topic.md'))!;
    expect(info.severity).toBe('info');
    expect(info.memoryIds).toEqual(['project_old-topic.md']);
    expect(info.title).toBe('1 decayed memories are already declared superseded');
    expect(info.detail).toContain('Superseded by: reference_newer.md (1).');
    expect(p.findings).toHaveLength(2);
    expect(p.stats['stale load-bearing']).toBe(1);
    expect(p.stats['stale leaves']).toBe(1);
    expect(p.stats['stale superseded']).toBe(1);
    expect(p.stats['below threshold']).toBe(4);
    // mid-topic has 2 in-links: neither load-bearing nor a leaf. The four classes add up.
    expect(p.stats['stale lightly linked']).toBe(1);
    expect(p.stats['stale load-bearing'] as number + (p.stats['stale lightly linked'] as number) + (p.stats['stale leaves'] as number) + (p.stats['stale superseded'] as number)).toBe(p.stats['below threshold']);
    expect(f.action).toContain('Re-verify the load-bearing ones first');
  });

  it('gives a reading order only for the classes a finding has', () => {
    // Two stale memories, nothing links to either: no load-bearing member, so no "re-verify those first".
    const p = session([
      doc('project_leaf-topic', 'project', 'The leaf topic and its state.', 700, EPH),
      doc('project_other-leaf', 'project', 'The other leaf and its state.', 700, EPH),
    ]).phases.find((x) => x.id === 'perishability')!;
    const f = p.findings.find((x) => x.severity === 'review')!;
    expect(f.action).not.toContain('load-bearing');
    expect(f.action).toBe('The leaves are the cheap ones to mark superseded. Update or mark superseded; nothing is deleted.');
    expect(p.stats['stale load-bearing']).toBe(0);
  });

  it('does not count a link from a withheld memory, and never names that memory', () => {
    const hidden = { ...doc('project_hidden-thing', 'project', 'See [[project_leaf-topic]], [[project_mid-topic]].', 1), withheld: true };
    const rec = session([...docs(), hidden]);
    const p = rec.phases.find((x) => x.id === 'perishability')!;
    // mid-topic would have 3 in-links if the withheld one counted.
    expect(p.stats['stale load-bearing']).toBe(1);
    expect(p.stats['stale leaves']).toBe(1);
    expect(JSON.stringify(rec)).not.toContain('hidden-thing');
    // A stale label whose members are all superseded gets no review finding at all.
    const onlyOld = session([doc('project_old-topic', 'project', 'The old topic and its state.', 700, EPH), doc('reference_newer', 'reference', 'The newer statement.', 1, 'supersedes:\n  - project_old-topic.md\n')]);
    const po = onlyOld.phases.find((x) => x.id === 'perishability')!;
    expect(po.findings.map((x) => x.severity)).toEqual(['info']);
    // Nor its body digest: a withheld memory has no note at all.
    expect(JSON.stringify(rec)).not.toContain(bodyHashOf(hidden.body));
    expect(rec.memories.every((m) => typeof m.bodyHash === 'string')).toBe(true);
  });
});

describe('replay: probe control and fact-check counts', () => {
  it('counts the probes that can detect the loss of their own memory', () => {
    const rec = session([
      doc('project_alpha-one', 'project', 'Alpha one ships the parser.', 3),
      // Names the first memory's slug, so that memory's probe is answerable without it.
      doc('project_bravo-two', 'project', 'Bravo two follows project_alpha-one notes closely.', 2),
      doc('project_charlie-three', 'project', 'Charlie three is unrelated work on the docs site.', 1),
    ]);
    const stats = rec.phases.find((x) => x.id === 'replay')!.stats;
    expect(stats.probes).toBe(3);
    expect(stats['probes guarding their memory']).toBe(2);
    // Every probe here is answerable on the full store (its own memory holds its slug).
    expect(stats['probes unanswerable on the full store']).toBe(0);
  });

  it('fact-checks a failure cluster and does not refuse the lossless union for facts', () => {
    const body = (n: number) => 'The deploy failed and was reverted after the gate timed out at ' + n + ' seconds; never skip the gate, always rerun it before the tag.';
    const rec = session([
      doc('feedback_gate-first', 'feedback', body(40), 5),
      doc('feedback_gate-second', 'feedback', body(55), 4),
      doc('feedback_gate-third', 'feedback', body(70), 3),
    ]);
    const stats = rec.phases.find((x) => x.id === 'replay')!.stats;
    expect(Number(stats['merges fact-checked'])).toBeGreaterThanOrEqual(1);
    expect(stats['fact refusals']).toBe(0);
    expect(stats['redundant kept for facts']).toBe(0);
  });

  it('stores a body digest on every memory note and no body text', () => {
    const rec = session([doc('project_alpha-one', 'project', 'Alpha one ships the parser.', 3)]);
    expect(rec.memories[0]!.bodyHash).toMatch(/^[0-9a-f]{16}$/);
    const same = session([doc('project_alpha-one', 'project', 'Alpha one ships the parser.', 9)]);
    const other = session([doc('project_alpha-one', 'project', 'Alpha one ships the lexer.', 3)]);
    expect(same.memories[0]!.bodyHash).toBe(rec.memories[0]!.bodyHash);
    expect(other.memories[0]!.bodyHash).not.toBe(rec.memories[0]!.bodyHash);
  });
});
