import { describe, it, expect } from 'vitest';
import { parseMemoryDoc } from '../memory-docs.js';
import { verifierCensus, extractCitations, checkCitation, parseVerifiedBy, type VerifierFacts } from '../verifier-census.js';
import type { MemoryDoc } from '../types.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');

function doc(id: string, body: string, type = 'feedback', description = 'a rule'): MemoryDoc {
  const raw = '---\nname: ' + id.replace(/\.md$/, '') + '\ndescription: "' + description + '"\ntype: ' + type + '\n---\n\n' + body + '\n';
  return parseMemoryDoc(id, raw, NOW);
}

const HOOKS = new Set(['validate-commit.cjs', 'git-add-blocker.js', 'self-mod-guard.js']);
const PATHS = new Set([
  'src/a/__tests__/alpha.test.ts',
  'tools/check-thing.mjs',
  'project-claude/hooks/validate-commit.cjs',
]);
const SHAS = new Set(['abc1234']);
const FACTS: VerifierFacts = { paths: PATHS, hookNames: HOOKS, shaExists: (s) => SHAS.has(s) };

describe('extractCitations', () => {
  it('finds a hook path, a hook name and a hook stem', () => {
    expect(extractCitations('Enforced by project-claude/hooks/validate-commit.cjs.', HOOKS)).toEqual([
      { kind: 'hook', target: 'project-claude/hooks/validate-commit.cjs', explicit: false },
    ]);
    expect(extractCitations('The git-add-blocker.js hook blocks it.', HOOKS).map((c) => c.kind)).toEqual(['hook']);
    expect(extractCitations('validate-commit refuses it', HOOKS)).toEqual([{ kind: 'hook', target: 'validate-commit.cjs', explicit: false }]);
  });

  it('does not read a hook phrase without a hook name as a hook', () => {
    expect(extractCitations('Never skip pre-commit hooks.', HOOKS)).toEqual([]);
  });

  it('finds tests, tool paths and shas, and skips glob and fenced text', () => {
    const c = extractCitations('Run src/a/__tests__/alpha.test.ts and tools/check-thing.mjs; fixed in abc1234. Glob *.integration.test.ts.\n\x60\x60\x60\ntools/example.mjs\n\x60\x60\x60', HOOKS);
    expect(c).toEqual([
      { kind: 'sha', target: 'abc1234', explicit: false },
      { kind: 'test', target: 'src/a/__tests__/alpha.test.ts', explicit: false },
      { kind: 'tool', target: 'tools/check-thing.mjs', explicit: false },
    ]);
  });

  it('needs a digit and a letter in a sha', () => {
    expect(extractCitations('deadbeefcafe and 12345678 are not shas', HOOKS)).toEqual([]);
  });

  it('honours explicit verifiedBy values and a body Verified by line', () => {
    expect(extractCitations('plain prose', HOOKS, ['validate-commit.cjs'])).toEqual([{ kind: 'hook', target: 'validate-commit.cjs', explicit: true }]);
    expect(extractCitations('**Verified by:** tools/check-thing.mjs', HOOKS).some((c) => c.kind === 'tool' && c.explicit)).toBe(true);
  });
});

describe('parseVerifiedBy', () => {
  it('reads a string, an inline list and a block list', () => {
    expect(parseVerifiedBy('---\nname: x\nverifiedBy: validate-commit.cjs\n---\nbody')).toEqual(['validate-commit.cjs']);
    expect(parseVerifiedBy('---\nverifiedBy: [a.test.ts, "tools/b.mjs"]\n---\n')).toEqual(['a.test.ts', 'tools/b.mjs']);
    expect(parseVerifiedBy('---\nverifiedBy:\n  - a.test.ts\n  - abc1234\nname: x\n---\n')).toEqual(['a.test.ts', 'abc1234']);
    expect(parseVerifiedBy('no frontmatter verifiedBy: x')).toEqual([]);
  });
});

describe('checkCitation', () => {
  it('judges liveness from facts, unknown when no fact applies', () => {
    expect(checkCitation({ kind: 'tool', target: 'tools/gone.mjs', explicit: false }, FACTS)).toBe('dead');
    expect(checkCitation({ kind: 'sha', target: 'abc1234', explicit: false }, FACTS)).toBe('live');
    expect(checkCitation({ kind: 'sha', target: 'abc1234', explicit: false }, {})).toBe('unknown');
    expect(checkCitation({ kind: 'test', target: 'alpha.test.ts', explicit: false }, FACTS, new Map([['alpha.test.ts', 1]]))).toBe('live');
    expect(checkCitation({ kind: 'test', target: 'alpha.test.ts', explicit: false }, FACTS)).toBe('unknown');
    // A citation that drops leading directories still resolves.
    expect(checkCitation({ kind: 'test', target: 'a/__tests__/alpha.test.ts', explicit: false }, FACTS)).toBe('live');
    // An ignored file the exists function sees counts even when paths lacks it.
    expect(checkCitation({ kind: 'tool', target: 'scripts/ignored.sh', explicit: false }, { ...FACTS, exists: (p) => p === 'scripts/ignored.sh' })).toBe('live');
  });
});

describe('verifierCensus', () => {
  const docs = [
    doc('feedback_hooked.md', 'Enforced by validate-commit.cjs.'),
    doc('feedback_tested.md', 'See src/a/__tests__/alpha.test.ts.'),
    doc('feedback_tool.md', 'Run tools/check-thing.mjs; also tools/gone.mjs.'),
    doc('feedback_sha.md', 'Landed in abc1234, follow-up fff9999.'),
    doc('feedback_none.md', 'Just be careful.'),
    doc('typed.md', 'No Co-Authored-By trailers in commits.'),
    doc('project_x.md', 'tools/gone.mjs', 'project'),
    doc('feedback_secretthing.md', 'tools/hidden-dead.mjs'),
  ];
  const withheld = new Set(['feedback_secretthing.md']);
  const r = verifierCensus(docs, FACTS, withheld);

  it('counts each class by precedence over non-withheld feedback memories', () => {
    expect(r.stats.analysed).toBe(6);
    expect(r.stats['withheld (not analysed)']).toBe(1);
    expect([r.stats.hook, r.stats.test, r.stats.tool, r.stats.sha, r.stats.none]).toEqual([1, 1, 1, 1, 2]);
    // live: hooked, tested, tool (check-thing), sha (abc1234) = 4 of 6
    expect(r.stats['with live verifier']).toBe(4);
    expect(r.stats['live verifier share']).toBe('67%');
    expect(r.stats['live hook or test']).toBe(2);
  });

  it('emits one summary and one review finding per dead verifier', () => {
    expect(r.findings[0].severity).toBe('info');
    expect(r.findings[0].title).toContain('4 of 6');
    const dead = r.findings.filter((f) => f.title.startsWith('Cited '));
    expect(dead.map((f) => f.evidence[0]).sort()).toEqual(['feedback_sha.md cites fff9999', 'feedback_tool.md cites tools/gone.mjs']);
    expect(r.stats['dead citations']).toBe(2);
    expect(r.findings.every((f) => f.severity === 'info' || f.severity === 'review')).toBe(true);
  });

  it('lists a rule a live hook enforces that does not name it', () => {
    const u = r.findings.find((f) => f.title.includes('already enforced'));
    expect(u?.memoryIds).toEqual(['typed.md']);
    expect(u?.evidence).toEqual(['validate-commit.cjs']);
    expect(r.stats['enforced but unnamed']).toBe(1);
  });

  it('does not list the rule when the memory names the hook or the hook is absent', () => {
    const named = verifierCensus([doc('feedback_a.md', 'No Co-Authored-By trailers; validate-commit blocks them.')], FACTS, new Set());
    expect(named.stats['enforced but unnamed']).toBe(0);
    const noHook = verifierCensus([doc('feedback_a.md', 'No Co-Authored-By trailers.')], { paths: new Set() }, new Set());
    expect(noHook.stats['enforced but unnamed']).toBe(0);
    const unconfirmed = verifierCensus([doc('feedback_a.md', 'No Co-Authored-By trailers.')], { ...FACTS, hookSources: new Map([['validate-commit.cjs', 'nothing here']]) }, new Set());
    expect(unconfirmed.stats['enforced but unnamed']).toBe(0);
  });

  it('never surfaces a withheld memory', () => {
    const out = JSON.stringify(r);
    expect(out).not.toContain('secretthing');
    expect(out).not.toContain('hidden-dead');
  });

  it('skips a doc flagged withheld by its own frontmatter route', () => {
    const d = doc('feedback_p.md', 'tools/gone.mjs');
    const r2 = verifierCensus([{ ...d, withheld: true }], FACTS, new Set());
    expect(r2.stats.analysed).toBe(0);
    expect(r2.findings.length).toBe(1);
  });

  it('honours facts.verifiedBy end to end', () => {
    const d = doc('feedback_v.md', 'No Co-Authored-By trailers in commits.');
    const r4 = verifierCensus([d], { ...FACTS, verifiedBy: new Map([['feedback_v.md', ['validate-commit.cjs']]]) }, new Set());
    expect(r4.stats.hook).toBe(1);
    expect(r4.stats['with live verifier']).toBe(1);
    expect(r4.stats['explicit verifiedBy']).toBe(1);
    expect(r4.stats['enforced but unnamed']).toBe(0);
    const r5 = verifierCensus([doc('feedback_w.md', 'prose only')], { ...FACTS, verifiedBy: new Map([['feedback_w.md', ['tools/removed.mjs']]]) }, new Set());
    expect(r5.stats.tool).toBe(1);
    expect(r5.stats['dead citations']).toBe(1);
    expect(r5.findings.some((f) => f.title === 'Cited tool verifier not found: tools/removed.mjs')).toBe(true);
  });

  it('shows only a 7-char prefix of a dead hex token', () => {
    const long = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678';
    const r6 = verifierCensus([doc('feedback_h.md', 'Fixed in commit ' + long + '.')], FACTS, new Set());
    const out = JSON.stringify(r6);
    expect(out).not.toContain(long);
    expect(out).toContain('a1b2c3d...');
  });

  it('reads a ./tools path as a tool citation', () => {
    expect(extractCitations('run ./tools/check-thing.mjs now')).toEqual([{ kind: 'tool', target: 'tools/check-thing.mjs', explicit: false }]);
  });

  it('caps the enforced-but-unnamed list at ten', () => {
    const many = Array.from({ length: 12 }, (_, i) => doc('feedback_c' + String(i).padStart(2, '0') + '.md', 'Use Conventional Commits.'));
    const r3 = verifierCensus(many, FACTS, new Set());
    const u = r3.findings.find((f) => f.title.includes('already enforced'))!;
    expect(r3.stats['enforced but unnamed']).toBe(12);
    expect(u.memoryIds.length).toBe(10);
    expect(u.detail).toContain('and 2 more');
  });
});


// Expected values below come from the module contract and the review findings:
// a sha is a verifier only when cited as a commit; withheld ids match by base
// name; the .planning rule needs a git sense of staging; precedence is
// hook > test > tool > sha; MAX_DEAD = 25 listed one by one; fenced code is
// not a citation or a rule mention; feedback means type feedback OR a
// feedback_ file name; "under a third" is strict; bare hook stems need a
// hyphen and 8+ chars; one enforced-but-unnamed entry per memory.
describe('sha citations need commit context', () => {
  it('ignores hex tokens a sentence marks as examples, even in a ref-range form', () => {
    const body = 'Watch for **suspiciously-repetitive shas** (e.g. \x604e8f2a1c...d2e4f6a8\x60, then \x607e8a4f9c1\x60/\x60e9d406065\x60) that contradicted a previously-verified release sha.';
    expect(extractCitations(body)).toEqual([]);
    expect(extractCitations('A fabricated sha such as 1a2b3c4d was printed.')).toEqual([]);
  });

  it('ignores bare hex tokens in narrative', () => {
    expect(extractCitations('The unwind plan for \x60506a8a72a\x60 is ready; origin still at 34511d40e.')).toEqual([]);
    expect(extractCitations('Numbers were read at 95ff284.')).toEqual([]);
  });

  it('counts a hex token cited as a commit, by a git command, or in a ref form', () => {
    const t = (s: string) => extractCitations(s).filter((c) => c.kind === 'sha').map((c) => c.target);
    expect(t('Guarded by 1b2c3d4 since then.')).toEqual(['1b2c3d4']);
    expect(t('Test added in commit 2c3d4e5.')).toEqual(['2c3d4e5']);
    expect(t('Run git show 3d4e5f6 for the fix.')).toEqual(['3d4e5f6']);
    expect(t('See 4e5f6a7^ for the parent.')).toEqual(['4e5f6a7']);
  });

  it('does not report an example sha as a dead citation', () => {
    const r = verifierCensus([doc('feedback_ex.md', 'Jumbled output showed shas (e.g. 7e8a4f9c1) that do not exist.')], FACTS, new Set());
    expect(r.stats.sha).toBe(0);
    expect(r.stats['dead citations']).toBe(0);
    expect(r.findings.filter((f) => f.title.startsWith('Cited ')).length).toBe(0);
  });
});

describe('withheld ids', () => {
  it('skips a memory withheld only through withheldIds (doc itself innocuous)', () => {
    const d = doc('feedback_zebrafin-route.md', 'Run tools/gone-zebrafin.mjs before shipping.');
    expect(d.withheld).toBe(false);
    const r = verifierCensus([d], FACTS, new Set(['feedback_zebrafin-route.md']));
    expect(r.stats.analysed).toBe(0);
    expect(r.stats['withheld (not analysed)']).toBe(1);
    expect(r.stats['dead citations']).toBe(0);
    expect(JSON.stringify(r)).not.toContain('zebrafin');
  });

  it('matches a directory-prefixed withheld id by base name', () => {
    const d = doc('feedback_dirroute.md', 'Fixed in commit 0d1acb06; guarded by .claude/hooks/zz-dirroute-guard.cjs.');
    const r = verifierCensus([d], FACTS, new Set(['memory/feedback_dirroute.md']));
    expect(r.stats.analysed).toBe(0);
    expect(r.stats['withheld (not analysed)']).toBe(1);
    expect(r.stats['dead citations']).toBe(0);
    const out = JSON.stringify(r);
    expect(out).not.toContain('dirroute');
    expect(out).not.toContain('0d1acb0');
  });
});

describe('enforced-but-unnamed rules', () => {
  it('does not read a pipeline staging step as the .planning git rule', () => {
    const body = '**Staging** — human determines how work should be structured.\nThe MISSION-PARAMS template (\x60.planning/templates/MISSION-PARAMS.md\x60) slots into the staging step.';
    const r = verifierCensus([doc('feedback_mission-pack-staging.md', body)], FACTS, new Set());
    expect(r.stats['enforced but unnamed']).toBe(0);
  });

  it('still lists the git rule about .planning files', () => {
    const r = verifierCensus([doc('feedback_np.md', 'Never git add or commit .planning files.')], FACTS, new Set());
    const u = r.findings.find((f) => f.title.includes('already enforced'));
    expect(u?.evidence).toEqual(['git-add-blocker.js']);
  });

  it('ignores a rule mentioned only inside a fenced example', () => {
    const r = verifierCensus([doc('feedback_f.md', 'Commit body example:\n\x60\x60\x60\nCo-Authored-By: someone\n\x60\x60\x60\nThat is all.')], FACTS, new Set());
    expect(r.stats['enforced but unnamed']).toBe(0);
  });

  it('lists a memory once even when it states two enforced rules', () => {
    const r = verifierCensus([doc('feedback_two.md', 'Use Conventional Commits and no Co-Authored-By trailers.')], FACTS, new Set());
    expect(r.stats['enforced but unnamed']).toBe(1);
  });
});

describe('census rules', () => {
  it('takes the primary class by precedence hook > test > tool > sha', () => {
    const r = verifierCensus([
      doc('feedback_ht.md', 'See src/a/__tests__/alpha.test.ts; enforced by .claude/hooks/validate-commit.cjs.'),
      doc('feedback_tt.md', 'Run tools/check-thing.mjs and src/a/__tests__/alpha.test.ts.'),
      doc('feedback_ts.md', 'Fixed in commit abc1234; checked by tools/check-thing.mjs.'),
    ], FACTS, new Set());
    expect([r.stats.hook, r.stats.test, r.stats.tool, r.stats.sha, r.stats.none]).toEqual([1, 1, 1, 0, 0]);
    const one = (b: string) => verifierCensus([doc('feedback_x.md', b)], FACTS, new Set()).stats;
    expect(one('See src/a/__tests__/alpha.test.ts; enforced by .claude/hooks/validate-commit.cjs.').hook).toBe(1);
    expect(one('Fixed in commit abc1234; checked by tools/check-thing.mjs.').tool).toBe(1);
  });

  it('lists 25 dead citations one by one and summarises the rest', () => {
    const body = Array.from({ length: 26 }, (_, i) => 'tools/gone-' + String(i).padStart(2, '0') + '.mjs').join(' and ');
    const r = verifierCensus([doc('feedback_many.md', body)], FACTS, new Set());
    expect(r.stats['dead citations']).toBe(26);
    expect(r.findings.filter((f) => f.title.startsWith('Cited ')).length).toBe(25);
    expect(r.findings.some((f) => f.title === '1 more dead verifier citations')).toBe(true);
  });

  it('counts a feedback_ file whose type is not feedback', () => {
    const r = verifierCensus([doc('feedback_typed-project.md', 'Just be careful.', 'project')], FACTS, new Set());
    expect(r.stats.analysed).toBe(1);
  });

  it('says "under a third" only when strictly fewer than a third have a hook or test', () => {
    const hooked = doc('feedback_h1.md', 'Enforced by validate-commit.cjs.');
    const plain = (i: number) => doc('feedback_p' + i + '.md', 'Just be careful.');
    const third = verifierCensus([hooked, plain(1), plain(2)], FACTS, new Set());
    expect(third.findings[0].detail).toContain('At least a third');
    const under = verifierCensus([hooked, plain(1), plain(2), plain(3)], FACTS, new Set());
    expect(under.findings[0].detail).toContain('Under a third');
  });

  it('matches a bare hook stem only when it has a hyphen and 8+ chars', () => {
    const hooks = new Set(['guard.js', 'a-b.js', 'long-guard.js']);
    expect(extractCitations('the guard refused; a-b too', hooks)).toEqual([]);
    expect(extractCitations('long-guard refused it', hooks)).toEqual([{ kind: 'hook', target: 'long-guard.js', explicit: false }]);
  });
});
