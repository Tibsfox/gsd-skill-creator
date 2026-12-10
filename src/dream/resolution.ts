/**
 * Follow-up resolution detection for the lucid phase.
 *
 * Follow-ups harvested from READMEs and handoffs (seed kind 'followup') stay
 * in their source file after the work lands, so a fresh-looking follow-up is
 * often already done. This module checks the claim a follow-up makes against
 * deterministic repository facts (tracked files, existing paths, whether dev
 * equals origin/dev, deployed-skill parity) and reports a verdict.
 *
 * Pure: every fact comes in through RepoFacts, gathered by repo-facts.ts.
 * Conservative: 'likely-done' only when a deterministic fact contradicts the
 * claim; anything the facts cannot decide is 'unknown'. Evidence strings hold
 * repo-relative paths and skill names only, never absolute paths.
 *
 * @module dream/resolution
 */

import type { IdeaEntry, IdeaSeed, SeedKind } from './ideation.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** Deployed-skill parity: project-claude/skills/<name>/SKILL.md vs .claude/skills/<name>/SKILL.md. */
export type SkillParity = 'in-sync' | 'drift' | 'not-deployed' | 'deployed-only';

/** Repository facts, gathered by the integrator (see gatherRepoFacts). Plain data. */
export interface RepoFacts {
  /** Repo-relative paths tracked by git (git ls-files). */
  tracked: ReadonlySet<string>;
  /** Repo-relative paths known to exist on disk (files; tracked, untracked and probed). */
  existing: ReadonlySet<string>;
  /**
   * Repo-relative directories whose contents were not listed (git-ignored,
   * e.g. '.planning'). A path under one of them that is not in `existing` and
   * not in `probed` has unknown existence. Default: none.
   */
  opaqueDirs?: readonly string[];
  /** Paths whose existence was checked directly; absent from `existing` means missing. */
  probed?: ReadonlySet<string>;
  /**
   * Repo-relative tracked paths with uncommitted changes, staged or not
   * (git status). Absent: working-tree state unknown, so an 'uncommitted'
   * claim about a tracked path stays unknown.
   */
  dirty?: ReadonlySet<string>;
  /** Branch compared with origin/<branch> for devSynced/devAhead; default 'dev'. */
  branch?: string;
  /** dev equals origin/dev (null or absent: unknown, e.g. no remote ref). */
  devSynced?: boolean | null;
  /** Commits on dev not on origin/dev, when known. */
  devAhead?: number | null;
  /** Skill name to parity status. */
  skillParity: ReadonlyMap<string, SkillParity>;
  /** Repo-relative path to the epoch ms of the last commit touching it. */
  lastCommitMs: ReadonlyMap<string, number>;
}

export type ResolutionStatus = 'likely-done' | 'likely-open' | 'unknown';

export interface Resolution {
  status: ResolutionStatus;
  /** Which check decided: untracked | uncommitted | push | deploy | missing (joined with '+' when several agree) | none | not-applicable. */
  check: string;
  /** Deterministic facts behind the verdict, repo-relative. */
  evidence: string;
}

/** Seed kinds whose text is an operational claim worth checking. */
const CHECKED_KINDS: ReadonlySet<SeedKind> = new Set<SeedKind>(['followup', 'memory-thread', 'code-note']);

// ─── Claim extraction (exported for the integrator's probe list) ─────────────

const PATH_TOKEN = /(?:^|[\s(\[\x60'"])((?:\.{0,2}\/)?[A-Za-z0-9_.@-]+(?:\/[A-Za-z0-9_.@-]+)*\/?)(?=$|[\s)\],;:\x60'"!?]|\.(?:\s|$))/g;
const FILE_EXT = /\.(?:ts|tsx|js|mjs|cjs|json|jsonl|md|yml|yaml|toml|rs|sh|py|txt|html|css|glsl)$/i;

/**
 * Repo-relative path-like tokens in a claim: anything with a slash, or a
 * file name with a known extension. Absolute paths, URLs, placeholders
 * (<name>, …) and arXiv ids are skipped.
 */
export function extractPaths(text: string): string[] {
  const out = new Set<string>();
  const t = text.replace(/https?:\/\/\S+/g, ' ');
  for (const m of t.matchAll(PATH_TOKEN)) {
    let p = m[1].replace(/^\.\//, '');
    if (p.startsWith('/') || p.startsWith('../') || p.startsWith('~')) continue;
    p = p.replace(/[.,]+$/, '');
    if (!p || /^\d+(?:\.\d+)*\/?$/.test(p) || /^\d{4}\.\d{4,5}/.test(p)) continue;
    const hasSlash = p.replace(/\/$/, '').includes('/');
    if (!hasSlash && !FILE_EXT.test(p)) continue;
    if (/^(?:and|or|vs)\//i.test(p) || /\/(?:or|and)$/i.test(p)) continue;
    out.add(p);
  }
  return [...out];
}

/** Skill names from the parity map that the claim names (whole kebab-case word). */
export function mentionedSkills(text: string, facts: Pick<RepoFacts, 'skillParity'>): string[] {
  const out: string[] = [];
  const words = new Set(text.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)+/g) ?? []);
  for (const name of facts.skillParity.keys()) if (words.has(name.toLowerCase())) out.push(name);
  return out.sort();
}

// ─── Path facts ──────────────────────────────────────────────────────────────

function stripSlash(p: string): string { return p.replace(/\/+$/, ''); }

function anyUnder(set: ReadonlySet<string>, dir: string): boolean {
  const pre = dir + '/';
  for (const s of set) if (s.startsWith(pre)) return true;
  return false;
}

function underOpaque(p: string, facts: RepoFacts): boolean {
  return (facts.opaqueDirs ?? []).some((d) => { const s = stripSlash(d); return p === s || p.startsWith(s + '/'); });
}

/**
 * Resolve a token to one repo-relative path: exact, else the unique known
 * path ending with '/'+token (for bare file names). null when ambiguous.
 */
function resolvePath(token: string, facts: RepoFacts): string | null {
  const p = stripSlash(token);
  if (facts.existing.has(p) || facts.tracked.has(p) || anyUnder(facts.existing, p) || anyUnder(facts.tracked, p)) return p;
  if (p.includes('/')) return p;
  const hits = new Set<string>();
  for (const s of [facts.existing, facts.tracked]) for (const q of s) if (q.endsWith('/' + p)) hits.add(q);
  if (hits.size === 1) return [...hits][0];
  return hits.size === 0 ? p : null;
}

/** true / false when existence is decided by the facts, null when unknown. */
export function pathExists(p: string, facts: RepoFacts): boolean | null {
  const s = stripSlash(p);
  if (facts.existing.has(s) || facts.tracked.has(s) || anyUnder(facts.existing, s) || anyUnder(facts.tracked, s)) return true;
  if (facts.probed?.has(s) || facts.probed?.has(p)) return false;
  if (underOpaque(s, facts)) return null;
  return false;
}

/** true when the path (or, for a directory, something under it) is tracked; null when unknown. */
function pathTracked(p: string, facts: RepoFacts): boolean | null {
  const s = stripSlash(p);
  if (facts.tracked.has(s) || anyUnder(facts.tracked, s)) return true;
  const ex = pathExists(s, facts);
  return ex === true ? false : null;
}

// ─── Claim rules ─────────────────────────────────────────────────────────────

/** Never in git at all: decided by tracked-ness alone. */
const UNTRACKED = /\b(?:untracked|not (?:yet )?(?:tracked|checked in)|never committed)\b/i;
/**
 * Uncommitted work: a tracked file can still hold uncommitted edits, so this
 * needs the working-tree fact (RepoFacts.dirty) as well as tracked-ness.
 * Includes an imperative 'commit …' at the start of a clause.
 */
const UNCOMMITTED = /\b(?:uncommitted|not (?:yet )?committed)\b|(?:^|[.;:,]\s*|\b(?:then|and)\s+)commit\b/i;
const PUSH = /\b(?:push(?:es)? dev|push(?:ing)? (?:the )?(?:\d+ )?commits?|unpushed|not (?:yet )?pushed|nothing pushed|ahead of origin(?:\/[\w.-]+)?|needs? (?:a )?push)\b/i;
const PARITY = /\binstall-parity (?:is )?(?:red|fail(?:s|ing)?)\b/i;
const DEPLOY = /(?:^|[.;:,]\s*|\b(?:then|and)\s+)(?:re)?deploy\b|\b(?:not (?:yet )?(?:re)?deployed|in source only|source only|deploy decision|(?:re)?deploy (?:the|all|them|these|those|\d+)|until [^.]*\bdeployed)\b/i;
const MISSING = /\b(?:missing|does(?:n't| not) exist|do(?:n't| not) exist|not (?:yet )?(?:written|created)|has(?:n't| not) been (?:written|created)|no such file)\b/i;
/** Claims phrased as already resolved; never re-flag these. */
const RESOLVED_PHRASE = /\b(?:already (?:pushed|deployed|committed|tracked)|now (?:pushed|deployed|committed|tracked))\b/i;
/** Branch names a push claim may name; any other than the compared branch makes the claim undecidable. */
const BRANCH_WORD = /\b(?:origin\/)?(main|master|trunk|develop|staging|release|gh-pages)\b/gi;
const BRANCH_PHRASE = /\b([\w./-]+)\s+branch\b|\bbranch\s+([\w./-]+)/gi;
/** A non-local destination: publishing, or 'to <owner>/<repo>'. */
const PUBLISH = /\bpublish(?:ed|es|ing)?\b/i;

function verdict(status: ResolutionStatus, check: string, evidence: string): Resolution {
  return { status, check, evidence };
}

function escapeRe(s: string): string { return s.replace(/[.*+?^\x24{}()|[\]\\/-]/g, '\\$&'); }

function claimTargets(text: string, facts: RepoFacts): string[] {
  const targets = extractPaths(text);
  for (const s of mentionedSkills(text, facts)) targets.push('project-claude/skills/' + s);
  return targets;
}

function checkUntracked(text: string, facts: RepoFacts, _whole: string = text): Resolution | null {
  if (!UNTRACKED.test(text)) return null;
  const targets = claimTargets(text, facts);
  if (targets.length === 0) return verdict('unknown', 'untracked', 'claim names no path');
  const tracked: string[] = [], open: string[] = [], unknown: string[] = [];
  for (const t of targets) {
    const p = resolvePath(t, facts);
    const v = p === null ? null : pathTracked(p, facts);
    (v === true ? tracked : v === false ? open : unknown).push(p ?? t);
  }
  if (open.length) return verdict('likely-open', 'untracked', 'exists but untracked: ' + open.join(', '));
  if (unknown.length) return verdict('unknown', 'untracked', 'cannot decide: ' + unknown.join(', '));
  return verdict('likely-done', 'untracked', 'tracked by git: ' + tracked.join(', '));
}

/** true when the path (or something under it) has uncommitted changes; null when the working-tree state is unknown. */
function pathDirty(p: string, facts: RepoFacts): boolean | null {
  if (!facts.dirty) return null;
  const s = stripSlash(p);
  return facts.dirty.has(s) || anyUnder(facts.dirty, s);
}

function checkUncommitted(text: string, facts: RepoFacts, _whole: string = text): Resolution | null {
  if (!UNCOMMITTED.test(text)) return null;
  const targets = claimTargets(text, facts);
  if (targets.length === 0) return verdict('unknown', 'uncommitted', 'claim names no path');
  const clean: string[] = [], open: string[] = [], unknown: string[] = [];
  for (const t of targets) {
    const p = resolvePath(t, facts);
    const tr = p === null ? null : pathTracked(p, facts);
    if (p === null || tr === null) { unknown.push(p ?? t); continue; }
    if (tr === false) { open.push(p + ' (untracked)'); continue; }
    const d = pathDirty(p, facts);
    (d === true ? open : d === false ? clean : unknown).push(d === true ? p + ' (modified)' : p);
  }
  if (open.length) return verdict('likely-open', 'uncommitted', 'not committed: ' + open.join(', '));
  if (unknown.length) return verdict('unknown', 'uncommitted', 'cannot decide: ' + unknown.join(', '));
  return verdict('likely-done', 'uncommitted', 'tracked and clean: ' + clean.join(', '));
}

/**
 * owner/repo-shaped tokens that are not local paths (and not origin/<ref>):
 * a claim about another repository, which no local fact can decide.
 */
function foreignRepos(text: string, facts: RepoFacts): string[] {
  return extractPaths(text).filter((t) => {
    const p = stripSlash(t);
    if (FILE_EXT.test(p) || p.split('/').length !== 2 || /^(?:origin|upstream)\//i.test(p) || p.startsWith('.')) return false;
    return pathExists(p, facts) === false;
  });
}

/** Branch names the claim mentions that differ from the compared branch. */
function otherBranches(text: string, branch: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(BRANCH_WORD)) if (m[1].toLowerCase() !== branch.toLowerCase()) out.add(m[1]);
  for (const m of text.matchAll(/\b(?:origin|upstream)\/([\w./-]+)/gi)) {
    const b = m[1].replace(/[.,]+$/, '');
    if (b.toLowerCase() !== branch.toLowerCase()) out.add(b);
  }
  for (const m of text.matchAll(BRANCH_PHRASE)) {
    const b = (m[1] ?? m[2]).replace(/[.,]+$/, '');
    if (b.toLowerCase() !== branch.toLowerCase()) out.add(b);
  }
  return [...out];
}

function checkPush(text: string, facts: RepoFacts, whole: string = text): Resolution | null {
  if (!PUSH.test(text)) return null;
  const branch = facts.branch ?? 'dev';
  // Branch and repository context is read from the whole claim: 'origin/main
  // is behind; push the commits' is about main even though the push clause is not.
  const repos = foreignRepos(whole, facts);
  if (repos.length) return verdict('unknown', 'push', 'claim names another repository: ' + repos.join(', '));
  const others = otherBranches(whole, branch);
  if (others.length) return verdict('unknown', 'push', 'claim names branch ' + others.join(', ') + '; only ' + branch + ' is compared');
  if (facts.devSynced === true) return verdict('likely-done', 'push', branch + ' equals origin/' + branch);
  if (facts.devSynced === false) {
    const ahead = typeof facts.devAhead === 'number' ? ' (' + facts.devAhead + ' commits ahead)' : '';
    return verdict('likely-open', 'push', branch + ' differs from origin/' + branch + ahead);
  }
  return verdict('unknown', 'push', 'no origin/' + branch + ' ref to compare');
}

function parityList(names: string[], facts: RepoFacts): { synced: string[]; off: string[] } {
  const synced: string[] = [], off: string[] = [];
  for (const n of names) {
    const s = facts.skillParity.get(n);
    if (s === 'in-sync') synced.push(n);
    else if (s === 'drift' || s === 'not-deployed') off.push(n + ' (' + s + ')');
  }
  return { synced, off };
}

function checkDeploy(text: string, facts: RepoFacts, whole: string = text): Resolution | null {
  const parity = PARITY.test(text);
  if (!parity && !DEPLOY.test(text)) return null;
  // Local parity says nothing about a published or remote copy.
  const repos = foreignRepos(whole, facts);
  if (repos.length) return verdict('unknown', 'deploy', 'claim names a non-local target: ' + repos.join(', '));
  if (PUBLISH.test(whole)) return verdict('unknown', 'deploy', 'claim is about publishing, not local deployment');
  if (facts.skillParity.size === 0) return verdict('unknown', 'deploy', 'no skill parity facts');
  const named = mentionedSkills(text, facts).filter((n) => facts.skillParity.get(n) !== 'deployed-only');
  if (named.length) {
    const { synced, off } = parityList(named, facts);
    if (off.length) return verdict('likely-open', 'deploy', 'not in sync: ' + off.join(', '));
    if (synced.length === named.length) return verdict('likely-done', 'deploy', 'deployed copies match source: ' + synced.join(', '));
    return verdict('unknown', 'deploy', 'parity unknown for named skills');
  }
  // No skill named: only a whole-library fact can decide.
  const all = [...facts.skillParity.keys()].filter((n) => facts.skillParity.get(n) !== 'deployed-only').sort();
  const { off } = parityList(all, facts);
  if (off.length === 0) return verdict('likely-done', 'deploy', 'every source skill is deployed and in sync (' + all.length + ')');
  if (parity) return verdict('likely-open', 'deploy', 'out of sync: ' + off.slice(0, 8).join(', ') + (off.length > 8 ? ', …' : ''));
  return verdict('unknown', 'deploy', 'claim names no skill; ' + off.length + ' skill(s) out of sync');
}

const EXIST_PRED = String.raw`(?:(?:is|are)\s+)?(?:still\s+)?(?:missing|do(?:es)?(?:n't| not) exist|(?:(?:has|have)(?:n't| not) been|(?:is|are)\s+not|not)\s+(?:yet\s+)?(?:written|created))`;
const CLAUSE_END = String.raw`(?=\s*(?:$|[.;:!?,)\]]|\b(?:and|but|so)\b))`;
const NOUN = String.raw`(?:(?:the|file|skill|directory|dir|folder)\s+)*[\x60'"]?`;

/**
 * Whether the claim is about the target's existence: the target is the
 * subject ('<t> is missing', '<t> does not exist', '<t> not created') or the
 * whole object ('missing: <t>', 'no such file <t>'), each ending its clause.
 * '<t> is missing <content>' and 'missing <content> in <t>' are not.
 */
function existenceTarget(text: string, target: string, isSkill: boolean): boolean {
  const t = isSkill
    ? String.raw`(?<![\w-])${escapeRe(target)}(?![\w-])`
    : String.raw`(?:\.\/)?${escapeRe(stripSlash(target))}\/?`;
  const subject = new RegExp(String.raw`(?:^|[.;:!?,(]\s*|\b(?:and|but|then)\s+)${NOUN}${t}[\x60'"]?\s+${EXIST_PRED}${CLAUSE_END}`, 'i');
  const object = new RegExp(String.raw`\b(?:missing|no such file(?: or directory)?)\s*:?\s*${NOUN}${t}[\x60'"]?${CLAUSE_END}`, 'i');
  return subject.test(text) || object.test(text);
}

function checkMissing(text: string, facts: RepoFacts, _whole: string = text): Resolution | null {
  if (!MISSING.test(text)) return null;
  const paths = extractPaths(text);
  const skills = mentionedSkills(text, facts);
  if (paths.length === 0 && skills.length === 0) return verdict('unknown', 'missing', 'claim names no path or skill');
  const present: string[] = [], absent: string[] = [], unknown: string[] = [];
  let content = false;
  for (const t of paths) {
    if (!existenceTarget(text, t, false)) { content = true; continue; }
    const p = resolvePath(t, facts);
    const v = p === null ? null : pathExists(p, facts);
    (v === true ? present : v === false ? absent : unknown).push(p ?? t);
  }
  for (const s of skills) {
    if (!existenceTarget(text, s, true)) { content = true; continue; }
    const st = facts.skillParity.get(s);
    if (st === 'not-deployed') absent.push(s + ' (not deployed)');
    else if (st === 'in-sync' || st === 'drift') present.push(s + ' (source and deployed copy present)');
    else unknown.push(s);
  }
  if (absent.length) return verdict('likely-open', 'missing', 'still missing: ' + absent.join(', '));
  // Something named is missing content, not existence: a present file does not settle it.
  if (content) return verdict('unknown', 'missing', 'claim is about content, not whether a path exists');
  if (unknown.length) return verdict('unknown', 'missing', 'cannot decide: ' + unknown.join(', '));
  return verdict('likely-done', 'missing', 'present: ' + present.join(', '));
}

const RULES: ReadonlyArray<(text: string, facts: RepoFacts, whole: string) => Resolution | null> = [checkUntracked, checkUncommitted, checkPush, checkDeploy, checkMissing];

// ─── Clause splitting ────────────────────────────────────────────────────────

/** Imperative verbs that start a new verb phrase after ' and ' ('Deploy x and update y'). */
const CLAUSE_VERBS = 'add|update|open|wire|write|create|run|re-?run|fix|push|commit|deploy|redeploy|publish|republish|merge|move|rename|remove|delete|document|refresh|regenerate|rebuild|install|reinstall|ship|verify|close|bump|rewrite|replace|migrate|port|send|sync|register|flip|drop|clean|split|extend|finish|implement|integrate|land|backfill|investigate|decide|confirm|retire|promote|prune|resolve|upload|announce|notify|cut';
/**
 * Clause boundaries: ';', ', then' / ' then ' (with an optional 'and'),
 * ' also ', ' and ' before an imperative verb, and sentence ends. A bare
 * ' and ' between nouns ('alpha-skill and beta-skill') does not split.
 */
const CLAUSE_SPLIT = new RegExp(
  String.raw`\s*;\s*|,?\s+(?:and\s+)?then\s+|,?\s+(?:and\s+)?also\s+|,?\s+and\s+(?=(?:${CLAUSE_VERBS})\b(?![\/.\-\w]))|(?<=[.!?])\s+(?=[A-Z])`,
  'i',
);
/**
 * A condition on the claim ('… once the parser notes land', '… after X
 * merges'). No rule checks conditions, so a conditional clause is an
 * undecided part: a synced branch does not show a deferred push was made.
 */
const CONDITION = /\s+(?:once|after|as soon as|when|whenever|if|unless)\s+/i;

/** Split a claim into clauses; a conditional tail is marked separately. */
export function splitClauses(text: string): { text: string; condition: boolean }[] {
  const out: { text: string; condition: boolean }[] = [];
  for (const raw of text.split(CLAUSE_SPLIT)) {
    const part = raw.replace(/^[\s,]+|[\s,]+$/g, '');
    if (!part) continue;
    const m = CONDITION.exec(part);
    if (m && m.index > 0) {
      out.push({ text: part.slice(0, m.index), condition: false });
      out.push({ text: part.slice(m.index + m[0].length), condition: true });
    } else out.push({ text: part, condition: false });
  }
  return out.length ? out : [{ text, condition: false }];
}

/**
 * Combine verdicts for parts of one claim or for several seeds: any
 * likely-open decides; likely-done only when every part is likely-done (an
 * undecided part may hold a different, still-open claim).
 */
function combine(rs: Resolution[]): Resolution {
  const open = rs.find((r) => r.status === 'likely-open');
  if (open) return open;
  if (rs.every((r) => r.status === 'likely-done')) {
    const checks = [...new Set(rs.map((r) => r.check))].join('+');
    const ev = [...new Set(rs.map((r) => r.evidence))].join('; ');
    return verdict('likely-done', checks, ev);
  }
  const undecided = rs.find((r) => r.status === 'unknown' && r.check !== 'none') ?? rs.find((r) => r.status === 'unknown') as Resolution;
  const partial = rs.some((r) => r.status === 'likely-done') ? ' (other claims look done)' : '';
  return verdict('unknown', undecided.check, undecided.evidence + partial);
}

/** Verdicts of every rule that matches one clause (empty when none does). */
function judgeClause(clause: string, facts: RepoFacts, whole: string): Resolution[] {
  const rs: Resolution[] = [];
  for (const rule of RULES) {
    const r = rule(clause, facts, whole);
    if (r) rs.push(r);
  }
  return rs;
}

/**
 * Verdict for one claim text. A claim can make several claims ('commit X,
 * then push dev'), so it is split into clauses (splitClauses) and each
 * clause is judged by every rule that matches it. A clause no rule matches,
 * or a condition on the claim, is an undecided part: it may hold work that
 * is still open, so the claim is never likely-done on its checkable parts
 * alone. The parts combine as in combine().
 */
export function detectClaimResolution(text: string, facts: RepoFacts): Resolution {
  if (RESOLVED_PHRASE.test(text)) return verdict('unknown', 'none', 'claim states it is resolved');
  const clauses = splitClauses(text);
  const rs: Resolution[] = [];
  let undecided: Resolution | null = null;
  for (const c of clauses) {
    const part = c.condition ? [] : judgeClause(c.text, facts, text);
    if (part.length) rs.push(...part);
    else undecided ??= verdict('unknown', 'none', c.condition ? 'claim has a condition no rule checks' : 'no deterministic check for part of this claim');
  }
  if (rs.length === 0) return verdict('unknown', 'none', 'no deterministic check for this claim');
  return combine(undecided ? [...rs, undecided] : rs);
}

/**
 * Verdict for an idea. Each checked seed is judged on its own text. Any
 * likely-open seed makes the idea likely-open; the idea is likely-done only
 * when every seed is likely-done.
 */
export function detectResolution(idea: IdeaEntry, facts: RepoFacts): Resolution {
  const seeds: IdeaSeed[] = idea.seeds.filter((s) => CHECKED_KINDS.has(s.kind));
  if (seeds.length === 0) return verdict('unknown', 'not-applicable', 'no follow-up seed');
  return combine(seeds.map((s) => detectClaimResolution(s.text, facts)));
}

/**
 * Repo-relative paths an idea's seeds name (extractPaths over every seed's
 * text, de-duplicated, sorted). Used by eval's yield metric to tie a commit to
 * an idea. The seed source (where the idea was harvested) is not included:
 * a commit touching the README that lists a follow-up is not the follow-up.
 */
export function ideaClaimPaths(idea: Pick<IdeaEntry, 'seeds'>): string[] {
  const out = new Set<string>();
  for (const s of idea.seeds ?? []) for (const p of extractPaths(s.text ?? '')) out.add(p);
  return [...out].sort();
}

/**
 * Age of a seed in days from the last commit touching its source file, so
 * ages come from git rather than file mtime. null when the source has no
 * commit (untracked or git-ignored, e.g. .planning); the caller then keeps
 * the mtime-based age. `now` is supplied by the caller (the engine reads no clock).
 */
export function seedAgeFromGit(seedSource: string, facts: Pick<RepoFacts, 'lastCommitMs'>, now: number): number | null {
  const t = facts.lastCommitMs.get(seedSource.replace(/^\.\//, '').replace(/:\d+$/, ''));
  if (t === undefined || !Number.isFinite(t)) return null;
  return Number((Math.max(0, now - t) / 86_400_000).toFixed(1));
}
