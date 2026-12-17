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
 * Identity (since 2026-12-13, identity v3): which findings are "the same"
 * and what re-opens a verdict is decided per unit type in
 * finding-identity.ts, the one rule the agenda uses too. A list or relation
 * verdict stores a token per member (hashed id and body hash), so a later
 * dream hands out only the units that are new or edited (state `delta`)
 * instead of the whole finding, and a relation whose members changed is
 * matched by Jaccard rather than lost. Entries recorded before v3 keep
 * matching by their finding/v2 key until `dream judge --migrate` re-keys
 * them through the record each was judged on.
 *
 * Rules (pre-registered in that note as H3 and H4; refined by type above):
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

import type { DreamFinding, DreamSessionRecord } from './types.js';
import {
  compareUnits, findingRule, identityDigest, identityKeys, jaccard, legacyEvidenceDigest, legacyFindingKey, membersOfUnits,
  MIN_RELATION_JACCARD, ORDERED_RELATIONS, sha, unitTokens, unitTypeOf, UNIT_TYPES, type UnitDelta, type UnitType,
} from './finding-identity.js';

export { findingRule, normaliseNumbers } from './finding-identity.js';
export type { UnitDelta, UnitType } from './finding-identity.js';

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
  /** 3 when the entry was keyed and recorded by finding-identity.ts; absent for finding/v2 entries. */
  identity?: 3;
  /** Unit type of the finding when judged (identity v3). */
  unit?: UnitType;
  /** list and relation: one token per member (hashed id and body hash) when judged (identity v3). */
  units?: string[];
  /**
   * Keys this verdict was stored under before it was re-keyed: by
   * `dream judge --migrate`, or by a new verdict that replaced an entry of the
   * same finding under its finding/v2 key. The verdict history keeps the key
   * each line was written under, so verdict-integrity.ts reads lines of these
   * keys as lines of this one. Hashes only, like the key.
   */
  formerKeys?: string[];
}

/** The ledger: finding key to verdict. */
export type FindingVerdicts = Record<string, VerdictEntry>;

/** A stored verdict as it applies to one finding of one dream. */
export interface CarriedVerdict {
  key: string;
  verdict: FindingVerdict;
  judgedAt: string;
  note?: string;
  /**
   * carried: evidence unchanged. delta: a list or relation finding has units
   * that are new or edited since the verdict (`delta` says how many); only
   * those need a look, though a relation's group verdict is asked again.
   * reopened: the evidence changed. expired: past its expiry.
   */
  state: 'carried' | 'delta' | 'reopened' | 'expired';
  /** state delta: how many units a reviewer is asked about, of how many. */
  delta?: UnitDelta;
  /** How the verdict was found: the identity key, the finding/v2 key (an entry recorded before identity v3, or a v3 entry stored there while the typed key collided), or a Jaccard match of a relation's members. */
  via?: 'key' | 'legacy' | 'jaccard';
  /**
   * state reopened or delta, and a member of the finding was last written
   * inside a bulk write pass (MemoryNote.bulkEdit): the change may be
   * maintenance. A label only: the verdict is handed out again all the same.
   */
  bulkEdit?: true;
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

/** Short body digest stored on a memory note. */
export function bodyHashOf(body: string): string {
  return sha(['body/v1', body]).slice(0, 16);
}

/**
 * The finding/v2 content key: phase, title with numbers normalised and sorted
 * member ids (the detail too for a finding with no members), hashed. It is
 * still the identity key of whole, paragraph and memberless findings, and the
 * key of every entry recorded before identity v3. Use identityKeyOf for the
 * key a verdict is recorded and looked up under.
 */
export function findingKey(phaseId: string, finding: Pick<DreamFinding, 'title' | 'memoryIds'> & { detail?: string }): string {
  return legacyFindingKey(phaseId, finding);
}

/**
 * The identity key of one finding of a record (finding-identity.ts): the
 * typed key of its unit type, or its finding/v2 key when the type has none or
 * the typed key collides with another finding of the same record.
 */
export function identityKeyOf(record: Pick<DreamSessionRecord, 'phases'>, phaseId: string, finding: DreamFinding): string {
  return identityKeys(record).get(finding) ?? legacyFindingKey(phaseId, finding);
}

/**
 * The finding/v2 evidence digest: the body hashes of the members, or, for a
 * finding with no members, its detail with numbers normalised.
 */
export function evidenceDigest(
  finding: Pick<DreamFinding, 'detail' | 'memoryIds'>,
  bodyHash: (memoryId: string) => string | undefined,
): string {
  return legacyEvidenceDigest(finding, bodyHash);
}

const UNIT_RE = /^[0-9a-f]{16}:(?:[0-9a-f]{16}|none)$/;
const KEY_RE = /^fk-[0-9a-f]{20}$/;
/** At most this many former keys are kept per entry (a finding re-keyed more often than this is not expected). */
const MAX_FORMER_KEYS = 64;

/** Former keys: well-formed, distinct, never the entry's own key, at most MAX_FORMER_KEYS (the newest kept). */
function cleanFormerKeys(own: string, keys: readonly unknown[]): string[] {
  const out: string[] = [];
  for (const k of keys) if (typeof k === 'string' && KEY_RE.test(k) && k !== own && !out.includes(k)) out.push(k);
  return out.slice(-MAX_FORMER_KEYS);
}

/** Tolerant parse of findings-decisions.json: anything malformed is skipped, never thrown on. */
export function parseVerdicts(raw: unknown): FindingVerdicts {
  const out: FindingVerdicts = {};
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!KEY_RE.test(key) || v === null || typeof v !== 'object') continue;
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
    if (e.identity === 3 && UNIT_TYPES.includes(e.unit as UnitType)) {
      const unit = e.unit as UnitType;
      const units = Array.isArray(e.units) && e.units.every((u) => typeof u === 'string' && UNIT_RE.test(u)) ? (e.units as string[]) : undefined;
      // A list or relation entry without well-formed units is read as a finding/v2 entry: its digest still decides.
      if ((unit !== 'list' && unit !== 'relation') || units) {
        entry.identity = 3;
        entry.unit = unit;
        if (units) entry.units = [...units];
      }
    }
    if (Array.isArray(e.formerKeys)) {
      const former = cleanFormerKeys(key, e.formerKeys);
      if (former.length > 0) entry.formerKeys = former;
    }
    out[key] = entry;
  }
  return out;
}

type RecordView = Pick<DreamSessionRecord, 'phases' | 'memories'> & Partial<Pick<DreamSessionRecord, 'dreamId'>>;

function bodyHashes(record: RecordView): (id: string) => string | undefined {
  const m = new Map<string, string | undefined>(record.memories.map((n) => [n.id, n.bodyHash]));
  return (id) => m.get(id);
}

/** The state of a stored v3 verdict against the finding as it is now. */
function compareEntry(e: VerdictEntry, phaseId: string, f: DreamFinding, hashOf: (id: string) => string | undefined): Pick<CarriedVerdict, 'state' | 'delta'> {
  if ((e.unit === 'list' || e.unit === 'relation') && e.units) {
    const d = compareUnits(e.unit, e.units, unitTokens(phaseId, f, hashOf));
    return d.delta === 0 ? { state: 'carried' } : { state: 'delta', delta: d };
  }
  if (e.digest === identityDigest(phaseId, f, hashOf)) return { state: 'carried' };
  // A paragraph verdict given before the evidence held paragraph hashes rests on the whole body: an unchanged body carries it.
  if (e.unit === 'paragraph' && e.digest === legacyEvidenceDigest(f, hashOf)) return { state: 'carried' };
  return { state: 'reopened' };
}

/**
 * Match the ledger against one dream record. Returns, per finding id that has
 * a stored verdict, the verdict and whether it still stands. Findings with no
 * stored verdict are absent from the map.
 *
 * Lookup order: the identity key (an identity v3 entry is compared by its
 * unit type); then the finding/v2 key, either for an entry recorded before
 * v3 (by its digest, as before) or for a v3 entry of the finding's unit type
 * stored there because the typed key collided within the record it was
 * judged on (identityKeys), compared by its unit type (via 'legacy' when that
 * key is not the finding's identity key); then, for a relation finding only, the v3 relation entry of
 * the same phase and rule whose members overlap most, at Jaccard
 * MIN_RELATION_JACCARD or more, which comes back as a delta (not for a
 * directed relation: a reversed provenance edge has the same members and is
 * a different claim). An entry whose key belongs to a finding of this record,
 * or that another finding of the record matched by key, is not used for a
 * Jaccard match, and a Jaccard match uses an entry once: the pairs are taken
 * by overlap, highest first (record order, then key, breaking ties), so one
 * relation verdict is never claimed by two findings of a record.
 */
export function carryVerdicts(record: RecordView, verdicts: FindingVerdicts, nowMs: number): Map<string, CarriedVerdict> {
  type Hit = { key: string; entry: VerdictEntry; via: 'key' | 'legacy' | 'jaccard'; cmp: Pick<CarriedVerdict, 'state' | 'delta'> };
  const hashOf = bodyHashes(record);
  const keys = identityKeys(record);
  const ownKeys = new Set(keys.values());
  const bulkEdited = new Set(record.memories.filter((m) => m.bulkEdit).map((m) => m.id));
  const order: { phaseId: string; f: DreamFinding }[] = [];
  const hits = new Map<DreamFinding, Hit>();
  const claimed = new Set<string>();
  for (const p of record.phases) {
    for (const f of p.findings) {
      order.push({ phaseId: p.id, f });
      const key = keys.get(f) ?? legacyFindingKey(p.id, f);
      let hit: Hit | undefined;
      const own = verdicts[key];
      if (own && own.identity === 3) hit = { key, entry: own, via: 'key', cmp: compareEntry(own, p.id, f, hashOf) };
      else {
        const legacyKey = legacyFindingKey(p.id, f);
        const old = verdicts[legacyKey] ?? (own && own.identity !== 3 ? own : undefined);
        const oldKey = verdicts[legacyKey] ? legacyKey : key;
        if (old && old.identity !== 3) {
          hit = { key: oldKey, entry: old, via: key === oldKey ? 'key' : 'legacy', cmp: { state: old.digest === legacyEvidenceDigest(f, hashOf) ? 'carried' : 'reopened' } };
        } else if (old && oldKey !== key && old.unit === unitTypeOf(p.id, f)) {
          // A v3 verdict judged while this finding's typed key collided in its record sits under the finding/v2 key.
          hit = { key: oldKey, entry: old, via: 'legacy', cmp: compareEntry(old, p.id, f, hashOf) };
        }
      }
      if (hit) { hits.set(f, hit); claimed.add(hit.key); }
    }
  }
  // Jaccard: candidate pairs of an unmatched undirected relation finding and an unclaimed v3 relation entry of its phase and rule.
  // No fuzzy match for a directed relation: an edge reversed has the same members and is another claim.
  const relationEntries = Object.entries(verdicts).filter(([k, e]) => e.identity === 3 && e.unit === 'relation' && e.units && !ownKeys.has(k) && !claimed.has(k));
  const pairs: { at: number; k: string; e: VerdictEntry; j: number }[] = [];
  order.forEach(({ phaseId, f }, at) => {
    if (hits.has(f) || unitTypeOf(phaseId, f) !== 'relation' || ORDERED_RELATIONS.has(phaseId)) return;
    const rule = findingRule(f.id);
    const members = membersOfUnits(unitTokens(phaseId, f, hashOf));
    for (const [k, e] of relationEntries) {
      if (e.phase !== phaseId || e.rule !== rule) continue;
      const j = jaccard(membersOfUnits(e.units!), members);
      if (j >= MIN_RELATION_JACCARD) pairs.push({ at, k, e, j });
    }
  });
  pairs.sort((a, b) => b.j - a.j || a.at - b.at || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  for (const { at, k, e } of pairs) {
    const { phaseId, f } = order[at]!;
    if (hits.has(f) || claimed.has(k)) continue;
    const d = compareUnits('relation', e.units!, unitTokens(phaseId, f, hashOf));
    // A matched group whose units are all unchanged would have had the same key; anything else is a delta.
    hits.set(f, { key: k, entry: e, via: 'jaccard', cmp: { state: 'delta', delta: d.delta > 0 ? d : { ...d, delta: d.of } } });
    claimed.add(k);
  }
  const out = new Map<string, CarriedVerdict>();
  for (const { f } of order) {
    const hit = hits.get(f);
    if (!hit) continue;
    const e = hit.entry;
    const expired = e.expires !== undefined && Date.parse(e.expires) <= nowMs;
    const bulk = !expired && hit.cmp.state !== 'carried' && f.memoryIds.some((id) => bulkEdited.has(id));
    out.set(f.id, {
      key: hit.key, verdict: e.verdict, judgedAt: e.judgedAt, via: hit.via,
      ...(expired ? { state: 'expired' as const } : hit.cmp),
      ...(bulk ? { bulkEdit: true as const } : {}),
      ...(e.note ? { note: e.note } : {}),
    });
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

/** The identity v3 entry fields of a finding as it is in a record: key, unit type, units and digest. */
export function identityFields(record: RecordView, phaseId: string, finding: DreamFinding): { key: string; unit: UnitType; units?: string[]; digest: string } {
  const hashOf = bodyHashes(record);
  const key = identityKeyOf(record, phaseId, finding);
  const unit = unitTypeOf(phaseId, finding);
  const units = unit === 'list' || unit === 'relation' ? unitTokens(phaseId, finding, hashOf) : undefined;
  return { key, unit, ...(units ? { units } : {}), digest: identityDigest(phaseId, finding, hashOf) };
}

/**
 * Record a verdict on a finding of a dream record. Returns a new ledger (the
 * input is not mutated), the key written and the entry it replaced, if any.
 * A later verdict on the same key replaces the earlier one (the history of
 * verdicts is the append-only log, verdictLogLine), and so does a verdict on
 * a finding whose earlier verdict sits under its finding/v2 key (an entry
 * recorded before identity v3, or a v3 entry of the finding's unit type
 * recorded while its typed key collided); that key goes into formerKeys, with
 * the former keys of the entries replaced, so the history stays readable
 * under the new key.
 */
export function judgeFinding(
  record: RecordView,
  findingId: string,
  verdict: FindingVerdict,
  opts: { nowMs: number; note?: string; expiresDays?: number },
  existing: FindingVerdicts = {},
): { verdicts: FindingVerdicts; key: string; entry: VerdictEntry; replaced?: VerdictEntry } | { error: string } {
  if (!FINDING_VERDICTS.includes(verdict)) return { error: 'verdict must be one of ' + FINDING_VERDICTS.join(', ') };
  const hit = locateFinding(record, findingId);
  if ('error' in hit) return hit;
  if (opts.expiresDays !== undefined && !(Number.isFinite(opts.expiresDays) && opts.expiresDays > 0)) return { error: 'expiry must be a positive number of days' };
  const id = identityFields(record, hit.phaseId, hit.finding);
  const key = id.key;
  const entry: VerdictEntry = {
    verdict,
    judgedAt: new Date(opts.nowMs).toISOString(),
    digest: id.digest,
    phase: hit.phaseId,
    rule: findingRule(hit.finding.id),
    members: hit.finding.memoryIds.length,
    ...(record.dreamId ? { dreamId: record.dreamId } : {}),
    ...(opts.note && opts.note.trim().length > 0 ? { note: opts.note.trim().slice(0, 500) } : {}),
    ...(opts.expiresDays !== undefined ? { expires: new Date(opts.nowMs + opts.expiresDays * 86_400_000).toISOString() } : {}),
    identity: 3,
    unit: id.unit,
    ...(id.units ? { units: id.units } : {}),
  };
  const next: FindingVerdicts = { ...existing };
  const legacyKey = legacyFindingKey(hit.phaseId, hit.finding);
  const current = next[key];
  const legacy = legacyKey !== key ? next[legacyKey] : undefined;
  const legacyIsThis = legacy !== undefined && (legacy.identity !== 3 || legacy.unit === id.unit);
  const former = cleanFormerKeys(key, [...(current?.formerKeys ?? []), ...(legacyIsThis ? [...(legacy.formerKeys ?? []), legacyKey] : [])]);
  if (former.length > 0) entry.formerKeys = former;
  if (legacyIsThis) delete next[legacyKey];
  next[key] = entry;
  // The entry replaced: the one under the key, else the finding's entry under its finding/v2 key.
  const replaced = current ?? (legacyIsThis ? legacy : undefined);
  return { verdicts: next, key, entry, ...(replaced ? { replaced } : {}) };
}

/**
 * One line of the append-only verdict history (findings-verdict-log.jsonl):
 * the key, the entry as recorded and the verdict it replaced. The ledger keeps
 * only the latest verdict per key; the log keeps every one, so agreement
 * between successive judgments can be measured instead of read from notes.
 * Like the ledger it names no memory; the note is the reviewer's text.
 */
export function verdictLogLine(key: string, entry: VerdictEntry, previous?: VerdictEntry): string {
  return JSON.stringify({
    key, ...entry,
    ...(previous ? { previous: { verdict: previous.verdict, judgedAt: previous.judgedAt } } : {}),
  });
}

/** Two entries that landed on one identity key with different verdicts: the later was kept. */
export interface VerdictConflict {
  key: string;
  phase: string;
  rule: string;
  kept: { verdict: FindingVerdict; judgedAt: string };
  dropped: { verdict: FindingVerdict; judgedAt: string };
}

/** What migrateVerdicts did. */
export interface VerdictMigration {
  verdicts: FindingVerdicts;
  /** Entries re-keyed or given units under identity v3. */
  migrated: number;
  /** finding/v2 entries whose finding was not found in the record they were judged on; kept under their old key. */
  unresolved: number;
  /** Entries already at identity v3, left as they were. */
  current: number;
  /** Entries dropped because a later verdict landed on the same identity key. */
  superseded: number;
  /** The supersessions where the dropped verdict differed from the kept one, in the order met. */
  conflicts: VerdictConflict[];
}

/**
 * Re-key the finding/v2 entries of a ledger under identity v3. Each entry is
 * matched to its finding in the record it was judged on (entry.dreamId), by
 * its finding/v2 key, and rewritten with the identity key, unit type, units
 * and digest of that finding in that record: the evidence the verdict was
 * given on. An entry whose record or finding is not found is kept as it is
 * (carryVerdicts still matches it by its finding/v2 key). A re-keyed entry
 * records its old key in formerKeys, so the verdict history (which keeps the
 * old key) is read under the new one. When two entries land on one key, the
 * later verdict wins and keeps the former keys of both; a pair whose verdicts
 * differ is listed in conflicts. Pure; the input is not mutated.
 */
export function migrateVerdicts(verdicts: FindingVerdicts, records: readonly (RecordView & { dreamId: string })[]): VerdictMigration {
  const byId = new Map(records.map((r) => [r.dreamId, r]));
  const out: FindingVerdicts = {};
  const conflicts: VerdictConflict[] = [];
  let migrated = 0, unresolved = 0, current = 0, superseded = 0;
  const withFormer = (k: string, e: VerdictEntry, keys: readonly string[]): VerdictEntry => {
    const { formerKeys: _f, ...rest } = e;
    const former = cleanFormerKeys(k, keys);
    return former.length > 0 ? { ...rest, formerKeys: former } : rest;
  };
  const put = (k: string, e: VerdictEntry) => {
    const prev = out[k];
    if (!prev) { out[k] = e; return; }
    superseded++;
    const later = Date.parse(prev.judgedAt) >= Date.parse(e.judgedAt) ? prev : e;
    const earlier = later === prev ? e : prev;
    if (later.verdict !== earlier.verdict) {
      conflicts.push({ key: k, phase: later.phase, rule: later.rule, kept: { verdict: later.verdict, judgedAt: later.judgedAt }, dropped: { verdict: earlier.verdict, judgedAt: earlier.judgedAt } });
    }
    out[k] = withFormer(k, later, [...(earlier.formerKeys ?? []), ...(later.formerKeys ?? [])]);
  };
  for (const [k, e] of Object.entries(verdicts)) {
    if (e.identity === 3) { current++; put(k, e); continue; }
    const rec = e.dreamId ? byId.get(e.dreamId) : undefined;
    let found: { phaseId: string; finding: DreamFinding } | undefined;
    if (rec) for (const p of rec.phases) for (const f of p.findings) if (!found && p.id === e.phase && legacyFindingKey(p.id, f) === k) found = { phaseId: p.id, finding: f };
    if (!rec || !found) { unresolved++; put(k, e); continue; }
    const id = identityFields(rec, found.phaseId, found.finding);
    const { units: _u, unit: _t, identity: _i, ...rest } = e;
    put(id.key, withFormer(id.key, { ...rest, digest: id.digest, identity: 3, unit: id.unit, ...(id.units ? { units: id.units } : {}) }, [...(e.formerKeys ?? []), k]));
    migrated++;
  }
  return { verdicts: out, migrated, unresolved, current, superseded, conflicts };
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
