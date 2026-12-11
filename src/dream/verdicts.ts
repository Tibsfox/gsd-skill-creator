/**
 * Finding verdicts: a ledger of what a reviewer concluded about a dream
 * finding, carried forward to later dreams.
 *
 * The engine is deterministic, so it raises the same findings every run, and
 * the judgment spent on them used to disappear into notes: in the first
 * agenda session 6 of 32 review slots re-asked settled questions, and 16 of
 * 20 checked text-rule findings were false positives
 * (.planning/dream-wiki/notes, explore-leverage, 2026-12-10). This module
 * gives each finding a content key, stores a verdict under it, and tells a
 * later dream whether that verdict still stands.
 *
 * Rules (pre-registered in that note as H3 and H4):
 * - A verdict is carried only while the evidence is unchanged. Editing the
 *   body of any member memory re-opens it; a frontmatter-only edit does not
 *   (the digest is over body hashes); renaming a member changes the key, so
 *   the finding comes back unjudged rather than silently carried. A finding
 *   with no members is identified by its title and detail with numbers
 *   normalised: a drifting count keeps the verdict, new wording drops it.
 * - A verdict is a badge. It never hides a finding and never changes its
 *   severity.
 * - The ledger file is operator-owned, like ideas-decisions.json: only an
 *   explicit `dream judge` writes it; a dream run never does.
 *
 * Privacy: keys and digests are sha256 values over the phase, the finding
 * title and the member ids, so the file names no memory. The readable fields
 * are the phase id, the rule (the finding id without its number), a member
 * count, dates and the reviewer's note; a note is free text and is dropped
 * at render time when it quotes a withheld memory (scrubVerdictNotes).
 *
 * The design follows the baseline-and-suppression practice of static
 * analysis (a fingerprint per result, a justification per suppression, and
 * re-evaluation when the code under it changes), and the co-management
 * finding of MemoSync (arXiv 2611.24165): memory proposals are worth more
 * when the reviewer's decisions are stored where the system reads them.
 *
 * Pure: no fs, no clock. The caller supplies the time.
 *
 * @module dream/verdicts
 */

import { createHash } from 'node:crypto';
import type { DreamFinding, DreamSessionRecord } from './types.js';

/** What a reviewer concluded about a finding. */
export type FindingVerdict = 'real' | 'stale' | 'false-positive' | 'mixed';

export const FINDING_VERDICTS: readonly FindingVerdict[] = ['real', 'stale', 'false-positive', 'mixed'];

/** One stored verdict. */
export interface VerdictEntry {
  verdict: FindingVerdict;
  /** ISO time the verdict was recorded. */
  judgedAt: string;
  /** Digest of the evidence the verdict was given on (member body hashes, or the detail text). */
  digest: string;
  /** Phase id, e.g. `echo`. */
  phase: string;
  /** Rule within the phase: the finding id without its number, e.g. `echo`, `drift`. */
  rule: string;
  /** Number of member memories when judged. */
  members: number;
  /** Dream the finding was read from. */
  dreamId?: string;
  /** Where the reasoning is written down, or a short reason. */
  note?: string;
  /** ISO time after which the verdict no longer stands (optional). */
  expires?: string;
}

/** The ledger: finding key to verdict. */
export type FindingVerdicts = Record<string, VerdictEntry>;

/** A stored verdict as it applies to one finding of one dream. */
export interface CarriedVerdict {
  key: string;
  verdict: FindingVerdict;
  judgedAt: string;
  note?: string;
  /** carried: evidence unchanged. reopened: a member body or the detail changed. expired: past its expiry. */
  state: 'carried' | 'reopened' | 'expired';
}

/** Per-rule tallies for the eval page. */
export interface RulePrecision {
  phase: string;
  rule: string;
  real: number;
  stale: number;
  falsePositive: number;
  mixed: number;
  n: number;
  /** (real + stale) / (real + stale + false positive); null when that sum is 0. Mixed verdicts are left out. */
  precision: number | null;
}

function sha(parts: readonly string[]): string {
  const h = createHash('sha256');
  for (const p of parts) { h.update(p); h.update('\0'); }
  return h.digest('hex');
}

/** Short body digest stored on a memory note. */
export function bodyHashOf(body: string): string {
  return sha(['body/v1', body]).slice(0, 16);
}

/**
 * Text with free-standing numbers replaced by `#`: counts, decimals,
 * percentages and signed changes ("88 of 354 streams (24.9%)", "momentum
 * 0.04", "3 days ago", "+286%"). Numbers that identify something are kept:
 * digits inside a word or id (`abc1234`, `echo-3`), versions (`1.49.1137`),
 * dates (`2026-12-10`) and arXiv ids (`2606.03979`).
 *
 * Measured on two real dreams 8 minutes apart (2026-12-10): with numbers left
 * in, the session-ledger findings changed key or digest because one more
 * stream had been written, and idea and survey findings carry a momentum or
 * an age in days, so their verdicts would re-open every session.
 */
export function normaliseNumbers(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase()
    .replace(/(?<![\w.-])[+-]?\d+(?:\.\d+)?%?(?!\w|\.\d|-\w)/g, (m) => (/^\d{4}\.\d{4,5}$/.test(m) ? m : '#'));
}

/**
 * The rule a finding belongs to: its id without the phase prefix and the
 * trailing number. An id with no number that ends in a slug of two or more
 * parts (`unwired-src-agc`) names one subject of a rule, so its rule is the
 * leading word (`unwired`); otherwise the per-rule table would hold one row
 * per subject. A two-part id (`fade-coverage`) is taken as the rule name,
 * unless its first word is a rule known to carry a subject: the survey writes
 * `unwritten-electronics` and `unwritten-agent-systems` for one check, and
 * read by part count alone they gave one rule per department (found
 * 2026-12-11: 16 rules, 15 of which could never reach the ranking minimum).
 */
const SUBJECT_RULES: ReadonlySet<string> = new Set(['unwired', 'unwritten']);
export function findingRule(findingId: string): string {
  const bare = findingId.includes('/') ? findingId.slice(findingId.indexOf('/') + 1) : findingId;
  if (/-\d+$/.test(bare)) return bare.replace(/-\d+$/, '') || bare;
  const parts = bare.split('-');
  return parts.length >= 3 || SUBJECT_RULES.has(parts[0]!) ? parts[0]! : bare;
}

/**
 * Content key of a finding: phase, title with numbers normalised and sorted
 * member ids, hashed. Stable across dreams while the same memories trip the
 * same rule with the same title; a renamed member or a changed title gives a
 * new key, so the finding comes back unjudged.
 *
 * A finding with no members has only its text to say what it is about, and
 * several can share a title (three index lines "name a path that does not
 * exist", each naming another path in the detail), so its detail, numbers
 * normalised, is part of the key.
 */
export function findingKey(phaseId: string, finding: Pick<DreamFinding, 'title' | 'memoryIds'> & { detail?: string }): string {
  const subject = finding.memoryIds.length === 0 && finding.detail !== undefined ? ['detail', normaliseNumbers(finding.detail)] : [];
  return 'fk-' + sha(['finding/v2', phaseId, normaliseNumbers(finding.title), ...[...finding.memoryIds].sort(), ...subject]).slice(0, 20);
}

/**
 * Digest of the evidence under a finding: the body hashes of its members,
 * or, for a finding with no members, its detail text with numbers
 * normalised. A drifting count or age therefore does not re-open a verdict on
 * a member-less finding; a change of wording gives it a new key instead. A
 * verdict that should be looked at again is given an expiry.
 */
export function evidenceDigest(
  finding: Pick<DreamFinding, 'detail' | 'memoryIds'>,
  bodyHash: (memoryId: string) => string | undefined,
): string {
  if (finding.memoryIds.length === 0) return sha(['evidence/v2/detail', normaliseNumbers(finding.detail)]).slice(0, 20);
  return sha(['evidence/v1/members', ...[...finding.memoryIds].sort().map((id) => id + ':' + (bodyHash(id) ?? 'none'))]).slice(0, 20);
}

/** Tolerant parse of findings-decisions.json: anything malformed is skipped, never thrown on. */
export function parseVerdicts(raw: unknown): FindingVerdicts {
  const out: FindingVerdicts = {};
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^fk-[0-9a-f]{20}$/.test(key) || v === null || typeof v !== 'object') continue;
    const e = v as Record<string, unknown>;
    if (!FINDING_VERDICTS.includes(e.verdict as FindingVerdict)) continue;
    if (typeof e.judgedAt !== 'string' || Number.isNaN(Date.parse(e.judgedAt))) continue;
    if (typeof e.digest !== 'string' || typeof e.phase !== 'string' || typeof e.rule !== 'string') continue;
    const entry: VerdictEntry = {
      verdict: e.verdict as FindingVerdict, judgedAt: e.judgedAt, digest: e.digest, phase: e.phase, rule: e.rule,
      members: typeof e.members === 'number' && Number.isFinite(e.members) ? e.members : 0,
    };
    if (typeof e.dreamId === 'string') entry.dreamId = e.dreamId;
    if (typeof e.note === 'string' && e.note.length > 0) entry.note = e.note.slice(0, 500);
    if (typeof e.expires === 'string' && !Number.isNaN(Date.parse(e.expires))) entry.expires = e.expires;
    out[key] = entry;
  }
  return out;
}

type RecordView = Pick<DreamSessionRecord, 'phases' | 'memories'> & Partial<Pick<DreamSessionRecord, 'dreamId'>>;

function bodyHashes(record: RecordView): (id: string) => string | undefined {
  const m = new Map<string, string | undefined>(record.memories.map((n) => [n.id, n.bodyHash]));
  return (id) => m.get(id);
}

/**
 * Match the ledger against one dream record. Returns, per finding id that has
 * a stored verdict, the verdict and whether it still stands. Findings with no
 * stored verdict are absent from the map.
 */
export function carryVerdicts(record: RecordView, verdicts: FindingVerdicts, nowMs: number): Map<string, CarriedVerdict> {
  const out = new Map<string, CarriedVerdict>();
  const hashOf = bodyHashes(record);
  for (const p of record.phases) {
    for (const f of p.findings) {
      const key = findingKey(p.id, f);
      const e = verdicts[key];
      if (!e) continue;
      const expired = e.expires !== undefined && Date.parse(e.expires) <= nowMs;
      const state: CarriedVerdict['state'] = expired ? 'expired' : e.digest === evidenceDigest(f, hashOf) ? 'carried' : 'reopened';
      out.set(f.id, { key, verdict: e.verdict, judgedAt: e.judgedAt, state, ...(e.note ? { note: e.note } : {}) });
    }
  }
  return out;
}

/** Find a finding by its id (`echo/echo-3`), or by its bare id (`echo-3`) when that is unambiguous. */
export function locateFinding(record: RecordView, findingId: string): { phaseId: string; finding: DreamFinding } | { error: string } {
  const hits: { phaseId: string; finding: DreamFinding }[] = [];
  for (const p of record.phases) {
    for (const f of p.findings) {
      const bare = f.id.includes('/') ? f.id.slice(f.id.indexOf('/') + 1) : f.id;
      if (f.id === findingId || bare === findingId) hits.push({ phaseId: p.id, finding: f });
    }
  }
  if (hits.length === 0) return { error: 'no finding with id ' + findingId + ' in the latest dream' };
  if (hits.length > 1) return { error: 'finding id ' + findingId + ' is ambiguous; use the phase/id form (' + hits.map((h) => h.finding.id).join(', ') + ')' };
  return hits[0];
}

/**
 * Record a verdict on a finding of a dream record. Returns a new ledger (the
 * input is not mutated) and the key written. A later verdict on the same key
 * replaces the earlier one.
 */
export function judgeFinding(
  record: RecordView,
  findingId: string,
  verdict: FindingVerdict,
  opts: { nowMs: number; note?: string; expiresDays?: number },
  existing: FindingVerdicts = {},
): { verdicts: FindingVerdicts; key: string; entry: VerdictEntry } | { error: string } {
  if (!FINDING_VERDICTS.includes(verdict)) return { error: 'verdict must be one of ' + FINDING_VERDICTS.join(', ') };
  const hit = locateFinding(record, findingId);
  if ('error' in hit) return hit;
  if (opts.expiresDays !== undefined && !(Number.isFinite(opts.expiresDays) && opts.expiresDays > 0)) return { error: 'expiry must be a positive number of days' };
  const key = findingKey(hit.phaseId, hit.finding);
  const entry: VerdictEntry = {
    verdict,
    judgedAt: new Date(opts.nowMs).toISOString(),
    digest: evidenceDigest(hit.finding, bodyHashes(record)),
    phase: hit.phaseId,
    rule: findingRule(hit.finding.id),
    members: hit.finding.memoryIds.length,
    ...(record.dreamId ? { dreamId: record.dreamId } : {}),
    ...(opts.note && opts.note.trim().length > 0 ? { note: opts.note.trim().slice(0, 500) } : {}),
    ...(opts.expiresDays !== undefined ? { expires: new Date(opts.nowMs + opts.expiresDays * 86_400_000).toISOString() } : {}),
  };
  return { verdicts: { ...existing, [key]: entry }, key, entry };
}

/** Per-rule tallies over the whole ledger, sorted by phase then rule. Read-only: nothing is reordered by it. */
export function rulePrecision(verdicts: FindingVerdicts): RulePrecision[] {
  const m = new Map<string, RulePrecision>();
  for (const e of Object.values(verdicts)) {
    const k = e.phase + '\u0000' + e.rule;
    let r = m.get(k);
    if (!r) { r = { phase: e.phase, rule: e.rule, real: 0, stale: 0, falsePositive: 0, mixed: 0, n: 0, precision: null }; m.set(k, r); }
    r.n++;
    if (e.verdict === 'real') r.real++;
    else if (e.verdict === 'stale') r.stale++;
    else if (e.verdict === 'false-positive') r.falsePositive++;
    else r.mixed++;
  }
  const out = [...m.values()];
  for (const r of out) {
    const d = r.real + r.stale + r.falsePositive;
    r.precision = d === 0 ? null : (r.real + r.stale) / d;
  }
  return out.sort((a, b) => (a.phase < b.phase ? -1 : a.phase > b.phase ? 1 : a.rule < b.rule ? -1 : a.rule > b.rule ? 1 : 0));
}

/** Drop the note of any verdict whose note text the caller's withheld check rejects. Returns a new ledger. */
export function scrubVerdictNotes(verdicts: FindingVerdicts, hiddenText: (s: string) => boolean): FindingVerdicts {
  const out: FindingVerdicts = {};
  for (const [k, e] of Object.entries(verdicts)) {
    if (e.note !== undefined && hiddenText(e.note)) { const { note: _note, ...rest } = e; out[k] = rest; } else out[k] = e;
  }
  return out;
}

/**
 * Findings of a record that still need a reviewer: no stored verdict, or a
 * verdict that was re-opened or has expired. Info findings are left out.
 */
export function unjudgedFindings(record: RecordView, verdicts: FindingVerdicts, nowMs: number): { phaseId: string; finding: DreamFinding; previous?: CarriedVerdict }[] {
  const carried = carryVerdicts(record, verdicts, nowMs);
  const out: { phaseId: string; finding: DreamFinding; previous?: CarriedVerdict }[] = [];
  for (const p of record.phases) {
    for (const f of p.findings) {
      if (f.severity === 'info') continue;
      const c = carried.get(f.id);
      if (c && c.state === 'carried') continue;
      out.push({ phaseId: p.id, finding: f, ...(c ? { previous: c } : {}) });
    }
  }
  return out;
}
