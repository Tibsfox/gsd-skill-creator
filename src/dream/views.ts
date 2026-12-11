/**
 * Extra dream wiki views: the memory graph, the timeline and the dream
 * journal. Pure: takes every persisted session record and returns a map of
 * wiki-relative path to file content. No clock is read; all ordering has
 * explicit tie-breakers, so the same records give byte-identical output.
 *
 * Every page works from file://: data ships as a script that assigns
 * window.DREAM_GRAPH (no XHR), charts are inline SVG, and there are no
 * external libraries, CDNs or absolute links.
 *
 * Privacy: records are passed through scrubRecord first, notes flagged
 * withheld are dropped as well, and every rendered string goes through
 * scrubHomePaths. Memory bodies are never available here.
 *
 * @module dream/views
 */

import type { DreamFinding, DreamSessionRecord, MemoryNote } from './types.js';
import { isStubRecord } from './types.js';
import { applyDecisions, type IdeaDecisions, type IdeaEntry } from './ideation.js';
import { esc, memorySlug, sessionSlug, scrubDecisions, wikiPage } from './wiki.js';
import { isWithheldText } from './memory-docs.js';
import { withheldMatcher, scrubDreamRecord } from './privacy.js';
import { scrubHomePaths } from './session.js';

/** Options for renderExtraViews. */
export interface ExtraViewOptions {
  /** Operator idea decisions; shown as the journal's "since the latest dream" entry. */
  decisions?: IdeaDecisions;
  /** Memory ids withheld now for reasons a stored record cannot show (MEMORY.md index flags). */
  withheldIds?: ReadonlySet<string>;
  /**
   * Ready-made HTML badge for a finding of a dream (wiki.ts verdictBadge over
   * the reviewer's verdict ledger), or '' when it has none. Appended after the
   * finding's link in the journal; the lists themselves are not changed by it.
   */
  findingBadge?: (dreamId: string, findingId: string) => string;
}

/** Edge kinds in the memory graph. */
export type GraphEdgeKind = 'link' | 'echo' | 'rule';

export interface GraphNode {
  id: string;
  slug: string;
  name: string;
  type: string;
  /** Number of incident edges. */
  degree: number;
}

export interface GraphEdge {
  /** Index into nodes. */
  a: number;
  b: number;
  kind: GraphEdgeKind;
  /** Finding title for echo/rule edges. */
  label?: string;
}

export interface DreamGraph {
  dreamId: string | null;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const DAY = 86_400_000;
const WEEK = 7 * DAY;
/** Findings with more members than this are joined as a chain, not a clique. */
const CLIQUE_MAX = 12;

const clean = (s: unknown): string => scrubHomePaths(String(s ?? ''));
const h = (s: unknown): string => esc(clean(s));
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const VIEW_CSS = '<style>.viz{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px;overflow-x:auto}' +
  '.viz svg{display:block}.legend span{display:inline-block;margin-right:14px;font-size:12.5px}.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:middle}' +
  '#graph{display:block;width:100%;height:600px;border-radius:10px;border:1px solid var(--line);background:var(--panel);cursor:pointer}' +
  '.entry{border-left:3px solid var(--acc);padding:2px 0 2px 14px;margin:18px 0}</style>';

/** The shared wiki shell (wiki.ts wikiPage) with the view styles. */
function page(title: string, depth: number, body: string, tail = ''): string {
  return wikiPage(title, depth, body, { head: VIEW_CSS, tail });
}

/**
 * Records scrubbed for rendering, newest first, with withheld notes removed.
 * Stub records (unchanged inputs; no phases, memories or ideas) are left out,
 * so the latest view and the journal diff only full dreams.
 */
function prepare(records: readonly DreamSessionRecord[], withheldIds?: ReadonlySet<string>): DreamSessionRecord[] {
  return records.filter((r) => !isStubRecord(r)).map((r) => scrubDreamRecord(r, withheldIds)).map((r) => {
    const hidden = new Set(r.memories.filter((m) => m.withheld).map((m) => m.id));
    if (hidden.size === 0) return r;
    return {
      ...r,
      memories: r.memories.filter((m) => !hidden.has(m.id)),
      phases: r.phases.map((p) => ({ ...p, findings: p.findings.map((f) => ({ ...f, memoryIds: f.memoryIds.filter((id) => !hidden.has(id)) })) })),
    };
  }).sort((a, b) => b.now - a.now || cmp(b.dreamId, a.dreamId));
}

// ─── Graph ───────────────────────────────────────────────────────────────────

/** True for a finding that groups memories as an echo family or a rule candidate. */
function groupKind(phaseId: string, f: DreamFinding): GraphEdgeKind | null {
  if (phaseId === 'echo') return 'echo';
  if (phaseId === 'replay' && /^Failure cluster/i.test(f.title)) return 'rule';
  return null;
}

/** Build the memory graph from the newest record. Withheld memories are not nodes. */
export function buildDreamGraph(records: readonly DreamSessionRecord[]): DreamGraph {
  const latest = prepare(records)[0];
  if (!latest) return { dreamId: null, nodes: [], edges: [] };
  const mems = [...latest.memories].filter((m) => !m.withheld).sort((a, b) => cmp(a.id, b.id));
  const index = new Map<string, number>();
  mems.forEach((m, i) => index.set(m.id, i));
  const resolve = new Map<string, number>();
  for (const m of mems) {
    const i = index.get(m.id) as number;
    for (const k of [m.name, m.id, m.id.replace(/\.md$/, '')]) if (!resolve.has(k)) resolve.set(k, i);
  }
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();
  const add = (a: number, b: number, kind: GraphEdgeKind, label?: string): void => {
    if (a === b) return;
    const [x, y] = a < b ? [a, b] : [b, a];
    const key = x + ':' + y + ':' + kind;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push(label === undefined ? { a: x, b: y, kind } : { a: x, b: y, kind, label: clean(label) });
  };
  mems.forEach((m, i) => { for (const l of m.links) { const j = resolve.get(l); if (j !== undefined) add(i, j, 'link'); } });
  for (const p of latest.phases) for (const f of p.findings) {
    const kind = groupKind(p.id, f);
    if (!kind) continue;
    const ids = [...new Set(f.memoryIds)].map((id) => index.get(id)).filter((x): x is number => x !== undefined).sort((a, b) => a - b);
    if (ids.length <= CLIQUE_MAX) {
      for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) add(ids[x], ids[y], kind, f.title);
    } else {
      for (let x = 1; x < ids.length; x++) add(ids[x - 1], ids[x], kind, f.title);
    }
  }
  edges.sort((e, f) => e.a - f.a || e.b - f.b || cmp(e.kind, f.kind));
  const degree = new Array<number>(mems.length).fill(0);
  for (const e of edges) { degree[e.a]++; degree[e.b]++; }
  return {
    dreamId: latest.dreamId,
    nodes: mems.map((m, i) => ({ id: clean(m.id), slug: memorySlug(m.id), name: clean(m.name), type: clean(m.type), degree: degree[i] })),
    edges,
  };
}

/** JSON safe to embed in a script: no closing tags, no line separators. */
function scriptJson(v: unknown): string {
  return JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const TYPE_COLORS: Record<string, string> = {
  feedback: '#e6c36a', project: '#8fb4ff', reference: '#7fd1b9', user: '#d79bff', unknown: '#9aa1bd',
};
const EXTRA_COLORS = ['#ff8a7a', '#6ad0e6', '#b8e66a', '#e69a6a', '#c0c4d8'];

function typeColors(types: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  let k = 0;
  for (const t of types) out.set(t, TYPE_COLORS[t] ?? EXTRA_COLORS[k++ % EXTRA_COLORS.length]);
  return out;
}

const EDGE_COLORS: Record<GraphEdgeKind, string> = { link: '#8fb4ff', echo: '#e6c36a', rule: '#ff8a7a' };

/** Small seeded force layout in vanilla JS; reads window.DREAM_GRAPH and window.DREAM_COLORS. */
const GRAPH_JS = String.raw`(function(){
var G=window.DREAM_GRAPH,C=window.DREAM_COLORS||{},cv=document.getElementById('graph'),info=document.getElementById('info');
if(!G||!cv||!G.nodes.length){if(info)info.textContent='No memories to draw.';return;}
var n=G.nodes.length,E=G.edges,P=[],i,j,k;
var seed=1;function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
for(i=0;i<n;i++){var a=i*2.399963,r=Math.sqrt(i+1)*12;P.push({x:Math.cos(a)*r,y:Math.sin(a)*r,vx:0,vy:0});}
var adj=[];for(i=0;i<n;i++)adj.push([]);E.forEach(function(e){adj[e.a].push(e);adj[e.b].push(e);});
for(k=0;k<320;k++){var t=1-k/320;
 for(i=0;i<n;i++){var p=P[i];p.vx-=p.x*0.004;p.vy-=p.y*0.004;
  for(j=i+1;j<n;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy+0.01;if(d2>90000)continue;var f=120/d2;p.vx+=dx*f;p.vy+=dy*f;q.vx-=dx*f;q.vy-=dy*f;}}
 E.forEach(function(e){var p=P[e.a],q=P[e.b],dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy)+0.01,f=(d-40)*0.02;p.vx+=dx/d*f;p.vy+=dy/d*f;q.vx-=dx/d*f;q.vy-=dy/d*f;});
 for(i=0;i<n;i++){P[i].x+=Math.max(-8,Math.min(8,P[i].vx))*t;P[i].y+=Math.max(-8,Math.min(8,P[i].vy))*t;P[i].vx*=0.5;P[i].vy*=0.5;}}
rnd();
var sel=-1,view={s:1,x:0,y:0};
function fit(){var w=cv.clientWidth,hh=cv.clientHeight,mx=1e9,Mx=-1e9,my=1e9,My=-1e9;P.forEach(function(p){mx=Math.min(mx,p.x);Mx=Math.max(Mx,p.x);my=Math.min(my,p.y);My=Math.max(My,p.y);});
 view.s=Math.min((w-40)/Math.max(1,Mx-mx),(hh-40)/Math.max(1,My-my),4);view.x=w/2-(mx+Mx)/2*view.s;view.y=hh/2-(my+My)/2*view.s;}
function sx(p){return p.x*view.s+view.x;}function sy(p){return p.y*view.s+view.y;}
function rad(i){return 3+Math.min(6,Math.sqrt(G.nodes[i].degree));}
function draw(){var dpr=window.devicePixelRatio||1,w=cv.clientWidth,hh=cv.clientHeight;cv.width=w*dpr;cv.height=hh*dpr;var g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,hh);
 E.forEach(function(e){var hot=sel===e.a||sel===e.b;g.strokeStyle=(C.edges&&C.edges[e.kind])||'#888';g.globalAlpha=sel<0?0.45:(hot?0.95:0.08);g.lineWidth=hot?1.6:0.8;g.beginPath();g.moveTo(sx(P[e.a]),sy(P[e.a]));g.lineTo(sx(P[e.b]),sy(P[e.b]));g.stroke();});
 for(i=0;i<n;i++){var nd=G.nodes[i];g.globalAlpha=sel<0||sel===i||adj[sel].some(function(e){return e.a===i||e.b===i;})?1:0.25;g.fillStyle=(C.types&&C.types[nd.type])||'#9aa1bd';g.beginPath();g.arc(sx(P[i]),sy(P[i]),rad(i)+(sel===i?3:0),0,6.2832);g.fill();}
 g.globalAlpha=1;}
function show(i){info.textContent='';if(i<0){info.textContent='Click a memory to see its name, type and connections.';return;}
 var nd=G.nodes[i],a=document.createElement('a');a.href='memories/'+encodeURIComponent(nd.slug)+'.html';a.textContent=nd.name;
 var b=document.createElement('b');b.appendChild(a);info.appendChild(b);info.appendChild(document.createTextNode(' · '+nd.type+' · '+nd.degree+' connections'));
 var ul=document.createElement('ul');ul.className='small';adj[i].slice(0,30).forEach(function(e){var o=G.nodes[e.a===i?e.b:e.a],li=document.createElement('li'),l=document.createElement('a');l.href='memories/'+encodeURIComponent(o.slug)+'.html';l.textContent=o.name;li.appendChild(document.createTextNode(e.kind+': '));li.appendChild(l);if(e.label)li.appendChild(document.createTextNode(' ('+e.label+')'));ul.appendChild(li);});
 info.appendChild(ul);}
cv.addEventListener('click',function(ev){var r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,best=-1,bd=196;
 for(i=0;i<n;i++){var dx=sx(P[i])-x,dy=sy(P[i])-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=i;}}sel=best;show(best);draw();});
window.addEventListener('resize',function(){fit();draw();});fit();draw();show(-1);
})();`;

function renderGraph(files: Map<string, string>, records: readonly DreamSessionRecord[]): void {
  const g = buildDreamGraph(records);
  const types = [...new Set(g.nodes.map((n) => n.type))].sort(cmp);
  const colors = typeColors(types);
  const counts = { link: 0, echo: 0, rule: 0 } as Record<GraphEdgeKind, number>;
  for (const e of g.edges) counts[e.kind]++;
  files.set('api/graph.js', '/* Dream memory graph. Generated; advisory data only. */\nwindow.DREAM_GRAPH = ' + scriptJson(g) + ';\n' +
    'window.DREAM_COLORS = ' + scriptJson({ types: Object.fromEntries(colors), edges: EDGE_COLORS }) + ';\n');
  const legend = '<div class="legend small">' + types.map((t) => '<span><i style="background:' + colors.get(t) + '"></i>' + h(t) + '</span>').join('') + '</div>' +
    '<div class="legend small">' + (Object.keys(EDGE_COLORS) as GraphEdgeKind[]).map((k) => '<span><i style="background:' + EDGE_COLORS[k] + '"></i>' + k + ' (' + counts[k] + ')</span>').join('') + '</div>';
  const body = '<h1>Memory graph</h1><p class="dim">Memories from ' + (g.dreamId ? '<a href="sessions/' + esc(sessionSlug(g.dreamId)) + '.html">' + h(g.dreamId) + '</a>' : 'no dream yet') +
    ' as nodes, coloured by type. Edges: <b>link</b> is a [[link]] in the memory (shown as a backlink on the target), <b>echo</b> joins members of one echo family, <b>rule</b> joins memories of one failure cluster (a rule candidate). ' +
    'Withheld memories are left out entirely. Click a node for its name, type and connections.</p>' +
    '<div class="tiles"><div class="tile"><b>' + g.nodes.length + '</b><span>memories</span></div><div class="tile"><b>' + g.edges.length + '</b><span>edges</span></div>' +
    '<div class="tile"><b>' + g.nodes.filter((n) => n.degree === 0).length + '</b><span>unconnected</span></div></div>' + legend +
    '<canvas id="graph"></canvas><div class="card" id="info"></div>';
  files.set('graph.html', page('Memory graph', 0, body, '<script src="api/graph.js"></script><script>' + GRAPH_JS + '</script>'));
}

// ─── Timeline ────────────────────────────────────────────────────────────────

/** Monday 00:00 UTC of the ISO week containing ms. */
export function isoWeekStart(ms: number): number {
  const d = Math.floor(ms / DAY) * DAY;
  const dow = (new Date(d).getUTCDay() + 6) % 7; // Monday = 0
  return d - dow * DAY;
}

/** ISO week label, e.g. 2026-W49. */
export function isoWeekLabel(ms: number): string {
  const thursday = isoWeekStart(ms) + 3 * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const week = Math.floor((thursday - jan1) / WEEK) + 1;
  return year + '-W' + String(week).padStart(2, '0');
}

/** Weeks shown at most; older writes are counted in a note. */
const MAX_WEEKS = 104;

function renderTimeline(files: Map<string, string>, records: readonly DreamSessionRecord[], stubs: readonly DreamSessionRecord[] = []): void {
  const latest = records[0];
  const mems: MemoryNote[] = (latest?.memories ?? []).filter((m) => Number.isFinite(m.modifiedMs) && m.modifiedMs > 0);
  const dreams = [...records].filter((r) => r.now > 0).sort((a, b) => a.now - b.now || cmp(a.dreamId, b.dreamId));
  const dreamNow = new Map(records.map((r) => [r.dreamId, r.now]));
  const firstSeen = new Map<number, number>(); // week start -> new ideas
  for (const i of latest?.ideas ?? []) {
    const t = dreamNow.get(i.firstSeen);
    if (t === undefined || t <= 0) continue;
    const w = isoWeekStart(t);
    firstSeen.set(w, (firstSeen.get(w) ?? 0) + 1);
  }
  const stamps = [...mems.map((m) => m.modifiedMs), ...dreams.map((d) => d.now)];
  if (!latest || stamps.length === 0) {
    files.set('timeline.html', page('Timeline', 0, '<h1>Timeline</h1><p class="dim">No dream sessions yet.</p>'));
    return;
  }
  const last = isoWeekStart(Math.max(...stamps));
  const first = Math.max(isoWeekStart(Math.min(...stamps)), last - (MAX_WEEKS - 1) * WEEK);
  const weeks: number[] = [];
  for (let w = first; w <= last; w += WEEK) weeks.push(w);
  const typeTotals = new Map<string, number>();
  for (const m of mems) typeTotals.set(m.type, (typeTotals.get(m.type) ?? 0) + 1);
  const types = [...typeTotals.keys()].sort((a, b) => (typeTotals.get(b) as number) - (typeTotals.get(a) as number) || cmp(a, b));
  const colors = typeColors(types);
  const grid = new Map<number, Map<string, number>>();
  let older = 0;
  for (const m of mems) {
    const w = isoWeekStart(m.modifiedMs);
    if (w < first) { older++; continue; }
    const row = grid.get(w) ?? new Map<string, number>();
    row.set(m.type, (row.get(m.type) ?? 0) + 1);
    grid.set(w, row);
  }
  const total = (w: number) => [...(grid.get(w)?.values() ?? [])].reduce((s, n) => s + n, 0);
  const maxW = Math.max(1, ...weeks.map(total));
  const bw = Math.max(6, Math.min(24, Math.floor(1000 / weeks.length)));
  const left = 40, top = 30, ch = 220, bottom = 60;
  const width = left + weeks.length * bw + 20, height = top + ch + bottom;
  const x = (w: number) => left + Math.round((w - first) / WEEK) * bw;
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" role="img" aria-label="Memory writes per ISO week by type, with dreams marked" font-size="11" fill="currentColor">';
  for (const f of [0, 0.5, 1]) {
    const y = top + ch - Math.round(ch * f);
    svg += '<line x1="' + left + '" x2="' + (width - 20) + '" y1="' + y + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.15"/>' +
      '<text x="' + (left - 6) + '" y="' + (y + 4) + '" text-anchor="end" opacity="0.7">' + Math.round(maxW * f) + '</text>';
  }
  for (const w of weeks) {
    let y = top + ch;
    for (const t of types) {
      const n = grid.get(w)?.get(t) ?? 0;
      if (!n) continue;
      const hgt = Math.max(1, Math.round((n / maxW) * ch));
      y -= hgt;
      svg += '<rect x="' + (x(w) + 1) + '" y="' + y + '" width="' + (bw - 2) + '" height="' + hgt + '" fill="' + colors.get(t) + '"><title>' + esc(isoWeekLabel(w)) + ' · ' + h(t) + ': ' + n + '</title></rect>';
    }
    const fs = firstSeen.get(w);
    if (fs) svg += '<circle cx="' + (x(w) + bw / 2) + '" cy="' + (top - 12) + '" r="' + Math.min(8, 3 + Math.round(Math.sqrt(fs) * 10) / 10) + '" fill="#7fd1b9"><title>' + esc(isoWeekLabel(w)) + ': ' + fs + ' ideas first seen</title></circle>';
  }
  const axisY = top + ch;
  svg += '<line x1="' + left + '" x2="' + (width - 20) + '" y1="' + axisY + '" y2="' + axisY + '" stroke="currentColor" stroke-opacity="0.5"/>';
  const step = Math.max(1, Math.ceil(weeks.length / 12));
  weeks.forEach((w, k) => {
    if (k % step === 0) svg += '<text x="' + (x(w) + bw / 2) + '" y="' + (axisY + 14) + '" text-anchor="middle" opacity="0.7">' + esc(isoWeekLabel(w)) + '</text>';
  });
  for (const d of dreams) {
    if (isoWeekStart(d.now) < first) continue;
    const dx = x(isoWeekStart(d.now)) + Math.round(((d.now - isoWeekStart(d.now)) / WEEK) * bw);
    svg += '<g><title>' + h(d.dreamId) + (d.full ? ' (full)' : '') + '</title><line x1="' + dx + '" x2="' + dx + '" y1="' + top + '" y2="' + (axisY + 22) + '" stroke="#ff8a7a" stroke-dasharray="3 3"/>' +
      '<path d="M' + dx + ' ' + (axisY + 22) + ' l-5 9 h10 z" fill="#ff8a7a"/></g>';
  }
  svg += '</svg>';
  const legend = '<div class="legend small">' + types.map((t) => '<span><i style="background:' + colors.get(t) + '"></i>' + h(t) + ' (' + typeTotals.get(t) + ')</span>').join('') +
    '<span><i style="background:#ff8a7a"></i>dream</span><span><i style="background:#7fd1b9;border-radius:50%"></i>ideas first seen</span></div>';
  const recent = weeks.slice(-12).reverse();
  const table = '<h2>Recent weeks</h2><table><tr><th>Week</th>' + types.map((t) => '<th>' + h(t) + '</th>').join('') + '<th>Total</th><th>Ideas first seen</th><th>Dreams</th></tr>' +
    recent.map((w) => '<tr><td>' + esc(isoWeekLabel(w)) + '</td>' + types.map((t) => '<td>' + (grid.get(w)?.get(t) ?? 0) + '</td>').join('') + '<td>' + total(w) + '</td><td>' + (firstSeen.get(w) ?? 0) + '</td><td class="small">' +
      dreams.filter((d) => isoWeekStart(d.now) === w).map((d) => '<a href="sessions/' + esc(sessionSlug(d.dreamId)) + '.html">' + h(d.dreamId) + '</a>').join(' ') +
      stubs.filter((d) => d.now > 0 && isoWeekStart(d.now) === w).map((d) => ' <a class="dim" href="sessions/' + esc(sessionSlug(d.dreamId)) + '.html" title="unchanged inputs, same as ' + esc(d.stubOf ?? '') + '">' + h(d.dreamId) + ' (unchanged inputs)</a>').join('') + '</td></tr>').join('') + '</table>';
  const body = '<h1>Timeline</h1><p class="dim">Memory writes per ISO week (UTC), stacked by type, from each memory\'s last modification as seen by ' +
    '<a href="sessions/' + esc(sessionSlug(latest.dreamId)) + '.html">' + h(latest.dreamId) + '</a>. A memory edited twice counts once, in the week of its latest edit. Dashed markers are dreams; dots above the bars are weeks in which current ideas were first seen. Withheld memories are not counted.</p>' +
    (older ? '<p class="small dim">' + older + ' older writes before ' + esc(isoWeekLabel(first)) + ' are not drawn.</p>' : '') +
    legend + '<div class="viz">' + svg + '</div>' + table;
  files.set('timeline.html', page('Timeline', 0, body));
}

// ─── Journal ─────────────────────────────────────────────────────────────────

const CLOSED = (s: string) => s === 'done' || s === 'dismissed';

/** Finding identity across dreams: phase and title with counts masked. */
function findingKey(phaseId: string, f: DreamFinding): string {
  return phaseId + '|' + f.title.replace(/\d+/g, '#');
}

interface FindingRef { key: string; phase: string; stage: string; f: DreamFinding }

function findingRefs(r: DreamSessionRecord): Map<string, FindingRef> {
  const out = new Map<string, FindingRef>();
  for (const p of r.phases) {
    if (p.id === 'lucid') continue; // lucid findings mirror ideas, which have their own lists
    for (const f of p.findings) { const key = findingKey(p.id, f); if (!out.has(key)) out.set(key, { key, phase: p.id, stage: p.stage, f }); }
  }
  return out;
}

/** One journal entry: what changed from prev to cur. */
export interface JournalEntry {
  from: string;
  to: string;
  ideasAdded: IdeaEntry[];
  ideasResolved: IdeaEntry[];
  ideasFaded: IdeaEntry[];
  findingsAdded: FindingRef[];
  findingsResolved: FindingRef[];
  findingsFaded: FindingRef[];
}

/**
 * Diff consecutive dreams (records sorted oldest first internally; entries
 * returned newest first). An idea is resolved when its status turned done or
 * dismissed, faded when it is no longer harvested at all. A finding that
 * disappeared is resolved when one of its memories changed or vanished after
 * the earlier dream, and faded otherwise.
 */
export function journalEntries(records: readonly DreamSessionRecord[]): JournalEntry[] {
  const asc = prepare(records).reverse();
  const out: JournalEntry[] = [];
  for (let k = 1; k < asc.length; k++) {
    const prev = asc[k - 1], cur = asc[k];
    const pi = new Map((prev.ideas ?? []).map((i) => [i.id, i]));
    const ci = new Map((cur.ideas ?? []).map((i) => [i.id, i]));
    const byTitle = (a: { title: string }, b: { title: string }) => cmp(a.title, b.title);
    const ideasAdded = prev.ideas ? [...ci.values()].filter((i) => !pi.has(i.id)).sort(byTitle) : [];
    const ideasResolved = [...ci.values()].filter((i) => CLOSED(i.status) && pi.has(i.id) && !CLOSED((pi.get(i.id) as IdeaEntry).status)).sort(byTitle);
    const ideasFaded = cur.ideas ? [...pi.values()].filter((i) => !ci.has(i.id) && !CLOSED(i.status)).sort(byTitle) : [];
    const pf = findingRefs(prev), cf = findingRefs(cur);
    const curMem = new Map(cur.memories.map((m) => [m.id, m]));
    const touched = (f: DreamFinding) => f.memoryIds.some((id) => { const m = curMem.get(id); return !m || m.modifiedMs > prev.now; });
    const byKey = (a: FindingRef, b: FindingRef) => cmp(a.key, b.key);
    const gone = [...pf.values()].filter((r) => !cf.has(r.key));
    out.push({
      from: prev.dreamId, to: cur.dreamId, ideasAdded, ideasResolved, ideasFaded,
      findingsAdded: [...cf.values()].filter((r) => !pf.has(r.key)).sort(byKey),
      findingsResolved: gone.filter((r) => r.f.memoryIds.length > 0 && touched(r.f)).sort(byKey),
      findingsFaded: gone.filter((r) => !(r.f.memoryIds.length > 0 && touched(r.f))).sort(byKey),
    });
  }
  return out.reverse();
}

function list<T>(items: readonly T[], item: (x: T) => string, cap = 12): string {
  if (items.length === 0) return '<p class="small dim">None.</p>';
  const li = (xs: readonly T[]) => '<ul class="small">' + xs.map((x) => '<li>' + item(x) + '</li>').join('') + '</ul>';
  return li(items.slice(0, cap)) + (items.length > cap ? '<details><summary>' + (items.length - cap) + ' more</summary>' + li(items.slice(cap)) + '</details>' : '');
}

function renderJournal(files: Map<string, string>, records: readonly DreamSessionRecord[], opts: ExtraViewOptions): void {
  const entries = journalEntries(records);
  const latest = records[0];
  // ideas.html lists the newest dream that has ideas; an idea no longer there gets no dead link.
  const onBoard = new Set((records.find((r) => r.ideas !== undefined)?.ideas ?? []).map((i) => i.id));
  const ideaLink = (i: IdeaEntry) => (onBoard.has(i.id) ? '<a href="ideas.html#' + esc(i.id) + '">' + h(i.title) + '</a>' : h(i.title) + ' <span class="dim small">(no longer on the board)</span>') + (i.note && !withheldMatcher(opts.withheldIds).hiddenText(i.note) ? ' <span class="dim">(' + h(i.note) + ')</span>' : '');
  const fLink = (dreamId: string) => (r: FindingRef) => '<span class="stage">' + h(r.stage) + '</span> <a href="sessions/' + esc(sessionSlug(dreamId)) + '.html#f-' + esc(r.f.id.replace(/[^A-Za-z0-9_-]/g, '_')) + '">' + h(r.f.title) + '</a>' + (opts.findingBadge?.(dreamId, r.f.id) ?? '');
  // Empty lists are left out: the tiles above already say 0, and six "None." headings bury the changes.
  const sect = (title: string, n: number, inner: string) => (n === 0 ? '' : '<h3>' + esc(title) + ' (' + n + ')</h3>' + inner);
  let body = '<h1>Dream journal</h1><p class="dim">What changed between consecutive dreams, newest first. An idea is <b>resolved</b> when its status became done or dismissed and <b>faded</b> when no source raises it any more. ' +
    'A finding that disappeared counts as resolved when one of its memories was edited or removed after the earlier dream, and as faded otherwise; an incremental dream only replays recent memory, so many findings fade simply by leaving its region.</p>';
  const decisions = scrubDecisions(opts.decisions, opts.withheldIds);
  if (latest?.ideas && decisions) {
    const decided = applyDecisions(latest.ideas, decisions).filter((i) => CLOSED(i.status) && !CLOSED((latest.ideas as IdeaEntry[]).find((o) => o.id === i.id)?.status ?? 'open'))
      .sort((a, b) => cmp(a.title, b.title));
    if (decided.length) body += '<div class="entry"><h2>Since ' + h(latest.dreamId) + '</h2><p class="small dim">Operator decisions in ideas-decisions.json that the next dream will pick up.</p>' + sect('Ideas resolved', decided.length, list(decided, ideaLink)) + '</div>';
  }
  if (entries.length > 1) body += '<p class="small toc">Jump to: ' + entries.map((e) => {
    const n = e.ideasAdded.length + e.ideasResolved.length + e.ideasFaded.length + e.findingsAdded.length + e.findingsResolved.length + e.findingsFaded.length;
    return '<a href="#j-' + esc(sessionSlug(e.to)) + '">' + h(e.to) + '</a> <span class="dim">(' + (n === 0 ? 'no change' : n + ' changes') + ')</span>';
  }).join(' · ') + '</p>';
  if (entries.length === 0) body += '<p>' + (records.length ? 'Only one dream so far; the journal starts with the second.' : 'No dream sessions yet.') + '</p>';
  for (const e of entries) {
    const cur = records.find((r) => r.dreamId === e.to) as DreamSessionRecord;
    const changed = e.ideasAdded.length + e.ideasResolved.length + e.ideasFaded.length + e.findingsAdded.length + e.findingsResolved.length + e.findingsFaded.length;
    body += '<div class="entry" id="j-' + esc(sessionSlug(e.to)) + '"><h2><a href="sessions/' + esc(sessionSlug(e.to)) + '.html">' + h(e.to) + '</a></h2><p class="small dim">After <a href="sessions/' + esc(sessionSlug(e.from)) + '.html">' + h(e.from) + '</a>' +
      (cur.full ? '; full dream over the whole store' : '; incremental dream') + '.</p>' +
      '<div class="tiles">' + ([['ideas added', e.ideasAdded.length], ['ideas resolved', e.ideasResolved.length], ['ideas faded', e.ideasFaded.length],
        ['findings added', e.findingsAdded.length], ['findings resolved', e.findingsResolved.length], ['findings faded', e.findingsFaded.length]] as Array<[string, number]>)
        .map(([k, v]) => '<div class="tile"><b>' + v + '</b><span>' + k + '</span></div>').join('') + '</div>' +
      (changed === 0 ? '<p class="small dim">No idea or finding changed between these two dreams.</p>' : '') +
      sect('Ideas added', e.ideasAdded.length, list(e.ideasAdded, ideaLink)) +
      sect('Ideas resolved', e.ideasResolved.length, list(e.ideasResolved, ideaLink)) +
      sect('Ideas faded', e.ideasFaded.length, list(e.ideasFaded, (i) => h(i.title))) +
      sect('Findings added', e.findingsAdded.length, list(e.findingsAdded, fLink(e.to))) +
      sect('Findings resolved', e.findingsResolved.length, list(e.findingsResolved, fLink(e.from))) +
      sect('Findings faded', e.findingsFaded.length, list(e.findingsFaded, fLink(e.from))) + '</div>';
  }
  files.set('journal.html', page('Dream journal', 0, body));
}

// ─── Entry point ─────────────────────────────────────────────────────────────

/**
 * Render graph.html (+ api/graph.js), timeline.html and journal.html.
 * Paths are relative to the wiki root.
 */
export function renderExtraViews(records: readonly DreamSessionRecord[], opts: ExtraViewOptions = {}): Map<string, string> {
  const files = new Map<string, string>();
  const sorted = prepare(records, opts.withheldIds);
  renderGraph(files, sorted);
  const stubs = records.filter(isStubRecord).sort((a, b) => a.now - b.now || cmp(a.dreamId, b.dreamId));
  renderTimeline(files, sorted, stubs);
  renderJournal(files, sorted, opts);
  return files;
}
