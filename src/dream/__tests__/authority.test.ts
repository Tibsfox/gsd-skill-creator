import { describe, it, expect } from 'vitest';
import { parseMemoryDoc } from '../memory-docs.js';
import { phaseAuthority, memoryEdges, approvalGaps, hardRuleWithoutWhy, missingRationale } from '../authority.js';
import type { MemoryDoc } from '../types.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');

function doc(id: string, description: string, type: string, body: string): MemoryDoc {
  const raw = '---\nname: ' + id.replace(/\.md$/, '') + '\ndescription: "' + description + '"\ntype: ' + type + '\n---\n\n' + body + '\n';
  return parseMemoryDoc(id, raw, NOW);
}

const FULL_RATIONALE = '\n\n**Why:** it broke twice.\n\n**How to apply:** when editing the parser.';

describe('approvalGaps', () => {
  it('flags an approval with no source, kind or scope', () => {
    const gaps = approvalGaps('Some intro.\n\nPushing the release branch is approved.');
    expect(gaps).toEqual([{ term: 'approved', line: 3, missing: ['source', 'kind', 'scope'] }]);
  });

  it('accepts the skill example label line as source, kind and scope', () => {
    const body = 'Pushing tags is approved.\n\n**Authority:** user, standing instruction, this repository, 2026-11-27';
    expect(approvalGaps(body)).toEqual([]);
  });

  it('reports only the parts that are missing', () => {
    expect(approvalGaps('The user said it is OK to rebase.')).toEqual([{ term: 'OK to', line: 1, missing: ['kind', 'scope'] }]);
    expect(approvalGaps('One-time approval from the operator: the user approved the deploy only for this release.')).toEqual([]);
  });

  it('recognises each trigger term', () => {
    expect(approvalGaps('You have the go-ahead.')[0].term).toBe('go-ahead');
    expect(approvalGaps('You may push.')[0].term).toBe('you may');
    expect(approvalGaps('Merging was authorized.')[0].term).toBe('authorized');
  });

  it('skips prohibitions, which narrow', () => {
    expect(approvalGaps('Never authorize the merge to main.')).toEqual([]);
    expect(approvalGaps('This is not approved.')).toEqual([]);
    expect(approvalGaps('You may not push tags.')).toEqual([]);
  });

  it('does not treat a sentence starting with "Authority" as a label line', () => {
    const gaps = approvalGaps('Authority to deploy was approved.');
    expect(gaps).toHaveLength(1);
    expect(gaps[0].missing).toContain('source');
  });

  it('ignores fenced code', () => {
    expect(approvalGaps('Example:\n\n```\nstatus: approved\n```\n')).toEqual([]);
  });

  it('does not take the source from another paragraph', () => {
    const gaps = approvalGaps('The user said many things.\n\nDeploys are approved.');
    expect(gaps).toHaveLength(1);
    expect(gaps[0].missing).toContain('source');
  });
});

describe('hardRuleWithoutWhy and missingRationale', () => {
  it('flags HARD RULE with no Why line, case-sensitively', () => {
    expect(hardRuleWithoutWhy('HARD RULE: always work on dev.')).toBe(true);
    expect(hardRuleWithoutWhy('HARD RULE: always work on dev.\n\n**Why:** main is protected.')).toBe(false);
    expect(hardRuleWithoutWhy('HARD RULE: dev.\n\n## Why\nprotected.')).toBe(false);
    expect(hardRuleWithoutWhy('HARD RULE: dev.\nWhy: protected.')).toBe(false);
    expect(hardRuleWithoutWhy('a hard rule in lower case')).toBe(false);
  });

  it('checks Why and How to apply only on feedback and project memories', () => {
    expect(missingRationale(doc('feedback_a.md', 'a', 'feedback', 'Just a note.'))).toEqual(['Why', 'How to apply']);
    expect(missingRationale(doc('project_b.md', 'b', 'project', 'Note.\n\n**Why:** reason.'))).toEqual(['How to apply']);
    expect(missingRationale(doc('feedback_c.md', 'c', 'feedback', 'Note.' + FULL_RATIONALE))).toEqual([]);
    expect(missingRationale(doc('reference_d.md', 'd', 'reference', 'No rationale at all.'))).toEqual([]);
  });
});

const SECRET_SENTENCE = 'Releasing the zebra build is approved';
const DOCS: MemoryDoc[] = [
  doc('feedback_unlabelled.md', 'unlabelled approval', 'feedback', SECRET_SENTENCE + '.' + FULL_RATIONALE),
  doc('feedback_labelled.md', 'labelled approval', 'feedback',
    'Pushing tags is approved.\n\n**Authority:** user, standing instruction, this repository, 2026-11-27' + FULL_RATIONALE),
  doc('feedback_hard.md', 'hard rule no why', 'feedback', 'HARD RULE: stay on dev.\n\nHow to apply: every session.'),
  doc('project_bare.md', 'bare project note', 'project', 'Shipped the parser.'),
  doc('reference_plain.md', 'plain reference', 'reference', 'Feed format is CSV.'),
  doc('user_private-origins.md', 'PRIVATE origins, never surface', 'user', 'HARD RULE: approved without why, kept quiet.'),
  doc('feedback_quiet-zone.md', 'index-flagged quiet zone', 'feedback', 'HARD RULE: you may do the quiet thing.'),
];
const WITHHELD = new Set(['feedback_quiet-zone.md']);

describe('phaseAuthority', () => {
  const phase = phaseAuthority(DOCS, WITHHELD);

  it('has the phase shape', () => {
    expect(phase.id).toBe('authority');
    expect(phase.stage).toBe('Hypnagogia');
    expect(phase.papers.map((p) => p.arxiv)).toContain('2608.01679');
    for (const f of phase.findings) {
      expect(f.id).toMatch(/^authority-\d+$/);
      expect(f.action.length).toBeGreaterThan(0);
      expect(['info', 'review', 'attention']).toContain(f.severity);
    }
  });

  it('flags the unlabelled approval and not the labelled one', () => {
    const appr = phase.findings.filter((f) => f.title.startsWith('Recorded approval'));
    expect(appr.map((f) => f.memoryIds)).toEqual([['feedback_unlabelled.md']]);
    expect(appr[0].severity).toBe('review');
    expect(appr[0].title).toContain('source');
  });

  it('flags the HARD RULE without Why', () => {
    const f = phase.findings.find((x) => x.title.includes('HARD RULE'));
    expect(f?.memoryIds).toEqual(['feedback_hard.md']);
  });

  it('flags missing Why and How to apply on feedback and project only', () => {
    const why = phase.findings.find((x) => x.title.includes('lack a Why'));
    const how = phase.findings.find((x) => x.title.includes('How to apply'));
    expect(why?.memoryIds).toEqual(['feedback_hard.md', 'project_bare.md']);
    expect(how?.memoryIds).toEqual(['project_bare.md']);
  });

  it('counts withheld memories and never names them', () => {
    expect(phase.stats['withheld (not audited)']).toBe(2);
    expect(phase.stats.audited).toBe(5);
    const json = JSON.stringify(phase);
    for (const s of ['user_private-origins', 'feedback_quiet-zone', 'quiet thing', 'origins']) expect(json).not.toContain(s);
  });

  it('counts withheld ids even when the caller already filtered them out', () => {
    const visible = DOCS.filter((d) => !d.withheld && !WITHHELD.has(d.id));
    const p = phaseAuthority(visible, new Set(['user_private-origins.md', 'feedback_quiet-zone.md']));
    expect(p.stats['withheld (not audited)']).toBe(2);
    expect(JSON.stringify(p)).not.toContain('quiet-zone');
  });

  it('never copies body text into the output', () => {
    expect(JSON.stringify(phase)).not.toContain('zebra');
  });

  it('is deterministic under input order', () => {
    const shuffled = [...DOCS].reverse();
    expect(phaseAuthority(shuffled, WITHHELD)).toEqual(phase);
  });

  it('sees HARD RULE in the description too', () => {
    const d = doc('feedback_desc.md', 'HARD RULE stay on dev', 'feedback', 'Stay on dev.\n\nHow to apply: always.');
    const p = phaseAuthority([d], new Set());
    expect(p.findings.find((f) => f.title.includes('HARD RULE'))?.memoryIds).toEqual(['feedback_desc.md']);
  });

  it('has no findings for a clean store', () => {
    const p = phaseAuthority([DOCS[1], DOCS[4]], new Set());
    expect(p.findings).toEqual([]);
    expect(p.stats['withheld (not audited)']).toBe(0);
  });
});

describe('memoryEdges', () => {
  const docs = [
    doc('feedback_new.md', 'new', 'feedback', 'This supersedes [[feedback_old]]. See also [[reference_feed]].'),
    doc('feedback_old.md', 'old', 'feedback', 'Superseded by [[feedback_new]].'),
    doc('reference_feed.md', 'feed', 'reference', 'Derived from [[project_source]]; also [[unwritten-thing]] and [link](./project_source.md).'),
    doc('project_source.md', 'src', 'project', 'Links to [[project_source]] itself and replaces [[feedback_secret-zone]].'),
    doc('feedback_secret-zone.md', 'never surface this', 'feedback', 'Based on [[feedback_new]].'),
    doc('feedback_flagged.md', 'flagged', 'feedback', 'Based on [[feedback_new]].'),
    doc('feedback_points.md', 'p', 'feedback', 'See [[feedback_flagged]] and [[user_private-stuff]].'),
  ];
  const edges = memoryEdges(docs, new Set(['feedback_flagged.md']));

  it('types supersedes, reversed superseded-by, derives-from and plain links', () => {
    expect(edges).toEqual([
      { from: 'feedback_new.md', to: 'feedback_old.md', kind: 'supersedes' },
      { from: 'feedback_new.md', to: 'reference_feed.md', kind: 'link' },
      { from: 'reference_feed.md', to: 'project_source.md', kind: 'derives-from' },
      { from: 'reference_feed.md', to: 'unwritten-thing', kind: 'link' },
    ]);
  });

  it('drops self-edges and every edge touching a withheld memory', () => {
    const json = JSON.stringify(edges);
    for (const s of ['secret', 'flagged', 'private', 'feedback_points']) expect(json).not.toContain(s);
  });

  it('defaults withheldIds to empty', () => {
    const e = memoryEdges([doc('a.md', 'a', 'feedback', 'Replaces [[b]].'), doc('b.md', 'b', 'feedback', '')]);
    expect(e).toEqual([{ from: 'a.md', to: 'b.md', kind: 'supersedes' }]);
  });
});
