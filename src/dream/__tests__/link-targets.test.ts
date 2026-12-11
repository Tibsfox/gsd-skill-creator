import { describe, it, expect } from 'vitest';
import { parseMemoryDoc } from '../memory-docs.js';
import { runDreamSession } from '../session.js';
import type { DreamSessionInput } from '../types.js';

// Spec (dream idea idea-a7468438, notes/dream-2026-12-10-s3-work-board.md work-3):
// a [[link]] that names a repository file is not an unwritten memory. The audit
// may only say so when it was given the repo paths, and it must keep flagging a
// link that resolves to nothing. Separately, a failure cluster is a topic
// family, so its action must not tell the reader to write one rule for it.

const NOW = Date.parse('2026-06-01T00:00:00Z');
const md = (name: string, description: string, type: string, body: string) =>
  '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';
const doc = (id: string, description: string, type: string, body: string) => parseMemoryDoc(id, md(id.replace(/\.md$/, ''), description, type, body), NOW - 86_400_000);
const DOCS = [
  doc('feedback_chapter-gen.md', 'Chapter generation order', 'feedback',
    'See [[sub-agent-dispatch-discipline.md]], [[docs/guide/setup.md]], [[docs/missing/none.md]], [[reference_feed]], [[never-written]] and [[ghost.md]].'),
  doc('reference_feed.md', 'Feed format', 'reference', 'The feed sends readings every minute as CSV rows.'),
];
const input = (over: Partial<DreamSessionInput> = {}): DreamSessionInput => ({
  dreamId: 'dream-links', now: NOW, lastDreamTs: 0, docs: DOCS, index: null, signals: [], sessionsSinceLast: 1, recentOutcomes: [], full: true, ...over,
});
const audit = (over: Partial<DreamSessionInput> = {}) => runDreamSession(input(over)).phases.find((p) => p.id === 'index-audit')!;
const unwritten = (over: Partial<DreamSessionInput> = {}) =>
  audit(over).findings.filter((f) => f.title.startsWith('Unwritten link target')).map((f) => f.title.replace(/^Unwritten link target \[\[(.+)\]\]$/, '$1')).sort();
const PATHS = new Set(['docs/sub-agent-dispatch-discipline.md', 'docs/guide/setup.md', 'src/a.ts']);

describe('index audit: links to repository files', () => {
  it('without repo paths, flags every link that is not a memory', () => {
    expect(unwritten()).toEqual(['docs/guide/setup.md', 'docs/missing/none.md', 'ghost.md', 'never-written', 'sub-agent-dispatch-discipline.md']);
    expect(audit().stats['links to repository files']).toBe(0);
  });
  it('with repo paths, a file name or a whole path that exists in the repo is not an unwritten memory', () => {
    expect(unwritten({ verifierFacts: { paths: PATHS } })).toEqual(['docs/missing/none.md', 'ghost.md', 'never-written']);
    expect(audit({ verifierFacts: { paths: PATHS } }).stats['links to repository files']).toBe(2);
    expect(audit({ verifierFacts: { paths: PATHS } }).stats['unwritten links']).toBe(3);
  });
  it('a link without a file extension is never read as a repo file', () => {
    const paths = new Set(['never-written', 'docs/never-written']);
    expect(unwritten({ verifierFacts: { paths } })).toContain('never-written');
  });
  it('a link with a directory needs the whole path, not the base name', () => {
    const paths = new Set(['other/none.md']);
    expect(unwritten({ verifierFacts: { paths } })).toContain('docs/missing/none.md');
  });
});

describe('replay: a failure cluster is a topic family', () => {
  const gotcha = (id: string, body: string) => doc(id, 'Gate flake ' + id, 'feedback', body);
  const FAMILY = [
    gotcha('feedback_flake-one.md', 'Gotcha: the vitest gate fails under load with a concurrency flake. Rerun the gate after the load drops.'),
    gotcha('feedback_flake-two.md', 'Gotcha: the vitest gate fails under load with a concurrency flake on the windows leg. Rerun the failed leg.'),
    gotcha('feedback_flake-three.md', 'Gotcha: the vitest gate fails under load with a concurrency flake in the install tests. Rerun them standalone.'),
  ];
  it('tells the reader to check pairs before writing a rule', () => {
    const replay = runDreamSession(input({ docs: FAMILY })).phases.find((p) => p.id === 'replay')!;
    const clusters = replay.findings.filter((f) => f.title.startsWith('Failure cluster'));
    expect(clusters.length).toBeGreaterThan(0);
    for (const f of clusters) {
      expect(f.action).toMatch(/topic family/);
      expect(f.action).toMatch(/pair by pair/);
      expect(f.action).toMatch(/lesson-admission-gate/);
      expect(f.action).not.toMatch(/^Pending, unverified: write one rule/);
    }
  });

  // Spec (session s6, 2026-12-10): a memory that another memory supersedes already has its
  // consolidation, so the replay phase must not offer it for a new rule; and when one member
  // of a family links to all the others, the finding says so and stays a review item.
  const mdSup = (name: string, sup: string, body: string) =>
    '---\nname: ' + name + '\ndescription: "Gate flake ' + name + '"\nmetadata:\n  type: feedback\n  supersedes:\n    - ' + sup + '\n---\n\n' + body + '\n';
  const clustersOf = (docs: ReturnType<typeof doc>[]) => {
    const replay = runDreamSession(input({ docs })).phases.find((p) => p.id === 'replay')!;
    return { replay, clusters: replay.findings.filter((f) => f.title.startsWith('Failure cluster')) };
  };
  it('leaves a superseded memory out of every failure cluster', () => {
    const before = clustersOf(FAMILY).clusters.flatMap((f) => f.memoryIds);
    expect(before).toContain('feedback_flake-two.md');   // control: it clusters while nothing supersedes it
    const survivor = parseMemoryDoc('feedback_flake-one.md',
      mdSup('feedback_flake-one', 'feedback_flake-two', 'Gotcha: the vitest gate fails under load with a concurrency flake. Rerun the gate after the load drops.'), NOW - 86_400_000);
    const { replay, clusters } = clustersOf([survivor, FAMILY[1], FAMILY[2]]);
    expect(clusters.flatMap((f) => f.memoryIds)).not.toContain('feedback_flake-two.md');
    expect(replay.stats['superseded, left out']).toBe(1);
    expect(clustersOf(FAMILY).replay.stats['superseded, left out']).toBe(0);
  });
  it('says when one member links to every other member, and only then', () => {
    const plain = clustersOf(FAMILY).clusters;
    expect(plain.some((f) => f.detail.includes('to every other member'))).toBe(false);
    const hub = gotcha('feedback_flake-rule.md', 'Gotcha: the vitest gate fails under load with a concurrency flake. The shared rule for [[feedback_flake-one]], [[feedback_flake-two]] and [[feedback_flake-three]]: rerun after the load drops.');
    const withHub = clustersOf([...FAMILY, hub]).clusters.filter((f) => f.memoryIds.includes('feedback_flake-rule.md'));
    expect(withHub.length).toBe(1);
    expect(withHub[0].memoryIds.length).toBe(4);
    expect(withHub[0].detail).toContain('feedback_flake-rule links to every other member');
    expect(withHub[0].severity).toBe('review');
  });
});
