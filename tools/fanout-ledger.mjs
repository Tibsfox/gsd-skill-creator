#!/usr/bin/env node
/**
 * tools/fanout-ledger.mjs -- shared claims + reports ledger for search-type fan-outs.
 *
 * Parallel workers that search one space (files to audit, branches of a bug hunt,
 * papers to triage) duplicate work when each picks its next item without knowing
 * what the others took, and they lose time when a teammate's "this part is done"
 * is wrong. This ledger is the spawn-only stand-in for peer messages: workers read
 * it before choosing, claim an item before working on it, and report the item when
 * they finish or give up, stating concretely what they covered.
 *
 * Protocol (append-only JSONL, one record per line):
 *   scope   -- the dispatcher (not the worker) registers what an item consists of
 *              (files, cases, sub-branches). The first scope record for an item wins.
 *   claim   -- append a claim, re-read, and the EARLIEST live claim for the item wins.
 *              No lock files, no renames: a crashed worker leaves at most one dead line.
 *   report  -- outcome found | exhausted | abandoned, with the concrete list of what
 *              was covered. The coverage basis is DERIVED, never declared: against the
 *              registered scope it is full (every entry covered) or partial; with no
 *              registered scope it is self-scoped when the reporter listed its own
 *              --scope (never full: the worker would be grading itself) and unscoped
 *              otherwise. "abandoned" from the claim holder releases the claim.
 *   status  -- per-item state: open | claimed | found | exhausted, with owner and basis.
 *
 * A claim on an item that already has a found report, or an exhausted report, is
 * refused and the existing record is returned; pass --recheck to claim an exhausted
 * item anyway (the sensible move when its basis is anything but full).
 *
 * Background: arxiv 2611.08615 (s3, cooperative multi-agent RL swarms). In its maze
 * task, claiming before reading made 40% of the first claims duplicates;
 * "exhausted" reports from agents that had seen at most half a branch were wrong 13%
 * of the time, and 65% of those wrong reports still asserted full coverage. Reports
 * backed by a full visit were never wrong. Hence: read-then-claim with an
 * earliest-wins rule, a scope fixed by the dispatcher, and coverage stated as a list
 * from which the basis is computed.
 *
 * Usage:
 *   node tools/fanout-ledger.mjs scope  <ledger> --agent D --item X --entries a,b,c,d
 *   node tools/fanout-ledger.mjs claim  <ledger> --agent A --item X [--recheck] [--note T]
 *   node tools/fanout-ledger.mjs report <ledger> --agent A --item X --outcome found|exhausted|abandoned
 *                                       --covered a,b,c [--scope a,b,c,d] [--note T]
 *                                       (--scope here is the reporter's own; it never yields full)
 *   node tools/fanout-ledger.mjs status <ledger> [--item X] [--json]
 *
 * Output is one JSON object on stdout for claim/report, and for status with --json.
 * Exit codes: 0 ok (claim won / report written / status read), 3 claim refused
 * (another worker holds or already reported the item), 2 usage or input error.
 */

import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const LEDGER_VERSION = 1;
export const OUTCOMES = ['found', 'exhausted', 'abandoned'];
const MAX_ITEM = 200;
const MAX_AGENT = 64;
const MAX_NOTE = 500;
const MAX_LIST = 500;

export class LedgerInputError extends Error {}

/** Validate a single-line text field: printable, no control characters, bounded. */
function cleanField(name, value, max, { required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new LedgerInputError(`--${name} is required`);
    return undefined;
  }
  if (typeof value !== 'string') throw new LedgerInputError(`--${name} must be text`);
  const v = value.trim();
  if (v === '') throw new LedgerInputError(`--${name} is empty`);
  if (v.length > max) throw new LedgerInputError(`--${name} is longer than ${max} characters`);
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\u2028\u2029]/.test(v)) {
    throw new LedgerInputError(`--${name} contains a control or line-separator character`);
  }
  return v;
}

/** Parse a comma-separated list of fields; each entry validated like an item. */
export function parseList(name, raw) {
  if (raw === undefined || raw === null || raw === '') return [];
  const parts = String(raw).split(',').map((s) => s.trim()).filter((s) => s !== '');
  if (parts.length > MAX_LIST) throw new LedgerInputError(`--${name} has more than ${MAX_LIST} entries`);
  return [...new Set(parts.map((p) => cleanField(name, p, MAX_ITEM)))];
}

/**
 * Coverage basis. Against a registered scope: full or partial. Against a scope the
 * reporter supplied itself: self-scoped (missing entries still listed). No scope: unscoped.
 */
export function deriveBasis(registeredScope, covered, reporterScope = []) {
  const have = new Set(covered);
  if (registeredScope && registeredScope.length > 0) {
    const missing = registeredScope.filter((s) => !have.has(s));
    return { basis: missing.length === 0 ? 'full' : 'partial', missing, scopeSource: 'registered' };
  }
  if (reporterScope && reporterScope.length > 0) {
    return { basis: 'self-scoped', missing: reporterScope.filter((s) => !have.has(s)), scopeSource: 'reporter' };
  }
  return { basis: 'unscoped', missing: [], scopeSource: null };
}

/**
 * Read the ledger. Never drops a bad line silently: malformed lines are listed,
 * and an unterminated, unparseable last line is reported as a truncated tail.
 */
export function readLedger(path) {
  const out = { records: [], malformed: [], truncatedTail: false };
  if (!existsSync(path)) return out;
  const text = readFileSync(path, 'utf8');
  if (text === '') return out;
  const endsClean = text.endsWith('\n');
  const lines = text.split('\n');
  if (endsClean) lines.pop();
  lines.forEach((line, i) => {
    const lineNo = i + 1;
    if (line.trim() === '') return;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      rec = undefined;
    }
    const valid = rec && typeof rec === 'object' && !Array.isArray(rec)
      && (rec.kind === 'claim' || rec.kind === 'report' || rec.kind === 'scope')
      && typeof rec.item === 'string' && typeof rec.agent === 'string' && typeof rec.id === 'string';
    if (valid) {
      out.records.push({ ...rec, line: lineNo });
    } else if (!endsClean && i === lines.length - 1) {
      out.truncatedTail = true;
      out.malformed.push(lineNo);
    } else {
      out.malformed.push(lineNo);
    }
  });
  return out;
}

/**
 * Fold the records for one item into its current state.
 *   report    -- the settling report (found, or the latest exhausted); abandon records
 *                never replace it.
 *   scope     -- the first scope record registered for the item, if any.
 * An abandon releases the claim only when it comes from the claim holder; the item then
 * falls back to its settled state (exhausted, if a recheck was abandoned) or to open.
 */
export function itemState(records, item) {
  const recs = records.filter((r) => r.item === item);
  let claim = null;
  let report = null;
  let scope = null;
  let lastAbandon = null;
  const settled = () => (report ? report.outcome : 'open');
  let state = 'open';
  for (const r of recs) {
    if (r.kind === 'scope') {
      if (!scope) scope = r;
    } else if (r.kind === 'report') {
      if (r.outcome === 'abandoned') {
        if (claim && r.agent === claim.agent) {
          claim = null;
          lastAbandon = r;
          state = settled();
        }
      } else if (r.outcome === 'found') {
        report = r; claim = null; state = 'found';
      } else if (r.outcome === 'exhausted' && state !== 'found') {
        report = r; claim = null; state = 'exhausted';
      }
    } else if (r.kind === 'claim') {
      // Earliest live claim wins: a claim counts only when the item is open, or when
      // it is a recheck of an exhausted item.
      if (state === 'open' || (state === 'exhausted' && r.recheck === true)) {
        claim = r; state = 'claimed';
      }
    }
  }
  const owner = state === 'claimed' ? claim.agent : report && state !== 'open' ? report.agent : null;
  return { item, state, owner, claim, report, scope, lastAbandon };
}

/** Register what an item consists of. The first scope record for an item wins. */
export function registerScope(path, { agent, item, entries } = {}) {
  const a = cleanField('agent', agent, MAX_AGENT);
  const it = cleanField('item', item, MAX_ITEM);
  const list = Array.isArray(entries) ? parseList('entries', entries.join(',')) : parseList('entries', entries);
  if (list.length === 0) throw new LedgerInputError('--entries is required: list what the item consists of');
  const before = itemState(readLedger(path).records, it);
  if (before.scope) {
    return { ok: false, result: 'scope-exists', item: it, existing: before.scope, warnings: [] };
  }
  const rec = { v: LEDGER_VERSION, kind: 'scope', id: newId(), item: it, agent: a, at: new Date().toISOString(), entries: list };
  appendRecord(path, rec);
  const after = readLedger(path);
  const now = itemState(after.records, it);
  return now.scope && now.scope.id === rec.id
    ? { ok: true, result: 'scoped', item: it, scope: rec, warnings: ledgerWarnings(after) }
    : { ok: false, result: 'scope-exists', item: it, existing: now.scope, warnings: ledgerWarnings(after) };
}

function appendRecord(path, rec) {
  mkdirSync(dirname(resolve(path)), { recursive: true });
  let prefix = '';
  if (existsSync(path)) {
    const text = readFileSync(path, 'utf8');
    if (text !== '' && !text.endsWith('\n')) prefix = '\n'; // isolate a truncated tail
  }
  // One write call per record, opened in append mode: concurrent small appends land whole.
  appendFileSync(path, prefix + JSON.stringify(rec) + '\n', { encoding: 'utf8', flag: 'a' });
}

function newId() {
  return `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}`;
}

/** Try to claim an item. Returns { ok, result, ... } with the winning or blocking record. */
export function claim(path, { agent, item, recheck = false, note } = {}) {
  const a = cleanField('agent', agent, MAX_AGENT);
  const it = cleanField('item', item, MAX_ITEM);
  const n = cleanField('note', note, MAX_NOTE, { required: false });
  const before = readLedger(path);
  const prior = itemState(before.records, it);
  const warnings = ledgerWarnings(before);
  if (prior.state === 'found' || (prior.state === 'exhausted' && !recheck)) {
    return { ok: false, result: 'already-reported', item: it, state: prior.state, existing: prior.report, warnings };
  }
  if (prior.state === 'claimed') {
    return { ok: false, result: 'held', item: it, state: prior.state, existing: prior.claim, warnings };
  }
  const rec = { v: LEDGER_VERSION, kind: 'claim', id: newId(), item: it, agent: a, at: new Date().toISOString() };
  if (recheck) rec.recheck = true;
  if (n) rec.note = n;
  appendRecord(path, rec);
  const after = readLedger(path);
  const now = itemState(after.records, it);
  const won = now.state === 'claimed' && now.claim && now.claim.id === rec.id;
  return won
    ? { ok: true, result: 'claimed', item: it, claim: { ...rec }, priorReport: prior.report ?? null, warnings: ledgerWarnings(after) }
    : { ok: false, result: 'lost-race', item: it, state: now.state, existing: now.claim ?? now.report, warnings: ledgerWarnings(after) };
}

/** Write a report. Exhausted and found need a non-empty covered list. */
export function report(path, { agent, item, outcome, covered, scope, note } = {}) {
  const a = cleanField('agent', agent, MAX_AGENT);
  const it = cleanField('item', item, MAX_ITEM);
  if (!OUTCOMES.includes(outcome)) throw new LedgerInputError(`--outcome must be one of ${OUTCOMES.join(', ')}`);
  const cov = Array.isArray(covered) ? parseList('covered', covered.join(',')) : parseList('covered', covered);
  const sc = Array.isArray(scope) ? parseList('scope', scope.join(',')) : parseList('scope', scope);
  if (outcome !== 'abandoned' && cov.length === 0) {
    throw new LedgerInputError(`--covered is required for outcome ${outcome}: list what was actually checked`);
  }
  const n = cleanField('note', note, MAX_NOTE, { required: false });
  const before = readLedger(path);
  const prior = itemState(before.records, it);
  const registered = prior.scope ? prior.scope.entries : [];
  const { basis, missing, scopeSource } = deriveBasis(registered, cov, sc);
  const rec = {
    v: LEDGER_VERSION, kind: 'report', id: newId(), item: it, agent: a, at: new Date().toISOString(),
    outcome, covered: cov, scope: scopeSource === 'registered' ? registered : sc, scopeSource, basis, missing,
  };
  if (n) rec.note = n;
  appendRecord(path, rec);
  const after = readLedger(path);
  return {
    ok: true, result: 'reported', item: it, report: rec,
    heldBy: prior.state === 'claimed' && prior.owner !== a ? prior.owner : null,
    warnings: ledgerWarnings(after),
  };
}

/** Summarise every item, or one. */
export function status(path, { item } = {}) {
  const led = readLedger(path);
  const items = item ? [cleanField('item', item, MAX_ITEM)] : [...new Set(led.records.map((r) => r.item))];
  const states = items.map((it) => {
    const s = itemState(led.records, it);
    return {
      item: it, state: s.state, owner: s.owner,
      basis: s.report && s.report.outcome !== 'abandoned' ? s.report.basis : null,
      missing: s.report && s.report.outcome !== 'abandoned' ? s.report.missing : [],
    };
  });
  return { ok: true, items: states, warnings: ledgerWarnings(led) };
}

function ledgerWarnings(led) {
  const w = [];
  if (led.truncatedTail) w.push(`ledger ends in a truncated line (line ${led.malformed[led.malformed.length - 1]}); that record is not counted`);
  const other = led.truncatedTail ? led.malformed.slice(0, -1) : led.malformed;
  if (other.length) w.push(`ledger has malformed lines, not counted: ${other.join(', ')}`);
  return w;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

export function parseArgs(argv) {
  const [cmd, ledger, ...rest] = argv;
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    const tok = rest[i];
    if (!tok.startsWith('--')) throw new LedgerInputError(`unexpected argument: ${tok}`);
    const key = tok.slice(2);
    if (key === 'recheck' || key === 'json') { opts[key] = true; continue; }
    const val = rest[i + 1];
    if (val === undefined || val.startsWith('--')) throw new LedgerInputError(`--${key} needs a value`);
    opts[key] = val;
    i++;
  }
  return { cmd, ledger, opts };
}

const USAGE = 'usage: fanout-ledger.mjs scope|claim|report|status <ledger> [options] (see file header)';

export function main(argv, io = { out: (s) => process.stdout.write(s), err: (s) => process.stderr.write(s) }) {
  let parsed;
  try {
    parsed = parseArgs(argv);
    if (!['scope', 'claim', 'report', 'status'].includes(parsed.cmd) || !parsed.ledger) throw new LedgerInputError(USAGE);
    const { cmd, ledger, opts } = parsed;
    let res;
    if (cmd === 'scope') res = registerScope(ledger, { agent: opts.agent, item: opts.item, entries: opts.entries });
    else if (cmd === 'claim') res = claim(ledger, { agent: opts.agent, item: opts.item, recheck: !!opts.recheck, note: opts.note });
    else if (cmd === 'report') res = report(ledger, opts);
    else res = status(ledger, { item: opts.item });
    for (const w of res.warnings ?? []) io.err(`fanout-ledger: warning: ${w}\n`);
    if (cmd === 'status' && !opts.json) {
      for (const s of res.items) {
        io.out(`${s.state.padEnd(9)} ${s.item}${s.owner ? `  (${s.owner})` : ''}${s.basis ? `  basis=${s.basis}` : ''}${s.missing && s.missing.length ? `  missing=${s.missing.join(',')}` : ''}\n`);
      }
    } else {
      io.out(JSON.stringify(res) + '\n');
    }
    return res.ok ? 0 : 3;
  } catch (e) {
    if (e instanceof LedgerInputError) {
      io.err(`fanout-ledger: ${e.message}\n`);
      return 2;
    }
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
