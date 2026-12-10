/**
 * Item 12 of .planning/dream-wiki/notes/improvements-2026-12-10.md: optional
 * frontmatter keys source, scope, verifiedBy, supersedes, perishability and
 * outcome, at the top level or under metadata:, read into MemoryDoc.declared
 * and used by the authority audit, the provenance edges and the verifier
 * census instead of guessing. Expected values follow the note and types.ts.
 */
import { describe, it, expect } from 'vitest';
import { parseMemoryDoc, parseDeclaredKeys } from '../memory-docs.js';
import { approvalGaps, phaseAuthority, memoryEdges, declaredSource } from '../authority.js';
import { verifierCensus } from '../verifier-census.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');
const fmDoc = (id: string, fm: string, body = 'Body text.') => parseMemoryDoc(id, '---\n' + fm + '\n---\n\n' + body + '\n', NOW);

describe('parseDeclaredKeys / MemoryDoc.declared', () => {
  it('reads all six keys at the top level', () => {
    const d = fmDoc('feedback_x.md', [
      'name: x', 'description: a rule', 'type: feedback',
      'source: user instruction', 'scope: this repository', 'verifiedBy: validate-commit.cjs',
      'supersedes: [feedback_old.md, "[[feedback_older]]"]', 'perishability: Task_Specific', 'outcome: Success',
    ].join('\n'));
    expect(d.declared).toEqual({
      source: 'user-instruction', scope: 'this repository', verifiedBy: 'validate-commit.cjs',
      supersedes: ['feedback_old.md', 'feedback_older'], perishability: 'task_specific', outcome: 'success',
    });
  });

  it('reads keys nested under metadata:, with block lists, and lets the top level win', () => {
    const d = fmDoc('project_y.md', [
      'name: y', 'description: d', 'outcome: failure',
      'metadata:', '  type: project', '  source: observation', '  outcome: success',
      '  verified_by:', '    - tools/check.mjs', '    - src/a/x.test.ts', '  supersedes: project_old.md',
    ].join('\n'));
    expect(d.type).toBe('project');
    expect(d.declared).toEqual({ source: 'observation', outcome: 'failure', verifiedBy: 'tools/check.mjs, src/a/x.test.ts', supersedes: ['project_old.md'] });
  });

  it('ignores the keys under any other map, in the body, and leaves declared absent when none is set', () => {
    const d = fmDoc('reference_z.md', ['name: z', 'description: d', 'type: reference', 'hooks:', '  source: not-me', '  scope: nope'].join('\n'), 'source: body text\nscope: body');
    expect(d.declared).toBeUndefined();
    expect('declared' in d).toBe(false);
    expect(parseDeclaredKeys('name: a\ntype: user')).toBeUndefined();
  });

  it('parses a withheld doc without changing that it is withheld', () => {
    const d = fmDoc('user_w.md', ['name: w', 'description: d', 'type: user', 'surface: never', 'source: user-fact'].join('\n'));
    expect(d.withheld).toBe(true);
    expect(d.declared).toEqual({ source: 'user-fact' });
  });
});

describe('authority uses declared source and scope', () => {
  const body = 'The operator approved the release push.';
  it('a recognised source satisfies source and kind, a scope satisfies scope', () => {
    expect(approvalGaps(body)).toEqual([{ term: 'approved', line: 1, missing: ['kind', 'scope'] }]);
    expect(approvalGaps('We got the go-ahead.')[0].missing).toEqual(['source', 'kind', 'scope']);
    expect(approvalGaps('We got the go-ahead.', { source: 'one-time-approval' })[0].missing).toEqual(['scope']);
    expect(approvalGaps('We got the go-ahead.', { source: 'one-time-approval', scope: 'v1.2 release only' })).toEqual([]);
  });

  it('an unrecognised source falls back to guessing and is reported by id, never by value', () => {
    expect(declaredSource('somebody said so')).toBeNull();
    expect(declaredSource('Standing instruction')).toBe('user-instruction');
    expect(approvalGaps('We got the go-ahead.', { source: 'somebody-said-so' })[0].missing).toEqual(['source', 'kind', 'scope']);
    const docs = [
      fmDoc('feedback_a.md', 'name: a\ndescription: d\ntype: feedback\nsource: somebody said so', 'Why: x. How to apply: y.'),
      fmDoc('feedback_b.md', 'name: b\ndescription: d\ntype: feedback\nsource: observation', 'Why: x. How to apply: y.'),
      fmDoc('feedback_h.md', 'name: h\ndescription: d\ntype: feedback\nsource: odd value', 'Why: x. How to apply: y.'),
    ];
    const ph = phaseAuthority(docs, new Set(['feedback_h.md']));
    expect(ph.stats['declared source']).toBe(1);
    expect(ph.stats['declared source unrecognised']).toBe(1);
    const f = ph.findings.find((x) => x.title.includes('source outside'))!;
    expect(f.memoryIds).toEqual(['feedback_a.md']);
    expect(JSON.stringify(ph)).not.toContain('somebody');
    expect(JSON.stringify(ph)).not.toContain('feedback_h');
  });
});

describe('declared supersedes edges', () => {
  it('adds supersedes edges, resolving names, and drops withheld and self targets', () => {
    const docs = [
      fmDoc('project_new.md', 'name: new\ndescription: d\ntype: project\nsupersedes: [project_old.md, old2, project_new, project_secret.md]'),
      fmDoc('project_old.md', 'name: old\ndescription: d\ntype: project'),
      fmDoc('project_old2.md', 'name: old2\ndescription: d\ntype: project'),
      fmDoc('project_secret.md', 'name: secret\ndescription: d\ntype: project'),
      fmDoc('project_hidden.md', 'name: hidden\ndescription: d\ntype: project\nsupersedes: project_old.md'),
    ];
    const edges = memoryEdges(docs, new Set(['project_secret.md', 'project_hidden.md']));
    expect(edges).toEqual([
      { from: 'project_new.md', to: 'project_old.md', kind: 'supersedes' },
      { from: 'project_new.md', to: 'project_old2.md', kind: 'supersedes' },
    ]);
  });
});

describe('verifier census reads declared verifiedBy', () => {
  it('a declared hook counts as an explicit live hook verifier', () => {
    const d = fmDoc('feedback_v.md', 'name: v\ndescription: d\ntype: feedback\nmetadata:\n  verifiedBy: validate-commit.cjs', 'A rule with no citation in the body.');
    const r = verifierCensus([d], { hookNames: new Set(['validate-commit.cjs']) }, new Set());
    expect(r.stats.hook).toBe(1);
    expect(r.stats['explicit verifiedBy']).toBe(1);
    expect(r.stats['with live verifier']).toBe(1);
  });
});
