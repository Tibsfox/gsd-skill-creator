/**
 * Tests for the command-line and agenda side of the finding-verdict ledger:
 * `dream judge` (src/cli/commands/dream.ts) and the findings station of
 * the session agenda as the CLI builds it.
 *
 * Expected behaviour comes from the ledger's rules (src/dream/verdicts.ts
 * header) and the command's contract, not from what the code prints:
 *   - only an explicit `dream judge <finding-id> <verdict>` writes the ledger,
 *     and it writes only <out>/findings-decisions.json (sorted keys, 2-space
 *     JSON, trailing newline); a dream run never writes it;
 *   - an unknown or ambiguous id, a bad verdict or a bad expiry exits 2 and
 *     writes nothing; an existing file that is not a JSON object is left as
 *     it is;
 *   - a finding with a standing verdict is not listed for review; it is
 *     listed again once a member's body hash changes (an echo finding is a
 *     relation, so with the pairs that changed: finding-identity.ts), and as
 *     expired once the verdict's expiry has passed;
 *   - each verdict is also appended to findings-verdict-log.jsonl;
 *   - the agenda leaves out a phase whose flagged findings are all judged
 *     and counts the judged ones of the others.
 * Fixtures are synthetic: invented memory names, titles and hashes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dreamCommand, formatJudgeListing, judgeListing, parseDreamArgs, readFindingVerdicts, recordFindingVerdict, type JudgeListing } from '../../cli/commands/dream.js';
import { runDream } from '../run.js';
import { evidenceDigest, findingKey, parseVerdicts, verdictLogLine } from '../verdicts.js';
import { verdictIntegrityPhase } from '../verdict-integrity.js';
import { typedFindingKey, unitToken } from '../finding-identity.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from '../types.js';

const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const DAY = 86_400_000;
const LEDGER = 'findings-decisions.json';

const dirs: string[] = [];
function tmp(): string { const d = mkdtempSync(join(tmpdir(), 'dream-judge-')); dirs.push(d); return d; }
afterEach(() => { vi.restoreAllMocks(); while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

// ─── Synthetic record ───────────────────────────────────────────────────────

const HASHES: Record<string, string> = { 'widget-notes.md': 'aaaa000000000001', 'gadget-notes.md': 'bbbb000000000002', 'sprocket-notes.md': 'cccc000000000003' };
const ECHO_TITLE = 'Echo family of 2 memories';
const CLIFF_TITLE = 'Cliff at the cluster threshold';
// A member-less finding is keyed by its title and its detail (numbers normalised).
const CLIFF_DETAIL = 'count moves from 14 to 9';

const memory = (id: string, bodyHash: string): MemoryNote => ({
  id, name: id.replace(/\.md$/, ''), description: 'synthetic note', type: 'feedback', modifiedMs: 1, withheld: false, indexed: true,
  findingIds: [], links: [], bodyHash,
});
const finding = (id: string, title: string, memoryIds: string[], severity: DreamFinding['severity'] = 'review', detail = 'synthetic detail'): DreamFinding => ({
  id, title, detail, memoryIds, evidence: [], action: 'look at it', severity,
});
const phase = (id: string, title: string, findings: DreamFinding[]): DreamPhase => ({ id, title, stage: 'NREM', summary: '', papers: [], findings, stats: {} });

/** Three flagged findings (two echo, one thresholds) and two info findings. */
function phases(): DreamPhase[] {
  return [
    phase('echo', 'Echo scan', [
      finding('echo/echo-0', ECHO_TITLE, ['widget-notes.md', 'gadget-notes.md']),
      finding('echo/echo-1', ECHO_TITLE, ['gadget-notes.md', 'sprocket-notes.md']),
      finding('echo/echo-2', 'Family already consolidated', ['sprocket-notes.md'], 'info'),
    ]),
    phase('thresholds', 'Threshold sensitivity', [finding('thresholds/cliff-0', CLIFF_TITLE, [], 'attention', CLIFF_DETAIL)]),
    phase('rem', 'Bridges', [finding('rem/rem-0', 'Bridge between two topics', ['widget-notes.md', 'sprocket-notes.md'], 'info')]),
  ];
}

function rec(dreamId: string, now: number, extra: Partial<DreamSessionRecord> = {}, hashes: Record<string, string> = HASHES): DreamSessionRecord {
  return {
    schema: 1, dreamId, now, lastDreamTs: 0, full: true, sourceLabel: 'test',
    gate: { fire: false, reason: '' }, counts: { docs: 3, withheld: 0, signals: 0, sessionsSinceLast: 0 },
    phases: phases(), memories: Object.entries(hashes).map(([id, h]) => memory(id, h)), deviations: [], ...extra,
  };
}

/** A wiki directory with the given records under data/, plus an empty memory directory. */
function wiki(records: DreamSessionRecord[]): { out: string; mem: string } {
  const out = tmp();
  const mem = tmp();
  mkdirSync(join(out, 'data'));
  for (const r of records) writeFileSync(join(out, 'data', r.dreamId + '.json'), JSON.stringify(r));
  return { out, mem };
}

/** Every file under dir (relative path to content), so a test can show that nothing else changed. */
function snapshot(dir: string, rel = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of readdirSync(join(dir, rel)).sort()) {
    const p = rel ? join(rel, f) : f;
    if (statSync(join(dir, p)).isDirectory()) Object.assign(out, snapshot(dir, p));
    else out[p] = readFileSync(join(dir, p), 'utf8');
  }
  return out;
}

/** Run the command at a fixed time and capture what it prints. */
async function run(args: string[], at = NOW): Promise<{ code: number; out: string; err: string }> {
  const out: string[] = [];
  const err: string[] = [];
  vi.spyOn(Date, 'now').mockReturnValue(at);
  vi.spyOn(console, 'log').mockImplementation((m: unknown) => { out.push(String(m)); });
  vi.spyOn(console, 'error').mockImplementation((m: unknown) => { err.push(String(m)); });
  try { return { code: await dreamCommand(args), out: out.join('\n'), err: err.join('\n') }; } finally { vi.restoreAllMocks(); }
}

const ledgerOf = (out: string) => JSON.parse(readFileSync(join(out, LEDGER), 'utf8')) as Record<string, Record<string, unknown>>;
// echo is a relation phase: its key is phase, rule and members, without the title (finding-identity.ts).
const ECHO0_KEY = typedFindingKey('echo', { id: 'echo/echo-0', title: ECHO_TITLE, memoryIds: ['widget-notes.md', 'gadget-notes.md'] });
const LOG = 'findings-verdict-log.jsonl';

// ─── Arguments ──────────────────────────────────────────────────────────────

describe('parseDreamArgs: judge', () => {
  it('parses the listing form and the recording form', () => {
    const list = parseDreamArgs(['judge', '--json']);
    expect(list).toMatchObject({ subcommand: 'judge', json: true });
    expect(list.error).toBeUndefined();
    expect(list.findingId).toBeUndefined();
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--note', 'notes/review.md', '--expires-days', '30']))
      .toMatchObject({ subcommand: 'judge', findingId: 'echo/echo-0', verdict: 'real', note: 'notes/review.md', expiresDays: 30 });
    expect(parseDreamArgs(['judge', 'cliff-0', 'stale', '--expires-days=7'])).toMatchObject({ findingId: 'cliff-0', verdict: 'stale', expiresDays: 7 });
    for (const v of ['real', 'stale', 'false-positive', 'mixed']) expect(parseDreamArgs(['judge', 'echo/echo-0', v])).toMatchObject({ verdict: v });
  });

  it('takes fp as an alias of false-positive', () => {
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'fp']).verdict).toBe('false-positive');
  });

  it('rejects a missing or unknown verdict, a bad expiry, stray arguments and misplaced flags', () => {
    expect(parseDreamArgs(['judge', 'echo/echo-0']).error).toMatch(/needs a finding id and a verdict/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'maybe']).error).toMatch(/unknown verdict: maybe/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', 'again']).error).toMatch(/unknown argument: again/);
    expect(parseDreamArgs(['judge', '--bogus']).error).toMatch(/unknown argument: --bogus/);
    for (const bad of ['0', '-3', 'soon', '1e999']) expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--expires-days', bad]).error).toMatch(/--expires-days/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--expires-days']).error).toMatch(/--expires-days needs a value/);
    expect(parseDreamArgs(['judge', '--expires-days', '3']).error).toMatch(/--expires-days applies only/);
    expect(parseDreamArgs(['digest', '--expires-days', '3']).error).toMatch(/--expires-days applies only/);
    expect(parseDreamArgs(['judge', '--note', 'x']).error).toMatch(/--note applies only/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--full']).error).toMatch(/--full/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--new']).error).toMatch(/--new/);
  });

  it('allows one subcommand per call and refuses --dry-run when recording', () => {
    expect(parseDreamArgs(['render', 'judge']).error).toMatch(/one subcommand at a time/);
    expect(parseDreamArgs(['judge', 'echo/echo-0', 'real', '--dry-run']).error).toMatch(/--dry-run is not supported by dream judge/);
    // The listing writes nothing, so --dry-run changes nothing there (as with digest).
    expect(parseDreamArgs(['judge', '--dry-run']).error).toBeUndefined();
  });

  it('exits 2 on an argument error and names judge in the help', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    const before = snapshot(out);
    for (const args of [['judge', 'echo/echo-0', 'maybe'], ['judge', 'echo/echo-0', 'real', '--expires-days', '0'], ['judge', '--bogus'], ['judge', 'echo/echo-0', 'real', '--dry-run'], ['judge', 'echo/echo-0']]) {
      const r = await run([...args, '--out', out, '--memory-dir', mem]);
      expect(r.code, args.join(' ')).toBe(2);
      expect(r.err, args.join(' ')).toContain('dream: ');
    }
    expect(snapshot(out)).toEqual(before);
    const help = (await run(['--help'])).out;
    expect(help).toMatch(/^\s+dream judge <finding-id> real\|stale\|false-positive\|fp\|mixed \[--note "\.\.\."\] \[--expires-days <n>\]/m);
    expect(help).toMatch(/^\s+dream judge \[--json\]/m);
    expect(help).toContain('findings-decisions.json');
    expect(help).toContain('--expires-days <n>');
  });
});

// ─── Recording a verdict ────────────────────────────────────────────────────

describe('dream judge <finding-id> <verdict>', () => {
  it('writes findings-decisions.json and its append-only log, and changes nothing else in the wiki or the memory directory', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    mkdirSync(join(out, 'notes'));
    writeFileSync(join(out, 'notes', 'review.md'), '# Review\n');
    writeFileSync(join(out, 'ideas-decisions.json'), '{}\n');
    writeFileSync(join(out, 'index.html'), '<html></html>');
    const before = snapshot(out);
    const r = await run(['judge', 'echo/echo-0', 'real', '--note', 'notes/review.md', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(0);
    expect(r.err).toBe('');
    const after = snapshot(out);
    expect(Object.keys(after).sort()).toEqual([...Object.keys(before), LEDGER, LOG].sort());
    const logged = JSON.parse(after[LOG]!.trim()) as Record<string, unknown>;
    expect(logged).toMatchObject({ key: ECHO0_KEY, verdict: 'real', note: 'notes/review.md' });
    expect(after[LOG]).not.toMatch(/widget-notes|gadget-notes|Echo family/);
    for (const k of Object.keys(before)) expect(after[k], k).toBe(before[k]);
    expect(readdirSync(mem)).toEqual([]);
    expect(r.out).toContain('echo/echo-0');
    expect(r.out).toContain('real');
  });

  it('stores the verdict under the finding content key, as pretty JSON with a trailing newline and no memory id or title', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    expect((await run(['judge', 'echo/echo-0', 'real', '--note', 'notes/review.md', '--expires-days', '30', '--out', out, '--memory-dir', mem])).code).toBe(0);
    const text = readFileSync(join(out, LEDGER), 'utf8');
    const v = JSON.parse(text) as Record<string, Record<string, unknown>>;
    expect(text).toBe(JSON.stringify(v, null, 2) + '\n');
    expect(Object.keys(v)).toEqual([ECHO0_KEY]);
    expect(v[ECHO0_KEY]).toEqual({
      verdict: 'real', judgedAt: '2026-12-10T12:00:00.000Z',
      digest: evidenceDigest({ detail: 'synthetic detail', memoryIds: ['widget-notes.md', 'gadget-notes.md'] }, (id) => HASHES[id]),
      phase: 'echo', rule: 'echo', members: 2, dreamId: 'dream-a', note: 'notes/review.md', expires: '2027-01-09T12:00:00.000Z',
      identity: 3, unit: 'relation',
      units: [unitToken('gadget-notes.md', HASHES['gadget-notes.md']), unitToken('widget-notes.md', HASHES['widget-notes.md'])],
    });
    expect(text).not.toMatch(/widget-notes|gadget-notes|sprocket-notes|Echo family/);
  });

  it('keeps the ledger keys sorted whatever the order of judging', async () => {
    const ids = ['echo/echo-0', 'echo/echo-1', 'thresholds/cliff-0'];
    for (const order of [ids, [...ids].reverse()]) {
      const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
      for (const id of order) expect((await run(['judge', id, 'real', '--out', out, '--memory-dir', mem])).code).toBe(0);
      const keys = Object.keys(ledgerOf(out));
      expect(keys).toHaveLength(3);
      expect(keys).toEqual([...keys].sort());
    }
  });

  it('a second verdict on the same finding replaces the entry', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    await run(['judge', 'echo/echo-0', 'real', '--note', 'first look', '--out', out, '--memory-dir', mem]);
    await run(['judge', 'thresholds/cliff-0', 'mixed', '--out', out, '--memory-dir', mem]);
    const other = ledgerOf(out)[findingKey('thresholds', { title: CLIFF_TITLE, memoryIds: [], detail: CLIFF_DETAIL })];
    expect(other?.verdict).toBe('mixed'); // not vacuous: the entry exists under this key
    const r = await run(['judge', 'echo/echo-0', 'stale', '--note', 'second look', '--out', out, '--memory-dir', mem], NOW + 5000);
    expect(r.code).toBe(0);
    expect(r.out).toContain('was real');
    const v = ledgerOf(out);
    expect(Object.keys(v)).toHaveLength(2);
    expect(v[ECHO0_KEY]).toMatchObject({ verdict: 'stale', judgedAt: '2026-12-10T12:00:05.000Z', note: 'second look' });
    // the other entry is carried over as it was
    expect(v[findingKey('thresholds', { title: CLIFF_TITLE, memoryIds: [], detail: CLIFF_DETAIL })]).toEqual(other);
  });

  it('records fp as false-positive, and accepts a bare id that is unambiguous', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    expect((await run(['judge', 'echo/echo-0', 'fp', '--out', out, '--memory-dir', mem])).code).toBe(0);
    expect((await run(['judge', 'cliff-0', 'fp', '--out', out, '--memory-dir', mem])).code).toBe(0);
    const v = ledgerOf(out);
    expect(v[ECHO0_KEY]!.verdict).toBe('false-positive');
    expect(v[findingKey('thresholds', { title: CLIFF_TITLE, memoryIds: [], detail: CLIFF_DETAIL })]!.verdict).toBe('false-positive');
  });

  it('--json prints {key, entry}', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    const r = await run(['judge', 'echo/echo-0', 'mixed', '--json', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(0);
    const j = JSON.parse(r.out) as { key: string; entry: Record<string, unknown> };
    expect(Object.keys(j).sort()).toEqual(['entry', 'key']);
    expect(j.key).toBe(ECHO0_KEY);
    expect(j.entry).toEqual(ledgerOf(out)[ECHO0_KEY]);
  });

  it('an unknown id exits 2 and writes nothing', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    const before = snapshot(out);
    const r = await run(['judge', 'echo/echo-9', 'real', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(2);
    expect(r.err).toContain('no finding with id echo/echo-9');
    expect(existsSync(join(out, LEDGER))).toBe(false);
    expect(snapshot(out)).toEqual(before);
    // with a ledger already there: the file keeps its bytes
    await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem]);
    const withLedger = snapshot(out);
    expect((await run(['judge', 'nope-1', 'stale', '--out', out, '--memory-dir', mem])).code).toBe(2);
    expect(snapshot(out)).toEqual(withLedger);
  });

  it('an ambiguous bare id exits 2, names the full ids and writes nothing', async () => {
    const twins = [phase('alpha', 'Alpha', [finding('alpha/pair-0', 'First twin', [])]), phase('beta', 'Beta', [finding('beta/pair-0', 'Second twin', [])])];
    const { out, mem } = wiki([rec('dream-a', NOW - DAY, { phases: twins })]);
    const before = snapshot(out);
    const r = await run(['judge', 'pair-0', 'real', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(2);
    expect(r.err).toMatch(/ambiguous/);
    expect(r.err).toContain('alpha/pair-0');
    expect(r.err).toContain('beta/pair-0');
    expect(snapshot(out)).toEqual(before);
    expect((await run(['judge', 'beta/pair-0', 'real', '--out', out, '--memory-dir', mem])).code).toBe(0);
    expect(Object.values(ledgerOf(out)).map((e) => e.phase)).toEqual(['beta']);
  });

  it('exits 2 when there is no dream record to judge against', async () => {
    const { out, mem } = wiki([]);
    const r = await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(2);
    expect(existsSync(join(out, LEDGER))).toBe(false);
  });

  it('judges against the newest full record, not a newer stub', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - 2 * DAY), rec('dream-b', NOW - DAY, { phases: [], memories: [], stubOf: 'dream-a' })]);
    expect((await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem])).code).toBe(0);
    expect(ledgerOf(out)[ECHO0_KEY]!.dreamId).toBe('dream-a');
  });

  it('does not overwrite an existing ledger that is not a JSON object', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    for (const [bytes, why] of [['{ broken', /not valid JSON/], ['[]', /not a JSON object/], ['"text"', /not a JSON object/]] as const) {
      writeFileSync(join(out, LEDGER), bytes);
      const before = snapshot(out);
      const r = await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem]);
      expect(r.code, bytes).not.toBe(0);
      expect(r.err, bytes).toMatch(why);
      expect(r.err, bytes).toMatch(/nothing was written/);
      expect(readFileSync(join(out, LEDGER), 'utf8')).toBe(bytes);
      expect(snapshot(out)).toEqual(before);
    }
    expect(() => recordFindingVerdict(out, rec('dream-a', NOW), 'echo/echo-0', 'real', { now: NOW })).toThrow(/not a JSON object/);
  });

  // Characterization: the file is read through parseVerdicts, which passes over malformed entries; the command says so.
  it('keeps well-formed entries of an existing ledger and reports the ones it could not read', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    await run(['judge', 'thresholds/cliff-0', 'stale', '--out', out, '--memory-dir', mem]);
    const good = ledgerOf(out);
    writeFileSync(join(out, LEDGER), JSON.stringify({ ...good, 'fk-00000000000000000000': { verdict: 'perhaps' } }, null, 2) + '\n');
    expect(readFindingVerdicts(out)).toMatchObject({ verdicts: good, skipped: 1 });
    const r = await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(0);
    expect(r.err).toMatch(/1 entry/);
    const v = ledgerOf(out);
    expect(Object.keys(v).sort()).toEqual([...Object.keys(good), ECHO0_KEY].sort());
    for (const k of Object.keys(good)) expect(v[k]).toEqual(good[k]);
  });

  it('cannot judge a finding the withheld scrub removes, and prints nothing of it', async () => {
    const out = tmp();
    const mem = tmp();
    mkdirSync(join(out, 'data'));
    writeFileSync(join(mem, 'kestrel-ledger.md'), '---\nname: kestrel-ledger\ndescription: "synthetic private note"\nprivate: true\nmetadata:\n  type: project\n---\n\nSynthetic body.\n');
    const r0 = rec('dream-a', NOW - DAY);
    r0.phases.push(phase('authority', 'Authority labels', [finding('authority/authority-0', 'Approval without a source', ['kestrel-ledger.md'])]));
    r0.memories.push(memory('kestrel-ledger.md', 'dddd000000000004'));
    writeFileSync(join(out, 'data', 'dream-a.json'), JSON.stringify(r0));
    const list = await run(['judge', '--out', out, '--memory-dir', mem]);
    expect(list.code).toBe(0);
    expect(list.out).toContain('echo/echo-0');
    expect(list.out + list.err).not.toMatch(/authority-0|kestrel|Approval without a source/);
    const r = await run(['judge', 'authority/authority-0', 'real', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(2);
    expect(r.out + r.err).not.toMatch(/kestrel|Approval without a source/);
    expect(existsSync(join(out, LEDGER))).toBe(false);
  });
});

// ─── Listing what needs a reviewer ──────────────────────────────────────────

describe('dream judge (listing)', () => {
  it('lists every review and attention finding of the newest record when nothing is judged, and writes nothing', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    const before = snapshot(out);
    const r = await run(['judge', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(0);
    const lines = r.out.split('\n');
    expect(lines).toContain('echo/echo-0  review  ' + ECHO_TITLE);
    expect(lines).toContain('echo/echo-1  review  ' + ECHO_TITLE);
    expect(lines).toContain('thresholds/cliff-0  attention  ' + CLIFF_TITLE);
    // info findings need no reviewer
    expect(r.out).not.toMatch(/echo\/echo-2|rem\/rem-0/);
    expect(lines).toContain('0 findings carry a verdict (0 real, 0 stale, 0 false positive, 0 mixed)');
    expect(snapshot(out)).toEqual(before);
  });

  it('omits a finding that carries a verdict, and shows it again with the changed pairs after a member body hash changes', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    await run(['judge', 'echo/echo-0', 'fp', '--note', 'notes/review.md', '--out', out, '--memory-dir', mem]);
    await run(['judge', 'thresholds/cliff-0', 'stale', '--out', out, '--memory-dir', mem]);
    const judged = snapshot(out);

    const first = await run(['judge', '--out', out, '--memory-dir', mem], NOW + 1000);
    const firstLines = first.out.split('\n');
    expect(firstLines).toContain('echo/echo-1  review  ' + ECHO_TITLE);
    expect(first.out).not.toMatch(/echo\/echo-0|thresholds\/cliff-0/);
    expect(firstLines).toContain('2 findings carry a verdict (0 real, 1 stale, 1 false positive, 0 mixed)');

    // A later dream: widget-notes.md was edited (new body hash). echo-0 rests on it; echo-1 and the cliff do not.
    writeFileSync(join(out, 'data', 'dream-b.json'), JSON.stringify(rec('dream-b', NOW + DAY, {}, { ...HASHES, 'widget-notes.md': 'eeee000000000009' })));
    const second = await run(['judge', '--out', out, '--memory-dir', mem], NOW + DAY + 1000);
    const line = second.out.split('\n').find((l) => l.startsWith('echo/echo-0  review  ' + ECHO_TITLE));
    expect(line).toBeDefined();
    expect(line).toMatch(/1 of 1 pairs new or edited since false-positive/);
    expect(line).toContain('2026-12-10');
    expect(second.out.split('\n')).toContain('echo/echo-1  review  ' + ECHO_TITLE);
    expect(second.out).not.toContain('thresholds/cliff-0');
    expect(second.out.split('\n')).toContain('1 finding carries a verdict (0 real, 1 stale, 0 false positive, 0 mixed)');
    // the reviewer's note is not echoed by the listing
    expect(second.out).not.toContain('notes/review.md');
    // listing never writes: the ledger and everything else are as the two judge calls left them
    const after = snapshot(out);
    delete after[join('data', 'dream-b.json')];
    expect(after).toEqual(judged);
  });

  it('shows a verdict again once its expiry has passed', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    await run(['judge', 'echo/echo-1', 'real', '--expires-days', '2', '--out', out, '--memory-dir', mem]);
    expect((await run(['judge', '--out', out, '--memory-dir', mem], NOW + DAY)).out).not.toContain('echo/echo-1');
    const late = (await run(['judge', '--out', out, '--memory-dir', mem], NOW + 3 * DAY)).out;
    const line = late.split('\n').find((l) => l.startsWith('echo/echo-1  review  '));
    expect(line).toMatch(/expired/);
    expect(line).toContain('real');
    expect(late.split('\n')).toContain('0 findings carry a verdict (0 real, 0 stale, 0 false positive, 0 mixed)');
  });

  it('--json gives the same as data, without notes', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    await run(['judge', 'echo/echo-0', 'fp', '--note', 'notes/review.md', '--out', out, '--memory-dir', mem]);
    await run(['judge', 'thresholds/cliff-0', 'real', '--out', out, '--memory-dir', mem]);
    writeFileSync(join(out, 'data', 'dream-b.json'), JSON.stringify(rec('dream-b', NOW + DAY, {}, { ...HASHES, 'widget-notes.md': 'eeee000000000009' })));
    const r = await run(['judge', '--json', '--out', out, '--memory-dir', mem], NOW + DAY + 1000);
    expect(r.code).toBe(0);
    const j = JSON.parse(r.out) as JudgeListing;
    expect(j.dreamId).toBe('dream-b');
    expect(j.phases.map((p) => p.phase)).toEqual(['echo']);
    expect(j.phases[0]!.flagged).toBe(2);
    expect(j.phases[0]!.findings).toEqual([
      { id: 'echo/echo-0', severity: 'review', title: ECHO_TITLE, previous: { verdict: 'false-positive', judgedAt: '2026-12-10T12:00:00.000Z', state: 'delta', delta: { delta: 1, of: 1, unit: 'pair' } } },
      { id: 'echo/echo-1', severity: 'review', title: ECHO_TITLE },
    ]);
    expect(j.needReview).toBe(2);
    expect(j.judged).toEqual({ total: 1, real: 1, stale: 0, falsePositive: 0, mixed: 0 });
    expect(r.out).not.toContain('notes/review.md');
  });

  it('says so when no dream exists, and treats an unreadable ledger as no verdicts without touching it', async () => {
    const empty = wiki([]);
    const none = await run(['judge', '--out', empty.out, '--memory-dir', empty.mem]);
    expect(none.code).toBe(0);
    expect(none.out).toMatch(/No dream yet/);
    // With --json stdout is the empty value and the hint goes to stderr, so a consumer can parse it.
    const noneJson = await run(['judge', '--json', '--out', empty.out, '--memory-dir', empty.mem]);
    expect(noneJson.code).toBe(0);
    expect(JSON.parse(noneJson.out)).toBeNull();
    expect(noneJson.err).toMatch(/No dream yet/);
    expect(JSON.parse((await run(['history', '--json', '--out', empty.out, '--memory-dir', empty.mem])).out)).toEqual([]);
    expect(JSON.parse((await run(['digest', '--json', '--out', empty.out, '--memory-dir', empty.mem])).out)).toBeNull();
    // render, rescrub and decide print no report: --json is refused, not ignored.
    for (const sub of [['render'], ['rescrub'], ['decide', 'idea-0000abcd', 'accept']]) {
      const refused = await run([...sub, '--json', '--out', empty.out, '--memory-dir', empty.mem]);
      expect(refused.code).toBe(2);
      expect(refused.err).toMatch(/--json is not supported/);
    }

    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    writeFileSync(join(out, LEDGER), '{ broken');
    const r = await run(['judge', '--out', out, '--memory-dir', mem]);
    expect(r.code).toBe(0);
    expect(r.err).toMatch(/not valid JSON/);
    expect(r.out.split('\n')).toContain('echo/echo-0  review  ' + ECHO_TITLE);
    expect(readFileSync(join(out, LEDGER), 'utf8')).toBe('{ broken');
  });

  it('formats the tally with the four verdict kinds', () => {
    const r = rec('dream-a', NOW);
    const l = judgeListing(r, {}, NOW);
    expect(l.needReview).toBe(3);
    const text = formatJudgeListing({ ...l, judged: { total: 12, real: 5, stale: 4, falsePositive: 2, mixed: 1 } });
    expect(text.split('\n')).toContain('12 findings carry a verdict (5 real, 4 stale, 2 false positive, 1 mixed)');
  });
});

// ─── Agenda, as the CLI builds it ───────────────────────────────────────────

describe('dream agenda with a verdict ledger', () => {
  it('omits a fully judged phase, counts judged findings, and writes only agenda/', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    // echo: one of two flagged judged. thresholds: its only flagged finding judged.
    await run(['judge', 'echo/echo-0', 'real', '--out', out, '--memory-dir', mem]);
    await run(['judge', 'thresholds/cliff-0', 'fp', '--out', out, '--memory-dir', mem]);
    const before = snapshot(out);
    const r = await run(['agenda', '--new', '--json', '--out', out, '--memory-dir', mem], NOW + 60_000);
    expect(r.code).toBe(0);
    const a = JSON.parse(r.out) as { items: { station: string; ref: string; title: string; prompt: string }[]; judgedPhases?: string[] };
    const findings = a.items.filter((i) => i.station === 'findings');
    expect(findings.map((i) => i.ref)).toEqual(['echo']);
    expect(findings[0]!.title).toContain('2 flagged');
    expect(findings[0]!.title).toContain('1 already judged, not listed');
    expect(findings[0]!.prompt).toContain('echo/echo-1');
    expect(findings[0]!.prompt).not.toContain('echo/echo-0');
    expect(a.judgedPhases).toEqual(['thresholds']);
    const after = snapshot(out);
    const added = Object.keys(after).filter((k) => !(k in before));
    expect(added).toHaveLength(1);
    expect(added[0]).toMatch(/^agenda[\\/]agenda-.*\.json$/);
    for (const k of Object.keys(before)) expect(after[k], k).toBe(before[k]);

    // the printed agenda says what was skipped and how to record a verdict
    const shown = await run(['agenda', '--out', out, '--memory-dir', mem], NOW + 120_000);
    expect(shown.out).toContain('findings: 1 phase fully judged, skipped');
    expect(shown.out).toContain('dream judge <id> <verdict> --note <note path>');
  });

  it('builds the findings station as before when there is no ledger', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW - DAY)]);
    const r = await run(['agenda', '--new', '--json', '--out', out, '--memory-dir', mem]);
    const a = JSON.parse(r.out) as { items: { station: string; ref: string; title: string }[]; judgedPhases?: string[] };
    expect(a.items.filter((i) => i.station === 'findings').map((i) => i.ref)).toEqual(['echo', 'thresholds']);
    expect(a.items.filter((i) => i.station === 'findings').map((i) => i.title).join(' ')).not.toContain('already judged');
    expect(a.judgedPhases).toBeUndefined();
    expect(existsSync(join(out, LEDGER))).toBe(false);
  });
});

// ─── A dream run never writes the ledger ────────────────────────────────────

describe('a dream run and the ledger', () => {
  const md = (name: string, description: string, type: string, body: string) => '---\nname: ' + name + '\ndescription: "' + description + '"\nmetadata:\n  type: ' + type + '\n---\n\n' + body + '\n';
  function store(): { mem: string; sessions: string; out: string } {
    const root = tmp();
    const mem = join(root, 'memory');
    const sessions = join(root, 'sessions');
    mkdirSync(mem); mkdirSync(sessions);
    writeFileSync(join(mem, 'MEMORY.md'), '- [A](feedback_a.md) — a\n');
    writeFileSync(join(mem, 'feedback_a.md'), md('feedback_a', 'A gotcha about widgets', 'feedback', 'Gotcha: widgets fail when cold.'));
    writeFileSync(join(mem, 'project_b.md'), md('project_b', 'Project B notes', 'project', 'Project B ships widgets.'));
    writeFileSync(join(sessions, '2026-05-30-10-00-00-x.jsonl'), JSON.stringify({ t: '2026-05-30T10:00:00Z', kind: 'gap', label: 'widget docs missing' }) + '\n');
    return { mem, sessions, out: join(root, 'wiki') };
  }

  it('does not create findings-decisions.json, and leaves an existing one byte for byte', () => {
    const { mem, sessions, out } = store();
    const t0 = Date.parse('2026-06-01T00:00:00Z');
    const first = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: t0 });
    expect(first.filesWritten).toBeGreaterThan(0);
    expect(existsSync(join(out, LEDGER))).toBe(false);
    expect(Object.keys(snapshot(out)).filter((k) => k.includes('findings-decisions'))).toEqual([]);

    // The operator's file, in a hand-edited layout the dream must not normalise.
    const hand = '{"fk-0123456789abcdef0123": {"verdict":"real","judgedAt":"2026-06-01T00:00:00.000Z","digest":"d","phase":"echo","rule":"echo","members":2}}';
    writeFileSync(join(out, LEDGER), hand);
    runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: t0 + DAY, force: true });
    expect(readFileSync(join(out, LEDGER), 'utf8')).toBe(hand);
    // neither run wrote to the memory directory
    expect(readdirSync(mem).sort()).toEqual(['MEMORY.md', 'feedback_a.md', 'project_b.md']);
  });

  it('a verdict recorded on a finding of a real run is carried by the listing', async () => {
    const { mem, sessions, out } = store();
    const t0 = Date.parse('2026-06-01T00:00:00Z');
    const { record } = runDream({ memoryDir: mem, sessionsDir: sessions, outDir: out, now: t0 });
    const flagged = record.phases.flatMap((p) => p.findings.filter((f) => f.severity !== 'info'));
    expect(flagged.length).toBeGreaterThan(0);
    const target = flagged[0]!.id;
    const listed = (text: string) => text.split('\n').some((l) => l.startsWith(target + '  '));
    expect(listed((await run(['judge', '--out', out, '--memory-dir', mem], t0 + 1000)).out)).toBe(true);
    expect((await run(['judge', target, 'stale', '--note', 'checked by hand', '--out', out, '--memory-dir', mem], t0 + 2000)).code).toBe(0);
    expect(listed((await run(['judge', '--out', out, '--memory-dir', mem], t0 + 3000)).out)).toBe(false);
  });
});


// ─── dream judge --migrate ──────────────────────────────────────────────────

describe('dream judge --migrate', () => {
  // A finding/v2 entry as recorded before identity v3: no identity, unit or units.
  const v2 = (verdict: string, at: number, extra: Record<string, unknown> = {}) => ({ verdict, judgedAt: new Date(at).toISOString(), digest: 'x', phase: 'echo', rule: 'echo', members: 2, dreamId: 'dream-a', ...extra });
  const echoV2Keys = () => { const f = phases()[0]!.findings; return [findingKey('echo', f[0]!), findingKey('echo', f[1]!)] as const; };
  const migrate = (out: string, mem: string) => run(['judge', '--migrate', '--out', out, '--memory-dir', mem]);
  const backupsOf = (out: string) => readdirSync(out).filter((f) => f.startsWith('findings-decisions.pre-v3')).sort();

  it('keeps a backup per migrate and never overwrites an earlier one, even within one millisecond', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW)]);
    const [k0, k1] = echoV2Keys();
    const original = JSON.stringify({ [k0]: v2('real', NOW - DAY) }, null, 2) + '\n';
    writeFileSync(join(out, LEDGER), original);
    expect((await migrate(out, mem)).code).toBe(0);
    // A second finding/v2 entry added by hand, then a second migrate at the same clock reading.
    writeFileSync(join(out, LEDGER), JSON.stringify({ ...ledgerOf(out), [k1]: v2('stale', NOW - DAY + 1000) }, null, 2) + '\n');
    const beforeSecond = readFileSync(join(out, LEDGER), 'utf8');
    expect((await migrate(out, mem)).code).toBe(0);
    const backups = backupsOf(out);
    expect(backups).toHaveLength(2);
    const contents = backups.map((f) => readFileSync(join(out, f), 'utf8'));
    expect(contents).toContain(original);
    expect(contents).toContain(beforeSecond);
    for (const f of backups) expect(f).not.toMatch(/[:]/);
  });

  it('records the old key on each re-keyed entry, so the verdict log is read under the new key', async () => {
    const { out, mem } = wiki([rec('dream-a', NOW)]);
    const [k0, k1] = echoV2Keys();
    const entries = { [k0]: v2('real', NOW - DAY), [k1]: v2('false-positive', NOW - DAY + 60_000) };
    writeFileSync(join(out, LEDGER), JSON.stringify(entries, null, 2) + '\n');
    const parsedV2 = parseVerdicts(entries);
    writeFileSync(join(out, LOG), verdictLogLine(k0, parsedV2[k0]!) + '\n' + verdictLogLine(k1, parsedV2[k1]!) + '\n');
    const logBefore = readFileSync(join(out, LOG), 'utf8');
    const r = await migrate(out, mem);
    expect(r.code).toBe(0);
    // The log is history: the migrate leaves it as it was.
    expect(readFileSync(join(out, LOG), 'utf8')).toBe(logBefore);
    const led = readFindingVerdicts(out);
    expect(led.error).toBeUndefined();
    expect(led.verdicts[ECHO0_KEY]?.formerKeys).toEqual([k0]);
    const stats = verdictIntegrityPhase({ logText: logBefore, ledger: led.verdicts, engineByDream: new Map([['dream-a', 'E1']]), currentEngine: 'E2', nowMs: NOW }).stats;
    expect(stats.verdicts).toBe(2);
    expect(stats.keys).toBe(2);
    expect(stats['instrument-changed']).toBe(2);
    expect(stats['ledger-only verdicts']).toBe(0);
  });

  it('lists two verdicts with different verdicts that land on one key, and keeps the later', async () => {
    const title = '1 memory may be stale';
    const perish = (member: string) => [phase('perishability', 'Perishability', [finding('perishability/perish-0', title, [member])])];
    const { out, mem } = wiki([rec('dream-a', NOW - 2 * DAY, { phases: perish('widget-notes.md') }), rec('dream-b', NOW - DAY, { phases: perish('gadget-notes.md') })]);
    const kA = findingKey('perishability', { title, memoryIds: ['widget-notes.md'] });
    const kB = findingKey('perishability', { title, memoryIds: ['gadget-notes.md'] });
    const p = { phase: 'perishability', rule: 'perish', members: 1 };
    writeFileSync(join(out, LEDGER), JSON.stringify({
      [kA]: v2('real', NOW - 2 * DAY, { ...p, dreamId: 'dream-a' }),
      [kB]: v2('false-positive', NOW - DAY, { ...p, dreamId: 'dream-b' }),
    }, null, 2) + '\n');
    const r = await migrate(out, mem);
    expect(r.code).toBe(0);
    const led = ledgerOf(out);
    expect(Object.values(led).map((e) => e.verdict)).toEqual(['false-positive']);
    expect(r.out).toContain('1 of them with a different verdict');
    expect(r.err).toContain('conflict on perishability/perish');
    expect(r.err).toContain('kept false-positive (' + new Date(NOW - DAY).toISOString() + ')');
    expect(r.err).toContain('dropped real (' + new Date(NOW - 2 * DAY).toISOString() + ')');
  });
});
