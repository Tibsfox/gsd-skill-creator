/**
 * Idea lineage and dream history. Pure: takes every persisted session record
 * (and, for the page, the operator's idea decisions) and returns data, an HTML
 * page or markdown. No clock is read; every ordering has explicit
 * tie-breakers, so the same records give byte-identical output.
 *
 * - ideaLineage follows each idea id across dreams: which dreams saw it, its
 *   freshness and rank in each, status changes, first and last seen, and the
 *   dream in which it was closed (done or dismissed).
 * - renderLineagePage renders lineage.html: one filterable table of the 200
 *   ideas whose lineage changed most recently, with an inline SVG sparkline of
 *   freshness per idea. Works from file:// (no network, no external assets).
 * - formatHistoryMarkdown renders one line per dream for a CLI listing.
 *
 * Privacy: records pass through scrubRecordWithheld (wiki.ts) before anything is
 * read, ideas whose title matches the withheld pattern are dropped again, and
 * every rendered string goes through scrubHomePaths. Memory bodies are never
 * available here; idea notes are not rendered.
 *
 * @module dream/lineage
 */

import type { DreamSessionRecord } from './types.js';
import { isStubRecord } from './types.js';
import { applyDecisions, type IdeaDecisions, type IdeaEntry, type IdeaStatus, type SeedKind } from './ideation.js';
import { esc, sessionSlug, wikiPage } from './wiki.js';
import { scrubHomePaths } from './session.js';
import { isWithheldText } from './memory-docs.js';
import { scrubDecisionsWithheld, scrubDreamRecord } from './privacy.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** One sighting of an idea in one dream. */
export interface LineagePoint {
  dreamId: string;
  /** Dream time, epoch ms. */
  now: number;
  freshness: number;
  /** 1-based position in that dream's ranked idea list (after scrubbing). */
  rank: number;
  status: IdeaStatus;
}

/** A status change; from is null for the first sighting. */
export interface StatusChange {
  dreamId: string;
  now: number;
  from: IdeaStatus | null;
  to: IdeaStatus;
}

/** Everything known about one idea id across dreams. */
export interface IdeaLineage {
  id: string;
  /** Title as last seen. */
  title: string;
  /** Kinds as last seen. */
  kinds: SeedKind[];
  /** Sightings, oldest first. */
  points: LineagePoint[];
  /** Status changes, oldest first; the first entry is the first sighting. */
  statusChanges: StatusChange[];
  firstSeen: { dreamId: string; now: number };
  lastSeen: { dreamId: string; now: number };
  /** Status as last seen (with decisions overlaid on the newest dream when given). */
  status: IdeaStatus;
  /** Dream of the latest transition into done or dismissed; null when not closed now. */
  closedIn: string | null;
  /** Seen in the newest dream that lists ideas. */
  present: boolean;
  /** For an idea no longer listed: the first idea-listing dream after its last sighting. */
  fadedIn: string | null;
  /** Time of the latest change: first sighting, status change or fading. */
  lastChange: number;
}

const CLOSED = (s: IdeaStatus): boolean => s === 'done' || s === 'dismissed';
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const clean = (s: unknown): string => scrubHomePaths(String(s ?? ''));
const h = (s: unknown): string => esc(clean(s));

/** Scrubbed records (current withheld ids applied), oldest first. */
function ascending(records: readonly DreamSessionRecord[], withheldIds?: ReadonlySet<string>): DreamSessionRecord[] {
  return records.map((r) => scrubDreamRecord(r, withheldIds)).sort((a, b) => a.now - b.now || cmp(a.dreamId, b.dreamId));
}

function visibleIdeas(r: DreamSessionRecord): IdeaEntry[] {
  return (r.ideas ?? []).filter((i) => !isWithheldText(i.title) && !isWithheldText(i.id));
}

/**
 * Lineage of every idea across the records. Records without an ideas list
 * (written before the lucid phase existed) are not observations: an idea is
 * not counted as absent from them. When decisions are given they are overlaid
 * on the newest idea-listing dream only, as the wiki does at render time.
 */
export function ideaLineage(records: readonly DreamSessionRecord[], decisions?: IdeaDecisions, withheldIds?: ReadonlySet<string>): Map<string, IdeaLineage> {
  const dreams = ascending(records, withheldIds).filter((r) => Array.isArray(r.ideas));
  const out = new Map<string, IdeaLineage>();
  const lastIdx = new Map<string, number>();
  dreams.forEach((r, k) => {
    let ideas = visibleIdeas(r);
    if (decisions && k === dreams.length - 1) ideas = applyDecisions(ideas, scrubDecisionsWithheld(decisions, withheldIds) ?? {});
    ideas.forEach((i, pos) => {
      const point: LineagePoint = { dreamId: r.dreamId, now: r.now, freshness: Number(i.freshness) || 0, rank: pos + 1, status: i.status };
      const cur = out.get(i.id);
      if (!cur) {
        out.set(i.id, {
          id: i.id, title: i.title, kinds: [...i.kinds], points: [point],
          statusChanges: [{ dreamId: r.dreamId, now: r.now, from: null, to: i.status }],
          firstSeen: { dreamId: r.dreamId, now: r.now }, lastSeen: { dreamId: r.dreamId, now: r.now },
          status: i.status, closedIn: CLOSED(i.status) ? r.dreamId : null,
          present: false, fadedIn: null, lastChange: r.now,
        });
      } else {
        if (cur.points.some((p) => p.dreamId === r.dreamId)) return; // duplicate id within one dream
        cur.points.push(point);
        if (i.status !== cur.status) {
          cur.statusChanges.push({ dreamId: r.dreamId, now: r.now, from: cur.status, to: i.status });
          if (CLOSED(i.status) && !CLOSED(cur.status)) cur.closedIn = r.dreamId;
          if (!CLOSED(i.status)) cur.closedIn = null;
          cur.lastChange = r.now;
        }
        // Reappearing after a gap is a change too.
        if ((lastIdx.get(i.id) as number) < k - 1) cur.lastChange = r.now;
        cur.status = i.status;
        cur.title = i.title;
        cur.kinds = [...i.kinds];
        cur.lastSeen = { dreamId: r.dreamId, now: r.now };
      }
      lastIdx.set(i.id, k);
    });
  });
  const newest = dreams.length - 1;
  for (const l of out.values()) {
    const k = lastIdx.get(l.id) as number;
    l.present = k === newest;
    if (!l.present) {
      const next = dreams[k + 1];
      l.fadedIn = next.dreamId;
      l.lastChange = Math.max(l.lastChange, next.now);
    }
  }
  return out;
}

// ─── Page ────────────────────────────────────────────────────────────────────

/** Rows shown at most on the lineage page. */
export const LINEAGE_MAX_ROWS = 200;

const LINEAGE_CSS = '<style>.spark{display:block}.spark polyline{fill:none;stroke:#7fd1b9;stroke-width:1.5}.spark circle{fill:#7fd1b9}' +
  '.spark .gap{fill:currentColor;fill-opacity:0.2}.st-open{color:#8fb4ff}.st-accepted{color:#e6c36a}.st-done{color:#7fd1b9}.st-dismissed{color:#9aa1bd}</style>';

const FILTER_JS = "(function(){var q=document.getElementById('q');if(!q)return;q.addEventListener('input',function(){var v=q.value.toLowerCase();" +
  "document.querySelectorAll('[data-k]').forEach(function(r){r.style.display=r.getAttribute('data-k').indexOf(v)>=0?'':'none';});});})();";

/** The shared wiki shell (wiki.ts wikiPage, depth 0) with the lineage styles and the filter script. */
function page(title: string, body: string): string {
  return wikiPage(title, 0, body, { head: LINEAGE_CSS, tail: '<script>' + FILTER_JS + '</script>' });
}

/** Idea-listing dreams drawn in a sparkline at most (the newest ones). */
export const SPARK_WINDOW = 30;

/**
 * Freshness sparkline over the given dream ids (x = dream index), so a dream
 * in which the idea was absent shows as a gap with a faint tick. The page
 * passes the newest SPARK_WINDOW idea-listing dreams.
 */
export function sparklineSvg(points: readonly LineagePoint[], dreamIds: readonly string[], width = 120, height = 24): string {
  const n = dreamIds.length;
  const at = new Map(points.map((p) => [p.dreamId, p]));
  const pad = 3;
  const x = (k: number): number => (n <= 1 ? width / 2 : pad + (k * (width - 2 * pad)) / (n - 1));
  const y = (f: number): number => pad + (1 - Math.max(0, Math.min(1, f))) * (height - 2 * pad);
  const r1 = (v: number): string => String(Math.round(v * 10) / 10);
  let runs: string[][] = [];
  let run: string[] = [];
  let gaps = '';
  dreamIds.forEach((id, k) => {
    const p = at.get(id);
    if (p) run.push(r1(x(k)) + ',' + r1(y(p.freshness)));
    else {
      if (run.length) runs.push(run);
      run = [];
      gaps += '<rect class="gap" x="' + r1(x(k) - 0.5) + '" y="' + (height - pad) + '" width="1" height="' + pad + '"/>';
    }
  });
  if (run.length) runs.push(run);
  const marks = runs.map((r) => (r.length === 1
    ? '<circle cx="' + r[0].split(',')[0] + '" cy="' + r[0].split(',')[1] + '" r="2"/>'
    : '<polyline points="' + r.join(' ') + '"/>')).join('');
  const seen = points.filter((p) => dreamIds.includes(p.dreamId));
  const label = seen.length === 0 ? 'Not listed in the last ' + n + ' dreams'
    : 'Freshness ' + seen[0].freshness.toFixed(2) + ' → ' + seen[seen.length - 1].freshness.toFixed(2) + ', listed in ' + seen.length + ' of the last ' + n + ' dreams';
  return '<svg class="spark" xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" role="img"><title>' + esc(label) + '</title>' + gaps + marks + '</svg>';
}

function sessionLink(dreamId: string): string {
  return '<a href="sessions/' + esc(sessionSlug(dreamId)) + '.html">' + h(dreamId) + '</a>';
}

function statusSpan(s: IdeaStatus): string {
  return '<span class="st-' + esc(s) + '">' + esc(s) + '</span>';
}

/** Order for the page: latest change first, then latest rank, then id. */
function byRecency(a: IdeaLineage, b: IdeaLineage): number {
  const ra = a.points[a.points.length - 1].rank, rb = b.points[b.points.length - 1].rank;
  return b.lastChange - a.lastChange || ra - rb || cmp(a.id, b.id);
}

/**
 * Render lineage.html (wiki root). One table of the LINEAGE_MAX_ROWS ideas
 * whose lineage changed most recently, a filter box, and a freshness
 * sparkline per idea.
 */
export function renderLineagePage(records: readonly DreamSessionRecord[], decisions: IdeaDecisions = {}, withheldIds?: ReadonlySet<string>): string {
  const lineage = [...ideaLineage(records, decisions, withheldIds).values()].filter((l) => !isWithheldText(l.title));
  const dreams = ascending(records, withheldIds).filter((r) => Array.isArray(r.ideas));
  const dreamIds = dreams.map((r) => r.dreamId).slice(-SPARK_WINDOW);
  if (dreams.length === 0) {
    return page('Idea lineage', '<h1>Idea lineage</h1><p class="dim">No dream with ideas yet.</p>');
  }
  const rows = [...lineage].sort(byRecency).slice(0, LINEAGE_MAX_ROWS);
  const present = lineage.filter((l) => l.present).length;
  const closed = lineage.filter((l) => l.closedIn !== null).length;
  const faded = lineage.filter((l) => !l.present).length;
  const tiles = [['dreams with ideas', dreams.length], ['ideas tracked', lineage.length], ['listed now', present], ['closed', closed], ['faded', faded]]
    .map(([k, v]) => '<div class="tile"><b>' + esc(v) + '</b><span>' + esc(k) + '</span></div>').join('');
  const tr = rows.map((l) => {
    const last = l.points[l.points.length - 1];
    const first = l.points[0];
    const changes = l.statusChanges.slice(1).map((c) => esc(c.from ?? '') + ' → ' + statusSpan(c.to) + ' <span class="dim">(' + sessionLink(c.dreamId) + ')</span>').join('<br>');
    const fate = l.closedIn ? 'closed in ' + sessionLink(l.closedIn) : l.fadedIn ? 'faded in ' + sessionLink(l.fadedIn) : '';
    const k = (l.title + ' ' + l.id + ' ' + l.status + ' ' + l.kinds.join(' ') + (l.present ? ' present' : ' faded') + (l.closedIn ? ' closed' : '')).toLowerCase();
    return '<tr data-k="' + h(k) + '"><td>' + (l.present ? '<a href="ideas.html#' + esc(l.id) + '">' + h(l.title) + '</a>' : '<b>' + h(l.title) + '</b>') + '<div class="small dim">' + h(l.id) + ' · ' + h(l.kinds.join(', ')) + '</div></td>' +
      '<td>' + statusSpan(l.status) + (fate ? '<div class="small dim">' + fate + '</div>' : '') + '</td>' +
      '<td>' + l.points.length + ' / ' + dreams.length + '</td>' +
      '<td class="small">' + sessionLink(l.firstSeen.dreamId) + '</td><td class="small">' + sessionLink(l.lastSeen.dreamId) + '</td>' +
      '<td>' + (first.rank === last.rank || l.points.length === 1 ? String(last.rank) : first.rank + ' → ' + last.rank) + '</td>' +
      '<td>' + sparklineSvg(l.points, dreamIds) + '<div class="small dim">' + last.freshness.toFixed(2) + '</div></td>' +
      '<td class="small">' + (changes || '<span class="dim">none</span>') + '</td></tr>';
  }).join('');
  const body = '<h1>Idea lineage</h1><p class="dim">Each idea followed across dreams: how many dreams listed it, its first and last sighting, its rank in the first and the latest sighting, ' +
    'its freshness over the last ' + SPARK_WINDOW + ' dreams (a gap tick marks a dream that did not list it), and every status change. An idea is closed when its status turned done or dismissed, and faded when a later dream stopped listing it. ' +
    'Shown: the ' + rows.length + ' of ' + lineage.length + ' ideas whose lineage changed most recently. Operator decisions are overlaid on the newest dream. Withheld material is never listed.</p>' +
    '<div class="tiles">' + tiles + '</div>' +
    '<input type="search" id="q" placeholder="Filter ideas (try: open, closed, faded, paper, idea-)">' +
    '<table><tr><th>Idea</th><th>Status</th><th>Dreams</th><th>First seen</th><th>Last seen</th><th>Rank</th><th>Freshness</th><th>Status changes</th></tr>' + tr + '</table>';
  return page('Idea lineage', body);
}

// ─── History ─────────────────────────────────────────────────────────────────

function isoMinute(ms: number): string {
  return Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + 'Z' : 'unknown time';
}

function signed(n: number): string {
  return (n > 0 ? '+' : n < 0 ? '-' : '±') + Math.abs(n);
}

/**
 * Markdown dream history, newest first: one line per dream with its id, time,
 * counts, phases and findings, ideas open and closed, and the change from the
 * dream before it (ideas new, faded, closed, reopened; findings delta).
 * Only numbers and dream ids are printed, never idea or memory text.
 */
export function formatHistoryMarkdown(records: readonly DreamSessionRecord[], withheldIds?: ReadonlySet<string>): string {
  const asc = ascending(records, withheldIds);
  if (asc.length === 0) return '# Dream history\n\nNo dream sessions yet.\n';
  const lines: string[] = [];
  let prevIdeas: Map<string, IdeaStatus> | null = null;
  let prevFindings: number | null = null;
  for (const r of asc) {
    // A stub (inputs and engine unchanged) is listed but does not reset the deltas.
    if (isStubRecord(r)) {
      lines.push('- **' + clean(r.dreamId) + '** ' + isoMinute(r.now) + (r.full ? ' (full)' : '') + ' · unchanged inputs (same as ' + clean(r.stubOf ?? '') + ')');
      continue;
    }
    const ideas = r.ideas ? visibleIdeas(r) : null;
    const findings = r.phases.reduce((s, p) => s + p.findings.length, 0);
    const parts: string[] = [];
    parts.push('**' + clean(r.dreamId) + '** ' + isoMinute(r.now) + (r.full ? ' (full)' : ''));
    parts.push('docs ' + r.counts.docs + ', withheld ' + r.counts.withheld + ', signals ' + r.counts.signals + ', sessions ' + r.counts.sessionsSinceLast);
    parts.push('phases ' + r.phases.length + ', findings ' + findings);
    let delta: string[] = [];
    if (ideas) {
      const closed = ideas.filter((i) => CLOSED(i.status)).length;
      parts.push('ideas ' + (ideas.length - closed) + ' open, ' + closed + ' closed');
      const cur = new Map(ideas.map((i) => [i.id, i.status]));
      if (prevIdeas) {
        const before = prevIdeas;
        const added = [...cur.keys()].filter((id) => !before.has(id)).length;
        const fadedN = [...before.keys()].filter((id) => !cur.has(id)).length;
        const closedN = [...cur].filter(([id, s]) => before.has(id) && CLOSED(s) && !CLOSED(before.get(id) as IdeaStatus)).length;
        const reopened = [...cur].filter(([id, s]) => before.has(id) && !CLOSED(s) && CLOSED(before.get(id) as IdeaStatus)).length;
        delta.push('ideas +' + added + ' new, -' + fadedN + ' faded, ' + closedN + ' closed' + (reopened ? ', ' + reopened + ' reopened' : ''));
      }
      prevIdeas = cur;
    } else {
      parts.push('ideas n/a');
    }
    if (prevFindings !== null) delta.push('findings ' + signed(findings - prevFindings));
    prevFindings = findings;
    parts.push(delta.length ? 'Δ ' + delta.join('; ') : 'Δ first dream');
    lines.push('- ' + parts.join(' · '));
  }
  return '# Dream history\n\n' + asc.length + ' dream' + (asc.length === 1 ? '' : 's') + ', newest first.\n\n' + lines.reverse().join('\n') + '\n';
}
