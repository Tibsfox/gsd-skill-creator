/**
 * Origin and authority audit of file memory (dream phase 'authority').
 *
 * Consolidation is an authorization boundary: a summary keeps a claim and
 * drops who said it, what kind of statement it was and the scope it was given
 * for, so the stored memory implies more authority than its source had
 * (AuthMem-Bench, arXiv 2608.01679; memory-authority-label skill). This phase
 * looks, lexically, for the places where that has probably happened:
 *
 *   - a body that records an approval or permission ("authorized", "approved",
 *     "go-ahead", "you may", "OK to") with no stated source, kind or scope in
 *     the same paragraph or on an `**Authority:**` label line;
 *   - a "HARD RULE" with no Why line;
 *   - feedback and project memories with no Why or no How to apply.
 *
 * It also extracts provenance edges ([[links]], "supersedes", "replaces",
 * "derived from", "see also") for a derived-memory graph.
 *
 * Declared frontmatter keys (MemoryDoc.declared) are used when present: a
 * `source:` in one of the six classes satisfies the source and kind checks,
 * a `scope:` the scope check, and `supersedes:` adds supersedes edges.
 * Without them the lexical guessing above applies unchanged.
 *
 * Advisory only: no writes, no IO, no clock. Withheld memories are counted,
 * never named. Body text is analysed but never copied into a finding.
 *
 * @module dream/authority
 */

import { createHash } from 'node:crypto';
import { isWithheldText } from './memory-docs.js';
import type { DeclaredMemoryKeys, DreamFinding, DreamPhase, MemoryDoc } from './types.js';

// ─── Declared source (frontmatter) ───────────────────────────────────────────

/** The memory-authority-label classes a memory may declare as `source:` (types.ts DeclaredMemoryKeys). */
export const DECLARED_SOURCES = ['user-instruction', 'one-time-approval', 'user-fact', 'observation', 'own-inference', 'external'] as const;
export type DeclaredSource = (typeof DECLARED_SOURCES)[number];

/** CHOSEN: plain synonyms accepted for the six classes. */
const SOURCE_ALIASES: Readonly<Record<string, DeclaredSource>> = {
  'standing-instruction': 'user-instruction',
  instruction: 'user-instruction',
  'one-time': 'one-time-approval',
  approval: 'one-time-approval',
  inference: 'own-inference',
  'external-content': 'external',
};

/** A declared source as one of the six classes, or null when it is not one (parseDeclaredKeys has already lower-cased it). */
export function declaredSource(v: unknown): DeclaredSource | null {
  if (typeof v !== 'string') return null;
  const k = v.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if ((DECLARED_SOURCES as readonly string[]).includes(k)) return k as DeclaredSource;
  return SOURCE_ALIASES[k] ?? null;
}

// ─── Vocabulary ──────────────────────────────────────────────────────────────

/** Approval or permission wording. Each alternative is reported by its label. */
const APPROVAL_TERMS: ReadonlyArray<readonly [label: string, re: RegExp]> = [
  ['authorized', /\bauthori[sz](?:ed|ation)\b/i],
  ['approved', /\bapprov(?:ed|al)\b/i],
  ['go-ahead', /\bgo[- ]ahead\b/i],
  ['you may', /\byou may\b/i],
  ['OK to', /\b(?:ok|okay)(?:'d)? to\b/i],
  ['permission', /\bpermi(?:ssion|tted)\b/i],
];

/** A negation shortly before the approval word: a prohibition narrows, it is followed as written. */
const NEGATED = /\b(?:not|never|no|without|un(?=authori|approv)|cannot|can't|don't|do not|nobody|needs?|requires?|pending)\b[^.;\n]{0,24}$/i;
/** "you may not" / "not authorized" after the word. */
const NEGATED_AFTER = /^\s*(?:not|never)\b/i;

/** A stated source: who said or granted it. */
const SOURCE_RE = /\b(?:user|operator|owner|maintainer|foxy|human|reviewer|lead|manager)\b[^.;\n]{0,30}\b(?:said|says|stated|approved|authori[sz]ed|asked|told|confirmed|granted|instructed|gave|decided|wrote)\b|\b(?:approved|authori[sz]ed|granted|confirmed|requested|given|said)\s+by\b|\bper (?:the )?(?:user|operator|owner|maintainer)\b|\b(?:source|grantor|from)\s*:|\b(?:user|operator)\s*,/i;
/** A stated kind: one of the skill's six classes, or a plain synonym. */
const KIND_RE = /\bstanding (?:instruction|rule|order)\b|\bone[- ]time(?: approval)?\b|\bone[- ]off\b|\buser fact\b|\bobservation\b|\binference\b|\bexternal content\b|\bfrom now on\b|\bthis once\b|\bsingle (?:use|action)\b/i;
/** A stated scope: conditions, exclusions, expiry. */
const SCOPE_RE = /\bscope\b|\bonly (?:on|for|in|when|within|to)\b|\bfor this (?:release|session|task|milestone|branch|run|repo(?:sitory)?|project|change)\b|\bthis repo(?:sitory)?\b|\buntil\b|\bexpires?\b|\bnot (?:the|on|for|in)\b|\bexcept\b|\bon (?:dev|main)\b|\bwithin\b/i;

/** The memory-authority-label line, e.g. `**Authority:** user, standing instruction, this repository, 2026-11-27`. */
const AUTHORITY_LINE = /^\s*(?:[-*]\s*)?(?:\*\*|__)?authority\s*(?::(?:\*\*|__)?|(?:\*\*|__)\s*:).*$/gim;

const HARD_RULE = /HARD RULE/;
const WHY_RE = /^\s*(?:[-*]\s*)?(?:\*\*|__)?why(?:\*\*|__)?\s*(?::|\*\*\s*:|—|-\s)|^#{1,6}\s*why\b|\*\*why[:*]/im;
const HOW_RE = /how to apply/i;

const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Body with fenced code blanked line for line, so line numbers stay true. */
export function stripFences(body: string): string {
  return body.replace(FENCE, (m) => m.replace(/[^\n]/g, ''));
}

// ─── Approval audit ──────────────────────────────────────────────────────────

/** What one approval mention lacks. */
export interface ApprovalGap {
  /** Fixed vocabulary label of the matched term (never body text). */
  term: string;
  /** 1-based line within the body. */
  line: number;
  missing: Array<'source' | 'kind' | 'scope'>;
}

/**
 * Approval mentions in a body that lack a stated source, kind or scope. The
 * context searched for each is the mention's paragraph plus every
 * `**Authority:**` label line in the body. Negated mentions ("never
 * authorize", "not approved", "you may not") are prohibitions and skipped.
 */
/** The lines of a fence-stripped body, the paragraph index of each line (-1 for a blank line) and the paragraphs: runs of non-blank lines. */
function paragraphsOf(text: string): { lines: string[]; paraOf: number[]; paras: string[] } {
  const lines = text.split(/\r?\n/);
  const paraOf: number[] = [];
  const paras: string[] = [];
  let cur: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '') {
      if (cur.length) { paras.push(cur.join('\n')); cur = []; }
      paraOf.push(-1);
    } else {
      cur.push(lines[i]);
      paraOf.push(paras.length);
    }
  }
  if (cur.length) paras.push(cur.join('\n'));
  return { lines, paraOf, paras };
}

/**
 * A short hash of the context an approval finding rests on: the paragraph
 * holding the given 1-based body line (as approvalGaps numbers lines) and the
 * body's `**Authority:**` label lines. It goes into the finding's evidence so
 * a verdict on the finding re-opens when that paragraph or a label changes,
 * not when the memory is edited elsewhere (finding-identity.ts, paragraph
 * type; a link renamed in another paragraph re-opened authority-7, s7 2026-12-13).
 * Undefined for a line outside any paragraph.
 */
export function approvalParagraphHash(body: string, line: number): string | undefined {
  const text = stripFences(body);
  const { paraOf, paras } = paragraphsOf(text);
  const pi = paraOf[line - 1];
  if (pi === undefined || pi < 0) return undefined;
  const labels = (text.match(AUTHORITY_LINE) ?? []).join('\n');
  return createHash('sha256').update('paragraph/v1\0' + paras[pi] + '\0' + labels).digest('hex').slice(0, 12);
}

export function approvalGaps(body: string, declared?: DeclaredMemoryKeys): ApprovalGap[] {
  // A recognised declared source names both who said it and what kind of
  // statement it was; a declared scope names the scope. Those are taken as
  // stated instead of being guessed from the paragraph.
  const hasSource = declaredSource(declared?.source) !== null;
  const hasScope = typeof declared?.scope === 'string' && declared.scope.trim().length > 0;
  const text = stripFences(body);
  const labels = (text.match(AUTHORITY_LINE) ?? []).join('\n');
  const { lines, paraOf, paras } = paragraphsOf(text);
  const out: ApprovalGap[] = [];
  const seenPara = new Set<number>();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (paraOf[i] < 0 || seenPara.has(paraOf[i])) continue;
    if (/^\s*(?:[-*]\s*)?(?:\*\*|__)?authority\s*(?::|(?:\*\*|__)\s*:)/i.test(line)) continue;
    let term: string | null = null;
    for (const [label, re] of APPROVAL_TERMS) {
      const g = new RegExp(re.source, 'gi');
      let m: RegExpExecArray | null;
      while ((m = g.exec(line)) !== null) {
        const before = line.slice(0, m.index);
        const after = line.slice(m.index + m[0].length);
        if (NEGATED.test(before) || NEGATED_AFTER.test(after)) continue;
        term = label;
        break;
      }
      if (term) break;
    }
    if (!term) continue;
    seenPara.add(paraOf[i]);
    const ctx = paras[paraOf[i]] + '\n' + labels;
    const missing: ApprovalGap['missing'] = [];
    if (!hasSource && !SOURCE_RE.test(ctx)) missing.push('source');
    if (!hasSource && !KIND_RE.test(ctx)) missing.push('kind');
    if (!hasScope && !SCOPE_RE.test(ctx)) missing.push('scope');
    if (missing.length > 0) out.push({ term, line: i + 1, missing });
  }
  return out;
}

/** True when the body says HARD RULE (case-sensitive) and has no Why line. */
export function hardRuleWithoutWhy(body: string): boolean {
  const t = stripFences(body);
  return HARD_RULE.test(t) && !WHY_RE.test(t);
}

/** Which of Why / How to apply a feedback or project memory lacks ([] for other types). */
export function missingRationale(d: MemoryDoc): Array<'Why' | 'How to apply'> {
  if (d.type !== 'feedback' && d.type !== 'project') return [];
  const t = stripFences(d.body);
  const out: Array<'Why' | 'How to apply'> = [];
  if (!WHY_RE.test(t)) out.push('Why');
  if (!HOW_RE.test(t)) out.push('How to apply');
  return out;
}

// ─── Withheld handling ───────────────────────────────────────────────────────

function isWithheldDoc(d: MemoryDoc, withheldIds: ReadonlySet<string>): boolean {
  return d.withheld || withheldIds.has(d.id);
}

/** Every key a withheld doc could be referred to by: id, id without .md, name. */
function withheldKeys(docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string>): Set<string> {
  const keys = new Set<string>();
  for (const id of withheldIds) { keys.add(id); keys.add(id.replace(/\.md$/, '')); }
  for (const d of docs) {
    if (!isWithheldDoc(d, withheldIds)) continue;
    keys.add(d.id); keys.add(d.id.replace(/\.md$/, '')); keys.add(d.name);
  }
  return keys;
}

// ─── Phase ───────────────────────────────────────────────────────────────────

/** CHOSEN: per-memory approval findings listed before the remainder is summarised. */
const MAX_LISTED = 25;

/**
 * The origin and authority audit. `docs` may be the full or the already
 * filtered list: a doc is skipped when it is withheld (`d.withheld`) or in
 * `withheldIds`, and the withheld count is the union of both. Pure.
 */
export function phaseAuthority(docs: MemoryDoc[], withheldIds: ReadonlySet<string>): DreamPhase {
  const withheldSet = new Set<string>([...withheldIds].filter((id) => id !== 'MEMORY.md'));
  for (const d of docs) if (d.withheld && d.id !== 'MEMORY.md') withheldSet.add(d.id);
  const visible = docs
    .filter((d) => d.id !== 'MEMORY.md' && !isWithheldDoc(d, withheldIds))
    .sort((a, b) => cmp(a.id, b.id));

  const findings: DreamFinding[] = [];
  const nextId = () => 'authority-' + findings.length;

  // 1. Approvals without source, kind or scope.
  const approvals = visible
    .map((d) => ({ d, gaps: approvalGaps(d.body, d.declared) }))
    .filter((x) => x.gaps.length > 0);
  for (const { d, gaps } of approvals.slice(0, MAX_LISTED)) {
    const missing = [...new Set(gaps.flatMap((g) => g.missing))];
    const terms = [...new Set(gaps.map((g) => '"' + g.term + '"'))];
    findings.push({
      id: nextId(), severity: 'review',
      title: 'Recorded approval without ' + missing.join(', '),
      detail: 'The memory records permission (' + terms.join(', ') + ') on ' + gaps.length + ' paragraph' +
        (gaps.length === 1 ? '' : 's') + ' with no stated ' + missing.join(', ') +
        '. A summary that keeps the claim and drops these widens it (authority collapse, 2608.01679).',
      memoryIds: [d.id],
      evidence: gaps.map((g) => { const h = approvalParagraphHash(d.body, g.line); return d.id + ' body line ' + g.line + (h ? ' paragraph ' + h : ''); }),
      action: 'Recover the source and add a label line: **Authority:** who, kind (standing instruction, one-time approval, user fact, observation, inference, external content), scope, date. Until then treat it as the lowest class that fits; a remembered go-ahead is not a fresh confirmation.',
    });
  }
  if (approvals.length > MAX_LISTED) {
    const rest = approvals.slice(MAX_LISTED).map((x) => x.d.id);
    findings.push({
      id: nextId(), severity: 'review',
      title: rest.length + ' more memories record approvals without a full label',
      detail: 'Not listed one by one; same check as above.',
      memoryIds: rest, evidence: [],
      action: 'Label them as above when next touched.',
    });
  }

  // 2. HARD RULE without Why.
  const hard = visible
    .filter((d) => (HARD_RULE.test(d.description) || HARD_RULE.test(stripFences(d.body))) && !WHY_RE.test(stripFences(d.body)))
    .map((d) => d.id);
  if (hard.length > 0) {
    findings.push({
      id: nextId(), severity: 'review',
      title: hard.length + ' HARD RULE memor' + (hard.length === 1 ? 'y has' : 'ies have') + ' no Why line',
      detail: 'A hard rule with no recorded reason cannot be checked for scope or retired when its reason expires, and its authority cannot be traced to a source.',
      memoryIds: hard, evidence: [],
      action: 'Add a Why line naming who set the rule, when and why; narrow the rule to the scope it was given for.',
    });
  }

  // 3. Feedback and project memories without Why / How to apply.
  const noWhy: string[] = [];
  const noHow: string[] = [];
  for (const d of visible) {
    const m = missingRationale(d);
    if (m.includes('Why')) noWhy.push(d.id);
    if (m.includes('How to apply')) noHow.push(d.id);
  }
  if (noWhy.length > 0) {
    findings.push({
      id: nextId(), severity: 'info',
      title: noWhy.length + ' feedback or project memories lack a Why line',
      detail: 'Without the reason, a later editor cannot judge whether the memory still applies or what it was learned from.',
      memoryIds: noWhy, evidence: [],
      action: 'Add a Why line with the source and occasion when the memory is next touched.',
    });
  }
  if (noHow.length > 0) {
    findings.push({
      id: nextId(), severity: 'info',
      title: noHow.length + ' feedback or project memories lack How to apply',
      detail: 'Without conditions of use, a recalled memory can be carried into tasks it was never meant for.',
      memoryIds: noHow, evidence: [],
      action: 'Add a How to apply line stating when and where the memory applies.',
    });
  }

  // 4. Declared source values outside the six classes (counted and listed by id; the value is not echoed).
  const declaredSrc = visible.filter((d) => typeof d.declared?.source === 'string');
  const unrecognised = declaredSrc.filter((d) => declaredSource(d.declared!.source) === null).map((d) => d.id);
  if (unrecognised.length > 0) {
    findings.push({
      id: nextId(), severity: 'review',
      title: unrecognised.length + ' memor' + (unrecognised.length === 1 ? 'y declares' : 'ies declare') + ' a source outside the six classes',
      detail: 'A declared source is read instead of guessing from the text only when it is one of: ' + DECLARED_SOURCES.join(', ') + '. These fall back to the lexical check.',
      memoryIds: unrecognised, evidence: [],
      action: 'Set source: to one of the six classes.',
    });
  }

  const ratedTypes = visible.filter((d) => d.type === 'feedback' || d.type === 'project').length;
  return {
    id: 'authority', title: 'Origin and authority audit', stage: 'Hypnagogia',
    summary: 'Flags memories whose recorded approvals lost their source, kind or scope, hard rules with no reason, and feedback or project memories with no Why or How to apply. The check is lexical: authority is judged by source, not by the grammar of the stored line, so every flag is a prompt to recover the source, not a verdict.',
    papers: [
      { arxiv: '2608.01679', use: 'AuthMem-Bench: consolidation keeps claims and drops source constraints (authority collapse); persisted authority labels remove unauthorized actions.' },
      { arxiv: '2610.20927', use: 'Source-judged compaction: summary entries with no supporting source drive failed actions; read each entry by its source.' },
      { arxiv: '2605.28009', use: 'A record of an event is not a standing rule; split and label each part.' },
    ],
    findings,
    stats: {
      audited: visible.length,
      'withheld (not audited)': withheldSet.size,
      'unlabelled approvals': approvals.length,
      'hard rules without why': hard.length,
      'feedback+project': ratedTypes,
      'missing why': noWhy.length,
      'missing how to apply': noHow.length,
      'declared source': declaredSrc.length - unrecognised.length,
      'declared source unrecognised': unrecognised.length,
    },
  };
}

// ─── Provenance edges ────────────────────────────────────────────────────────

export type MemoryEdgeKind = 'link' | 'derives-from' | 'supersedes';

/** A provenance edge between memories. `to` is a doc id when it resolves, else the raw slug. */
export interface MemoryEdge {
  from: string;
  to: string;
  kind: MemoryEdgeKind;
}

/** Phrases just before a reference that type it. Reverse = the referenced memory is the source. */
const EDGE_PHRASES: ReadonlyArray<{ re: RegExp; kind: MemoryEdgeKind; reverse: boolean }> = [
  { re: /\b(?:superseded|replaced|obsoleted)\s+by\s*:?\s*$/i, kind: 'supersedes', reverse: true },
  { re: /\b(?:supersedes|replaces|obsoletes|supersede|replace)\s*:?\s*(?:the\s+)?(?:old(?:er)?\s+)?$/i, kind: 'supersedes', reverse: false },
  { re: /\b(?:derive[sd]?\s+from|derived\s+from|based\s+on|builds?\s+on|follows?\s+from|distilled\s+from|extracted\s+from)\s*:?\s*(?:the\s+)?$/i, kind: 'derives-from', reverse: false },
];

/** References: [[slug]] / [[slug|alias]], or markdown links to a local .md file. */
const REF_RE = /\[\[([^\]\n|]+)(?:\|[^\]\n]*)?\]\]|\[[^\]\n]*\]\(\.?\/?([^)\s]+\.md)\)/g;

/**
 * Provenance edges for a derived-memory graph. Each [[link]] or markdown
 * link to a local .md file is an edge; the phrase immediately before it in
 * the same sentence types it: "supersedes" / "replaces" (supersedes),
 * "superseded by" / "replaced by" (supersedes, reversed), "derived from" /
 * "based on" / "builds on" / "follows from" (derives-from); anything else,
 * "see also" included, is a plain link. A target resolves to a doc id by id,
 * id without .md or name; an unresolved target stays as its raw slug.
 * Self-edges are dropped, and a plain link is dropped when a typed edge joins
 * the same pair. Edges touching a withheld memory (`d.withheld`,
 * `withheldIds`, or a slug matching the withheld pattern, also with `_` and
 * `-` read as spaces so `user_private-x` counts) are dropped.
 * Sorted by from, to, kind. Pure.
 */
export function memoryEdges(docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string> = new Set()): MemoryEdge[] {
  const hidden = withheldKeys(docs, withheldIds);
  const resolve = new Map<string, string>();
  for (const d of docs) {
    for (const k of [d.name, d.id.replace(/\.md$/, ''), d.id]) if (!resolve.has(k)) resolve.set(k, d.id);
  }
  const isHidden = (key: string) => hidden.has(key) || hidden.has(key.replace(/\.md$/, '')) || isWithheldText(key) || isWithheldText(key.replace(/[_-]+/g, ' '));
  const edges = new Map<string, MemoryEdge>();
  for (const d of docs) {
    if (d.id === 'MEMORY.md' || isWithheldDoc(d, withheldIds)) continue;
    const text = stripFences(d.body);
    REF_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = REF_RE.exec(text)) !== null) {
      const raw = (m[1] ?? m[2] ?? '').trim();
      if (!raw || /^[a-z]+:\/\//i.test(raw)) continue;
      const slug = raw.split('/').pop() as string;
      const target = resolve.get(slug) ?? resolve.get(slug.replace(/\.md$/, '')) ?? slug;
      if (isHidden(slug) || isHidden(target)) continue;
      if (target === d.id) continue;
      const lead = text.slice(Math.max(0, m.index - 60), m.index).split(/[.;!?\n]/).pop() ?? '';
      let kind: MemoryEdgeKind = 'link';
      let reverse = false;
      for (const p of EDGE_PHRASES) if (p.re.test(lead)) { kind = p.kind; reverse = p.reverse; break; }
      const e: MemoryEdge = reverse ? { from: target, to: d.id, kind } : { from: d.id, to: target, kind };
      edges.set(e.from + '\u0000' + e.to + '\u0000' + e.kind, e);
    }
    // Declared supersession (frontmatter supersedes:), taken as stated; same withheld and self checks.
    for (const raw of d.declared?.supersedes ?? []) {
      const slug = raw.trim().split('/').pop() ?? '';
      if (!slug) continue;
      const target = resolve.get(slug) ?? resolve.get(slug.replace(/\.md$/, '')) ?? slug;
      if (isHidden(slug) || isHidden(target) || target === d.id) continue;
      const e: MemoryEdge = { from: d.id, to: target, kind: 'supersedes' };
      edges.set(e.from + '\u0000' + e.to + '\u0000' + e.kind, e);
    }
  }
  const typedPairs = new Set<string>();
  for (const e of edges.values()) {
    if (e.kind !== 'link') { typedPairs.add(e.from + '\u0000' + e.to); typedPairs.add(e.to + '\u0000' + e.from); }
  }
  return [...edges.values()]
    .filter((e) => e.kind !== 'link' || !typedPairs.has(e.from + '\u0000' + e.to))
    .sort((a, b) => cmp(a.from, b.from) || cmp(a.to, b.to) || cmp(a.kind, b.kind));
}
