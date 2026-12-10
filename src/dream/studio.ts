/**
 * Dream studio: the creative section of the wiki.
 *
 * Four motion pieces generated from each dream's own data (canvas, no
 * network, no libraries, a static frame under prefers-reduced-motion),
 * hand-written pieces from <wiki>/creative/*.md, and creative prompts that
 * pair distant material the dream surfaced. Everything here reads the
 * already-scrubbed records, so withheld memories never reach a piece.
 *
 * @module dream/studio
 */

import type { DreamSessionRecord } from './types.js';
import type { IdeaEntry } from './ideation.js';

export interface CreativePiece {
  slug: string;
  markdown: string;
}

export interface StudioPage {
  slug: string;
  title: string;
  blurb: string;
  /** How the data maps to the picture. */
  mapping: string;
}

/** The slug gatherNotes gives a creative/*.md file name. */
export function creativeSlug(fileName: string): string {
  return fileName.replace(/\.md$/, '').replace(/[^A-Za-z0-9._-]+/g, '-');
}

/**
 * Rewrite markdown links between creative pieces so they work in the wiki: a
 * piece in creative/NN-x.md is rendered to studio/w-NN-x.html, so a relative
 * link to a sibling ('05-letter.md', './05-letter.md#part') becomes
 * 'w-05-letter.html' (fragment kept). Only targets whose slug is in the
 * creative set are touched; other links, absolute URLs and paths with a
 * directory are left as written. Apply to the markdown before renderMarkdown.
 */
export function rewriteCreativeLinks(markdown: string, slugs: Iterable<string>): string {
  const known = new Set(slugs);
  return markdown.replace(/\]\((?:\.\/)?([^)\s/#?]+\.md)(#[^)\s]*)?\)/g, (m, file: string, frag: string | undefined) => {
    const slug = creativeSlug(file);
    return known.has(slug) ? '](w-' + slug + '.html' + (frag ?? '') + ')' : m;
  });
}

/** JSON safe to embed inside a <script> element. */
export function scriptJson(v: unknown): string {
  return JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/** FNV-1a, for stable seeds. */
export function seedOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h;
}

// ---------------------------------------------------------------------------
// Data for each piece (pure)
// ---------------------------------------------------------------------------

export function constellationData(r: DreamSessionRecord): { nodes: { n: string; t: string; f: number; l: number[] }[] } {
  const mems = r.memories.filter((m) => !m.withheld);
  const idx = new Map<string, number>();
  mems.forEach((m, i) => { idx.set(m.id, i); idx.set(m.id.replace(/\.md$/, ''), i); idx.set(m.name, i); });
  return {
    nodes: mems.map((m) => ({
      n: m.name,
      t: m.type,
      f: m.findingIds.length,
      l: [...new Set(m.links.map((l) => idx.get(l) ?? idx.get(l.replace(/\.md$/, '')) ?? -1).filter((j) => j >= 0))],
    })),
  };
}

export function tideData(r: DreamSessionRecord, max = 300): { ideas: { t: string; k: string; f: number; s: number; b: number }[] } {
  const open = (r.ideas ?? []).filter((i) => i.status === 'open' || i.status === 'accepted').slice(0, max);
  return { ideas: open.map((i) => ({ t: i.title.slice(0, 90), k: i.kinds[0] ?? 'followup', f: Number(i.freshness.toFixed(3)), s: i.support, b: i.bridge ? 1 : 0 })) };
}

export function orbitData(r: DreamSessionRecord): { areas: { p: string; k: string; files: number; c: number; u: number; g: number }[] } | null {
  if (!r.project) return null;
  return {
    areas: r.project.areas.map((a) => ({
      p: a.path, k: a.kind, files: a.files, c: a.commits90,
      u: a.kind === 'src-module' && a.adoption && !a.adoption.allowlisted && !a.adoption.reachable ? 1 : 0,
      g: a.unwrittenRefs ?? 0,
    })),
  };
}

const DEPTH: Record<string, number> = { 'index-audit': 1, replay: 3, echo: 3, perishability: 2, rem: 0.6, 'session-replay': 0.8, survey: 1.6, lucid: 0.3 };

export function hypnogramData(r: DreamSessionRecord): { phases: { s: string; t: string; n: number; d: number }[]; id: string } {
  return { id: r.dreamId, phases: r.phases.map((p) => ({ s: p.stage, t: p.title, n: p.findings.length, d: DEPTH[p.id] ?? 1 })) };
}

/** Creative prompts: pair distant material (deterministic per dream). */
export function creativePrompts(r: DreamSessionRecord, max = 12): string[] {
  const out: string[] = [];
  const name = new Map(r.memories.map((m) => [m.id, m.name]));
  const rem = r.phases.find((p) => p.id === 'rem');
  const used = new Set<string>();
  for (const f of rem?.findings ?? []) {
    const [a, b] = f.memoryIds.map((id) => name.get(id)).filter((x): x is string => !!x);
    if (!a || !b || used.has(a) || used.has(b)) continue;
    used.add(a); used.add(b);
    out.push('What would "' + a + '" teach "' + b + '"? They share rare words (' + (f.title.split(': ')[1] ?? '') + ') across a wide domain gap.');
    if (out.length >= max / 2) break;
  }
  // Memory threads are index lines (often user facts), not ideas to collide.
  const ideas: IdeaEntry[] = (r.ideas ?? []).filter((i) => i.status === 'open' && !i.kinds.includes('memory-thread'));
  const areaOf = (i: IdeaEntry) => (i.seeds[0]?.source ?? '').split('/').slice(0, 2).join('/');
  let s = seedOf(r.dreamId) || 1;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pool = ideas.slice(0, 120);
  for (let tries = 0; out.length < max && tries < 200 && pool.length > 1; tries++) {
    const a = pool[Math.floor(rnd() * pool.length)];
    const b = pool[Math.floor(rnd() * pool.length)];
    if (a === b || areaOf(a) === areaOf(b) || a.kinds[0] === b.kinds[0]) continue;
    const t = (x: IdeaEntry) => x.title.replace(/\s+/g, ' ').slice(0, 110).replace(/[.;:,]?$/, '');
    const line = 'Collide two ideas: "' + t(a) + '" and "' + t(b) + '". What single artifact answers both?';
    if (!out.includes(line)) out.push(line);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Canvas runtime and pieces (plain browser JS, embedded as text)
// ---------------------------------------------------------------------------

const RUNTIME = `(function(){
var D = window.DREAM_DATA, cv = document.getElementById('art'), cx = cv.getContext('2d');
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var playing = !reduce, t0 = performance.now(), paused = 0, pauseAt = 0;
function fit(){ var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; cx.setTransform(d,0,0,d,0,0); }
fit(); window.addEventListener('resize', function(){ fit(); draw(now()); });
function rnd(seed){ var s = (seed >>> 0) || 1; return function(){ s = (Math.imul(s,1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function W(){ return cv.getBoundingClientRect().width; } function H(){ return cv.getBoundingClientRect().height; }
function now(){ return ((playing ? performance.now() : pauseAt) - t0 - paused) / 1000; }
var draw = window.PIECE(D, cx, rnd, W, H);
var btn = document.getElementById('play');
btn.textContent = playing ? 'Pause' : 'Play';
btn.onclick = function(){
  if (playing) { pauseAt = performance.now(); playing = false; } else { paused += performance.now() - pauseAt; playing = true; requestAnimationFrame(loop); }
  btn.textContent = playing ? 'Pause' : 'Play';
};
function loop(){ draw(now()); if (playing) requestAnimationFrame(loop); }
pauseAt = performance.now(); draw(reduce ? 12 : 0); if (playing) requestAnimationFrame(loop);
})();`;

const PALETTE = "var KC={'open-question':'#8fb4ff','paper':'#c4a7e7','followup':'#9aa1bd','memory-thread':'#7fd1b9','memory-gap':'#e6c36a','module-wiring':'#ff8a7a','concept-gap':'#f6c177','code-note':'#9ccfd8'};";

const PIECES: Record<string, string> = {
  constellation: `window.PIECE = function(D, cx, rnd, W, H){
  var r = rnd(7), N = D.nodes.length, pts = [];
  for (var i = 0; i < N; i++) pts.push({x: 0.05 + 0.9 * r(), y: 0.07 + 0.86 * r(), vx: 0, vy: 0, n: D.nodes[i]});
  for (var it = 0; it < 160; it++) {
    for (var a = 0; a < N; a++) { var p = pts[a]; for (var k = 0; k < p.n.l.length; k++) { var q = pts[p.n.l[k]]; var dx = q.x - p.x, dy = q.y - p.y; p.vx += dx * 0.004; p.vy += dy * 0.004; q.vx -= dx * 0.004; q.vy -= dy * 0.004; } }
    for (a = 0; a < N; a++) { p = pts[a]; p.x = Math.min(0.97, Math.max(0.03, p.x + p.vx)); p.y = Math.min(0.95, Math.max(0.05, p.y + p.vy)); p.vx *= 0.4; p.vy *= 0.4; }
  }
  var col = {user:'#f6c177', feedback:'#eb6f92', project:'#9ccfd8', reference:'#c4a7e7'};
  return function(t){
    var w = W(), h = H(); cx.fillStyle = '#0b1020'; cx.fillRect(0, 0, w, h);
    cx.lineWidth = 0.6;
    for (var a = 0; a < N; a++) { var p = pts[a]; for (var k = 0; k < p.n.l.length; k++) { var q = pts[p.n.l[k]];
      var al = 0.06 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.6 + a * 0.37));
      cx.strokeStyle = 'rgba(200,210,255,' + al.toFixed(3) + ')'; cx.beginPath(); cx.moveTo(p.x * w, p.y * h); cx.lineTo(q.x * w, q.y * h); cx.stroke(); } }
    for (a = 0; a < N; a++) { p = pts[a]; var tw = 0.5 + 0.5 * Math.sin(t * (0.7 + (a % 9) * 0.13) + a);
      var rad = 1 + Math.min(5, p.n.f) * 0.8 + tw * 1.2; cx.globalAlpha = 0.35 + 0.65 * tw; cx.fillStyle = col[p.n.t] || '#e0def4';
      cx.beginPath(); cx.arc(p.x * w, p.y * h, rad, 0, 6.2832); cx.fill(); }
    cx.globalAlpha = 1;
  };
};`,
  tide: PALETTE + `window.PIECE = function(D, cx, rnd, W, H){
  var r = rnd(11), P = D.ideas.map(function(i){ return {i: i, x: r(), ph: r() * 6.28, sp: 0.004 + r() * 0.01}; });
  var shown = P.slice().sort(function(a, b){ return b.i.s - a.i.s; }).slice(0, 12);
  return function(t){
    var w = W(), h = H(); cx.fillStyle = '#081420'; cx.fillRect(0, 0, w, h);
    for (var y = 0; y < 3; y++) { cx.strokeStyle = 'rgba(120,170,220,0.08)'; cx.beginPath();
      for (var x = 0; x <= w; x += 8) cx.lineTo(x, h * (0.9 - y * 0.03) + Math.sin(x / 60 + t * (0.5 + y * 0.2)) * 6); cx.stroke(); }
    cx.fillStyle = 'rgba(196,167,231,0.5)'; cx.fillRect(0, h - 6, w, 2);
    var focus = shown.length ? shown[Math.floor(t / 6) % shown.length] : null;
    for (var k = 0; k < P.length; k++) { var p = P[k], i = p.i;
      var px = ((p.x + t * p.sp) % 1) * w, py = h * (0.86 - 0.72 * i.f) + Math.sin(t * 0.8 + p.ph) * 8;
      var rad = 2 + 2.6 * Math.log(1 + i.s) / Math.LN2;
      if (i.b) { cx.strokeStyle = 'rgba(196,167,231,0.18)'; cx.beginPath(); cx.moveTo(px, py); cx.quadraticCurveTo(px + 30, (py + h) / 2, px, h - 6); cx.stroke(); }
      cx.globalAlpha = p === focus ? 1 : 0.25 + 0.6 * i.f; cx.fillStyle = KC[i.k] || '#9aa1bd';
      cx.beginPath(); cx.arc(px, py, p === focus ? rad + 3 : rad, 0, 6.2832); cx.fill();
      if (p === focus) { cx.globalAlpha = 1; cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.beginPath(); cx.arc(px, py, rad + 7, 0, 6.2832); cx.stroke(); }
    }
    cx.globalAlpha = 1;
    if (focus) { cx.fillStyle = '#e6e8f2'; cx.font = '14px system-ui, sans-serif'; cx.fillText(focus.i.t, 14, 24); }
  };
};`,
  orbit: `window.PIECE = function(D, cx, rnd, W, H){
  var ring = {'src-module': 0.2, 'college-department': 0.32, 'top-level': 0.44};
  var col = {'src-module': '#8fb4ff', 'college-department': '#f6c177', 'top-level': '#7fd1b9'};
  var r = rnd(23), A = D.areas.map(function(a){ return {a: a, th: r() * 6.2832, sp: a.c > 0 ? 0.03 + 0.05 * Math.log(1 + a.c) / Math.LN2 : 0.004, rr: (ring[a.k] || 0.44) + (r() - 0.5) * 0.05}; });
  var labels = A.slice().sort(function(x, y){ return y.a.c - x.a.c; }).slice(0, 6);
  return function(t){
    var w = W(), h = H(), m = Math.min(w, h), cxp = w / 2, cyp = h / 2;
    cx.fillStyle = '#0d0f1c'; cx.fillRect(0, 0, w, h);
    var g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, m * 0.08); g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(cxp, cyp, m * 0.08, 0, 6.2832); cx.fill();
    ['src-module', 'college-department', 'top-level'].forEach(function(k){ cx.strokeStyle = 'rgba(255,255,255,0.06)'; cx.beginPath(); cx.arc(cxp, cyp, ring[k] * m, 0, 6.2832); cx.stroke(); });
    for (var i = 0; i < A.length; i++) { var o = A[i], a = o.a, th = o.th + t * o.sp;
      var x = cxp + Math.cos(th) * o.rr * m, y = cyp + Math.sin(th) * o.rr * m * 0.92, rad = 1.2 + 0.9 * Math.log(1 + a.files) / Math.LN2;
      if (a.u) { cx.strokeStyle = '#ff8a7a'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(x, y, rad, 0, 6.2832); cx.stroke(); }
      else { cx.fillStyle = col[a.k] || '#ccc'; cx.globalAlpha = a.c > 0 ? 0.95 : 0.4; cx.beginPath(); cx.arc(x, y, rad, 0, 6.2832); cx.fill(); cx.globalAlpha = 1; }
      var moons = Math.min(10, Math.ceil(a.g / 4));
      for (var j = 0; j < moons; j++) { var mt = t * 0.9 + j * 6.2832 / moons; cx.fillStyle = 'rgba(246,193,119,0.35)'; cx.beginPath(); cx.arc(x + Math.cos(mt) * (rad + 5), y + Math.sin(mt) * (rad + 5), 1.1, 0, 6.2832); cx.fill(); }
      if (labels.indexOf(o) >= 0) { cx.fillStyle = 'rgba(230,232,242,0.8)'; cx.font = '11px system-ui, sans-serif'; cx.fillText(a.p, x + rad + 4, y - rad - 2); }
    }
  };
};`,
  hypnogram: `window.PIECE = function(D, cx, rnd, W, H){
  var P = D.phases, maxN = Math.max.apply(null, P.map(function(p){ return p.n; }).concat([1])), loop = 4 * P.length;
  return function(t){
    var w = W(), h = H(), pad = 40, seg = (w - 2 * pad) / P.length, top = 60, depthH = h - top - 90;
    var bg = cx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#141833'); bg.addColorStop(1, '#05060d'); cx.fillStyle = bg; cx.fillRect(0, 0, w, h);
    var cur = Math.floor((t % loop) / 4), frac = ((t % loop) / 4) % 1;
    cx.strokeStyle = 'rgba(143,180,255,0.9)'; cx.lineWidth = 2; cx.beginPath();
    for (var i = 0; i < P.length; i++) { var y = top + depthH * P[i].d / 3; if (i === 0) cx.moveTo(pad, y); else cx.lineTo(pad + i * seg, y); cx.lineTo(pad + (i + 1) * seg, y); }
    cx.stroke();
    for (i = 0; i < P.length; i++) { var bh = 50 * P[i].n / maxN, x = pad + i * seg;
      cx.fillStyle = i === cur ? 'rgba(230,195,106,0.9)' : 'rgba(230,195,106,0.25)'; cx.fillRect(x + seg * 0.3, h - 20 - bh, seg * 0.4, bh);
      cx.fillStyle = i === cur ? '#e6e8f2' : 'rgba(154,161,189,0.8)'; cx.font = '11px system-ui, sans-serif'; cx.fillText(P[i].s, x + 4, h - 84 + (i % 2) * 13); }
    var cxp = pad + (cur + frac) * seg, cy = top + depthH * P[cur].d / 3;
    var g = cx.createRadialGradient(cxp, cy, 0, cxp, cy, 26); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(cxp, cy, 26, 0, 6.2832); cx.fill();
    cx.fillStyle = '#e6e8f2'; cx.font = '15px system-ui, sans-serif'; cx.fillText(P[cur].t + ': ' + P[cur].n + ' finding' + (P[cur].n === 1 ? '' : 's'), pad, 24);
    cx.fillStyle = 'rgba(154,161,189,0.7)'; cx.font = '11px system-ui, sans-serif'; cx.fillText('awake', 6, top + 4); cx.fillText('deep', 6, top + depthH);
  };
};`,
};

export const STUDIO_PIECES: StudioPage[] = [
  { slug: 'constellation', title: 'Constellation of memory', blurb: 'Every visible memory as a star, its wiki links as threads.',
    mapping: 'One star per memory that is not withheld. Colour is the memory type (amber user, rose feedback, teal project, violet reference). Size grows with the number of dream findings that name the memory. Lines are [[links]] between memories, and linked stars are pulled together. Twinkle is decoration.' },
  { slug: 'tide', title: 'Idea tide', blurb: 'Open ideas float on a tide; fresh ones ride high, stale ones sink.',
    mapping: 'One point per open idea (top 300). Height is freshness, size is the number of independent sources, colour is the seed kind. A faint thread drops to the paper line when an arXiv paper bridges the idea. Every six seconds the tide lights one of the best-supported ideas and prints its title.' },
  { slug: 'orbit', title: 'Project orbit', blurb: 'The repository as a small solar system.',
    mapping: 'Inner ring: src modules (blue). Middle ring: College departments (amber). Outer ring: other top-level areas (green). Size grows with tracked files; speed grows with commits in the last 90 days, and dormant areas barely move. Hollow red rings are built modules no shipped product reaches. Pale moons circle departments with concepts referenced but not written. The six most active areas are labelled.' },
  { slug: 'hypnogram', title: 'Hypnogram of a dream', blurb: 'The dream\'s stages as a night of sleep.',
    mapping: 'A sleep chart across the stages of the latest dream: depth is the metaphor (NREM consolidation deepest, lucid exploration nearly awake). Bars are the number of findings per stage. A light walks the night, four seconds per stage.' },
];

export function pieceData(slug: string, r: DreamSessionRecord): unknown {
  switch (slug) {
    case 'constellation': return constellationData(r);
    case 'tide': return tideData(r);
    case 'orbit': return orbitData(r);
    case 'hypnogram': return hypnogramData(r);
    default: return null;
  }
}

/** The body of a motion-piece page (depth 1, under studio/). */
export function pieceBody(p: StudioPage, r: DreamSessionRecord, esc: (s: unknown) => string, sessionHref: string): string {
  const data = pieceData(p.slug, r);
  if (data === null) return '<h1>' + esc(p.title) + '</h1><p class="dim">This dream has no data for this piece (run a dream from the repository root).</p>';
  return '<h1>' + esc(p.title) + '</h1><p class="dim">' + esc(p.blurb) + ' From <a href="' + esc(sessionHref) + '">' + esc(r.dreamId) + '</a>.</p>' +
    '<div class="art"><canvas id="art" role="img" aria-label="' + esc(p.title + ': ' + p.blurb) + '"></canvas></div>' +
    '<p><button id="play" type="button">Pause</button> <span class="small dim">Motion stops when your system asks for reduced motion; press Play to start it.</span></p>' +
    '<h2>How to read it</h2><p>' + esc(p.mapping) + '</p>' +
    '<script>window.DREAM_DATA = ' + scriptJson(data) + ';</script><script>' + PIECES[p.slug] + '</script><script>' + RUNTIME + '</script>';
}
