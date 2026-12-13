/**
 * Static dream wiki renderer. Pure: takes every persisted session record and
 * returns a map of relative path to file content. The output is plain HTML
 * and CSS with relative links, no network and no CDN, so it browses from
 * file:// as well as from any static server.
 *
 * Privacy: pages carry a memory's name, description, type, age and the
 * dream's findings, never its body. Withheld memories never get a page.
 *
 * @module dream/wiki
 */

import { DREAM_PAPERS, paperById } from './citations.js';
import type { DreamFinding, DreamPhase, DreamSessionRecord, MemoryNote } from './types.js';
import { isStubRecord } from './types.js';
import { applyDecisions, type IdeaDecisions, type IdeaEntry, type IdeaSeed } from './ideation.js';
import { filterWithheldLines, scrubDecisionsWithheld, scrubDreamRecord, withheldMatcher, withheldNamesIn } from './privacy.js';
import { scrubHomePaths } from './session.js';
import { isUnwired, type AreaStat, type ProjectSurvey } from './survey.js';
import { STUDIO_PIECES, creativePrompts, pieceBody, rewriteCreativeLinks } from './studio.js';
import { renderExtraViews } from './views.js';
import { renderLineagePage } from './lineage.js';
import { renderSearchFiles } from './search.js';
import { carryVerdicts, scrubVerdictNotes, unjudgedFindings, type CarriedVerdict, type FindingVerdicts } from './verdicts.js';

/**
 * Re-apply the withheld filter at render time, so a pattern added later also
 * cleans records written by earlier dreams. Thin wrapper over the one scrub
 * (privacy.ts scrubDreamRecord); kept for existing imports.
 */
export function scrubRecord(r: DreamSessionRecord): DreamSessionRecord {
  return scrubDreamRecord(r);
}

/**
 * scrubRecord with the current withheld set (withheldIdsOf: ids plus the names,
 * index titles and index lines attached to it). Wrapper over scrubDreamRecord.
 */
export function scrubRecordWithheld(r: DreamSessionRecord, withheldIds?: ReadonlySet<string>): DreamSessionRecord {
  return scrubDreamRecord(r, withheldIds);
}

/**
 * Operator decisions with any withheld note removed (pattern, or naming a
 * withheld id, slug or name); the status still applies. Wrapper over
 * scrubDecisionsWithheld.
 */
export function scrubDecisions(d: IdeaDecisions | undefined, withheldIds?: ReadonlySet<string>, names: Iterable<string> = []): IdeaDecisions | undefined {
  return scrubDecisionsWithheld(d, withheldIds, names);
}

/** A hand-written wiki note (markdown), from <wiki>/notes. */
export interface WikiNote {
  slug: string;
  markdown: string;
  mtimeMs?: number;
  /** Written by the dream engine (e.g. the brainstorm), not by hand; rebuilt or removed on every render. */
  generated?: boolean;
}

/** Render options. */
export interface WikiOptions {
  notes?: readonly WikiNote[];
  /** Path from the wiki root to the repo root; enables links to evidence files. */
  repoRel?: string;
  /** Operator idea decisions, overlaid at render time. */
  decisions?: IdeaDecisions;
  /** Hand-written creative pieces (<wiki>/creative/*.md) for the studio. */
  creative?: readonly WikiNote[];
  /**
   * Memory ids withheld now for reasons a stored record cannot show (MEMORY.md
   * index flags); every record is scrubbed of them before rendering.
   */
  withheldIds?: ReadonlySet<string>;
  /** Rendered eval page (needs the current memory store); a placeholder is written when absent. */
  evalHtml?: string;
  /**
   * Reviewer verdicts on findings (findings-decisions.json, verdicts.ts). Shown
   * as a badge beside each finding they match; a verdict never hides, reorders
   * or re-colours a finding. Absent or empty renders exactly as without it.
   */
  verdicts?: FindingVerdicts;
  /**
   * Render time, epoch ms: decides whether a verdict has expired. The renderer
   * reads no clock, so without it the newest record's pass time is used.
   */
  now?: number;
}

/** Escape text for HTML element and attribute content. */
export function esc(s: unknown): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** File-name-safe slug of a memory id. */
export function memorySlug(id: string): string {
  return id.replace(/\.md$/, '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[.-]+/, '') || 'memory';
}

/** File-name-safe slug of a dream id. */
export function sessionSlug(dreamId: string): string {
  return dreamId.replace(/[^A-Za-z0-9._-]+/g, '-');
}

function iso(ms: number): string {
  return Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString().replace('.000Z', 'Z') : 'never';
}

const CSS = `:root{--bg:#0f1220;--panel:#171b2e;--ink:#e6e8f2;--dim:#9aa1bd;--line:#2a3050;--acc:#8fb4ff;--rev:#e6c36a;--att:#ff8a7a;--info:#7fd1b9}
@media (prefers-color-scheme: light){:root{--bg:#f6f7fb;--panel:#fff;--ink:#1b1f33;--dim:#5b627e;--line:#dde1ee;--acc:#2f5fd0;--rev:#9a6b00;--att:#b4352a;--info:#1f7a63}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif}
a{color:var(--acc);text-decoration:none}a:hover{text-decoration:underline}
header{border-bottom:1px solid var(--line);padding:14px 24px;display:flex;gap:20px;align-items:baseline;flex-wrap:wrap}
header .brand{font-weight:700;font-size:18px}header nav a{margin-right:16px}
main{max-width:1100px;margin:0 auto;padding:24px}
h1{font-size:26px;margin:4px 0 8px}h2{font-size:20px;margin:28px 0 8px;border-bottom:1px solid var(--line);padding-bottom:4px}h3{font-size:16px;margin:16px 0 6px}
.dim{color:var(--dim)}.small{font-size:13px}
.tiles{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}.tile{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 12px;min-width:110px}
.tile b{display:block;font-size:20px}.tile span{color:var(--dim);font-size:12px}
.card{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--info);border-radius:8px;padding:10px 14px;margin:10px 0}
.card.review{border-left-color:var(--rev)}.card.attention{border-left-color:var(--att)}
.badge{display:inline-block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;padding:1px 7px;border-radius:10px;border:1px solid var(--line);color:var(--dim);margin-right:6px}
.badge.review{color:var(--rev);border-color:var(--rev)}.badge.attention{color:var(--att);border-color:var(--att)}.badge.info{color:var(--info);border-color:var(--info)}
.badge.verdict{text-transform:none;letter-spacing:0;color:var(--acc);border-color:var(--acc);margin:0 0 0 6px}.badge.verdict.reopened,.badge.verdict.delta,.badge.verdict.expired{border-style:dashed}
.stage{color:var(--acc);font-size:12px;text-transform:uppercase;letter-spacing:.06em}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}th{color:var(--dim);font-weight:600}
.chips a,.chips span{display:inline-block;background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:0 6px;margin:2px 4px 2px 0;font-size:12.5px}
details summary{cursor:pointer;color:var(--dim)}
input[type=search]{width:100%;max-width:420px;padding:7px 10px;border-radius:6px;border:1px solid var(--line);background:var(--panel);color:var(--ink);margin:8px 0}
footer{color:var(--dim);font-size:12px;text-align:center;padding:30px}
.art canvas{display:block;width:100%;height:460px;border-radius:10px;border:1px solid var(--line)}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.piece{display:flex;flex-direction:column;gap:6px}
button{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:5px 14px;cursor:pointer}
`;

const FILTER_JS = `(function(){var q=document.getElementById('q');if(!q)return;q.addEventListener('input',function(){var v=q.value.toLowerCase();document.querySelectorAll('[data-k]').forEach(function(r){r.style.display=r.getAttribute('data-k').indexOf(v)>=0?'':'none';});});})();`;

/**
 * The wiki's one nav, in render order; hrefs are relative to the wiki root.
 * A function (not a constant) so modules that import wiki.ts circularly
 * (views, lineage, search, eval) can call it safely.
 */
export function wikiNav(): Array<readonly [string, string]> {
  return [
    ['index.html', 'Home'], ['report.html', 'Report'], ['ideas.html', 'Ideas'], ['lineage.html', 'Lineage'], ['project.html', 'Project'],
    ['studio.html', 'Studio'], ['sessions/index.html', 'Sessions'], ['memories/index.html', 'Memories'], ['graph.html', 'Graph'],
    ['timeline.html', 'Timeline'], ['journal.html', 'Journal'], ['eval.html', 'Eval'], ['papers.html', 'Papers'],
    ['notes/index.html', 'Notes'], ['search.html', 'Search'], ['about.html', 'How dreaming works'],
  ];
}

/**
 * The shared page shell: head, header nav (wikiNav), main, footer. `depth`
 * is the page's directory depth below the wiki root; `head` is extra markup
 * for <head> (page styles), `tail` extra markup before </body> (scripts).
 */
export function wikiPage(title: string, depth: number, body: string, extra: { head?: string; tail?: string } = {}): string {
  const up = depth === 0 ? '' : '../'.repeat(depth);
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(title) + ' · Dream Wiki</title><link rel="stylesheet" href="' + up + 'style.css">' + (extra.head ?? '') + '</head><body>' +
    '<header><span class="brand">Dream Wiki</span><nav>' + wikiNav().map(([href, text]) => '<a href="' + up + href + '">' + esc(text) + '</a>').join('') +
    '</nav></header><main>' + body + '</main><footer>Generated by skill-creator dream. Advisory only: the dream never edits memory.</footer>' +
    (extra.tail ?? '') + '</body></html>\n';
}

function page(title: string, depth: number, body: string, script = false): string {
  return wikiPage(title, depth, body, script ? { tail: '<script>' + FILTER_JS + '</script>' } : {});
}

function numberWord(n: number): string {
  const w = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  return w[n] ?? String(n);
}

function tiles(stats: Record<string, number | string>): string {
  return '<div class="tiles">' + Object.entries(stats).map(([k, v]) =>
    '<div class="tile"><b>' + esc(v) + '</b><span>' + esc(k) + '</span></div>').join('') + '</div>';
}

function paperLink(arxiv: string, up: string): string {
  return '<a href="' + up + 'papers.html#p-' + esc(arxiv) + '">arXiv ' + esc(arxiv) + '</a>';
}

function memLink(id: string, known: ReadonlyMap<string, MemoryNote>, up: string): string {
  const n = known.get(id);
  if (!n) return '<span>' + esc(id) + '</span>';
  return '<a href="' + up + 'memories/' + esc(memorySlug(id)) + '.html" title="' + esc(n.description) + '">' + esc(n.name) + '</a>';
}

function findingAnchor(f: DreamFinding): string {
  return 'f-' + f.id.replace(/[^A-Za-z0-9_-]/g, '_');
}

/**
 * A finding that touches more than this many memories is store-wide (e.g.
 * "282 memories are not in the index"): memory pages link to it on its
 * session page instead of repeating its card and every chip.
 */
export const STORE_WIDE_FINDING_MIN = 25;

/** Rows of earlier-dream findings listed on one memory page (newest first). */
export const MEMORY_HISTORY_MAX_ROWS = 40;

/** True for a finding rendered as a link on memory pages (see STORE_WIDE_FINDING_MIN). */
export function isStoreWideFinding(f: Pick<DreamFinding, 'memoryIds'>): boolean {
  return f.memoryIds.length > STORE_WIDE_FINDING_MIN;
}

/** Looks up the stored verdict for one finding of one dream (matched against that dream's own findings and memories). */
export type VerdictLookup = (dreamId: string, findingId: string) => CarriedVerdict | undefined;

/**
 * A stored verdict as badge text: "judged <verdict> <YYYY-MM-DD>", with what
 * happened since when it no longer stands. The date is re-formatted from the
 * parsed time, so no raw ledger text reaches the page through it.
 */
export function verdictText(c: Pick<CarriedVerdict, 'verdict' | 'judgedAt' | 'state' | 'delta' | 'bulkEdit'>): string {
  const t = Date.parse(c.judgedAt);
  const base = 'judged ' + c.verdict + ' ' + (Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : 'on an unknown date');
  const bulk = c.bulkEdit ? ' (last edited in a bulk pass)' : '';
  if (c.state === 'delta') {
    const d = c.delta;
    return base + (d ? ', ' + d.delta + ' of ' + d.of + ' ' + d.unit + 's new or edited since' + bulk + ': review ' + (d.unit === 'member' ? 'those' : 'the group again') : ', members changed since' + bulk + ': review again');
  }
  return c.state === 'reopened' ? base + ', evidence changed since' + bulk + ': review again' : c.state === 'expired' ? base + ', verdict expired' : base;
}

/** The reviewer's note as one line of plain text (free text: every caller escapes it). */
function verdictNote(c: CarriedVerdict): string {
  return c.note ? scrubHomePaths(c.note).replace(/\s+/g, ' ').trim() : '';
}

/**
 * The verdict badge that follows a finding's title; empty when the finding
 * has no stored verdict. It has its own class and never takes a severity
 * class, so the finding keeps its colour. The note is the badge's tooltip.
 */
export function verdictBadge(c: CarriedVerdict | undefined): string {
  if (!c) return '';
  const note = verdictNote(c);
  return ' <span class="badge verdict ' + esc(c.state) + '"' + (note ? ' title="' + esc(note) + '"' : '') + '>' + esc(verdictText(c)) + '</span>';
}

function findingCard(f: DreamFinding, known: ReadonlyMap<string, MemoryNote>, up: string, verdict?: CarriedVerdict): string {
  const mems = f.memoryIds.length === 0 ? '' :
    (f.memoryIds.length > 12
      ? '<details><summary>' + f.memoryIds.length + ' memories</summary><div class="chips">' + f.memoryIds.map((id) => memLink(id, known, up)).join('') + '</div></details>'
      : '<div class="chips">' + f.memoryIds.map((id) => memLink(id, known, up)).join('') + '</div>');
  const ev = f.evidence.length === 0 ? '' : '<div class="small dim">Evidence: ' + f.evidence.map(esc).join(' · ') + '</div>';
  // The verdict is added after the title and after the last line: the card's class, order and content stay as they are.
  const note = verdict ? verdictNote(verdict) : '';
  return '<div class="card ' + f.severity + '" id="' + esc(findingAnchor(f)) + '"><span class="badge ' + f.severity + '">' + f.severity + '</span><b>' + esc(f.title) + '</b>' + verdictBadge(verdict) +
    '<div>' + esc(f.detail) + '</div>' + mems + ev + '<div class="small"><b>Next:</b> ' + esc(f.action) + '</div>' +
    (note ? '<div class="small dim verdict-note">Reviewer note: ' + esc(note) + '</div>' : '') + '</div>';
}

function phaseSection(ph: DreamPhase, known: ReadonlyMap<string, MemoryNote>, up: string, verdictOf: (findingId: string) => CarriedVerdict | undefined = () => undefined): string {
  const order = { attention: 0, review: 1, info: 2 } as const;
  const fs = [...ph.findings].sort((a, b) => order[a.severity] - order[b.severity]);
  return '<h2 id="' + esc(ph.id) + '"><span class="stage">' + esc(ph.stage) + '</span><br>' + esc(ph.title) + '</h2>' +
    '<p>' + esc(ph.summary) + '</p>' + tiles(ph.stats) +
    '<div class="small dim">Ideas from: ' + ph.papers.map((p) => paperLink(p.arxiv, up) + ' (' + esc(p.use) + ')').join('; ') + '</div>' +
    (fs.length === 0 ? '<p class="dim">No findings.</p>' : fs.map((f) => findingCard(f, known, up, verdictOf(f.id))).join(''));
}

/**
 * Up to three distinct finding titles for a phase row on the home page,
 * attention and review first; a title repeated across findings shows once
 * with its count. A phase with only info findings shows those, marked info,
 * so a non-zero count never sits next to an empty cell.
 */
function phaseHighlights(p: DreamPhase): string {
  const pick = p.findings.filter((f) => f.severity !== 'info');
  const pool = pick.length ? pick : p.findings;
  const counts = new Map<string, number>();
  for (const f of pool) counts.set(f.title, (counts.get(f.title) ?? 0) + 1);
  const items = [...counts.entries()].slice(0, 3).map(([t, n]) => esc(t) + (n > 1 ? ' <span class="dim">×' + n + '</span>' : ''));
  if (items.length === 0) return '<span class="dim">nothing to report</span>';
  return (pick.length ? '' : '<span class="dim">info only: </span>') + items.join('<br>');
}

function findingCount(r: DreamSessionRecord, sev?: string): number {
  return r.phases.reduce((s, p) => s + p.findings.filter((f) => !sev || f.severity === sev).length, 0);
}

/** One stage on the How dreaming works page. phase is the DreamPhase id it describes (null for the gate). */
export interface AboutStage {
  phase: string | null;
  title: string;
  text: string;
  /** When the phase runs only under a condition. */
  when?: string;
  papers: readonly string[];
  /** Dream-wiki notes (notes/experiment-*.md) the phase rests on, shown as evidence. */
  evidence?: readonly string[];
}

/**
 * The gate and every phase runDreamSession can emit, in emission order, with
 * the papers each phase cites. A test keeps this in step with session.ts.
 */
export const ABOUT_STAGES: readonly AboutStage[] = Object.freeze([
  { phase: null, title: 'Gate', text: 'Dream every 10 sessions, or early when recent sessions show a failure spike. The command also dreams on demand and records whether the gate was due.', papers: ['2610.25561'] },
  { phase: 'index-audit', title: 'Hypnagogia: index and store audit', text: 'Every always-loaded pointer must resolve, and an unreachable memory is reported, not silently ignored.', papers: ['2609.05510', '2607.26637'] },
  { phase: 'authority', title: 'Hypnagogia: origin and authority audit', text: 'Flags memories whose recorded approvals lost their source, kind or scope, hard rules with no reason, and feedback or project memories with no Why or How to apply. The check is lexical, so every flag is a prompt to recover the source, not a verdict.', papers: ['2608.01679', '2610.20927', '2605.28009'] },
  { phase: 'index-drift', title: 'Hypnagogia: index locator drift', text: 'The shas, tag claims and paths that always-loaded index lines state are checked against git and against the topic files the line links: a dead or off-dev commit, a tag on the wrong commit, a missing path, or a version or sha the topic no longer carries. Withheld lines never reach git or a stat.', when: 'Runs only when the repository facts and the raw index are gathered.', papers: ['2609.05510'], evidence: ['notes/experiment-index-drift.md'] },
  { phase: 'verifier-census', title: 'Hypnagogia: verifier census', text: 'Each feedback memory is classed by the verifier it cites (hook, test, tool, commit or none), and every cited verifier is checked to still exist. Rules a live hook enforces without any memory naming the hook are listed. The match is lexical, so the census is advisory.', when: 'Runs only when verifier facts are gathered from the repository.', papers: [], evidence: ['notes/experiment-verifier-census.md'] },
  { phase: 'replay', title: 'NREM: replay and consolidation', text: 'The region written since the last dream is replayed. Failure memories that cluster become one pending rule; records predictable from their neighbours become merge candidates. A merge is refused when its text would drop or change a number, date, path, version, identifier or negation of a source, and the whole plan is refused when a name-term probe would stop being answerable. Both checks judge presence, not meaning. A null-store control counts the probes that can detect the loss of their own memory; for the rest, a clean probe result says little.', papers: ['2605.20616', '2610.25561', '2508.03341', '2611.07631', '2603.18718', '2608.11775', '2608.20664', '2611.39784'] },
  { phase: 'echo', title: 'NREM: echo scan', text: 'Near-duplicates form provenance families, so one claim does not crowd recall; a merge is proposed only under keep-every-fact.', papers: ['2610.17763', '2607.26637'] },
  { phase: 'provenance', title: 'NREM: provenance from tool traces', text: 'Recovers candidate derives-from edges from the session tool traces (a memory written shortly after other memories were read in the same session) and scores them against the explicit [[links]]. Advisory: the candidates are suggestions.', when: 'Runs only when tool traces exist.', papers: ['2612.03740', '2611.02912'] },
  { phase: 'perishability', title: 'Synaptic homeostasis: perishability', text: 'Each memory decays by the perishability of its kind; decayed memories are re-verified, never deleted. The decayed ones are split by structural load: linked from three or more memories (re-verify first, others rest on them), or linked from none (the cheap ones to mark superseded). A decayed memory that a later one already declares superseded needs no re-verification and is listed apart, as info.', papers: ['2608.04746', '2605.06527', '2604.12034', '2609.32049'] },
  { phase: 'rem', title: 'REM: recombination', text: 'Memories from different domains that share rare terms are proposed as bridges and compared against shuffled partners. No noise is injected.', papers: ['2607.16256', '2611.21648'] },
  { phase: 'session-replay', title: 'REM: session replay', text: 'Corrections and gaps from the session streams are clustered; a recurring theme no memory covers is a lesson candidate that must pass lesson-admission-gate.', papers: ['2610.24453', '2608.05784', '2611.14326', '2606.24428'] },
  { phase: 'thresholds', title: 'NREM: threshold sensitivity', text: 'The echo and cluster thresholds are chosen values. Echo pairs and families are counted one step either side of the echo threshold, and rule candidates one step either side of the cluster threshold; a default where one step changes a count by more than 30% is flagged as a cliff.', papers: [], evidence: ['notes/experiment-threshold-sweep.md'] },
  { phase: 'ledger', title: 'REM: four-column ledger', text: 'Per session: memory stored (files written), delivered (memory files read), management work (memory tool calls), task work (all tool calls) and outcome, with automatic hygiene labels and parallel-burst wins excluded from the outcome. The four levels come from a study of working memory inside one coding trajectory and are borrowed here as a reporting frame for memory files across sessions. A Read call is one delivery channel of four: the always-loaded index, the cue hook and script tools are reported beside it, as unobserved where nothing logs them.', when: 'Runs only when session signals or tool traces exist.', papers: ['2608.31057'] },
  { phase: 'index-promotion', title: 'Synaptic homeostasis: index promotion and fade', text: 'Unindexed memories are almost never opened, so a memory several sessions opened without an index line is proposed for indexing, and an index line nobody read or changed for 90 days is proposed to fade, only when the tool traces cover enough of that window. Current-head and hot sections never fade.', when: 'Runs only when tool traces and the raw index exist.', papers: [], evidence: ['notes/experiment-index-position-delivery.md', 'notes/experiment-archive-growth.md'] },
  { phase: 'runtime-passes', title: 'NREM: runtime dream passes', text: 'The runtime memory runs its own dream pass on reflection and appends one audit line per fired pass: counts and refusal reasons, never an entry id or text. This phase adds them up since the last dream and raises a finding when a pass refused its whole plan or refused a merge because a fact would have been lost.', when: 'Runs only when the runtime memory has logged dream passes (.planning/memory/dream-pass.jsonl).', papers: ['2609.33013'] },
  { phase: 'survey', title: 'Dream walk: project survey', text: 'The dream walks every tracked area of the repository, not only memory: src modules (wiring and tests from the newest adoption-scan baseline), College departments (concepts, try sessions, cross-references to concepts nobody has written) and the other top-level folders (size and git activity). Built-but-unwired modules and unwritten concepts become idea seeds, and the Project map shows which areas have no open idea at all.', when: 'Runs only when the dream surveys the repository.', papers: ['2609.05510', '2607.16256'] },
  { phase: 'lucid', title: 'Lucid dreaming: exploration', text: 'Open questions, deferred papers, follow-ups and memory gaps from across the project are grouped into ideas, aged by kind, checked against what src already names, and paired with papers that share rare terms. The report turns them into suggested next moves.', papers: ['2607.16256', '2608.04746', '2611.02216'] },
]);

/** Render the whole wiki from all session records (any order). */
export function renderDreamWiki(input: readonly DreamSessionRecord[], opts: WikiOptions = {}): Map<string, string> {
  const files = new Map<string, string>();
  const scrubbed = input.map((r) => scrubRecordWithheld(r, opts.withheldIds));
  // One withheld view for every page: decision notes, hand-written notes,
  // the assessment and studio writing are filtered here, once.
  const names = withheldNamesIn(input, opts.withheldIds);
  const decisions = scrubDecisions(opts.decisions, opts.withheldIds, names);
  // A note or piece whose slug (its file name) is withheld is dropped whole: the slug is its path, link and fallback title.
  const slugMatch = withheldMatcher(opts.withheldIds, names);
  const filterNotes = (ns?: readonly WikiNote[]) => ns?.filter((n) => !slugMatch.hiddenText(n.slug) && !slugMatch.hiddenId(n.slug + '.md'))
    .map((n) => ({ ...n, markdown: filterWithheldLines(n.markdown, opts.withheldIds, names).markdown }));
  // Verdict notes are free text: one that names or quotes a withheld memory is dropped here; the verdict itself stays.
  const verdicts = scrubVerdictNotes(opts.verdicts ?? {}, slugMatch.hiddenText);
  const renderNow = opts.now ?? scrubbed.reduce((m, r) => Math.max(m, r.now), 0);
  opts = { ...opts, decisions, notes: filterNotes(opts.notes), creative: filterNotes(opts.creative), verdicts, now: renderNow };
  // Stub records (inputs and engine unchanged since an earlier dream) carry no
  // phases, memories or ideas: they are listed as "unchanged inputs" and never
  // count as the latest dream.
  const stubs = scrubbed.filter(isStubRecord).sort((a, b) => b.now - a.now || (a.dreamId < b.dreamId ? 1 : -1));
  const fullRecords = scrubbed.filter((r) => !isStubRecord(r));
  const records = decisions
    ? fullRecords.map((r) => (r.ideas ? { ...r, ideas: applyDecisions(r.ideas, decisions) } : r))
    : fullRecords;
  const sessions = [...records].sort((a, b) => b.now - a.now || (a.dreamId < b.dreamId ? 1 : -1));
  const fullInput = input.filter((r) => !isStubRecord(r));
  const latest = sessions[0];
  // Each dream is matched against its own findings and memories, so an older
  // page shows whether the verdict stood for the evidence that dream saw.
  const carried = new Map<string, Map<string, CarriedVerdict>>();
  if (Object.keys(verdicts).length > 0) for (const s of sessions) carried.set(s.dreamId, carryVerdicts(s, verdicts, renderNow));
  const verdictOf: VerdictLookup = (dreamId, findingId) => carried.get(dreamId)?.get(findingId);
  files.set('style.css', CSS);

  // Memories known from the latest session; older sessions add history only.
  const known = new Map<string, MemoryNote>((latest?.memories ?? []).map((m) => [m.id, m]));
  const history = new Map<string, { session: DreamSessionRecord; finding: DreamFinding; phase: DreamPhase }[]>();
  for (const s of sessions) for (const ph of s.phases) for (const f of ph.findings) for (const id of f.memoryIds) {
    if (!known.has(id)) continue;
    history.set(id, [...(history.get(id) ?? []), { session: s, finding: f, phase: ph }]);
  }
  const nameToId = new Map<string, string>();
  for (const m of known.values()) { nameToId.set(m.name, m.id); nameToId.set(m.id, m.id); nameToId.set(m.id.replace(/\.md$/, ''), m.id); }

  // Home
  let home = '<h1>Dream Wiki</h1><p class="dim">Offline dream sessions over the project memory: consolidation, echo and staleness checks, cross-domain recombination and session replay. Every finding is a proposal for a human; the dream itself changes nothing.</p>';
  if (!latest) {
    home += '<p>No dream sessions yet. Run <code>skill-creator dream</code>.</p>';
  } else {
    const moves = whereNext(sessions);
    home += '<h2 id="today">Start here</h2>' + (moves.length
      ? '<p class="small dim">The first suggested moves from the <a href="report.html">dream report</a>; every one is a proposal to check, not an instruction.</p><ol>' + moves.slice(0, 3).map((m) => '<li>' + m + '</li>').join('') + '</ol>' +
        '<p><b><a href="report.html#next">All ' + moves.length + ' suggested moves</a></b> · <a href="report.html#proposals">open proposals</a> · <a href="ideas.html">idea board</a> · <a href="project.html">project map</a> · <a href="studio.html">studio</a></p>'
      : '<p>Nothing stands out in the latest dream. <a href="report.html">Dream report</a> · <a href="ideas.html">idea board</a> · <a href="project.html">project map</a>.</p>');
    home += '<h2>Latest dream: <a href="sessions/' + esc(sessionSlug(latest.dreamId)) + '.html">' + esc(latest.dreamId) + '</a></h2>' +
      labelledTiles([
        [latest.counts.docs, 'memories read', 'Memory files the dream read, withheld ones included'],
        [latest.counts.withheld, 'withheld, not shown', 'Memories withheld by a privacy marker or pattern; counted but never rendered'],
        [findingCount(latest), 'findings', 'Every finding of every phase, info included'],
        [findingCount(latest, 'attention'), 'needing attention'],
        [findingCount(latest, 'review'), 'to review'],
        [latest.counts.sessionsSinceLast, 'work sessions since last dream'],
      ]) +
      '<p class="small dim">Cadence gate: ' + (latest.gate.fire ? 'would fire (' + esc(latest.gate.reason) + ')' : 'not due (dreamed on demand)') + '.</p>' +
      '<table><tr><th>Stage</th><th>Phase</th><th>Findings</th><th>Highlights</th></tr>' +
      latest.phases.map((p) => '<tr><td class="stage">' + esc(p.stage) + '</td><td><a href="sessions/' + esc(sessionSlug(latest.dreamId)) + '.html#' + esc(p.id) + '">' + esc(p.title) + '</a></td><td>' + p.findings.length + '</td><td class="small">' +
        phaseHighlights(p) + '</td></tr>').join('') + '</table>';
    const attention = latest.phases.flatMap((p) => p.findings.filter((f) => f.severity === 'attention'));
    if (attention.length > 0) home += '<h2>Needs attention</h2>' + attention.map((f) => findingCard(f, known, '', verdictOf(latest.dreamId, f.id))).join('');
    home += '<h2>All sessions</h2><ul>' + sessions.map((s) => '<li><a href="sessions/' + esc(sessionSlug(s.dreamId)) + '.html">' + esc(s.dreamId) + '</a> <span class="dim small">' + findingCount(s) + ' findings, ' + s.counts.docs + ' memories' + (s.full ? ', full' : '') + '</span></li>').join('') +
      stubs.map((s) => '<li><a href="sessions/' + esc(sessionSlug(s.dreamId)) + '.html">' + esc(s.dreamId) + '</a> <span class="dim small">unchanged inputs (same as ' + esc(s.stubOf) + ')</span></li>').join('') + '</ul>';
  }
  files.set('index.html', page('Home', 0, home));

  // Sessions
  files.set('sessions/index.html', page('Sessions', 1, '<h1>Dream sessions</h1><table><tr><th>Dream</th><th>When</th><th>Since</th><th>Memories</th><th>Findings</th></tr>' +
    sessions.map((s) => '<tr><td><a href="' + esc(sessionSlug(s.dreamId)) + '.html">' + esc(s.dreamId) + '</a></td><td>' + esc(iso(s.now)) + '</td><td>' + esc(s.full ? 'full store' : iso(s.lastDreamTs)) + '</td><td>' + s.counts.docs + '</td><td>' + findingCount(s) + '</td></tr>').join('') + '</table>' +
    (stubs.length ? '<h2 id="unchanged">Unchanged inputs</h2><p class="small dim">Dreams whose input fingerprint and engine version matched an earlier dream. Only a stub was saved; the earlier dream holds the findings.</p><table><tr><th>Dream</th><th>When</th><th>Same as</th></tr>' +
      stubs.map((s) => '<tr><td><a href="' + esc(sessionSlug(s.dreamId)) + '.html">' + esc(s.dreamId) + '</a></td><td>' + esc(iso(s.now)) + '</td><td>' + stubTarget(s, records, '') + '</td></tr>').join('') + '</table>' : '')));
  for (const s of stubs) {
    files.set('sessions/' + sessionSlug(s.dreamId) + '.html', page(s.dreamId, 1, '<h1>' + esc(s.dreamId) + '</h1><p>Dreamed ' + esc(iso(s.now)) + ' over ' + esc(s.sourceLabel) +
      '. The memory store, session streams, repository head, other inputs and engine version were unchanged since ' + stubTarget(s, records, '') + ', so only a stub was saved. Its findings are on that page.</p>' +
      tiles({ memories: s.counts.docs, withheld: s.counts.withheld, 'session signals': s.counts.signals, 'sessions since last': s.counts.sessionsSinceLast }) +
      '<p class="small">Cadence gate: ' + (s.gate.fire ? 'due, reason ' + esc(s.gate.reason) : 'not due; this dream ran on demand') + '. Engine ' + esc(s.engineVersion ?? 'unknown') + '.</p>'));
  }
  for (const s of sessions) {
    const body = '<h1>' + esc(s.dreamId) + '</h1><p class="dim">Dreamed ' + esc(iso(s.now)) + ' over ' + esc(s.sourceLabel) + '; region ' + (s.full ? 'the whole store' : 'since ' + esc(iso(s.lastDreamTs))) + '.</p>' +
      tiles({ memories: s.counts.docs, withheld: s.counts.withheld, 'session signals': s.counts.signals, 'sessions since last': s.counts.sessionsSinceLast, findings: findingCount(s) }) +
      '<p class="small">Cadence gate (arXiv 2610.25561): ' + (s.gate.fire ? 'due, reason ' + esc(s.gate.reason) : 'not due; this dream ran on demand') + '.</p>' +
      '<p class="small">Phases: ' + s.phases.map((p) => '<a href="#' + esc(p.id) + '">' + esc(p.title) + '</a>').join(' · ') + '</p>' +
      s.phases.map((p) => phaseSection(p, known, '../', (id) => verdictOf(s.dreamId, id))).join('') +
      '<h2>Deviations and limits</h2><ul>' + s.deviations.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul>';
    files.set('sessions/' + sessionSlug(s.dreamId) + '.html', page(s.dreamId, 1, body));
  }

  // Memories
  const mems = [...known.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  files.set('memories/index.html', page('Memories', 1, '<h1>Memories</h1><p class="dim">' + mems.length + ' memories from the latest dream' +
    (latest ? ' (' + latest.counts.withheld + ' withheld and not shown)' : '') + '. Bodies are not copied here; open the source file for the full text.</p>' +
    '<input type="search" id="q" placeholder="Filter by name, description or type">' +
    '<table><tr><th>Memory</th><th>Type</th><th>Indexed</th><th>Perishability</th><th title="Findings of the latest dream that touch the memory">Findings (latest)</th></tr>' +
    mems.map((m) => '<tr data-k="' + esc((m.name + ' ' + m.description + ' ' + m.type).toLowerCase()) + '"><td><a href="' + esc(memorySlug(m.id)) + '.html">' + esc(m.name) + '</a><div class="small dim">' + esc(m.description) + '</div></td><td>' + esc(m.type) + '</td><td>' + (m.indexed ? 'yes' : 'no') + '</td><td>' +
      (m.perishability ? esc(m.perishability.label) + ' ' + m.perishability.utility.toFixed(2) : '') + '</td><td>' + (history.get(m.id)?.filter((h) => h.session === latest).length ?? 0) + '</td></tr>').join('') + '</table>', true));
  for (const m of mems) {
    const hist = history.get(m.id) ?? [];
    const now = hist.filter((h) => h.session === latest);
    const earlier = hist.filter((h) => h.session !== latest);
    const links = m.links.map((l) => {
      const target = nameToId.get(l);
      return target ? memLink(target, known, '../') : '<span class="dim">[[' + esc(l) + ']] (unwritten)</span>';
    }).join('');
    const backlinks = mems.filter((o) => o.links.some((l) => nameToId.get(l) === m.id)).map((o) => memLink(o.id, known, '../')).join('');
    const body = '<h1>' + esc(m.name) + '</h1><p>' + esc(m.description) + '</p>' +
      tiles({ type: m.type, indexed: m.indexed ? 'yes' : 'no', modified: iso(m.modifiedMs).slice(0, 10), perishability: m.perishability ? m.perishability.label + ' ' + m.perishability.utility.toFixed(2) : 'n/a' }) +
      '<p class="small dim">Source file: <code>' + esc(m.id) + '</code> in the memory directory.</p>' +
      (links ? '<h3>Links</h3><div class="chips">' + links + '</div>' : '') +
      (backlinks ? '<h3>Linked from</h3><div class="chips">' + backlinks + '</div>' : '') +
      memoryFindings(now, earlier, known, verdictOf);
    files.set('memories/' + memorySlug(m.id) + '.html', page(m.name, 1, body));
  }

  // Papers
  const usedBy = new Map<string, { phase: string; use: string }[]>();
  for (const ph of latest?.phases ?? []) for (const p of ph.papers) usedBy.set(p.arxiv, [...(usedBy.get(p.arxiv) ?? []), { phase: ph.title, use: p.use }]);
  const papers = '<h1>Papers</h1><p class="dim">The arXiv ideas this dream is built from. Summaries live in docs/research/memory-systems-2025-2026; the picks list is in .planning/arxiv-funnel/2026-memory/PICKS.md.</p>' +
    DREAM_PAPERS.map((p) => {
      const uses = usedBy.get(p.arxiv) ?? [];
      return '<div class="card" id="p-' + esc(p.arxiv) + '"><b>' + esc(p.title) + '</b><div class="small"><a href="https://arxiv.org/abs/' + esc(p.arxiv) + '">arXiv ' + esc(p.arxiv) + '</a> · ' + esc(p.area) + ' · chapter <code>' + esc(p.chapter) + '</code></div>' +
        (uses.length ? '<ul class="small">' + uses.map((u) => '<li><b>' + esc(u.phase) + ':</b> ' + esc(u.use) + '</li>').join('') + '</ul>' : '<div class="small dim">Framing only.</div>') + '</div>';
    }).join('');
  files.set('papers.html', page('Papers', 0, papers));

  renderIdeaPages(files, sessions, opts, verdictOf);
  renderNotes(files, opts.notes ?? []);
  renderProject(files, sessions, opts);
  renderStudio(files, sessions, opts);

  // About
  const noteSlugs = new Set((opts.notes ?? []).map((n) => n.slug));
  const stage = (s: AboutStage, n: number) =>
    '<h3 id="stage-' + esc(s.phase ?? 'gate') + '">' + n + '. ' + esc(s.title) + '</h3><p>' + esc(s.text) + (s.when ? ' <i>' + esc(s.when) + '</i>' : '') +
    ' <span class="small dim">' + s.papers.map((a) => paperById(a) ? paperLink(a, '') : esc(a)).join(', ') +
    (s.evidence?.length ? (s.papers.length ? '; ' : '') + 'evidence: ' + s.evidence.map((e) => noteSlugs.has(e.replace(/^notes\//, '').replace(/\.md$/, '')) ? '<a href="' + esc(e.replace(/\.md$/, '.html')) + '"><code>' + esc(e) + '</code></a>' : '<code>' + esc(e) + '</code>').join(', ') : '') + '</span></p>';
  const about = '<h1>How dreaming works</h1><p>An agent that writes memory during every session never sees several sessions at once, so it cannot merge duplicates, abstract a shared lesson or notice that a belief went stale. The dream is the offline phase that does. ' +
    'It follows the framing of ' + paperLink('2611.02216', '') + ': decide what to forget, and when.</p>' +
    '<p>A dream runs the gate and then up to ' + (ABOUT_STAGES.length - 1) + ' phases in the order below. ' + numberWord(ABOUT_STAGES.filter((st) => st.when).length) + ' of them run only when their input exists; the session page lists the phases a given dream actually ran.</p>' +
    ABOUT_STAGES.map((s, i) => stage(s, i)).join('') +
    '<h2>Run it</h2><pre>' + esc([
      'npx tsx src/cli.ts dream                  # incremental dream, renders the wiki (alias: dream run)',
      'npx tsx src/cli.ts dream --full           # consolidate the whole store',
      'npx tsx src/cli.ts dream --dry-run        # compute and print the dream, write nothing',
      'npx tsx src/cli.ts dream --memory-dir <dir> --out .planning/dream-wiki',
      'npx tsx src/cli.ts dream render           # re-render after editing notes/ or ideas-decisions.json',
      'npx tsx src/cli.ts dream digest --limit 5 # short summary for hooks and other tools',
      'npx tsx src/cli.ts dream eval [--json]    # probe answerability, idea churn, reversals, stability across dreams',
      'npx tsx src/cli.ts dream history [--json] # one line per dream (--json: per-idea lineage)',
      'npx tsx src/cli.ts dream rescrub          # rewrite saved data/*.json through the current withheld filter',
      'npx tsx src/cli.ts dream render           # ...then re-render, so the pages drop the material too',
      'npx tsx src/cli.ts gateway --dream [<wiki-dir>] --dream-memory-dir <dir>',
      '                                          # opt-in read-only MCP tools: dream_latest, dream_ideas, dream_memory, dream_search',
    ].join('\n')) + '</pre>' +
    '<p>After you mark a memory as withheld (in its file or on its MEMORY.md index line), run <code>dream rescrub</code> and then <code>dream render</code>: rescrub purges the saved records, render rebuilds the pages from them. A normal dream or render also rescrubs when it can read the memory directory.</p>' +
    '<p>The gateway dream tools are off unless <code>--dream</code> is given, and always off under <code>--no-memory</code>. They read the wiki\'s <code>api/</code> export and apply the current withheld set from <code>--dream-memory-dir</code> at read time.</p>' +
    '<p>Each dream is saved as <code>data/&lt;dream-id&gt;.json</code>; the wiki is regenerated from all of them, so older dreams stay browsable.</p>';
  files.set('about.html', page('How dreaming works', 0, about));
  // The views list stubs on the timeline; lineage and search read full records only.
  for (const [p, c] of renderExtraViews(input, { decisions, withheldIds: opts.withheldIds, findingBadge: (dreamId, findingId) => verdictBadge(verdictOf(dreamId, findingId)) })) files.set(p, c);
  // Lineage and search pages (both re-scrub the raw records with the same withheld ids).
  files.set('lineage.html', renderLineagePage(fullInput, decisions ?? {}, opts.withheldIds));
  for (const [p, c] of renderSearchFiles(fullInput, opts.notes ?? [], { decisions, withheldIds: opts.withheldIds })) files.set(p, c);
  files.set('eval.html', opts.evalHtml ?? page('Eval', 0, '<h1>Dream eval</h1><p>No eval yet. Run <code>skill-creator dream render</code> or <code>skill-creator dream eval</code> with access to the memory directory.</p>'));
  // Last, so the file list in api/index.json names only files this render wrote.
  renderApi(files, sessions, opts, stubs, verdictOf);
  return files;
}

/** Link to the record a stub stands for, or its bare id when that record is gone. */
function stubTarget(s: DreamSessionRecord, full: readonly DreamSessionRecord[], up: string): string {
  const id = s.stubOf ?? '';
  return full.some((r) => r.dreamId === id)
    ? '<a href="' + up + esc(sessionSlug(id)) + '.html">' + esc(id) + '</a>'
    : esc(id) + ' <span class="dim">(record no longer kept)</span>';
}

type MemoryHit = { session: DreamSessionRecord; finding: DreamFinding; phase: DreamPhase };

/**
 * The "Dream findings" section of a memory page: the latest dream's findings
 * that touch the memory (a store-wide one as a link to its card on the
 * session page), then one table row per earlier-dream finding, newest first,
 * capped at MEMORY_HISTORY_MAX_ROWS. Earlier cards are never inlined.
 */
function memoryFindings(now: readonly MemoryHit[], earlier: readonly MemoryHit[], known: ReadonlyMap<string, MemoryNote>, verdictOf: VerdictLookup = () => undefined): string {
  const badge = (h: MemoryHit) => verdictBadge(verdictOf(h.session.dreamId, h.finding.id));
  const href = (h: MemoryHit) => '../sessions/' + esc(sessionSlug(h.session.dreamId)) + '.html#' + esc(findingAnchor(h.finding));
  let out = '<h2>Dream findings</h2>';
  if (now.length === 0 && earlier.length === 0) return out + '<p class="dim">No findings in any dream.</p>';
  if (now.length === 0) out += '<p class="dim">No findings in the latest dream.</p>';
  else {
    const local = now.filter((h) => !isStoreWideFinding(h.finding));
    const wide = now.filter((h) => isStoreWideFinding(h.finding));
    out += local.map((h) => '<div class="small dim">' + esc(h.phase.stage) + ' · <a href="../sessions/' + esc(sessionSlug(h.session.dreamId)) + '.html#' + esc(h.phase.id) + '">' + esc(h.session.dreamId) + '</a></div>' + findingCard(h.finding, known, '../', verdictOf(h.session.dreamId, h.finding.id))).join('');
    if (wide.length) out += '<h3>Store-wide findings</h3><p class="small dim">Findings about more than ' + STORE_WIDE_FINDING_MIN + ' memories, this one among them; the card with every memory is on the session page.</p><ul>' +
      wide.map((h) => '<li><span class="badge ' + h.finding.severity + '">' + h.finding.severity + '</span><a href="' + href(h) + '">' + esc(h.finding.title) + '</a>' + badge(h) + ' <span class="small dim">' + esc(h.phase.title) + ', ' + h.finding.memoryIds.length + ' memories</span></li>').join('') + '</ul>';
  }
  if (earlier.length) {
    const rows = earlier.slice(0, MEMORY_HISTORY_MAX_ROWS);
    out += '<h3>Earlier dreams</h3><table><tr><th>Dream</th><th>Phase</th><th>Finding</th></tr>' +
      rows.map((h) => '<tr><td class="small"><a href="../sessions/' + esc(sessionSlug(h.session.dreamId)) + '.html">' + esc(h.session.dreamId) + '</a></td><td class="small">' + esc(h.phase.title) + '</td><td><a href="' + href(h) + '">' + esc(h.finding.title) + '</a>' + badge(h) +
        (isStoreWideFinding(h.finding) ? ' <span class="small dim">store-wide</span>' : '') + '</td></tr>').join('') + '</table>' +
      (earlier.length > rows.length ? '<p class="small dim">' + (earlier.length - rows.length) + ' older rows not shown; see the session pages.</p>' : '');
  }
  return out;
}

// ─── Ideas, report, notes, API ───────────────────────────────────────────────

function seedRef(s: IdeaSeed, up: string, repoRel?: string): string {
  const label = s.source + (s.line ? ':' + s.line : '');
  if (repoRel === undefined || !s.source.includes('/') || /^memory |^session /.test(s.source)) return '<code>' + esc(label) + '</code>';
  const base = repoRel === '.' ? '' : repoRel + '/';
  return '<a href="' + esc(up + base + s.source) + '"><code>' + esc(label) + '</code></a>';
}

function pct(x: number): string {
  return x.toFixed(2);
}

function ideaRow(i: IdeaEntry, up: string, repoRel?: string): string {
  const k = (i.title + ' ' + i.kinds.join(' ') + ' ' + i.status + ' ' + (i.bridge?.arxiv ?? '')).toLowerCase();
  return '<tr data-k="' + esc(k) + '" id="' + esc(i.id) + '"><td><b>' + esc(i.title) + '</b>' +
    (i.note ? '<div class="small">Note: ' + esc(i.note) + '</div>' : '') +
    (i.resolution && i.resolution.status !== 'unknown' && i.status === 'open' ? '<div class="small"><span class="badge ' + (i.resolution.status === 'likely-done' ? 'info' : 'review') + '">' + esc(i.resolution.status) + '</span>' + esc(i.resolution.check) + ': ' + esc(i.resolution.evidence) + '</div>' : '') +
    (i.bridge ? '<div class="small">Bridge: <a href="https://arxiv.org/abs/' + esc(i.bridge.arxiv) + '">arXiv ' + esc(i.bridge.arxiv) + '</a> ' + esc(i.bridge.text) + '</div>' : '') +
    '<details><summary>' + i.seeds.length + ' evidence</summary><ul class="small">' + i.seeds.map((s) => '<li>' + seedRef(s, up, repoRel) + ' ' + esc(s.text) + '</li>').join('') + '</ul></details></td>' +
    '<td class="small">' + esc(i.kinds.join(', ')) + '</td><td>' + i.support + '</td><td>' + pct(i.freshness) + '</td><td>' + i.ageDays + ' d</td><td>' + pct(i.momentum) + '</td><td>' + (i.builtOverlap >= 0.6 ? 'maybe' : '') + '</td>' +
    '<td>' + esc(i.status) + '</td><td class="small">' + i.timesSeen + '× <code>' + esc(i.id) + '</code></td></tr>';
}

const IDEA_HEAD = '<tr><th>Idea</th><th>Kind</th><th>Support</th><th>Fresh</th><th>Age</th><th>Momentum</th><th>Built?</th><th>Status</th><th>Seen</th></tr>';

function renderIdeaPages(files: Map<string, string>, sessions: readonly DreamSessionRecord[], opts: WikiOptions, verdictOf: VerdictLookup = () => undefined): void {
  const latest = sessions.find((s) => s.ideas !== undefined);
  const ideas = latest?.ideas ?? [];
  const live = ideas.filter((i) => i.status !== 'dismissed' && i.status !== 'done');
  const closed = ideas.filter((i) => i.status === 'dismissed' || i.status === 'done');
  const board = '<h1>Ideas</h1><p class="dim">Open questions, deferred papers, follow-ups and memory gaps harvested by the lucid phase' +
    (latest ? ' of <a href="sessions/' + esc(sessionSlug(latest.dreamId)) + '.html' + (latest.phases.some((p) => p.id === 'lucid') ? '#lucid' : '') + '">' + esc(latest.dreamId) + '</a>' : '') +
    '. Freshness decays by kind; support counts distinct sources; momentum is overlap with memories changed in the last 14 days; "maybe built" means most distinctive terms already name src modules.</p>' +
    '<p class="small">To record a decision, add <code>{"&lt;idea-id&gt;": {"status": "accepted" | "dismissed" | "done", "note": "..."}}</code> to <code>ideas-decisions.json</code> in the wiki directory. The dream reads it and never writes it.</p>' +
    '<p class="small">' + live.length + ' open' + (closed.length ? ' · <a href="#closed">' + closed.length + ' closed</a>' : '') + '</p>' +
    '<input type="search" id="q" placeholder="Filter ideas (try: open-question, paper, accepted, 2607)">' +
    (live.length === 0 ? '<p class="dim">No ideas yet.</p>' : '<table>' + IDEA_HEAD + live.map((i) => ideaRow(i, '', opts.repoRel)).join('') + '</table>') +
    (closed.length ? '<span id="closed"></span><h2>Closed</h2><table>' + IDEA_HEAD + closed.map((i) => ideaRow(i, '', opts.repoRel)).join('') + '</table>' : '');
  files.set('ideas.html', page('Ideas', 0, board, true));
  files.set('report.html', page('Report', 0, renderReport(sessions, opts, verdictOf)));
}

/** Source area of an idea: the research series, or the directory of its first seed. */
export function ideaArea(i: IdeaEntry): string {
  const s = i.seeds[0]?.source ?? '';
  const m = /^docs\/research\/([^/]+)/.exec(s);
  if (m) return 'research/' + m[1].replace(/\.md$/, '');
  const src = /^src\/([^/]+)/.exec(s);
  if (src) return 'src/' + src[1];
  const col = /^\.college\/departments\/([^/]+)/.exec(s);
  if (col) return '.college/departments/' + col[1];
  const parts = s.split('/');
  return parts.length > 1 ? parts.slice(0, Math.min(3, parts.length - 1)).join('/') : s;
}

/** Keep ranking order but at most `per` ideas from one area. */
export function capPerArea(ideas: readonly IdeaEntry[], per: number, total: number, perKind = Infinity): IdeaEntry[] {
  const seen = new Map<string, number>();
  const kinds = new Map<string, number>();
  const out: IdeaEntry[] = [];
  for (const i of ideas) {
    const a = ideaArea(i);
    const n = seen.get(a) ?? 0;
    if (n >= per) continue;
    const k = i.kinds[0] ?? '';
    if ((kinds.get(k) ?? 0) >= perKind) continue;
    kinds.set(k, (kinds.get(k) ?? 0) + 1);
    seen.set(a, n + 1);
    out.push(i);
    if (out.length >= total) break;
  }
  return out;
}

function link(href: string, text: string): string {
  return '<a href="' + esc(href) + '">' + esc(text) + '</a>';
}

/** Short, labelled stat tiles: every number says what it counts. */
function labelledTiles(stats: ReadonlyArray<readonly [string | number, string, string?]>): string {
  return '<div class="tiles">' + stats.map(([v, k, title]) =>
    '<div class="tile"' + (title ? ' title="' + esc(title) + '"' : '') + '><b>' + esc(v) + '</b><span>' + esc(k) + '</span></div>').join('') + '</div>';
}

/** First sentence of a detail, cut to n chars on a word boundary. */
function shortDetail(s: string, n = 140): string {
  const first = (/^(.+?[.!?])(\s|$)/.exec(s)?.[1] ?? s).trim();
  return first.length <= n ? first : first.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

/**
 * What a proposal concerns, so rows with the same title can be told apart:
 * the memories it names (at most two, linked), else the first sentence of
 * its detail.
 */
function findingSubject(f: DreamFinding, known: ReadonlyMap<string, MemoryNote>, up: string): string {
  if (f.memoryIds.length > 0) {
    const shown = f.memoryIds.slice(0, 2).map((id) => memLink(id, known, up)).join(', ');
    return shown + (f.memoryIds.length > 2 ? ' <span class="dim">+' + (f.memoryIds.length - 2) + ' more</span>' : '');
  }
  return '<span class="dim">' + esc(shortDetail(f.detail)) + '</span>';
}

/** Proposals per phase shown on the report; the session page lists every finding. */
export const REPORT_PROPOSALS_PER_PHASE = 6;

/**
 * The report's "Where to go next" moves, most actionable first. Each item is
 * HTML with hrefs relative to the wiki root (the home page shows the first few).
 */
/** End a sentence with a full stop unless its text already ends in . ! or ?. */
export function endSentence(html: string): string {
  const text = html.replace(/<[^>]*>/g, '').replace(/\s+$/, '');
  return /[.!?]$/.test(text) ? html : html + '.';
}

export function whereNext(sessions: readonly DreamSessionRecord[]): string[] {
  const latest = sessions[0];
  if (!latest) return [];
  const sp = 'sessions/' + sessionSlug(latest.dreamId) + '.html';
  const phase = (id: string) => latest.phases.find((p) => p.id === id);
  const ideas = (latest.ideas ?? []).filter((i) => i.status === 'open' || i.status === 'accepted');
  // Titles often end in a full stop; the list adds its own punctuation.
  const ideaLink = (i: IdeaEntry) => '<a href="ideas.html#' + esc(i.id) + '">' + esc(i.title.replace(/[.\s]+$/, '')) + '</a>';
  const next: string[] = [];
  const push = (s: string) => next.push(endSentence(s));
  const accepted = ideas.filter((i) => i.status === 'accepted');
  if (accepted.length) push('<b>Continue accepted work.</b> ' + accepted.slice(0, 5).map(ideaLink).join('; '));
  const operational = (i: IdeaEntry) => i.kinds.every((k) => k === 'followup' || k === 'memory-thread');
  const build = ideas.filter((i) => i.status === 'open' && i.momentum >= 0.25 && i.builtOverlap < 0.6 && !operational(i)).slice(0, 5);
  if (build.length) push('<b>Build where the project already has momentum.</b> These open ideas overlap with memories changed in the last two weeks and do not look built yet: ' + build.map(ideaLink).join('; '));
  const bridges = ideas.filter((i) => i.bridge && i.status === 'open').slice(0, 5);
  if (bridges.length) push('<b>Turn research into a spike.</b> A picked paper shares rare terms with each of these questions; read the paper against the question before scoping: ' +
    bridges.map((i) => ideaLink(i) + ' (arXiv ' + esc(i.bridge!.arxiv) + ')').join('; '));
  const research = ideas.filter((i) => i.status === 'open' && i.kinds.includes('open-question') && i.support >= 2).slice(0, 5);
  if (research.length) push('<b>Questions raised in more than one place.</b> ' + research.map(ideaLink).join('; '));
  const sv = sessions.find((s) => s.project !== undefined);
  if (sv?.project) {
    const per = ideasPerArea(ideas, sv.project);
    const unw = sv.project.areas.filter(isUnwired).sort((a, b) => b.files - a.files);
    const unex = unexploredAreas(sv.project, per);
    const parts: string[] = [];
    if (unw.length) parts.push(link('project.html#unwired', unw.length + ' src modules are built but not in a shipped product') + ' (largest: ' + unw.slice(0, 4).map((a) => esc(a.path)).join(', ') + '); wiring one in is the cheapest expansion');
    if (sv.project.unwritten.length) parts.push(link('project.html#unwritten', sv.project.unwritten.length + ' College concepts are referenced but unwritten') + ' (most referenced: ' + sv.project.unwritten.slice(0, 4).map((u) => esc(u.target)).join(', ') + ')');
    if (unex.length) parts.push(link('project.html#unexplored', unex.length + ' sizeable areas have no idea pointing into them') + ' (' + unex.slice(0, 5).map((a) => esc(a.path)).join(', ') + ')');
    if (parts.length) push('<b>Explore the project.</b> ' + parts.join('; '));
  }
  const built = ideas.filter((i) => i.status === 'open' && i.builtOverlap >= 0.6 && i.freshness >= 0.5 && !i.kinds.includes('paper')).slice(0, 5);
  if (built.length) push('<b>Check and close.</b> These look partly built already; verify and mark them done: ' + built.map(ideaLink).join('; '));
  // An incremental dream replays only new memory; carry the last rule candidates forward.
  const ruleSession = sessions.find((s) => s.phases.some((p) => p.id === 'replay' && p.findings.some((f) => f.title.startsWith('Failure cluster'))));
  const rules = ruleSession?.phases.find((p) => p.id === 'replay')?.findings.filter((f) => f.title.startsWith('Failure cluster')) ?? [];
  const rsp = ruleSession ? 'sessions/' + sessionSlug(ruleSession.dreamId) + '.html' : sp;
  if (rules.length) push('<b>Consolidate lessons.</b> ' + rules.length + ' topic families of gotcha memories; inside a family, the pairs that state one lesson could become one rule with conditions of use (after lesson-admission-gate)' +
    (ruleSession && ruleSession !== latest ? ', from ' + link(rsp, ruleSession.dreamId) : '') + '. Largest: ' +
    rules.slice().sort((a, b) => b.memoryIds.length - a.memoryIds.length).slice(0, 3).map((f) => link(rsp + '#' + findingAnchor(f), f.title)).join('; '));
  const audit = phase('index-audit');
  const orphans = audit?.findings.find((f) => f.title.includes('not in the index'));
  if (orphans) push('<b>Memory reachability.</b> ' + link(sp + '#' + findingAnchor(orphans), orphans.title) + '; index the load-bearing ones.');
  const echo = phase('echo');
  if (echo && echo.findings.length) push('<b>Merge echoes.</b> ' + echo.findings.length + ' near-duplicate families (' + link(sp + '#echo', 'list') + '); serve one per family and keep every fact.');
  const hot = phase('session-replay')?.findings.find((f) => f.title.startsWith('Friction hotspot'));
  if (hot) push('<b>Remove recurring friction.</b> ' + link(sp + '#' + findingAnchor(hot), hot.title) + ' is a candidate for trace-to-skill-inducer.');
  const ops = ideas.filter((i) => i.status === 'open' && operational(i) && i.freshness >= 0.5).slice(0, 5);
  if (ops.length) push('<b>Operational follow-ups (unverified).</b> Notes in recent READMEs and handoffs that may already be done; check each against the repo and close it in ideas-decisions.json: ' + ops.map(ideaLink).join('; '));
  const gaps = ideas.filter((i) => i.kinds.includes('memory-gap')).slice(0, 4);
  if (gaps.length) push('<b>Fill memory gaps.</b> ' + gaps.map(ideaLink).join('; '));
  return next;
}

/**
 * "N of M review findings carry a verdict; K need a reviewer" for one dream.
 * M is every attention or review finding (info findings are not judged), K is
 * unjudgedFindings (no verdict, or one that was re-opened or has expired) and
 * N is the rest, so N + K = M. Empty when the ledger is empty or M is 0.
 */
function verdictCountLine(r: DreamSessionRecord, opts: WikiOptions): string {
  const verdicts = opts.verdicts ?? {};
  if (Object.keys(verdicts).length === 0) return '';
  const m = r.phases.reduce((n, p) => n + p.findings.filter((f) => f.severity !== 'info').length, 0);
  if (m === 0) return '';
  const open = unjudgedFindings(r, verdicts, opts.now ?? r.now);
  const again = open.filter((u) => u.previous !== undefined).length;
  return '<p class="small verdict-count" title="Counts the attention and review findings of this dream; info findings are not judged. A verdict is a badge: it hides and reorders nothing.">' +
    (m - open.length) + ' of ' + m + ' review findings carry a verdict; ' + open.length + ' need a reviewer' +
    (again ? ' (' + again + ' of them judged before: the evidence changed or the verdict expired)' : '') + '.</p>';
}

function renderReport(sessions: readonly DreamSessionRecord[], opts: WikiOptions, verdictOf: VerdictLookup = () => undefined): string {
  const latest = sessions[0];
  if (!latest) return '<h1>Dream report</h1><p>No dream sessions yet. Run <code>skill-creator dream</code>.</p>';
  const prev = sessions[1];
  const sp = 'sessions/' + sessionSlug(latest.dreamId) + '.html';
  const ideas = (latest.ideas ?? []).filter((i) => i.status === 'open' || i.status === 'accepted');
  const prevIds = new Set((prev?.ideas ?? []).map((i) => i.id));
  const curIds = new Set((latest.ideas ?? []).map((i) => i.id));
  const newIdeas = (latest.ideas ?? []).filter((i) => prev?.ideas && !prevIds.has(i.id));
  const faded = (prev?.ideas ?? []).filter((i) => !curIds.has(i.id));
  const findings = (sev: string) => latest.phases.reduce((n, p) => n + p.findings.filter((f) => f.severity === sev).length, 0);
  const ideaLink = (i: IdeaEntry) => '<a href="ideas.html#' + esc(i.id) + '">' + esc(i.title) + '</a>';
  const known = new Map<string, MemoryNote>(latest.memories.map((m) => [m.id, m]));
  const assessment = (opts.notes ?? []).find((n) => n.slug === 'assessment' || n.slug === 'report');
  const noteSlugs = new Set((opts.notes ?? []).map((n) => n.slug));

  let h = '<h1>Dream report</h1><p class="dim">The state of the project as of ' + link(sp, latest.dreamId) +
    ': current ideas, open proposals and suggested next moves. Everything here is a proposal; nothing has been applied.</p>' +
    '<p class="small toc">On this page: <a href="#next">Where to go next</a> · ' + (assessment ? '<a href="#assessment">Assessment</a> · ' : '') +
    '<a href="#top-ideas">Top ideas</a> · <a href="#proposals">Open proposals</a></p>' +
    labelledTiles([
      [ideas.length, 'open ideas', 'Ideas on the board with status open or accepted'],
      [ideas.filter((i) => i.status === 'accepted').length, 'accepted by you', 'Ideas marked accepted in ideas-decisions.json'],
      [ideas.filter((i) => i.bridge).length, 'ideas with a paper bridge', 'Open ideas that share rare terms with a picked paper'],
      [findings('attention'), 'findings needing attention', 'Findings of severity attention in this dream'],
      [findings('review'), 'findings to review', 'Findings of severity review in this dream'],
      [prev?.ideas ? newIdeas.length : 'first', prev?.ideas ? 'ideas new since last dream' : 'dream with ideas'],
      [prev?.ideas ? faded.length : 0, 'ideas faded since last dream', 'Ideas the previous dream listed and no source raises any more'],
    ]);

  const next = whereNext(sessions);
  h += '<h2 id="next">Where to go next</h2>' + (next.length ? '<ol>' + next.map((n) => '<li>' + n + '</li>').join('') + '</ol>' : '<p class="dim">Nothing stands out in this dream: no accepted work, no fresh ideas with momentum and no open proposals.</p>');

  if (assessment) h += '<h2 id="assessment">Assessment</h2><details><summary class="small">Hand-written note <a href="notes/' + esc(assessment.slug) + '.html">' + esc(assessment.slug) + '</a>, not generated by the dream engine and possibly written against an earlier dream. Expand to read it here.</summary><div class="card">' +
    // Notes are written for notes/<slug>.html; one level up is the wiki root here.
    // Demote the note's headings below the report's own h2s so the outline stays the report's.
    renderMarkdown(assessment.markdown).replace(/href="([^"]*)"/g, (_m, u: string) => 'href="' + rebaseNoteHref(u, noteSlugs) + '"').replace(/<(\/?)h([234])>/g, (_m, c: string, n: string) => '<' + c + 'h' + Math.min(5, Number(n) + 1) + '>') + '</div></details>';

  // Current ideas
  h += '<h2 id="top-ideas">Top ideas</h2><p class="small dim">At most three per source area and six per kind, so one well-documented area or one templated kind does not fill the list. ' +
    'Columns: <b>Support</b> is the number of distinct sources raising the idea; <b>Fresh</b> decays from 1 to 0 with age by kind; <b>Momentum</b> is overlap with memories changed in the last 14 days; <b>Built?</b> says maybe when most distinctive terms already name src modules; <b>Seen</b> is how many dreams listed it.</p><table>' + IDEA_HEAD +
    capPerArea(ideas.filter((i) => i.status === 'open' || i.status === 'accepted'), 3, 20, 6).map((i) => ideaRow(i, '', opts.repoRel)).join('') + '</table><p class="small">' + link('ideas.html', 'All ideas') + '</p>';
  if (prev?.ideas && newIdeas.length) h += '<h3>New since ' + esc(prev.dreamId) + '</h3><ul class="small">' + newIdeas.slice(0, 15).map((i) => '<li>' + ideaLink(i) + '</li>').join('') + '</ul>';
  if (faded.length) h += '<h3>Faded since ' + esc(prev!.dreamId) + '</h3><ul class="small">' + faded.slice(0, 15).map((i) => '<li>' + esc(i.title) + '</li>').join('') + '</ul>';

  // Proposals, grouped by phase: four phases share the Hypnagogia stage, so the phase title names each group.
  const groups = latest.phases.filter((p) => p.id !== 'lucid')
    .map((p) => ({ p, fs: p.findings.filter((f) => f.severity !== 'info' || p.id === 'rem') }))
    .filter((g) => g.fs.length > 0);
  h += '<h2 id="proposals">Open proposals from the dream</h2>' + verdictCountLine(latest, opts);
  if (groups.length === 0) {
    h += '<p class="dim">This dream raised no finding that needs review. Every phase result is on the ' + link(sp, 'session page') + '.</p>';
  } else {
    const per = REPORT_PROPOSALS_PER_PHASE;
    h += '<p class="small dim">Findings marked attention or review, grouped by phase (REM bridges are always listed); at most ' + per + ' per phase, with a link to the rest on the session page. ' +
      'Phases: ' + groups.map((g) => '<a href="#prop-' + esc(g.p.id) + '">' + esc(g.p.title) + '</a> (' + g.fs.length + ')').join(' · ') + '</p>';
    for (const { p, fs } of groups) {
      const order = { attention: 0, review: 1, info: 2 } as const;
      const shown = [...fs].sort((a, b) => order[a.severity] - order[b.severity]).slice(0, per);
      const actions = new Set(shown.map((f) => f.action));
      const shared = actions.size === 1 ? shown[0].action : null;
      h += '<h3 id="prop-' + esc(p.id) + '"><span class="stage">' + esc(p.stage) + '</span> ' + link(sp + '#' + p.id, p.title) + ' <span class="small dim">' + fs.length + (fs.length === 1 ? ' proposal' : ' proposals') + '</span></h3>' +
        (shared ? '<p class="small"><b>Next:</b> ' + esc(shared) + '</p>' : '') +
        '<table><tr><th>Proposal</th><th>Concerns</th>' + (shared ? '' : '<th>Next</th>') + '</tr>' +
        shown.map((f) => '<tr><td>' + (f.severity === 'attention' ? '<span class="badge attention">attention</span>' : '') + link(sp + '#' + findingAnchor(f), f.title) + verdictBadge(verdictOf(latest.dreamId, f.id)) + '</td><td class="small">' + findingSubject(f, known, '') + '</td>' +
          (shared ? '' : '<td class="small">' + esc(f.action) + '</td>') + '</tr>').join('') + '</table>' +
        (fs.length > per ? '<p class="small">' + link(sp + '#' + p.id, (fs.length - per) + ' more in this phase on the session page') + '</p>' : '');
    }
  }
  return h;
}

/**
 * Whether a markdown link target may become an href: a relative path, a
 * #fragment, http(s): or mailto:. The test runs on the target as a browser
 * reads it (control characters and whitespace removed, scheme lower-cased),
 * and a target that contains a control character at all is refused, so a
 * javascript:, data: or vbscript: URL cannot hide behind them.
 */
export function safeHref(u: string): boolean {
  if (/[\u0000-\u001f\u007f]/.test(u)) return false;
  const n = u.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
  if (n === '' || n.startsWith('//') || n.startsWith('\\') || n.startsWith('/\\')) return false;
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(n);
  if (scheme) return scheme[1] === 'http' || scheme[1] === 'https' || scheme[1] === 'mailto';
  // No scheme before the first / ? or #: a relative path or a fragment.
  return !/^[^/?#]*:/.test(n);
}

/**
 * Re-express an href written for notes/<slug>.html relative to the wiki root
 * (the folded assessment on report.html): resolve it against notes/ and
 * normalise; a sibling note's .md maps to its rendered notes/<slug>.html.
 * Fragments, absolute URLs and mailto: are left as they are.
 */
export function rebaseNoteHref(href: string, noteSlugs: ReadonlySet<string>): string {
  if (href === '' || href.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('/')) return href;
  const cut = href.search(/[?#]/);
  let path = cut < 0 ? href : href.slice(0, cut);
  const rest = cut < 0 ? '' : href.slice(cut);
  const sib = /^(?:\.\/)?([^/]+)\.md$/.exec(path);
  if (sib && noteSlugs.has(sib[1])) path = sib[1] + '.html';
  const out: string[] = [];
  for (const seg of ('notes/' + path).split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..' && out.length && out[out.length - 1] !== '..') out.pop();
    else out.push(seg);
  }
  const joined = out.join('/') + (path.endsWith('/') && out.length ? '/' : '');
  return (joined || '.') + rest;
}

/** Minimal markdown: headings, lists, fences, paragraphs, inline code, bold, links. */
export function renderMarkdown(raw: string): string {
  // Hand-written notes and pieces can quote absolute paths; no user path is shown.
  const md = scrubHomePaths(raw);
  const inline = (s: string) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m: string, t: string, u: string) => !safeHref(u) || /[<>]/.test(u) ? t : /[{}]|\$\{/.test(u) ? m : '<a href="' + u + '">' + t + '</a>');
  const out: string[] = [];
  let list: 'ul' | 'ol' | null = null;
  let para: string[] = [];
  let fence: string[] | null = null;
  const flush = () => {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
    if (list) { out.push('</' + list + '>'); list = null; }
  };
  for (const line of md.split(/\r?\n/)) {
    if (fence) {
      if (/^```/.test(line)) { out.push('<pre>' + esc(fence.join('\n')) + '</pre>'); fence = null; } else fence.push(line);
      continue;
    }
    if (/^```/.test(line)) { flush(); fence = []; continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { flush(); const n = Math.min(4, h[1].length + 1); out.push('<h' + n + '>' + inline(h[2]) + '</h' + n + '>'); continue; }
    const li = /^\s*([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (li) {
      if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
      const kind = /\d/.test(li[1]) ? 'ol' : 'ul';
      if (list !== kind) { if (list) out.push('</' + list + '>'); out.push('<' + kind + '>'); list = kind; }
      out.push('<li>' + inline(li[2]) + '</li>');
      continue;
    }
    if (line.trim() === '') { flush(); continue; }
    if (list) { out.push('</' + list + '>'); list = null; }
    para.push(line.trim());
  }
  if (fence) out.push('<pre>' + esc(fence.join('\n')) + '</pre>');
  flush();
  return out.join('\n');
}

function noteTitle(n: WikiNote): string {
  const m = /^#\s+(.+)$/m.exec(n.markdown);
  return m ? scrubHomePaths(m[1].trim()) : n.slug;
}

function renderNotes(files: Map<string, string>, notes: readonly WikiNote[]): void {
  const item = (n: WikiNote) => '<li><a href="' + esc(n.slug) + '.html">' + esc(noteTitle(n)) + '</a></li>';
  const hand = notes.filter((n) => !n.generated);
  const generated = notes.filter((n) => n.generated);
  files.set('notes/index.html', page('Notes', 1, '<h1>Notes</h1><h2>Hand-written pages</h2><p class="dim">Add a markdown file to <code>notes/</code> in the wiki directory and re-render (<code>dream render</code>). A note named <code>assessment.md</code> also appears in the report.</p>' +
    (hand.length ? '<ul>' + hand.map(item).join('') + '</ul>' : '<p class="dim">No notes yet.</p>') +
    (generated.length ? '<h2>Generated pages</h2><p class="dim">Written by the dream engine and rebuilt or removed on every render; edits here are lost. A hand-written note of the same name replaces one.</p><ul>' + generated.map(item).join('') + '</ul>' : '')));
  // A note links a sibling as <slug>.md; point it at the rendered <slug>.html.
  const slugs = new Set(notes.map((n) => n.slug));
  const sibling = (html: string) => html.replace(/href="(?:\.\/)?([^"/?#]+)\.md(#[^"]*)?"/g, (m, s: string, f?: string) => slugs.has(s) ? 'href="' + s + '.html' + (f ?? '') + '"' : m);
  for (const n of notes) files.set('notes/' + n.slug + '.html', page(noteTitle(n), 1, sibling(renderMarkdown(n.markdown))));
}

/**
 * Machine-readable export for other applications (MCP tools, hooks, the
 * desktop). Contains only what the wiki shows: no memory bodies, no
 * withheld memories, no absolute paths.
 */

/** Area of a seed path: the longest area path that is the path or a prefix of it. */
function areaForSource(source: string, areaPaths: readonly string[]): string | null {
  let best: string | null = null;
  for (const p of areaPaths) if ((source === p || source.startsWith(p + '/')) && (!best || p.length > best.length)) best = p;
  return best;
}

/** Open ideas per survey area (an idea counts once per area its seeds touch). */
export function ideasPerArea(ideas: readonly IdeaEntry[], survey: ProjectSurvey): Map<string, IdeaEntry[]> {
  const paths = survey.areas.map((a) => a.path);
  const out = new Map<string, IdeaEntry[]>();
  for (const i of ideas) {
    if (i.status === 'dismissed' || i.status === 'done') continue;
    const hit = new Set<string>();
    for (const s of i.seeds) { const a = areaForSource(s.source, paths); if (a) hit.add(a); }
    for (const a of hit) { const l = out.get(a) ?? []; l.push(i); out.set(a, l); }
  }
  return out;
}

const areaAnchor = (path: string) => 'area-' + path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');

function daysAgo(now: number, ms: number | null): string {
  return ms === null ? '&gt; 1 y' : Math.max(0, Math.round((now - ms) / 86_400_000)) + ' d';
}

/** Sizeable areas with no open idea: nothing the dream read proposes work there. */
export function unexploredAreas(survey: ProjectSurvey, perArea: Map<string, IdeaEntry[]>, minFiles = 10): AreaStat[] {
  return survey.areas.filter((a) => a.files >= minFiles && !(perArea.get(a.path)?.length)).sort((a, b) => b.files - a.files);
}

function renderProject(files: Map<string, string>, sessions: readonly DreamSessionRecord[], opts: WikiOptions): void {
  const rec = sessions.find((s) => s.project !== undefined);
  if (!rec || !rec.project) {
    files.set('project.html', page('Project map', 0, '<h1>Project map</h1><p class="dim">No dream has surveyed the project yet. Run <code>skill-creator dream</code> from the repository root.</p>'));
    return;
  }
  const sv = rec.project;
  const ideas = rec.ideas ?? [];
  const per = ideasPerArea(ideas, sv);
  const base = opts.repoRel === undefined ? null : opts.repoRel === '.' ? '' : opts.repoRel + '/';
  const pathLink = (p: string) => base === null ? '<code>' + esc(p) + '</code>' : '<a href="' + esc(base + p) + '"><code>' + esc(p) + '</code></a>';
  const ideaCell = (p: string) => { const l = per.get(p) ?? []; return l.length ? '<a href="ideas.html#' + esc(l[0].id) + '">' + l.length + '</a>' : '<span class="dim">0</span>'; };
  const phase = rec.phases.find((p) => p.id === 'survey');
  let h = '<h1>Project map</h1><p class="dim">Every tracked area of the repository as surveyed by ' +
    '<a href="sessions/' + esc(sessionSlug(rec.dreamId)) + '.html#survey">' + esc(rec.dreamId) + '</a>. Wiring and test counts come from the adoption baseline ' +
    esc(sv.baselineVersion ?? '(none found)') + (sv.liveReach ? ', with reachability re-checked live at dream time (tools/module-reachability.mjs), so modules wired since the baseline count as wired' : ', which may predate the newest modules') + '; activity comes from ' + (sv.gitAvailable ? 'the last ' + sv.gitWindowDays + ' days of git history' : 'nowhere (git was unavailable)') +
    '. "Ideas" counts open ideas whose evidence lies in the area.</p>';
  h += '<p class="small toc">On this page: <a href="#unexplored">Areas no idea points at</a> · <a href="#unwired">Built, not shipped</a> · <a href="#unwritten">Unwritten concepts</a> · <a href="#src">src modules</a> · <a href="#college">College departments</a> · <a href="#other">Other areas</a></p>';
  if (phase) h += tiles(phase.stats);

  const unexplored = unexploredAreas(sv, per);
  h += '<h2 id="unexplored">Areas no idea points at</h2><p class="small dim">At least 10 tracked files, and no open idea has evidence inside the area. An idea can still be about an area without citing a file in it, so read this as where the written-down open work does not reach, not as neglect. Candidates for the next exploration.</p>';
  h += unexplored.length ? '<table><tr><th>Area</th><th>Kind</th><th>Files</th><th>Last change</th><th>Commits 90 d</th></tr>' +
    unexplored.slice(0, 40).map((a) => '<tr><td><a href="#' + areaAnchor(a.path) + '">' + esc(a.path) + '</a></td><td>' + esc(a.kind) + '</td><td>' + a.files + '</td><td>' + daysAgo(rec.now, a.lastChangeMs) + '</td><td>' + a.commits90 + '</td></tr>').join('') + '</table>'
    : '<p>None.</p>';

  const unwired = sv.areas.filter(isUnwired).sort((a, b) => b.files - a.files);
  h += '<h2 id="unwired">Built, not in a shipped product</h2><p class="small dim">The adoption baseline finds no shipped entry point (CLI, hooks, desktop) that reaches these modules, or only tests call them. They are expansion candidates: wiring one in is cheaper than building something new. This is not a retire list; some are default-off by design.</p>';
  h += unwired.length ? '<table><tr><th>Module</th><th>Files</th><th>Test importers</th><th>Status</th><th>Last change</th><th>Ideas</th></tr>' +
    unwired.map((a) => '<tr><td>' + pathLink(a.path) + '</td><td>' + a.files + '</td><td>' + (a.adoption?.testCount ?? 0) + '</td><td>' + esc(a.adoption?.status ?? '') + (a.adoption?.reachable ? '' : ', unreachable') + '</td><td>' + daysAgo(rec.now, a.lastChangeMs) + '</td><td>' + ideaCell(a.path) + '</td></tr>').join('') + '</table>'
    : '<p>None.</p>';

  h += '<h2 id="unwritten">Unwritten College concepts</h2><p class="small dim">Concept ids that other concepts cross-reference but no concept defines (' + sv.unwritten.length + ' in total). .college/CONCEPT-AUTHORING.md (D-13) accepts these as dangling and defers the sweep; they read as concepts the College already expects. Some may be typos for existing ids.</p>';
  h += sv.unwritten.length ? '<table><tr><th>Concept id</th><th>Department</th><th>Referenced by</th></tr>' +
    sv.unwritten.slice(0, 60).map((u) => '<tr><td><code>' + esc(u.target) + '</code></td><td>' + esc(u.dept) + '</td><td>' + u.from.length + ': ' +
      u.from.slice(0, 3).map((f) => base === null ? '<code>' + esc(f.file.split('/').pop() ?? f.file) + '</code>' : '<a href="' + esc(base + f.file) + '"><code>' + esc(f.file.split('/').pop() ?? f.file) + '</code></a>').join(', ') + '</td></tr>').join('') + '</table>'
    : '<p>None.</p>';

  const row = (a: AreaStat, extra: string) => '<tr id="' + areaAnchor(a.path) + '"><td>' + pathLink(a.path) + '</td><td>' + a.files + '</td><td>' + a.tests + '</td>' + extra +
    '<td>' + daysAgo(rec.now, a.lastChangeMs) + '</td><td>' + a.commits90 + '</td><td>' + ideaCell(a.path) + '</td></tr>';
  const mods = sv.areas.filter((a) => a.kind === 'src-module');
  h += '<h2 id="src">src modules (' + mods.length + ')</h2><table><tr><th>Module</th><th>Files</th><th>Test files</th><th>Adoption</th><th>Last change</th><th>Commits 90 d</th><th>Ideas</th></tr>' +
    mods.map((a) => row(a, '<td>' + esc(a.adoption ? a.adoption.status + (a.adoption.reachable ? '' : ', unreachable') + (a.adoption.allowlisted ? ', allowlisted' : '') : 'not in baseline') + '</td>')).join('') + '</table>';
  const depts = sv.areas.filter((a) => a.kind === 'college-department');
  h += '<h2 id="college">College departments (' + depts.length + ')</h2><table><tr><th>Department</th><th>Files</th><th>Test files</th><th>Concepts</th><th>Try sessions</th><th>Placeholders</th><th>Unwritten refs</th><th>Last change</th><th>Commits 90 d</th><th>Ideas</th></tr>' +
    depts.map((a) => row(a, '<td>' + (a.concepts ?? 0) + '</td><td>' + (a.trySessions ?? 0) + '</td><td>' + (a.placeholders ?? 0) + '</td><td>' + (a.unwrittenRefs ?? 0) + '</td>')).join('') + '</table>';
  const tops = sv.areas.filter((a) => a.kind === 'top-level');
  h += '<h2 id="other">Other areas (' + tops.length + ')</h2><table><tr><th>Area</th><th>Files</th><th>Test files</th><th>Last change</th><th>Commits 90 d</th><th>Ideas</th></tr>' +
    tops.map((a) => row(a, '')).join('') + '</table>';
  files.set('project.html', page('Project map', 0, h));
  files.set('api/project.json', JSON.stringify({ dreamId: rec.dreamId, ...sv, ideasPerArea: Object.fromEntries([...per.entries()].map(([k, v]) => [k, v.map((i) => i.id)])) }, null, 2) + '\n');
}


function renderStudio(files: Map<string, string>, sessions: readonly DreamSessionRecord[], opts: WikiOptions): void {
  const latest = sessions[0];
  const writing = (opts.creative ?? []).map((n) => ({ ...n, title: noteTitle(n) }));
  let h = '<h1>Studio</h1><p class="dim">The creative side of dreaming. Motion pieces are drawn live from the latest dream\'s own data; the writing is hand-made from what the dreams surfaced (each piece says what it draws on); the prompts pair distant material for your own exploration. Nothing here is advice.</p>';
  h += '<h2>Motion</h2><div class="gallery">' + STUDIO_PIECES.map((p) =>
    '<a class="card piece" href="studio/' + esc(p.slug) + '.html"><b>' + esc(p.title) + '</b><span class="small dim">' + esc(p.blurb) + '</span></a>').join('') + '</div>';
  h += '<h2>Writing</h2>' + (writing.length
    ? '<ul>' + writing.map((w) => '<li><a href="studio/w-' + esc(w.slug) + '.html">' + esc(w.title) + '</a></li>').join('') + '</ul>'
    : '<p class="dim">No pieces yet. Add markdown files to <code>creative/</code> in the wiki directory and run <code>dream render</code>.</p>');
  const prompts = latest ? creativePrompts(latest) : [];
  h += '<h2>Prompts</h2><p class="small dim">Pairs of distant memories (from REM recombination) and of open ideas from different areas, chosen afresh by each dream. Starting points for a sketch, a story or a spike.</p>' +
    (prompts.length ? '<ol>' + prompts.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ol>' : '<p class="dim">No dream yet.</p>');
  files.set('studio.html', page('Studio', 0, h));
  for (const p of STUDIO_PIECES) {
    files.set('studio/' + p.slug + '.html', page(p.title, 1, latest
      ? pieceBody(p, latest, esc, '../sessions/' + sessionSlug(latest.dreamId) + '.html')
      : '<h1>' + esc(p.title) + '</h1><p class="dim">No dream yet.</p>'));
  }
  // Pieces link to each other as creative/NN-x.md; rewrite those to the rendered studio/w-NN-x.html.
  const slugs = writing.map((w) => w.slug);
  for (const w of writing) files.set('studio/w-' + w.slug + '.html', page(w.title, 1, '<p class="small"><a href="../studio.html">Studio</a></p>' + renderMarkdown(rewriteCreativeLinks(w.markdown, slugs))));
}

/**
 * A record for the api/ export: each finding with a stored verdict gains
 * `verdict` {verdict, judgedAt, state}. The note and the ledger key stay out:
 * the export says that a verdict exists and whether it stands, not why. The
 * record itself is not changed; a record with no verdict is returned as it is.
 */
function withVerdicts(s: DreamSessionRecord, verdictOf: VerdictLookup): DreamSessionRecord {
  let any = false;
  const phases = s.phases.map((p) => ({
    ...p,
    findings: p.findings.map((f) => {
      const c = verdictOf(s.dreamId, f.id);
      if (!c) return f;
      any = true;
      const t = Date.parse(c.judgedAt);
      return { ...f, verdict: { verdict: c.verdict, judgedAt: Number.isFinite(t) ? new Date(t).toISOString() : '', state: c.state } };
    }),
  }));
  return any ? { ...s, phases } : s;
}

function renderApi(files: Map<string, string>, sessions: readonly DreamSessionRecord[], opts: WikiOptions, stubs: readonly DreamSessionRecord[] = [], verdictOf: VerdictLookup = () => undefined): void {
  const latest = sessions[0];
  const json = (v: unknown) => JSON.stringify(v, null, 2) + '\n';
  for (const s of sessions) files.set('api/sessions/' + sessionSlug(s.dreamId) + '.json', json(withVerdicts(s, verdictOf)));
  if (latest) {
    files.set('api/latest.json', json(withVerdicts(latest, verdictOf)));
    files.set('api/ideas.json', json({ dreamId: latest.dreamId, ideas: latest.ideas ?? [] }));
    files.set('api/memories.json', json({ dreamId: latest.dreamId, memories: latest.memories }));
  }
  // Each path, or null when this render did not write it.
  const have = (p: string): string | null => (files.has(p) ? p : null);
  files.set('api/index.json', json({
    schema: 1,
    description: 'Dream wiki export. Advisory data; nothing here has been applied to memory.',
    latest: latest?.dreamId ?? null,
    sessions: sessions.map((s) => ({ dreamId: s.dreamId, now: s.now, full: s.full, file: 'api/sessions/' + sessionSlug(s.dreamId) + '.json' })),
    // Dreams saved as stubs (inputs and engine unchanged); never the latest.
    unchanged: stubs.map((s) => ({ dreamId: s.dreamId, now: s.now, stubOf: s.stubOf ?? null })),
    files: {
      latest: have('api/latest.json'), ideas: have('api/ideas.json'), memories: have('api/memories.json'), project: have('api/project.json'),
      search: have('api/search.js'), graph: have('api/graph.js'),
      notes: (opts.notes ?? []).filter((n) => !n.generated).map((n) => 'notes/' + n.slug + '.html'),
      generatedNotes: (opts.notes ?? []).filter((n) => n.generated).map((n) => 'notes/' + n.slug + '.html'),
    },
  }));
}
