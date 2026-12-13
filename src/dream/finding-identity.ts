/**
 * Finding identity: one rule for "the same finding", shared by the verdict
 * ledger (verdicts.ts) and the agenda (agenda.ts).
 *
 * Why: the ledger and the agenda used to define the same finding two ways
 * (the ledger by phase, normalised title and sorted members; the agenda by
 * the verbatim title and a hash of members plus evidence strings with body
 * line numbers). They disagreed on 9 of 48 findings, and a finding the agenda
 * had once handed out was parked with no verdict and no way back: 29 of 67
 * reviewable findings sat that way, and 10 of 14 review slots of one session
 * re-asked a question already answered on disk
 * (.planning/dream-wiki/notes/dream-2026-12-13-s7-explore-leverage.md,
 * design C; replay: identity loss 3.07% -> 0.90% over 554 finding-steps).
 *
 * Each phase declares what a verdict is about (its unit type), and the type
 * decides the key and what re-opens a verdict:
 *
 * - list (perishability, index-audit, authority rules without line evidence):
 *   "these memories each fail rule R". Key: phase, rule, title with numbers
 *   normalised; no member ids. Units: members. A verdict carries for every
 *   member that was judged and whose body is unchanged; new or edited
 *   members are the delta a reviewer is asked about.
 * - relation (replay, echo, provenance): the verdict is about the group.
 *   Key: phase, rule, members (sorted, except provenance, whose edges have a
 *   direction); the title is left out because it carries drifting terms. A
 *   changed member set is matched by Jaccard (at least MIN_RELATION_JACCARD)
 *   and handed out again with the new pairs, and the pairs that touch an
 *   edited body, as the delta: the group question is asked again.
 * - statistic (ledger): members are a sample of a store-wide count. Key:
 *   phase, rule, normalised title; digest: the normalised detail. Edits to
 *   sample members do not re-open it.
 * - paragraph (authority findings with line evidence): digest over the hash
 *   of each cited paragraph, stored in the evidence at dream time, so an edit
 *   elsewhere in the memory does not re-open the verdict.
 * - whole (other member-bearing phases) and memberless: as before, the key
 *   of finding/v2 and a digest over all member bodies or the detail.
 *
 * Two findings of one record that share a typed key (a list title that
 * repeats, say) both fall back to the finding/v2 key, so a key never names
 * two findings at once.
 *
 * Privacy: keys, digests and unit tokens are sha256 prefixes; a unit token is
 * a hashed member id joined to that member's body hash, so the ledger names
 * no memory. Pure: no fs, no clock.
 *
 * @module dream/finding-identity
 */

import { createHash } from 'node:crypto';
import type { DreamFinding, DreamSessionRecord } from './types.js';

/** What a verdict on a finding is about; decides its key and what re-opens it. */
export type UnitType = 'list' | 'relation' | 'statistic' | 'paragraph' | 'whole' | 'memberless';

export const UNIT_TYPES: readonly UnitType[] = ['list', 'relation', 'statistic', 'paragraph', 'whole', 'memberless'];

/** Declared unit type per phase. Phases not named here are 'whole'. */
export const PHASE_UNIT_TYPES: Readonly<Record<string, UnitType>> = Object.freeze({
  perishability: 'list',
  'index-audit': 'list',
  replay: 'relation',
  echo: 'relation',
  provenance: 'relation',
  ledger: 'statistic',
  authority: 'paragraph',
});

/** Relation phases whose member order is meaningful (an edge has a direction). */
export const ORDERED_RELATIONS: ReadonlySet<string> = new Set(['provenance']);

/** CHOSEN (s7 explore-leverage replay, pre-registered): the least member Jaccard at which a changed relation is the same finding. */
export const MIN_RELATION_JACCARD = 0.5;

export function sha(parts: readonly string[]): string {
  const h = createHash('sha256');
  for (const p of parts) { h.update(p); h.update('\0'); }
  return h.digest('hex');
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

type FindingShape = Pick<DreamFinding, 'id' | 'title' | 'memoryIds'> & { detail?: string; evidence?: readonly string[] };

/** A paragraph hash in an evidence string: "<id> body line 12 paragraph 0123abcd". */
const PARAGRAPH_RE = /\bparagraph ([0-9a-f]{8,16})\b/;

/** The unit type of one finding: the phase's declared type, refined by the finding's shape. */
export function unitTypeOf(phaseId: string, f: Pick<DreamFinding, 'memoryIds'> & { evidence?: readonly string[] }): UnitType {
  if (f.memoryIds.length === 0) return 'memberless';
  const declared = PHASE_UNIT_TYPES[phaseId] ?? 'whole';
  // Authority rules without line evidence ("N HARD RULE memories have no Why line") are lists of members, each failing on its own.
  if (declared === 'paragraph' && (f.evidence ?? []).length === 0) return 'list';
  return declared;
}

/**
 * The finding/v2 key (phase, title with numbers normalised, sorted member
 * ids; the detail too for a finding with no members). Kept as the key of the
 * whole, paragraph and memberless types and as the fallback when a typed key
 * collides, so verdicts recorded before identity v3 keep matching.
 */
export function legacyFindingKey(phaseId: string, f: Pick<DreamFinding, 'title' | 'memoryIds'> & { detail?: string }): string {
  const subject = f.memoryIds.length === 0 && f.detail !== undefined ? ['detail', normaliseNumbers(f.detail)] : [];
  return 'fk-' + sha(['finding/v2', phaseId, normaliseNumbers(f.title), ...[...f.memoryIds].sort(), ...subject]).slice(0, 20);
}

function relationMembers(phaseId: string, ids: readonly string[]): string[] {
  return ORDERED_RELATIONS.has(phaseId) ? [...ids] : [...ids].sort();
}

/** The typed key of a finding, before collisions within a record are resolved (identityKeys does that). */
export function typedFindingKey(phaseId: string, f: FindingShape): string {
  const t = unitTypeOf(phaseId, f);
  const rule = findingRule(f.id);
  if (t === 'list' || t === 'statistic') return 'fk-' + sha(['finding/v3', phaseId, rule, t, normaliseNumbers(f.title)]).slice(0, 20);
  if (t === 'relation') return 'fk-' + sha(['finding/v3', phaseId, rule, t, ...relationMembers(phaseId, f.memoryIds)]).slice(0, 20);
  return legacyFindingKey(phaseId, f);
}

type RecordPhases = Pick<DreamSessionRecord, 'phases'>;

/**
 * The identity key of every finding of a record. A typed key shared by two
 * findings of the record is replaced by each one's finding/v2 key.
 */
export function identityKeys(record: RecordPhases): Map<DreamFinding, string> {
  const typed = new Map<DreamFinding, { typed: string; legacy: string }>();
  const count = new Map<string, number>();
  for (const p of record.phases) {
    for (const f of p.findings) {
      const k = { typed: typedFindingKey(p.id, f), legacy: legacyFindingKey(p.id, f) };
      typed.set(f, k);
      if (k.typed !== k.legacy) count.set(k.typed, (count.get(k.typed) ?? 0) + 1);
    }
  }
  const out = new Map<DreamFinding, string>();
  for (const [f, k] of typed) out.set(f, k.typed !== k.legacy && (count.get(k.typed) ?? 0) > 1 ? k.legacy : k.typed);
  return out;
}

/** True when a record resolved this finding's key to its finding/v2 fallback although its type has a typed key. */
export function isCollisionFallback(phaseId: string, f: FindingShape, key: string): boolean {
  const t = unitTypeOf(phaseId, f);
  return (t === 'list' || t === 'statistic' || t === 'relation') && key === legacyFindingKey(phaseId, f);
}

/** Hashed member id; the ledger stores these, never a memory id. */
export function memberToken(memoryId: string): string {
  return sha(['member/v1', memoryId]).slice(0, 16);
}

/** One unit token: hashed member id and that member's body hash ('none' when the record has none). */
export function unitToken(memoryId: string, bodyHash: string | undefined): string {
  return memberToken(memoryId) + ':' + (bodyHash ?? 'none');
}

/** Unit tokens of a list or relation finding, in member order (provenance keeps its direction). */
export function unitTokens(phaseId: string, f: Pick<DreamFinding, 'memoryIds'>, bodyHash: (id: string) => string | undefined): string[] {
  return relationMembers(phaseId, f.memoryIds).map((id) => unitToken(id, bodyHash(id)));
}

/** The paragraph hashes cited in a finding's evidence, or undefined when any evidence line has none. */
export function paragraphHashes(evidence: readonly string[]): string[] | undefined {
  if (evidence.length === 0) return undefined;
  const out: string[] = [];
  for (const e of evidence) {
    const m = PARAGRAPH_RE.exec(e);
    if (!m) return undefined;
    out.push(m[1]!);
  }
  return out.sort();
}

/**
 * The finding/v2 evidence digest: the body hashes of the members, or, for a
 * finding with no members, its detail with numbers normalised.
 */
export function legacyEvidenceDigest(f: Pick<DreamFinding, 'detail' | 'memoryIds'>, bodyHash: (memoryId: string) => string | undefined): string {
  if (f.memoryIds.length === 0) return sha(['evidence/v2/detail', normaliseNumbers(f.detail)]).slice(0, 20);
  return sha(['evidence/v1/members', ...[...f.memoryIds].sort().map((id) => id + ':' + (bodyHash(id) ?? 'none'))]).slice(0, 20);
}

/**
 * The digest a verdict is compared on, by unit type: the normalised detail
 * for a statistic, the cited paragraph hashes for a paragraph finding (the
 * member bodies when the evidence holds none, as in records written before
 * the paragraph hash existed), and the finding/v2 digest otherwise. List and
 * relation verdicts are compared unit by unit (compareUnits); their digest is
 * the finding/v2 one, kept so an entry stays readable by older code.
 */
export function identityDigest(phaseId: string, f: Pick<DreamFinding, 'detail' | 'memoryIds' | 'evidence'>, bodyHash: (memoryId: string) => string | undefined): string {
  const t = unitTypeOf(phaseId, f);
  if (t === 'statistic') return sha(['evidence/v3/statistic', normaliseNumbers(f.detail)]).slice(0, 20);
  if (t === 'paragraph') {
    const paras = paragraphHashes(f.evidence);
    if (paras) return sha(['evidence/v3/paragraph', ...paras]).slice(0, 20);
  }
  return legacyEvidenceDigest(f, bodyHash);
}

function pairsOf(members: readonly string[]): string[] {
  const s = [...members].sort();
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) for (let k = i + 1; k < s.length; k++) out.push(s[i] + '|' + s[k]);
  return out;
}

/** Jaccard similarity of two member-token sets. */
export function jaccard(a: readonly string[], b: readonly string[]): number {
  const A = new Set(a), B = new Set(b);
  let x = 0;
  for (const v of A) if (B.has(v)) x++;
  const u = A.size + B.size - x;
  return u === 0 ? 0 : x / u;
}

/** How a list or relation finding's current units compare with the units a verdict was given on. */
export interface UnitDelta {
  /** Units a reviewer is asked about: new or edited members (list), new pairs or pairs touching an edited body (relation). */
  delta: number;
  /** Units the finding has now. */
  of: number;
  unit: 'member' | 'pair';
}

/**
 * Compare a finding's unit tokens with the tokens stored with its verdict.
 * list: a member is carried when it was judged and its body is unchanged.
 * relation: a pair is carried when both members were judged together and
 * neither body changed. Members that left the finding never count.
 */
export function compareUnits(type: 'list' | 'relation', stored: readonly string[], current: readonly string[]): UnitDelta {
  const storedSet = new Set(stored);
  if (type === 'list') return { delta: current.filter((u) => !storedSet.has(u)).length, of: current.length, unit: 'member' };
  const member = (u: string) => u.slice(0, u.indexOf(':'));
  const storedMembers = new Set(stored.map(member));
  const changed = new Set(current.filter((u) => !storedSet.has(u) && storedMembers.has(member(u))).map(member));
  const old = new Set(pairsOf(stored.map(member)));
  const now = pairsOf(current.map(member));
  const delta = now.filter((pr) => { const [a, b] = pr.split('|'); return !old.has(pr) || changed.has(a!) || changed.has(b!); }).length;
  return { delta, of: now.length, unit: 'pair' };
}

/** The member tokens of a unit list (the part before ':'). */
export function membersOfUnits(units: readonly string[]): string[] {
  return units.map((u) => u.slice(0, u.indexOf(':')));
}
