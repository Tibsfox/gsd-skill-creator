/**
 * Verifier census of feedback memories (dream phase helper 'verifier-census').
 *
 * A standing rule is only as good as the external check behind it. This
 * module tags every non-withheld feedback memory (frontmatter type feedback,
 * or a file name starting feedback_) with the kind of verifier its body
 * cites, by precedence hook > test > tool > sha > none:
 *
 *   - hook: a .claude/hooks or project-claude/hooks path, a known hook file
 *     name, or the stem of a known hook file (validate-commit);
 *   - test: a *.test.* / *.spec.* path or basename;
 *   - tool: a tools/ or scripts/ script path;
 *   - sha: a 7-40 hex token holding both a digit and a letter, cited as a
 *     commit: a commit cue (commit, sha, fixed in, landed, guarded by, test
 *     added in, ...) earlier in its sentence, a git command before it, or a
 *     git ref form (abc1234^, abc1234~2, abc1234..def5678). A bare hex token
 *     in narrative is not a verifier, and a token in a sentence that marks
 *     its shas as examples (e.g., for example, fake, fabricated) never is;
 *   - none.
 *
 * An explicit frontmatter key verifiedBy (string or list), read from
 * MemoryDoc.declared.verifiedBy (memory-docs.ts parseDeclaredKeys) or passed
 * in through facts.verifiedBy (the gatherer's parseVerifiedBy), and a
 * "verifiedBy:" / "**Verified by:**" line in the body are honoured too.
 * Each citation is checked for existence against the facts the caller
 * gathered (paths, an exists function, shaExists, hook names); a citation
 * with no fact to judge it is 'unknown', never dead. A last check lists rules
 * a live hook already enforces (the trailer rule, Conventional Commits,
 * staging .planning) whose memory never names that hook.
 *
 * Method follows .planning/dream-wiki/notes/experiment-verifier-census.md.
 * Advisory only: pure, no IO, no clock. Withheld memories are skipped and
 * only counted; their ids, names and text never reach output.
 *
 * @module dream/verifier-census
 */

import type { DreamFinding, MemoryDoc } from './types.js';

export type VerifierClass = 'hook' | 'test' | 'tool' | 'sha' | 'none';
export type CitedClass = Exclude<VerifierClass, 'none'>;
export type Liveness = 'live' | 'dead' | 'unknown';

/** Facts gathered by the caller (repo-facts / gather). Every field is optional. */
export interface VerifierFacts {
  /** Repo-relative paths known to exist (tracked plus untracked, not ignored). */
  paths?: ReadonlySet<string>;
  /** Existence check for a repo-relative path; consulted before paths. */
  exists?: (repoRelPath: string) => boolean;
  /** True when the sha resolves to a commit in this clone. */
  shaExists?: (sha: string) => boolean;
  /** Basenames of files in .claude/hooks and project-claude/hooks. */
  hookNames?: ReadonlySet<string>;
  /** Hook basename -> source text, to confirm a hook enforces a rule. */
  hookSources?: ReadonlyMap<string, string>;
  /** Doc id -> values of the frontmatter key verifiedBy. */
  verifiedBy?: ReadonlyMap<string, readonly string[]>;
}

export interface Citation {
  kind: CitedClass;
  /** Path, hook name or sha as cited (normalised). */
  target: string;
  /** From the verifiedBy key rather than the prose. */
  explicit: boolean;
}

export interface CheckedCitation extends Citation {
  liveness: Liveness;
}

export interface VerifierCensusStats extends Record<string, number | string> {
  analysed: number;
  'withheld (not analysed)': number;
  hook: number;
  test: number;
  tool: number;
  sha: number;
  none: number;
  'with live verifier': number;
  'live verifier share': string;
  'live hook or test': number;
  'dead citations': number;
  'unknown citations': number;
  'explicit verifiedBy': number;
  'enforced but unnamed': number;
}

export interface VerifierCensusResult {
  stats: VerifierCensusStats;
  findings: DreamFinding[];
}

// ─── Extraction ──────────────────────────────────────────────────────────────

const PRECEDENCE: readonly CitedClass[] = ['hook', 'test', 'tool', 'sha'];
const FENCE_LANG = /^(\x60\x60\x60|~~~)/;
const HOOK_PATH = /(?:^|[^\w./-])((?:\.claude|project-claude)\/hooks\/[\w.\/-]*[\w])/g;
const SCRIPT_FILE = /(?:^|[^\w./-])([\w-]+\.(?:cjs|mjs|js|sh))(?![\w-])/g;
const TEST_PATH = /(?:^|[^\w./*-])((?:[\w-]+\/)*[\w][\w.-]*\.(?:test|spec)\.(?:ts|tsx|js|mjs|cjs|mts|cts|jsx))(?![\w])/g;
const TOOL_PATH = /(?:^|[^\w./-])(?:\.\/)?((?:tools|scripts)\/(?:[\w.-]+\/)*[\w.-]+\.(?:mjs|cjs|js|ts|sh|py))(?![\w])/g;
const SHA = /(?:^|[^\w#\/.-])([0-9a-f]{7,40})(?![\w-])/gi;
/** Words before a hex token, in its sentence, that cite it as a commit. */
const SHA_CUE = /\b(?:commit(?:s|ted)?|shas?|fix(?:ed|es)?|hotfix|landed|guarded|enforced|shipped|merged|reverted|cherry-?picked|introduced|added|tag(?:ged)?|verified|resolved)\b/i;
/** A git command naming the token. */
const SHA_GIT_CMD = /\bgit\s+(?:show|log|revert|cherry-pick|checkout|switch|rev-parse|reset|diff|bisect|blame|branch)\b[^\n]*$/i;
/** A git ref form right after the token. */
const SHA_REF_AFTER = /^(?:\^|~\d|\.\.\.?[0-9a-f]{7})/i;
/** A sentence that presents its hex tokens as examples or fakes. */
const SHA_EXAMPLE = /\be_g_|\bfor example\b|\bsuch as\b|\bexamples?\b|\bfabricat|\bfake\b|\bbogus\b|\bdummy\b|\bplaceholder|\bhallucinat|\binvented\b|\bmade[- ]up\b/i;
/** How far back in its sentence a commit cue may stand. */
const SHA_CUE_WINDOW = 60;
const VERIFIED_LINE = /^\s*(?:[-*]\s*)?(?:\*\*|__)?verified[ _-]?by(?:\*\*|__)?\s*:(?:\*\*|__)?\s*(.*)$/gim;

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function basename(p: string): string {
  const i = p.lastIndexOf('/');
  return i < 0 ? p : p.slice(i + 1);
}

function unquote(s: string): string {
  const t = s.trim();
  if (t.length >= 2 && ((t[0] === '"' && t.endsWith('"')) || (t[0] === "'" && t.endsWith("'")))) return t.slice(1, -1);
  return t.replace(/^\x60|\x60$/g, '');
}

/** Split an inline value: "a", "[a, b]" or "a, b". */
function splitList(v: string): string[] {
  const t = v.trim().replace(/^\[/, '').replace(/\]$/, '');
  return t.split(',').map(unquote).filter((s) => s.length > 0);
}

/**
 * Values of the frontmatter key verifiedBy (also verified_by / verified-by)
 * from a raw memory file: a string, an inline [a, b] list or a block list.
 * Pure; the gatherer calls it on the raw file text.
 */
export function parseVerifiedBy(raw: string): string[] {
  const text = raw.replace(/^\uFEFF/, '').replace(/^(?:[ \t]*\r?\n)+(?=---\r?\n)/, '');
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!m) return [];
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const k = /^(\s*)verified[_-]?by\s*:\s*(.*)$/i.exec(lines[i]);
    if (!k) continue;
    if (k[2].trim().length > 0) return splitList(k[2]);
    const out: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const item = /^\s*-\s+(.*)$/.exec(lines[j]);
      if (!item) break;
      const v = unquote(item[1]);
      if (v) out.push(v);
    }
    return out;
  }
  return [];
}

/** Body with fenced code blocks removed line for line (examples are not citations). */
function stripFences(body: string): string {
  const out: string[] = [];
  let inFence: string | null = null;
  for (const line of body.split(/\r?\n/)) {
    const f = FENCE_LANG.exec(line.trim());
    if (f) { inFence = inFence === null ? f[1] : inFence === f[1] ? null : inFence; out.push(''); continue; }
    out.push(inFence === null ? line : '');
  }
  return out.join('\n');
}

/**
 * Whether the hex token at text[start, end) is cited as a commit: not in a
 * sentence that marks its tokens as examples, and with a commit cue before it
 * in its sentence, a git command before it on its line, or a ref form after.
 */
function citedAsCommit(text: string, start: number, end: number): boolean {
  const ls = text.lastIndexOf('\n', start - 1) + 1;
  let le = text.indexOf('\n', end);
  if (le < 0) le = text.length;
  // e.g. / i.e. are not sentence ends; keep offsets by replacing in place.
  const line = text.slice(ls, le).replace(/\b([ei])\.([eg])\./gi, '$1_$2_');
  const s = start - ls, e = end - ls;
  const BOUND = /[.!?;]+(?=\s|$)/g;
  let sStart = 0, sEnd = line.length;
  let b: RegExpExecArray | null;
  while ((b = BOUND.exec(line)) !== null) {
    const idx = b.index + b[0].length;
    if (b.index < s) sStart = idx;
    else if (b.index >= e) { sEnd = b.index; break; }
  }
  if (SHA_EXAMPLE.test(line.slice(sStart, sEnd))) return false;
  const before = line.slice(Math.max(sStart, s - SHA_CUE_WINDOW), s);
  if (SHA_CUE.test(before)) return true;
  if (SHA_GIT_CMD.test(line.slice(0, s))) return true;
  return SHA_REF_AFTER.test(line.slice(e));
}

/** Stems of hook file names that are safe to match bare (have an extension and a hyphen). */
function hookStems(hookNames: ReadonlySet<string>): Map<string, string> {
  const out = new Map<string, string>();
  for (const n of hookNames) {
    const m = /^([\w-]+)\.(?:cjs|mjs|js|sh)$/.exec(n);
    if (m && m[1].includes('-') && m[1].length >= 8) out.set(m[1].toLowerCase(), n);
  }
  return out;
}

/** Classify one explicit verifiedBy value. */
function classifyValue(v: string, hookNames: ReadonlySet<string>): Citation | null {
  const t = v.trim().replace(/^\.\//, '');
  if (!t) return null;
  if (/(?:^|\/)(?:\.claude|project-claude)\/hooks\//.test(t) || hookNames.has(basename(t))) return { kind: 'hook', target: t, explicit: true };
  const stem = hookStems(hookNames).get(t.toLowerCase());
  if (stem) return { kind: 'hook', target: stem, explicit: true };
  if (/\.(?:test|spec)\.[a-z]+$/.test(t)) return { kind: 'test', target: t, explicit: true };
  if (/^(?:tools|scripts)\//.test(t)) return { kind: 'tool', target: t, explicit: true };
  if (/^[0-9a-f]{7,40}$/i.test(t) && /\d/.test(t) && /[a-f]/i.test(t)) return { kind: 'sha', target: t.toLowerCase(), explicit: true };
  if (/\//.test(t) && /\.\w+$/.test(t)) return { kind: 'tool', target: t, explicit: true };
  return null;
}

/**
 * Verifier citations in a memory body, plus explicit verifiedBy values.
 * De-duplicated by kind and target, sorted. Fenced code is ignored.
 */
export function extractCitations(body: string, hookNames: ReadonlySet<string> = new Set(), explicit: readonly string[] = []): Citation[] {
  const text = stripFences(body);
  const seen = new Map<string, Citation>();
  const add = (c: Citation) => {
    const key = c.kind + '\0' + c.target;
    const prev = seen.get(key);
    if (!prev || (c.explicit && !prev.explicit)) seen.set(key, c);
  };
  const scan = (re: RegExp, fn: (s: string) => void) => {
    const g = new RegExp(re.source, re.flags);
    let m: RegExpExecArray | null;
    while ((m = g.exec(text)) !== null) fn(m[1]);
  };
  const hookPathBases = new Set<string>();
  scan(HOOK_PATH, (p) => { hookPathBases.add(basename(p)); add({ kind: 'hook', target: p, explicit: false }); });
  scan(SCRIPT_FILE, (n) => { if (hookNames.has(n) && !hookPathBases.has(n)) add({ kind: 'hook', target: n, explicit: false }); });
  for (const [stem, file] of hookStems(hookNames)) {
    const re = new RegExp('(?:^|[^\\w./-])' + stem.replace(/[-]/g, '\\-') + '(?![\\w.-])', 'i');
    if (re.test(text) && !hookPathBases.has(file)) add({ kind: 'hook', target: file, explicit: false });
  }
  scan(TEST_PATH, (p) => add({ kind: 'test', target: p.replace(/^\.\//, ''), explicit: false }));
  scan(TOOL_PATH, (p) => { if (!/\.(?:test|spec)\./.test(p)) add({ kind: 'tool', target: p, explicit: false }); });
  {
    const g = new RegExp(SHA.source, SHA.flags);
    let m: RegExpExecArray | null;
    while ((m = g.exec(text)) !== null) {
      const h = m[1];
      if (!/\d/.test(h) || !/[a-f]/i.test(h)) continue;
      const at = m.index + m[0].length - h.length;
      if (citedAsCommit(text, at, at + h.length)) add({ kind: 'sha', target: h.toLowerCase(), explicit: false });
    }
  }
  const lineValues: string[] = [];
  {
    const g = new RegExp(VERIFIED_LINE.source, VERIFIED_LINE.flags);
    let m: RegExpExecArray | null;
    while ((m = g.exec(text)) !== null) lineValues.push(...splitList(m[1]));
  }
  for (const v of [...explicit, ...lineValues]) {
    const c = classifyValue(v, hookNames);
    if (c) add(c);
  }
  // A hook-file name matched as a hook is not also a tool.
  return [...seen.values()].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.target, b.target));
}

// ─── Liveness ────────────────────────────────────────────────────────────────

/**
 * Whether a repo-relative path exists: true when either fact says so, or when
 * a known path ends with "/" + p (a citation that drops a leading directory,
 * e.g. analyzer/x.test.ts for src/intelligence/analyzer/x.test.ts); null when
 * no fact is available.
 */
function pathKnown(p: string, facts: VerifierFacts): boolean | null {
  if (!facts.exists && !facts.paths) return null;
  if (facts.exists?.(p) || facts.paths?.has(p)) return true;
  if (facts.paths) {
    const tail = '/' + p;
    for (const q of facts.paths) if (q.endsWith(tail)) return true;
  }
  return false;
}

/** Liveness of one citation against the facts; 'unknown' when no fact can judge it. */
export function checkCitation(c: Citation, facts: VerifierFacts, basenames?: ReadonlyMap<string, number>): Liveness {
  const yes = (b: boolean | null): Liveness => (b === null ? 'unknown' : b ? 'live' : 'dead');
  switch (c.kind) {
    case 'hook': {
      const base = basename(c.target);
      if (facts.hookNames?.has(base)) return 'live';
      if (c.target.includes('/')) {
        const direct = pathKnown(c.target, facts);
        if (direct) return 'live';
        if (facts.hookNames) return 'dead';
        return yes(direct);
      }
      return facts.hookNames ? 'dead' : 'unknown';
    }
    case 'test':
    case 'tool': {
      if (c.target.includes('/')) return yes(pathKnown(c.target, facts));
      // Bare basename: live when some known path has that basename.
      if (basenames) return (basenames.get(c.target) ?? 0) > 0 ? 'live' : 'dead';
      return 'unknown';
    }
    case 'sha':
      return facts.shaExists ? (facts.shaExists(c.target) ? 'live' : 'dead') : 'unknown';
  }
}

// ─── Enforced-but-unnamed ────────────────────────────────────────────────────

/** Rules a known hook enforces (from the census note). CHOSEN: the three it confirmed. */
export const HOOK_RULES: ReadonlyArray<{ rule: string; hook: string; ruleRe: RegExp; confirmRe: RegExp }> = [
  { rule: 'no Co-Authored-By Claude trailers', hook: 'validate-commit.cjs', ruleRe: /co-authored-by|co-?author(?:ed)?[- ]by[- ]claude|claude (?:co-?author|attribution|trailer)|attribution trailer/i, confirmRe: /co-authored-by/i },
  { rule: 'Conventional Commits subjects', hook: 'validate-commit.cjs', ruleRe: /conventional[- ]commits?/i, confirmRe: /conventional|\bfeat\b/i },
  { rule: 'never stage .planning files', hook: 'git-add-blocker.js', ruleRe: /(?:\bgit (?:add|stage|commit|push)|\bstaged? (?:for commit|in git)|\b(?:never|don'?t|do not) stage|\bcommit(?:s|ted|ting)?)\b[^\n]{0,60}\.planning\b|\.planning\b[^\n]{0,60}(?:\bgit (?:add|stage|commit|push)|\bstaged? (?:for commit|in git)|\bcommit(?:s|ted|ting)?\b)/i, confirmRe: /\.planning/ },
];

function hookLive(hook: string, facts: VerifierFacts): boolean {
  if (facts.hookNames?.has(hook)) return true;
  for (const dir of ['.claude/hooks/', 'project-claude/hooks/']) if (pathKnown(dir + hook, facts)) return true;
  return false;
}

function hookConfirms(hook: string, confirmRe: RegExp, facts: VerifierFacts): boolean {
  const src = facts.hookSources?.get(hook);
  return src === undefined ? !facts.hookSources : confirmRe.test(src);
}

// ─── Census ──────────────────────────────────────────────────────────────────

/** CHOSEN: dead-verifier findings listed one by one before the rest is summarised. */
const MAX_DEAD = 25;
/** From the brief: rules listed in the enforced-but-unnamed finding. */
const MAX_UNNAMED = 10;

function isFeedback(d: MemoryDoc): boolean {
  return d.type === 'feedback' || d.id.startsWith('feedback_');
}

/** Base name of a memory id or index link target, lower-cased and without .md (a link may say sub/x.md). */
function baseKey(id: string): string {
  return basename(id).replace(/\.md$/i, '').toLowerCase();
}

function isWithheld(d: MemoryDoc, withheldBase: ReadonlySet<string>): boolean {
  return d.withheld || withheldBase.has(baseKey(d.id));
}

function pct(n: number, d: number): string {
  return d === 0 ? '0%' : Math.round((100 * n) / d) + '%';
}

/**
 * The verifier census. Returns per-class counts, the live-verifier share,
 * one finding per dead cited verifier, and a review finding listing up to
 * ten rules a live hook enforces whose memory does not name the hook. Pure.
 */
export function verifierCensus(docs: readonly MemoryDoc[], facts: VerifierFacts, withheldIds: ReadonlySet<string>): VerifierCensusResult {
  const hookNames = facts.hookNames ?? new Set<string>();
  const feedback = docs.filter((d) => d.id !== 'MEMORY.md' && isFeedback(d));
  // Ids are matched by base name, so a memory withheld through memory/x.md is withheld as x.md.
  const withheldBase = new Set([...withheldIds].map(baseKey));
  const withheldCount = feedback.filter((d) => isWithheld(d, withheldBase)).length;
  const visible = feedback.filter((d) => !isWithheld(d, withheldBase)).sort((a, b) => cmp(a.id, b.id));

  // Keys a withheld memory could be cited by: never let them through as targets.
  const hidden = new Set<string>();
  for (const id of withheldIds) { hidden.add(id.toLowerCase()); hidden.add(id.replace(/\.md$/, '').toLowerCase()); hidden.add(baseKey(id)); }
  for (const d of docs) if (isWithheld(d, withheldBase)) { hidden.add(d.id.toLowerCase()); hidden.add(d.id.replace(/\.md$/, '').toLowerCase()); hidden.add(d.name.toLowerCase()); }
  const leaks = (t: string) => {
    const low = t.toLowerCase();
    for (const h of hidden) if (h.length >= 4 && low.includes(h)) return true;
    return false;
  };

  let basenames: Map<string, number> | undefined;
  if (facts.paths) {
    basenames = new Map();
    for (const p of facts.paths) { const b = basename(p); basenames.set(b, (basenames.get(b) ?? 0) + 1); }
  }

  const counts: Record<VerifierClass, number> = { hook: 0, test: 0, tool: 0, sha: 0, none: 0 };
  let withLive = 0, liveHookOrTest = 0, unknown = 0, explicitDocs = 0;
  const dead: Array<{ doc: string; c: CheckedCitation }> = [];
  const rows: Array<{ id: string; cls: VerifierClass; cites: CheckedCitation[] }> = [];

  for (const d of visible) {
    // Declared verifiedBy (MemoryDoc.declared, parsed with the doc) first, then
    // the gatherer's parseVerifiedBy values; both pass the leaks() filter below.
    const explicit = [...new Set([...(d.declared?.verifiedBy ? splitList(d.declared.verifiedBy) : []), ...(facts.verifiedBy?.get(d.id) ?? [])])];
    const cites: CheckedCitation[] = extractCitations(d.body, hookNames, explicit)
      .filter((c) => !leaks(c.target))
      .map((c) => ({ ...c, liveness: checkCitation(c, facts, basenames) }));
    if (cites.some((c) => c.explicit)) explicitDocs++;
    const cls: VerifierClass = PRECEDENCE.find((k) => cites.some((c) => c.kind === k)) ?? 'none';
    counts[cls]++;
    if (cites.some((c) => c.liveness === 'live')) withLive++;
    if (cites.some((c) => c.liveness === 'live' && (c.kind === 'hook' || c.kind === 'test'))) liveHookOrTest++;
    for (const c of cites) {
      if (c.liveness === 'dead') dead.push({ doc: d.id, c });
      else if (c.liveness === 'unknown') unknown++;
    }
    rows.push({ id: d.id, cls, cites });
  }

  // Rules a live hook enforces whose memory does not name the hook.
  const unnamed: Array<{ id: string; rule: string; hook: string }> = [];
  for (const r of rows) {
    const d = visible.find((x) => x.id === r.id)!;
    const text = d.description + '\n' + stripFences(d.body);
    for (const h of HOOK_RULES) {
      if (!h.ruleRe.test(text)) continue;
      if (!hookLive(h.hook, facts) || !hookConfirms(h.hook, h.confirmRe, facts)) continue;
      const stem = h.hook.replace(/\.\w+$/, '').toLowerCase();
      const named = text.toLowerCase().includes(stem) || r.cites.some((c) => c.kind === 'hook' && basename(c.target) === h.hook);
      if (!named) { unnamed.push({ id: r.id, rule: h.rule, hook: h.hook }); break; }
    }
  }

  const n = visible.length;
  const findings: DreamFinding[] = [];
  const nextId = () => 'verifier-' + findings.length;

  const table = (['hook', 'test', 'tool', 'sha', 'none'] as const)
    .map((k) => k + ' ' + counts[k] + ' (' + pct(counts[k], n) + ')').join('; ');
  findings.push({
    id: nextId(), severity: 'info',
    title: 'Verifier census: ' + withLive + ' of ' + n + ' feedback memories cite a live verifier (' + pct(withLive, n) + ')',
    detail: 'Primary class by precedence hook > test > tool > sha > none: ' + table + '. ' +
      'Live hook or test (mechanically asserting): ' + liveHookOrTest + ' (' + pct(liveHookOrTest, n) + '). ' +
      'Citations dead: ' + dead.length + ', not judgeable: ' + unknown + '. ' +
      withheldCount + ' withheld feedback memories were not analysed. ' +
      (n > 0 && liveHookOrTest * 3 < n
        ? 'Under a third have a hook or test, so most standing rules can be checked only by a person: the lesson-admission pending path is the normal case.'
        : 'At least a third have a hook or test behind them.') +
      ' Presence is not assertion: an existing file is not shown to check the rule.',
    memoryIds: [], evidence: [],
    action: 'Add a verifiedBy frontmatter key naming the hook, test or tool that checks each rule; queue rules with none for human verification.',
  });

  for (const { doc, c } of dead.slice(0, MAX_DEAD)) {
    // A long unresolved hex token may be a key or hash rather than a commit: show a 7-char prefix only.
    const shown = c.kind === 'sha' ? c.target.slice(0, 7) + (c.target.length > 7 ? '...' : '') : c.target;
    findings.push({
      id: nextId(), severity: 'review',
      title: 'Cited ' + c.kind + ' verifier not found: ' + shown,
      detail: 'The memory cites ' + (c.explicit ? '(verifiedBy) ' : '') + 'a ' + c.kind + ' verifier that does not resolve in this clone' +
        (c.kind === 'sha' ? '. A sha can live in another repository or on a deleted branch, so this means "not here", not "stale"' : '') + '.',
      memoryIds: [doc], evidence: [doc + ' cites ' + shown],
      action: 'Repoint the citation to the verifier that replaced it, or mark the rule as unverified.',
    });
  }
  if (dead.length > MAX_DEAD) {
    const rest = dead.slice(MAX_DEAD);
    findings.push({
      id: nextId(), severity: 'review',
      title: rest.length + ' more dead verifier citations',
      detail: 'Not listed one by one; same check as above.',
      memoryIds: [...new Set(rest.map((x) => x.doc))], evidence: [],
      action: 'Repoint or mark unverified when next touched.',
    });
  }

  if (unnamed.length > 0) {
    const listed = unnamed.slice(0, MAX_UNNAMED);
    findings.push({
      id: nextId(), severity: 'review',
      title: unnamed.length + ' rule' + (unnamed.length === 1 ? '' : 's') + ' already enforced by a hook that the memory does not name',
      detail: 'Each rule below is enforced by a live hook, but its memory never names it, so the rule reads as unverified: ' +
        listed.map((u) => u.id + ' (' + u.rule + ' -> ' + u.hook + ')').join('; ') +
        (unnamed.length > MAX_UNNAMED ? '; and ' + (unnamed.length - MAX_UNNAMED) + ' more' : '') + '.',
      memoryIds: listed.map((u) => u.id),
      evidence: listed.map((u) => u.hook),
      action: 'Add verifiedBy: <hook> to each memory; this moves it up the verifier ladder without a new test.',
    });
  }

  const stats: VerifierCensusStats = {
    analysed: n,
    'withheld (not analysed)': withheldCount,
    hook: counts.hook, test: counts.test, tool: counts.tool, sha: counts.sha, none: counts.none,
    'with live verifier': withLive,
    'live verifier share': pct(withLive, n),
    'live hook or test': liveHookOrTest,
    'dead citations': dead.length,
    'unknown citations': unknown,
    'explicit verifiedBy': explicitDocs,
    'enforced but unnamed': unnamed.length,
  };
  return { stats, findings };
}
