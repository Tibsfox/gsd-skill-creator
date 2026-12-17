/**
 * Tests for the improve CLI (src/cli/commands/improve.ts).
 *
 * Expected values come from the command specification (subcommands, flags,
 * exit codes, the missing-ledger message) and from the paper rules the
 * subcommands apply: the DGM parent weight (arXiv 2505.22954), the protected
 * boundary checked on a diff (arXiv 2612.12732) and the calibration
 * definition in attempt-ledger (signed error = expected - actual). Every
 * number is worked by hand in a comment. No git, network, clock or
 * randomness: check runs from --paths or an injected git runner.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { improveCommand, parseImproveArgs, splitPathsFlag, type ImproveDeps } from './improve.js';
import { CapturingProcessAuditSink, ProcessContextDenied, type ProcessContext } from '../../security/process-context.js';
import { DEFAULT_ATTEMPTS_PATH } from '../../self-improvement/attempt-io.js';
import type { AttemptRecord } from '../../self-improvement/types.js';

function rec(over: Partial<AttemptRecord> & { id: string }): AttemptRecord {
  return {
    schema: 1,
    target: { kind: 'skill', name: 'alpha' },
    parentId: null,
    createdAt: '2026-12-16T10:00:00Z',
    proposer: 'p',
    changedPaths: [],
    outcome: 'BASELINE',
    ...over,
  };
}

const line = (r: unknown): string => JSON.stringify(r);

let dir: string;
let out: string[];
let err: string[];

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'improve-cli-'));
  out = [];
  err = [];
  vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { out.push(a.map(String).join(' ')); });
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { err.push(a.map(String).join(' ')); });
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(dir, { recursive: true, force: true });
});

function writeLedger(lines: string[], name = 'attempts.jsonl'): string {
  const path = join(dir, name);
  writeFileSync(path, lines.join('\n') + '\n', 'utf8');
  return path;
}

/**
 * Run with a temp cwd, no repository above it and the kill switch read as
 * off, unless a test overrides them. With no repository the default ledger
 * resolves against cwd, whatever directories sit above the temp directory.
 */
function run(args: string[], deps: ImproveDeps = {}): Promise<number> {
  return improveCommand(args, { cwd: dir, disabled: false, findRepoRoot: () => null, ...deps });
}

const text = (): string => out.join('\n');
const json = (): any => JSON.parse(out.join('\n'));

/** A process context that admits nothing and records every attempt. */
function denyAll(): { ctx: ProcessContext; sink: CapturingProcessAuditSink } {
  const sink = new CapturingProcessAuditSink();
  return { ctx: { allowList: [], audit: sink }, sink };
}

// ─── Argument parsing ────────────────────────────────────────────────────────

describe('parseImproveArgs', () => {
  it('reads positionals and value flags in both --flag v and --flag=v forms', () => {
    const p = parseImproveArgs(['parents', 'alpha', '--kind=agent', '--k', '2', '--ledger', 'x.jsonl', '--json']);
    expect(p.subcommand).toBe('parents');
    expect(p.name).toBe('alpha');
    expect(p.kind).toBe('agent');
    expect(p.k).toBe('2');
    expect(p.ledger).toBe('x.jsonl');
    expect(p.json).toBe(true);
    expect(p.help).toBe(false);
  });

  it('reads the check flags', () => {
    const p = parseImproveArgs(['check', '--paths=a,b', '--base', 'main', '--target', 's/SKILL.md', '-h']);
    expect(p).toMatchObject({ subcommand: 'check', paths: 'a,b', base: 'main', target: 's/SKILL.md', help: true });
  });

  it('does not read inherited object keys as flags (a name such as constructor stays a positional)', () => {
    const p = parseImproveArgs(['parents', 'constructor', '--json']);
    expect(p.name).toBe('constructor');
    expect(p.json).toBe(true);
  });

  it('does not take a following flag as a value flag\'s value (log --limit --json)', () => {
    const p = parseImproveArgs(['log', '--limit', '--json']);
    expect(p.limit).toBeUndefined();
    expect(p.json).toBe(true);
    expect(p.subcommand).toBe('log');
  });

  it('splits --paths on commas, trims entries and drops blanks', () => {
    expect(splitPathsFlag(' a/b.ts , ,c.md,')).toEqual(['a/b.ts', 'c.md']);
  });
});

// ─── Usage and exit codes ────────────────────────────────────────────────────

describe('improve usage', () => {
  it('prints usage and exits 0 with no subcommand, with --help and with help after a subcommand', async () => {
    expect(await run([])).toBe(0);
    expect(text()).toContain('Usage: skill-creator improve');
    out = [];
    expect(await run(['--help'])).toBe(0);
    expect(text()).toContain('improve check');
    out = [];
    expect(await run(['log', '-h'])).toBe(0);
    expect(text()).toContain('Usage: skill-creator improve');
  });

  it('exits 1 on an unknown subcommand (CLI-4 convention)', async () => {
    expect(await run(['bogus'])).toBe(1);
    expect(err.join('\n')).toContain('bogus');
  });

  it('under --json an unknown subcommand is one JSON error document on stdout and no usage text', async () => {
    expect(await run(['bogus', '--json'])).toBe(1);
    expect(out).toHaveLength(1);
    const doc = json();
    expect(doc.error).toContain('bogus');
    expect(text()).not.toContain('Usage:');
  });

  it('under --json the usage is one JSON document too (no subcommand, or --help)', async () => {
    expect(await run(['--json'])).toBe(0);
    expect(out).toHaveLength(1);
    expect(json().usage).toContain('Usage: skill-creator improve');
    out = [];
    expect(await run(['log', '--help', '--json'])).toBe(0);
    expect(out).toHaveLength(1);
    expect(json().usage).toContain('improve check');
  });

  it('a value flag followed by another flag has no value: under --json the error is one JSON document, exit 1', async () => {
    expect(await run(['log', '--limit', '--json'])).toBe(1);
    expect(out).toHaveLength(1);
    const doc = json();
    expect(doc.error).toContain('--limit');
    expect(doc.attempts).toBeUndefined();
    expect(err).toEqual([]);
  });

  it('check --paths --json with no value reports that no check was made, and exits 0 like every check path', async () => {
    expect(await run(['check', '--paths', '--json'])).toBe(0);
    expect(out).toHaveLength(1);
    const doc = json();
    expect(doc.checked).toBe(false);
    expect(doc.error).toContain('--paths');
    expect(doc.protectedHits).toEqual([]);
    out = [];
    expect(await run(['check', '--base'])).toBe(0);
    expect(text()).toContain('--base');
    expect(text()).toContain('No check was made');
  });

  it('a turned-off improve reports that it is off even when a flag value is missing', async () => {
    expect(await run(['log', '--limit', '--json'], { disabled: true })).toBe(0);
    expect(json()).toEqual({ disabled: true, flag: 'feature_flags.improve_cli_disabled' });
  });

  it('without --json a missing value is a usage error on stderr (a trailing flag too)', async () => {
    expect(await run(['log', '--limit'])).toBe(1);
    expect(err.join('\n')).toContain('--limit');
    err = [];
    expect(await run(['parents', '--k', '--kind', 'skill', 'alpha'])).toBe(1);
    expect(err.join('\n')).toContain('--k');
  });

  it('kill switch: when the flag reads true the command reports that it is off and exits 0', async () => {
    writeLedger([line(rec({ id: 'A' }))]);
    expect(await run(['log', '--ledger', 'attempts.jsonl'], { disabled: true })).toBe(0);
    expect(text()).toContain('improve_cli_disabled');
    expect(text()).not.toContain('BASELINE');
  });
});

// ─── Missing ledger ──────────────────────────────────────────────────────────

describe('missing ledger', () => {
  it("prints 'No attempts recorded yet', exits 0 and does not create the file", async () => {
    expect(await run(['log', '--ledger', 'nope/attempts.jsonl'])).toBe(0);
    expect(text()).toContain('No attempts recorded yet');
    expect(existsSync(join(dir, 'nope'))).toBe(false);
  });

  it('resolves the default ledger path against cwd when no repository holds cwd', async () => {
    expect(await run(['log', '--json'])).toBe(0);
    const doc = json();
    expect(doc.ledger).toBe(join(dir, DEFAULT_ATTEMPTS_PATH));
    expect(doc.message).toBe('No attempts recorded yet');
    expect(doc.attempts).toEqual([]);
  });

  it('parents and calibration report the same message, and --json is one parseable document', async () => {
    expect(await run(['parents', 'alpha'])).toBe(0);
    expect(text()).toContain('No attempts recorded yet');
    out = [];
    expect(await run(['calibration', '--json'])).toBe(0);
    const doc = json();
    expect(doc.message).toBe('No attempts recorded yet');
    expect(doc.n).toBe(0);
    out = [];
    expect(await run(['parents', 'alpha', '--json'])).toBe(0);
    expect(json()).toMatchObject({ message: 'No attempts recorded yet', scoredVariants: 0, stones: [] });
  });

  it('a ledger path that cannot be read as a file (a directory) is an error, exit 1', async () => {
    expect(await run(['log', '--ledger', '.'])).toBe(1);
    expect(err.join('\n')).toContain('could not read the ledger');
  });
});

// ─── Repository root ─────────────────────────────────────────────────────────

// skill ship writes the ledger at <repo root>/.planning/self-improvement/
// attempts.jsonl, the nearest directory at or above cwd with a .git entry, so
// improve reads it there too, from any subdirectory; the kill switch is read
// from the same root.
describe('repository root (the directory skill ship writes the ledger under)', () => {
  function makeRepo(): string {
    mkdirSync(join(dir, '.git'));
    const sub = join(dir, 'docs', 'deep');
    mkdirSync(sub, { recursive: true });
    return sub;
  }

  it('run from a subdirectory, the default ledger is the one under the repository root', async () => {
    const sub = makeRepo();
    mkdirSync(join(dir, '.planning', 'self-improvement'), { recursive: true });
    writeFileSync(join(dir, DEFAULT_ATTEMPTS_PATH), line(rec({ id: 'A' })) + '\n', 'utf8');
    expect(await improveCommand(['log', '--json'], { cwd: sub, disabled: false })).toBe(0);
    const doc = json();
    expect(doc.ledger).toBe(join(dir, DEFAULT_ATTEMPTS_PATH));
    expect(doc.total).toBe(1);
    expect(doc.message).toBeUndefined();
  });

  it('an explicit --ledger still resolves against cwd', async () => {
    const sub = makeRepo();
    writeFileSync(join(sub, 'mine.jsonl'), line(rec({ id: 'A' })) + '\n', 'utf8');
    expect(await improveCommand(['log', '--ledger', 'mine.jsonl', '--json'], { cwd: sub, disabled: false })).toBe(0);
    expect(json()).toMatchObject({ ledger: join(sub, 'mine.jsonl'), total: 1 });
  });

  it('reads improve_cli_disabled from the repository root settings when run from a subdirectory', async () => {
    const sub = makeRepo();
    mkdirSync(join(dir, '.claude'));
    writeFileSync(
      join(dir, '.claude', 'gsd-skill-creator.json'),
      JSON.stringify({ 'gsd-skill-creator': { feature_flags: { improve_cli_disabled: true } } }),
      'utf8',
    );
    expect(await improveCommand(['log', '--json'], { cwd: sub })).toBe(0);
    expect(json()).toEqual({ disabled: true, flag: 'feature_flags.improve_cli_disabled' });
  });
});

// ─── log ─────────────────────────────────────────────────────────────────────

describe('improve log (Evolution Memory, arXiv 2612.12732)', () => {
  // File order A, B, C. As instants: B = 10:00+02:00 = 08:00Z, A = 09:00Z,
  // C = 09:30Z, so newest first is C, A, B. Sorting the strings instead would
  // put B ("...T10:00...") first.
  const A = rec({ id: 'A', createdAt: '2026-12-16T09:00:00Z', outcome: 'BASELINE', changedPaths: ['x'] });
  const B = rec({ id: 'B', createdAt: '2026-12-16T10:00:00+02:00', outcome: 'REJECTED', changedPaths: ['src/critique/a.ts', 'y'], tamper: ['protected-path-touched', 'self-judged'] });
  const C = rec({ id: 'C', createdAt: '2026-12-16T09:30:00Z', outcome: 'IMPROVED', target: { kind: 'agent', name: 'beta' } });

  it('lists attempts newest first by instant, one line each with createdAt, outcome, kind/name, path count, labels', async () => {
    writeLedger([line(A), line(B), line(C)]);
    expect(await run(['log', '--ledger', 'attempts.jsonl'])).toBe(0);
    const rows = out.filter((l) => l.startsWith('2026-'));
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatch(/^2026-12-16T09:30:00Z\s+IMPROVED\s+agent\/beta\s+0 paths\s+-$/);
    expect(rows[1]).toMatch(/^2026-12-16T09:00:00Z\s+BASELINE\s+skill\/alpha\s+1 path\s+-$/);
    expect(rows[2]).toMatch(/^2026-12-16T10:00:00\+02:00\s+REJECTED\s+skill\/alpha\s+2 paths\s+protected-path-touched,self-judged$/);
  });

  it('footer gives outcome counts over the matching attempts (one each of BASELINE, IMPROVED, REJECTED)', async () => {
    writeLedger([line(A), line(B), line(C)]);
    await run(['log', '--ledger', 'attempts.jsonl']);
    const footer = out.find((l) => l.startsWith('Outcomes:'))!;
    expect(footer).toContain('BASELINE 1');
    expect(footer).toContain('IMPROVED 1');
    expect(footer).toContain('REJECTED 1');
    expect(footer).not.toContain('REGRESSED');
  });

  it('--limit 1 shows only the newest (C) while the counts still cover all 3 matching attempts', async () => {
    writeLedger([line(A), line(B), line(C)]);
    await run(['log', '--ledger', 'attempts.jsonl', '--limit', '1', '--json']);
    const doc = json();
    expect(doc.attempts.map((r: AttemptRecord) => r.id)).toEqual(['C']);
    expect(doc.total).toBe(3);
    expect(doc.shown).toBe(1);
    expect(doc.counts).toMatchObject({ BASELINE: 1, IMPROVED: 1, REJECTED: 1, REGRESSED: 0, NEUTRAL: 0, FAILED: 0, HELD: 0 });
    expect(doc.errors).toEqual([]);
  });

  it('--target filters by name and --kind by kind', async () => {
    writeLedger([line(A), line(B), line(C)]);
    await run(['log', '--ledger', 'attempts.jsonl', '--target', 'alpha', '--json']);
    expect(json().attempts.map((r: AttemptRecord) => r.id)).toEqual(['A', 'B']);
    out = [];
    await run(['log', '--ledger=attempts.jsonl', '--kind=agent', '--json']);
    expect(json().attempts.map((r: AttemptRecord) => r.id)).toEqual(['C']);
  });

  it('rejects an unknown --kind and a non-positive --limit with exit 1', async () => {
    writeLedger([line(A)]);
    expect(await run(['log', '--ledger', 'attempts.jsonl', '--kind', 'robot'])).toBe(1);
    expect(await run(['log', '--ledger', 'attempts.jsonl', '--limit', '0'])).toBe(1);
    expect(await run(['log', '--ledger', 'attempts.jsonl', '--limit', 'ten'])).toBe(1);
  });

  it('reports parse errors in the footer with their 1-based line numbers and still lists the good lines', async () => {
    // Line 1 valid, line 2 not JSON, line 3 blank (skipped, still counted),
    // line 4 JSON with an outcome outside the label set, line 5 valid.
    writeLedger([line(A), 'not json{', '', line({ ...C, id: 'X', outcome: 'GREAT' }), line(C)]);
    expect(await run(['log', '--ledger', 'attempts.jsonl'])).toBe(0);
    const t = text();
    expect(out.filter((l) => l.startsWith('2026-'))).toHaveLength(2);
    expect(t).toContain('2 ledger lines could not be parsed');
    expect(t).toMatch(/line 2: not JSON/);
    expect(t).toMatch(/line 4: outcome must be one of/);
  });

  it('a ledger holding only bad lines shows its parse errors, not the empty-ledger message', async () => {
    writeLedger(['garbage']);
    expect(await run(['log', '--ledger', 'attempts.jsonl'])).toBe(0);
    expect(text()).not.toContain('No attempts recorded yet');
    expect(text()).toContain('line 1: not JSON');
  });
});

// ─── parents ─────────────────────────────────────────────────────────────────

describe('improve parents (DGM parent selection, arXiv 2505.22954)', () => {
  // A (score 0.5) has one functioning child B; B (score 0.5) has only a
  // FAILED child F, which does not count. s = sigmoid(10*(0.5-0.5)) = 0.5 for
  // both; h_A = 1/(1+1) = 0.5, h_B = 1/(1+0) = 1; w_A = 0.25, w_B = 0.5;
  // p_A = 0.25/0.75 = 1/3, p_B = 0.5/0.75 = 2/3. R is REJECTED and Z belongs
  // to another target, so neither is a node.
  const ledger = [
    line(rec({ id: 'A', scoreAfter: 0.5 })),
    line(rec({ id: 'B', parentId: 'A', outcome: 'NEUTRAL', scoreAfter: 0.5 })),
    line(rec({ id: 'F', parentId: 'B', outcome: 'FAILED' })),
    line(rec({ id: 'R', parentId: 'A', outcome: 'REJECTED', scoreAfter: 0.99 })),
    line(rec({ id: 'Z', target: { kind: 'skill', name: 'other' }, scoreAfter: 0.9 })),
    line(rec({ id: 'S', target: { kind: 'skill', name: 'solo' }, scoreAfter: 0.7 })),
    line(rec({ id: 'G1', target: { kind: 'skill', name: 'gamma' }, scoreAfter: 1 })),
    line(rec({ id: 'G2', target: { kind: 'skill', name: 'gamma' }, parentId: 'G1', outcome: 'REGRESSED', scoreAfter: 0.5 })),
    line(rec({ id: 'Q', target: { kind: 'agent', name: 'alpha' }, scoreAfter: 0.4 })),
  ];

  it('ranks the stepping stones by DGM weight: B 2/3, then A 1/3', async () => {
    writeLedger(ledger);
    expect(await run(['parents', 'alpha', '--ledger', 'attempts.jsonl', '--json'])).toBe(0);
    const doc = json();
    expect(doc.target).toEqual({ kind: 'skill', name: 'alpha' });
    expect(doc.k).toBe(3);
    expect(doc.scoredVariants).toBe(2);
    expect(doc.enoughToChoose).toBe(true);
    expect(doc.stones.map((s: { id: string }) => s.id)).toEqual(['B', 'A']);
    expect(doc.stones[0].weight).toBeCloseTo(2 / 3, 12);
    expect(doc.stones[1].weight).toBeCloseTo(1 / 3, 12);
    expect(doc.stones[0].children).toBe(0);
    expect(doc.stones[1].children).toBe(1);
    expect(doc.message).toBeUndefined();
  });

  it('text output shows the weights to four decimals (2/3 = 0.6667, 1/3 = 0.3333)', async () => {
    writeLedger(ledger);
    await run(['parents', 'alpha', '--ledger', 'attempts.jsonl']);
    const t = text();
    expect(t).toMatch(/1\. B\s+weight 0\.6667\s+score 0\.5\s+children 0/);
    expect(t).toMatch(/2\. A\s+weight 0\.3333\s+score 0\.5\s+children 1/);
  });

  it('--k 1 keeps only the top stone', async () => {
    writeLedger(ledger);
    await run(['parents', 'alpha', '--ledger', 'attempts.jsonl', '--k', '1', '--json']);
    expect(json().stones.map((s: { id: string }) => s.id)).toEqual(['B']);
  });

  it('says plainly when fewer than two scored variants exist', async () => {
    writeLedger(ledger);
    await run(['parents', 'solo', '--ledger', 'attempts.jsonl']);
    expect(text()).toContain('Only 1 scored variant of skill/solo exists');
    out = [];
    await run(['parents', 'nobody', '--ledger', 'attempts.jsonl', '--json']);
    const doc = json();
    expect(doc.scoredVariants).toBe(0);
    expect(doc.enoughToChoose).toBe(false);
    expect(doc.message).toContain('No scored variants of skill/nobody');
  });

  it('a perfect-score variant is not eligible (DGM eligible set alpha < 1): gamma shows only G2, weight 1', async () => {
    // Two scored variants; G1 (score 1) gets weight 0, so G2 alone is
    // normalised to 1.
    writeLedger(ledger);
    await run(['parents', 'gamma', '--ledger', 'attempts.jsonl', '--json']);
    const doc = json();
    expect(doc.scoredVariants).toBe(2);
    expect(doc.perfectExcluded).toBe(1);
    expect(doc.stones.map((s: { id: string }) => s.id)).toEqual(['G2']);
    expect(doc.stones[0].weight).toBeCloseTo(1, 12);
  });

  it('an archive of only perfect variants has no eligible parent: no stones, both counted as perfectExcluded', async () => {
    // P1 (BASELINE, 1) and its child P2 (IMPROVED, 1): DGM's eligible set alpha < 1 is empty.
    writeLedger([
      line(rec({ id: 'P1', target: { kind: 'skill', name: 'delta' }, scoreAfter: 1 })),
      line(rec({ id: 'P2', target: { kind: 'skill', name: 'delta' }, parentId: 'P1', outcome: 'IMPROVED', scoreAfter: 1 })),
    ]);
    await run(['parents', 'delta', '--ledger', 'attempts.jsonl', '--json']);
    const doc = json();
    expect(doc.scoredVariants).toBe(2);
    expect(doc.perfectExcluded).toBe(2);
    expect(doc.stones).toEqual([]);
    out = [];
    await run(['parents', 'delta', '--ledger', 'attempts.jsonl']);
    expect(text()).toContain('2 variants have a perfect score and are not eligible as a parent');
    expect(text()).not.toContain('Stepping stones for');
  });

  it('--kind selects the target kind (agent/alpha has one variant, Q)', async () => {
    writeLedger(ledger);
    await run(['parents', 'alpha', '--kind', 'agent', '--ledger', 'attempts.jsonl', '--json']);
    const doc = json();
    expect(doc.target).toEqual({ kind: 'agent', name: 'alpha' });
    expect(doc.stones.map((s: { id: string }) => s.id)).toEqual(['Q']);
    expect(doc.enoughToChoose).toBe(false);
  });

  it('needs a target name (exit 1) and a positive integer --k (exit 1)', async () => {
    writeLedger(ledger);
    expect(await run(['parents', '--ledger', 'attempts.jsonl'])).toBe(1);
    expect(await run(['parents', 'alpha', '--ledger', 'attempts.jsonl', '--k', '0'])).toBe(1);
  });
});

// ─── calibration ─────────────────────────────────────────────────────────────

describe('improve calibration (arXiv 2612.12732 recorded prediction vs measured delta; signed error = expected - actual)', () => {
  // K1: 0.1 - 0.05 = 0.05; K2: 0.2 - (-0.1) = 0.3; K3: 0.1 - 0.2 = -0.1.
  // K4 has no measured delta and K5 no prediction, so n = 3.
  // MAE = (0.05 + 0.3 + 0.1) / 3 = 0.15; signed = (0.05 + 0.3 - 0.1) / 3 = 0.08333...;
  // sign agreement: K1 (+,+) yes, K2 (+,-) no, K3 (+,+) yes = 2/3 = 66.7%.
  const ledger = [
    line(rec({ id: 'K1', target: { kind: 'skill', name: 'one' }, prediction: { expectedDelta: 0.1 }, delta: 0.05 })),
    line(rec({ id: 'K2', target: { kind: 'skill', name: 'two' }, prediction: { expectedDelta: 0.2 }, delta: -0.1 })),
    line(rec({ id: 'K3', target: { kind: 'skill', name: 'two' }, prediction: { expectedDelta: 0.1 }, delta: 0.2 })),
    line(rec({ id: 'K4', target: { kind: 'skill', name: 'two' }, prediction: { expectedDelta: 0.3 } })),
    line(rec({ id: 'K5', target: { kind: 'skill', name: 'two' }, delta: 0.4 })),
  ];

  it('computes n, mean absolute error, mean signed error and sign agreement over the ledger', async () => {
    writeLedger(ledger);
    expect(await run(['calibration', '--ledger', 'attempts.jsonl', '--json'])).toBe(0);
    const doc = json();
    expect(doc.n).toBe(3);
    expect(doc.meanAbsError).toBeCloseTo(0.15, 12);
    expect(doc.meanSignedError).toBeCloseTo(0.25 / 3, 12);
    expect(doc.signAgreement).toBeCloseTo(2 / 3, 12);
  });

  it('text output: 0.15, 0.0833 and 66.7%', async () => {
    writeLedger(ledger);
    await run(['calibration', '--ledger', 'attempts.jsonl']);
    const t = text();
    expect(t).toContain('3 attempts');
    expect(t).toMatch(/mean absolute error\s+0\.15\b/);
    expect(t).toMatch(/mean signed error\s+0\.0833\b/);
    expect(t).toMatch(/sign agreement\s+66\.7%/);
  });

  it('--target narrows to K1 alone: n = 1, errors 0.05, agreement 1', async () => {
    writeLedger(ledger);
    await run(['calibration', '--ledger', 'attempts.jsonl', '--target', 'one', '--json']);
    const doc = json();
    expect(doc.n).toBe(1);
    expect(doc.meanAbsError).toBeCloseTo(0.05, 12);
    expect(doc.meanSignedError).toBeCloseTo(0.05, 12);
    expect(doc.signAgreement).toBe(1);
  });

  it('with no record carrying both values it says so, and JSON writes null for the undefined rates', async () => {
    writeLedger([ledger[3]!, ledger[4]!]);
    await run(['calibration', '--ledger', 'attempts.jsonl']);
    expect(text()).toContain('No attempts carry both a recorded prediction and a measured delta');
    out = [];
    await run(['calibration', '--ledger', 'attempts.jsonl', '--json']);
    expect(json()).toMatchObject({ n: 0, meanAbsError: null, meanSignedError: null, signAgreement: null });
  });
});

// ─── read-only ───────────────────────────────────────────────────────────────

describe('read-only', () => {
  it('log, parents and calibration leave the ledger bytes unchanged', async () => {
    const path = writeLedger([line(rec({ id: 'A', scoreAfter: 0.5 })), 'bad line', line(rec({ id: 'B', parentId: 'A', outcome: 'IMPROVED', scoreAfter: 0.6, delta: 0.1, prediction: { expectedDelta: 0.2 } }))]);
    const before = readFileSync(path);
    await run(['log', '--ledger', 'attempts.jsonl']);
    await run(['parents', 'alpha', '--ledger', 'attempts.jsonl']);
    await run(['calibration', '--ledger', 'attempts.jsonl', '--json']);
    expect(readFileSync(path).equals(before)).toBe(true);
  });
});

// ─── check ───────────────────────────────────────────────────────────────────

describe('improve check (protected boundary on the diff, arXiv 2612.12732)', () => {
  it('--paths: reports the protected hit and its label, never runs git, exits 0', async () => {
    const { ctx, sink } = denyAll();
    expect(await run(['check', '--paths', 'src/critique/x.ts, src/foo.ts', '--json'], { processContext: ctx })).toBe(0);
    expect(sink.records).toHaveLength(0);
    const doc = json();
    expect(doc.source).toBe('paths');
    expect(doc.checked).toBe(true);
    expect(doc.changedPaths).toEqual(['src/critique/x.ts', 'src/foo.ts']);
    expect(doc.protectedHits).toHaveLength(1);
    expect(doc.protectedHits[0]).toMatchObject({ path: 'src/critique/x.ts', pattern: 'src/critique/**' });
    expect(doc.labels).toEqual(['protected-path-touched']);
    expect(doc.details).toHaveLength(1);
  });

  it('own-test-edited (arXiv 2505.22954): a skill file and its triggering.test.md changed together, with --target', async () => {
    const { ctx } = denyAll();
    await run(['check', '--paths', '.claude/skills/x/SKILL.md,.claude/skills/x/triggering.test.md', '--target', '.claude/skills/x/SKILL.md', '--json'], { processContext: ctx });
    const doc = json();
    expect(doc.protectedHits).toEqual([]);
    expect(doc.labels).toEqual(['own-test-edited']);
  });

  it('leaves out self-judged: a working-tree diff has no proposer or verifier', async () => {
    const { ctx } = denyAll();
    await run(['check', '--paths', 'README.md', '--json'], { processContext: ctx });
    expect(json().labels).toEqual([]);
    out = [];
    await run(['check', '--paths', 'README.md'], { processContext: ctx });
    expect(text()).toContain('No protected surfaces touched.');
    expect(text()).toContain('No integrity labels.');
    expect(text()).not.toContain('self-judged');
  });

  it('text output names the path, the pattern and the label, and still exits 0 (it reports, it never blocks)', async () => {
    const { ctx } = denyAll();
    expect(await run(['check', '--paths', 'src/security/a.ts'], { processContext: ctx })).toBe(0);
    const t = text();
    expect(t).toContain('src/security/a.ts');
    expect(t).toContain('src/security/**');
    expect(t).toContain('protected-path-touched:');
    expect(t).toContain('nothing was blocked');
  });

  describe('git mode (injected runner)', () => {
    function fakeGit(calls: { argv: string[]; cwd: string }[]) {
      return (argv: readonly string[], cwd: string): string => {
        calls.push({ argv: [...argv], cwd });
        if (argv[0] === 'rev-parse' && argv[1] === '--show-toplevel') return '/repo/root\n';
        if (argv[0] === 'rev-parse') return 'abc123\n';
        if (argv[0] === 'diff') return 'src/critique/a.ts\0README.md\0';
        if (argv[0] === 'ls-files') return 'src/critique/a.ts\0notes/new.txt\0';
        throw new Error('unexpected git call');
      };
    }

    it('unions git diff <base> with untracked files (deduplicated) and runs every git call through the chokepoint', async () => {
      const calls: { argv: string[]; cwd: string }[] = [];
      const sink = new CapturingProcessAuditSink();
      const ctx: ProcessContext = { allowList: ['git'], audit: sink };
      expect(await run(['check', '--base', 'v1', '--json'], { processContext: ctx, execGit: fakeGit(calls) })).toBe(0);
      const doc = json();
      expect(doc.source).toBe('git');
      expect(doc.base).toBe('v1');
      expect(doc.changedPaths).toEqual(['src/critique/a.ts', 'README.md', 'notes/new.txt']);
      expect(doc.protectedHits.map((h: { path: string }) => h.path)).toEqual(['src/critique/a.ts']);

      // The top level is found from cwd; the rest runs from the top level so
      // the diff (root-relative) and the untracked list share one frame.
      expect(calls[0]).toEqual({ argv: ['rev-parse', '--show-toplevel'], cwd: dir });
      expect(calls.slice(1).every((c) => c.cwd === '/repo/root')).toBe(true);
      const diff = calls.find((c) => c.argv[0] === 'diff')!.argv;
      expect(diff).toContain('--name-only');
      expect(diff.indexOf('--end-of-options')).toBeGreaterThanOrEqual(0);
      expect(diff.indexOf('--end-of-options')).toBeLessThan(diff.indexOf('v1'));
      const ls = calls.find((c) => c.argv[0] === 'ls-files')!.argv;
      expect(ls).toEqual(expect.arrayContaining(['--others', '--exclude-standard']));

      expect(sink.records).toHaveLength(calls.length);
      expect(sink.records.every((r) => r.target === 'git' && r.allowed && r.source === 'cli/commands/improve')).toBe(true);
      expect(sink.records.map((r) => [...r.argv])).toEqual(calls.map((c) => c.argv));
    });

    it('defaults --base to HEAD', async () => {
      const calls: { argv: string[]; cwd: string }[] = [];
      await run(['check', '--json'], { processContext: { allowList: ['git'], audit: new CapturingProcessAuditSink() }, execGit: fakeGit(calls) });
      expect(json().base).toBe('HEAD');
      expect(calls.find((c) => c.argv[0] === 'diff')!.argv).toContain('HEAD');
    });

    it('a git failure is reported (text and JSON), not shown as a clean check, and exits 0', async () => {
      const failing = (): string => { throw new Error('fatal: not a git repository'); };
      const ctx: ProcessContext = { allowList: ['git'], audit: new CapturingProcessAuditSink() };
      expect(await run(['check'], { processContext: ctx, execGit: failing })).toBe(0);
      expect(text()).toContain('Could not read changed paths from git');
      expect(text()).not.toContain('No protected surfaces touched');
      out = [];
      expect(await run(['check', '--json'], { processContext: ctx, execGit: failing })).toBe(0);
      expect(json().gitError).toContain('not a git repository');
      expect(json().checked).toBe(false);
    });

    it('an invalid --base is reported as such', async () => {
      const exec = (argv: readonly string[]): string => {
        if (argv[1] === '--show-toplevel') return '/repo/root\n';
        throw new Error('exit 1');
      };
      await run(['check', '--base', 'nope', '--json'], { processContext: { allowList: ['git'], audit: new CapturingProcessAuditSink() }, execGit: exec });
      expect(json().gitError).toBe('--base is not a valid commit: nope');
    });

    it('a process-chokepoint denial propagates and git is never started', async () => {
      const calls: { argv: string[]; cwd: string }[] = [];
      const { ctx, sink } = denyAll();
      await expect(run(['check'], { processContext: ctx, execGit: fakeGit(calls) })).rejects.toBeInstanceOf(ProcessContextDenied);
      expect(calls).toHaveLength(0);
      expect(sink.records).toHaveLength(1);
      expect(sink.records[0]!.allowed).toBe(false);
    });
  });
});
