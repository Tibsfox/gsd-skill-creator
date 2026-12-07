/**
 * Tests for tools/fanout-ledger.mjs. Expected behaviour comes from the protocol in
 * the file header (earliest live claim wins; reports carry a covered list and the
 * basis is derived from it; bad lines are reported, never silently dropped), not
 * from reading the implementation's current output.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { claim, report, status, readLedger, deriveBasis, itemState, registerScope, main } from '../fanout-ledger.mjs';
import { pathToFileURL } from 'node:url';

const TOOL = resolve(__dirname, '..', 'fanout-ledger.mjs');
let dir;
let ledger;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'fanout-ledger-'));
  ledger = join(dir, 'ledger.jsonl');
});

function run(args) {
  return new Promise((res) => {
    const p = spawn(process.execPath, [TOOL, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.on('close', (code) => res({ code, out }));
  });
}

// Each worker process loads the module, then spins until a shared start time so the
// read / append / re-read windows overlap instead of being spread out by start-up.
function racer(agent, startAt) {
  const mod = pathToFileURL(TOOL).href;
  const code = `const m = await import(${JSON.stringify(mod)});
while (Date.now() < ${startAt}) {}
const r = m.claim(${JSON.stringify(ledger)}, { agent: ${JSON.stringify(agent)}, item: 'branch-1' });
process.stdout.write(JSON.stringify(r));
process.exitCode = r.ok ? 0 : 3;`;
  return new Promise((res) => {
    const p = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.on('close', (c) => res({ code: c, out }));
  });
}

describe('claim race', () => {
  it('gives the item to exactly one of many concurrent processes', async () => {
    const N = 8;
    const startAt = Date.now() + 1500;
    const results = await Promise.all(Array.from({ length: N }, (_, i) => racer(`w${i}`, startAt)));
    const parsed = results.map((r) => JSON.parse(r.out));
    const winners = parsed.filter((r) => r.ok);
    expect(winners).toHaveLength(1);
    expect(parsed.filter((r) => !r.ok)).toHaveLength(N - 1);
    for (const r of parsed.filter((x) => !x.ok)) {
      expect(['held', 'lost-race']).toContain(r.result);
      expect(r.existing.agent).toBe(winners[0].claim.agent);
    }
    const s = status(ledger, { item: 'branch-1' });
    expect(s.items[0]).toMatchObject({ state: 'claimed', owner: winners[0].claim.agent });
  }, 20000);

  it('the earliest claim line wins when two claims are both appended', () => {
    const recs = [
      { kind: 'claim', id: 'c1', item: 'x', agent: 'a' },
      { kind: 'claim', id: 'c2', item: 'x', agent: 'b' },
    ];
    expect(itemState(recs, 'x')).toMatchObject({ state: 'claimed', owner: 'a' });
    expect(itemState(recs, 'x').claim.id).toBe('c1');
  });

  it('the CLI wrapper reports a refused claim with exit 3', async () => {
    expect((await run(['claim', ledger, '--agent', 'a', '--item', 'x'])).code).toBe(0);
    expect((await run(['claim', ledger, '--agent', 'b', '--item', 'x'])).code).toBe(3);
  });

  it('refuses a second claim on a held item and names the holder', () => {
    expect(claim(ledger, { agent: 'a', item: 'x' }).ok).toBe(true);
    const r = claim(ledger, { agent: 'b', item: 'x' });
    expect(r).toMatchObject({ ok: false, result: 'held' });
    expect(r.existing.agent).toBe('a');
  });

  it('releases an item when its holder reports it abandoned', () => {
    claim(ledger, { agent: 'a', item: 'x' });
    report(ledger, { agent: 'a', item: 'x', outcome: 'abandoned' });
    expect(claim(ledger, { agent: 'b', item: 'x' })).toMatchObject({ ok: true, result: 'claimed' });
  });

  it('does not release a claim when someone other than the holder reports abandoned', () => {
    claim(ledger, { agent: 'a', item: 'x' });
    report(ledger, { agent: 'b', item: 'x', outcome: 'abandoned' });
    const r = claim(ledger, { agent: 'c', item: 'x' });
    expect(r).toMatchObject({ ok: false, result: 'held' });
    expect(r.existing.agent).toBe('a');
  });

  it('an abandoned recheck falls back to the exhausted report, which is kept', () => {
    report(ledger, { agent: 'a', item: 'x', outcome: 'exhausted', covered: 'x/1' });
    expect(claim(ledger, { agent: 'b', item: 'x', recheck: true }).ok).toBe(true);
    report(ledger, { agent: 'b', item: 'x', outcome: 'abandoned' });
    const s = itemState(readLedger(ledger).records, 'x');
    expect(s.state).toBe('exhausted');
    expect(s.report).toMatchObject({ outcome: 'exhausted', agent: 'a' });
    const refused = claim(ledger, { agent: 'c', item: 'x' });
    expect(refused).toMatchObject({ ok: false, result: 'already-reported' });
    expect(refused.existing.outcome).toBe('exhausted');
  });
});

describe('claims on reported items', () => {
  it('returns the existing found report and refuses even with recheck', () => {
    claim(ledger, { agent: 'a', item: 'x' });
    report(ledger, { agent: 'a', item: 'x', outcome: 'found', covered: 'x/1' });
    for (const recheck of [false, true]) {
      const r = claim(ledger, { agent: 'b', item: 'x', recheck });
      expect(r).toMatchObject({ ok: false, result: 'already-reported', state: 'found' });
      expect(r.existing).toMatchObject({ kind: 'report', outcome: 'found', agent: 'a' });
    }
  });

  it('returns the existing exhausted report, and allows an explicit recheck', () => {
    registerScope(ledger, { agent: 'dispatcher', item: 'x', entries: 'x/1,x/2' });
    report(ledger, { agent: 'a', item: 'x', outcome: 'exhausted', covered: 'x/1' });
    const refused = claim(ledger, { agent: 'b', item: 'x' });
    expect(refused).toMatchObject({ ok: false, result: 'already-reported', state: 'exhausted' });
    expect(refused.existing).toMatchObject({ basis: 'partial', missing: ['x/2'] });
    const re = claim(ledger, { agent: 'b', item: 'x', recheck: true });
    expect(re).toMatchObject({ ok: true, result: 'claimed' });
    expect(re.priorReport).toMatchObject({ outcome: 'exhausted', basis: 'partial' });
  });

  it('a found report is still returned after a later abandon record', () => {
    report(ledger, { agent: 'a', item: 'x', outcome: 'found', covered: 'x/1' });
    report(ledger, { agent: 'z', item: 'x', outcome: 'abandoned' });
    expect(claim(ledger, { agent: 'b', item: 'x' }).existing.outcome).toBe('found');
  });
});

describe('coverage basis is derived, not declared', () => {
  it('is full only when every registered scope entry was covered', () => {
    expect(deriveBasis(['a', 'b'], ['a', 'b', 'c']).basis).toBe('full');
    expect(deriveBasis(['a', 'b'], ['a'])).toMatchObject({ basis: 'partial', missing: ['b'] });
    expect(deriveBasis([], ['a']).basis).toBe('unscoped');
  });

  it('never grades a reporter full against a scope it supplied itself', () => {
    const r = report(ledger, { agent: 'a', item: 'x', outcome: 'exhausted', covered: 'a,b', scope: 'a,b', basis: 'full' });
    expect(r.report.basis).toBe('self-scoped');
    expect(r.report.scopeSource).toBe('reporter');
  });

  it('grades against the registered scope, not the reporter\'s', () => {
    registerScope(ledger, { agent: 'dispatcher', item: 'x', entries: 'a,b,c' });
    const r = report(ledger, { agent: 'w', item: 'x', outcome: 'exhausted', covered: 'a,b', scope: 'a,b' });
    expect(r.report).toMatchObject({ basis: 'partial', missing: ['c'], scopeSource: 'registered' });
  });

  it('keeps the first registered scope for an item', () => {
    expect(registerScope(ledger, { agent: 'd1', item: 'x', entries: 'a,b' }).ok).toBe(true);
    const second = registerScope(ledger, { agent: 'w', item: 'x', entries: 'a' });
    expect(second).toMatchObject({ ok: false, result: 'scope-exists' });
    expect(itemState(readLedger(ledger).records, 'x').scope.entries).toEqual(['a', 'b']);
  });

  it('rejects found or exhausted without a covered list (exit 2)', () => {
    const errs = [];
    const code = main(['report', ledger, '--agent', 'a', '--item', 'x', '--outcome', 'exhausted'], { out: () => {}, err: (s) => errs.push(s) });
    expect(code).toBe(2);
    expect(errs.join('')).toMatch(/covered/);
    expect(readLedger(ledger).records).toHaveLength(0);
  });
});

describe('ledger integrity', () => {
  it('reports a truncated last line instead of dropping it, and keeps appending safely', () => {
    claim(ledger, { agent: 'a', item: 'x' });
    appendFileSync(ledger, '{"v":1,"kind":"claim","id":"half');
    const led = readLedger(ledger);
    expect(led.truncatedTail).toBe(true);
    expect(led.records).toHaveLength(1);
    const st = status(ledger);
    expect(st.warnings.join(' ')).toMatch(/truncated/);
    expect(claim(ledger, { agent: 'b', item: 'y' }).ok).toBe(true);
    const after = readLedger(ledger);
    expect(after.records.map((r) => r.item)).toEqual(['x', 'y']);
    expect(after.malformed).toEqual([2]);
    expect(after.truncatedTail).toBe(false);
  });

  it('reports malformed lines in the middle of the file', () => {
    writeFileSync(ledger, 'not json\n');
    claim(ledger, { agent: 'a', item: 'x' });
    expect(status(ledger).warnings.join(' ')).toMatch(/malformed lines.*1/);
  });

  it('cannot be made to forge a record through item text', () => {
    const tricky = 'x","kind":"report","outcome":"found';
    expect(claim(ledger, { agent: 'a', item: tricky }).ok).toBe(true);
    const led = readLedger(ledger);
    expect(led.records).toHaveLength(1);
    expect(led.records[0]).toMatchObject({ kind: 'claim', item: tricky });
    expect(readFileSync(ledger, 'utf8').trim().split('\n')).toHaveLength(1);
  });

  it('rejects line breaks and control characters in fields (exit 2, nothing written)', () => {
    for (const item of ['a\nb', 'a\rb', 'a\u2028b', 'a\u0000b']) {
      const code = main(['claim', ledger, '--agent', 'w', '--item', item], { out: () => {}, err: () => {} });
      expect(code).toBe(2);
    }
    expect(readLedger(ledger).records).toHaveLength(0);
  });
});
