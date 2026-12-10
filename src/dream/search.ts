/**
 * Full-text search for the dream wiki. Pure: builds a compact index from the
 * persisted session records and the hand-written notes, and renders a search
 * page plus a data script. The script assigns window.DREAM_SEARCH so the page
 * works from file:// (no XHR, no network, no CDN).
 *
 * What is indexed: memory notes of the latest dream (name, description, type;
 * never bodies, withheld memories excluded), findings of every dream (newest
 * copy of a repeated finding only), the latest dream's ideas (title plus seed
 * texts) and the notes (markdown text). Every record passes scrubRecordWithheld and
 * every string scrubHomePaths, so nothing the wiki would not show is indexed.
 *
 * @module dream/search
 */

import type { DreamSessionRecord } from './types.js';
import { isStubRecord } from './types.js';
import { applyDecisions, type IdeaDecisions } from './ideation.js';
import { isWithheldText } from './memory-docs.js';
import { scrubHomePaths } from './session.js';
import { esc, memorySlug, sessionSlug, wikiPage, type WikiNote } from './wiki.js';
import { scrubDreamRecord } from './privacy.js';

/** Kind of a search document. */
export type SearchKind = 'memory' | 'idea' | 'finding' | 'note';

/** One searchable document. Short keys keep api/search.js small. */
export interface SearchDoc {
  /** Kind. */
  k: SearchKind;
  /** Title (weight 4). */
  t: string;
  /** Subtitle / tags: type, status, phase, session (weight 2). */
  s: string;
  /** Body text: description, detail, seed texts, note text (weight 1). */
  x: string;
  /** Link relative to the wiki root, with anchor when needed. */
  u: string;
}

/** The serialized index. */
export interface SearchIndex {
  v: 1;
  /** Latest dream id, or null when there are no records. */
  dreamId: string | null;
  docs: SearchDoc[];
}

/** Build options. */
export interface SearchOptions {
  /** Operator idea decisions, overlaid like the wiki does. */
  decisions?: IdeaDecisions;
  /** Upper bound for api/search.js in bytes; body text is shortened to fit. Default 1,400,000. */
  maxBytes?: number;
  /** Max seed texts per idea. Default 8. */
  seedsPerIdea?: number;
  /** Max chars per seed text. Default 280. */
  seedChars?: number;
  /** Max chars of a note's text. Default 40,000. */
  noteChars?: number;
  /** The current store's withheld ids (withheldIdsOf), applied to every record. */
  withheldIds?: ReadonlySet<string>;
}

/** Same anchor as the finding cards on the session pages (wiki.ts findingAnchor). */
export function findingAnchor(id: string): string {
  return 'f-' + id.replace(/[^A-Za-z0-9_-]/g, '_');
}

const clean = (s: unknown): string => scrubHomePaths(String(s ?? '')).replace(/\s+/g, ' ').trim();
const cut = (s: string, n: number): string => (s.length <= n ? s : s.slice(0, Math.max(0, n - 1)).replace(/\s+\S*$/, '') + '…');

/** Plain text of a markdown note: markup stripped, withheld lines dropped. */
export function noteText(md: string): string {
  return md.split('\n')
    .filter((l) => !isWithheldText(l))
    .map((l) => l.replace(/^\s*(#{1,6}|[-*+]|\d+[.)]|>)\s+/, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_|]+/g, ' '))
    .join(' ');
}

function noteTitleOf(n: WikiNote): string {
  const m = /^#\s+(.+)$/m.exec(n.markdown);
  return m ? m[1].trim() : n.slug;
}

/** Build the search index. Records may come in any order. */
export function buildSearchIndex(records: readonly DreamSessionRecord[], notes: readonly WikiNote[] = [], opts: SearchOptions = {}): SearchIndex {
  const seedsPerIdea = opts.seedsPerIdea ?? 8;
  const seedChars = opts.seedChars ?? 280;
  const noteChars = opts.noteChars ?? 40_000;
  // Stub records (unchanged inputs) hold no findings, ideas or memories and are never the latest.
  const sessions = records.filter((r) => !isStubRecord(r)).map((r) => scrubDreamRecord(r, opts.withheldIds)).sort((a, b) => b.now - a.now || (a.dreamId < b.dreamId ? 1 : -1));
  const latest = sessions[0];
  const docs: SearchDoc[] = [];
  const hidden = (...xs: string[]) => xs.some((x) => isWithheldText(x));

  // Memories (latest dream only: only those have pages).
  for (const m of latest?.memories ?? []) {
    if (m.withheld || hidden(m.id, m.name, m.description)) continue;
    docs.push({ k: 'memory', t: clean(m.name), s: clean(m.type), x: clean(m.description), u: 'memories/' + memorySlug(m.id) + '.html' });
  }

  // Ideas (latest dream; the idea board shows the latest ideas).
  const ideas = latest?.ideas ? (opts.decisions ? applyDecisions(latest.ideas, opts.decisions) : latest.ideas) : [];
  for (const i of ideas) {
    if (hidden(i.title)) continue;
    const seeds = i.seeds.filter((s) => !hidden(s.text, s.source)).slice(0, seedsPerIdea).map((s) => cut(clean(s.text), seedChars));
    docs.push({ k: 'idea', t: clean(i.title), s: clean(i.status + ' · ' + i.kinds.join(' ')), x: seeds.join(' · '), u: 'ideas.html#' + i.id });
  }

  // Findings, newest dream first; a finding a newer dream repeats (same phase and title)
  // is indexed once, with the newest copy. Findings within one dream are all kept.
  const seen = new Set<string>();
  for (const s of sessions) {
    const mine = new Set<string>();
    for (const ph of s.phases) for (const f of ph.findings) {
    const key = ph.id + '\u0000' + f.title;
    if (seen.has(key) || hidden(f.title, f.detail)) continue;
    mine.add(key);
    docs.push({
      k: 'finding', t: clean(f.title), s: clean(f.severity + ' · ' + ph.title + ' · ' + s.dreamId),
      x: clean(f.detail + ' ' + f.action), u: 'sessions/' + sessionSlug(s.dreamId) + '.html#' + findingAnchor(f.id),
    });
    }
    for (const k of mine) seen.add(k);
  }

  // Notes.
  for (const n of notes) {
    if (hidden(n.slug, noteTitleOf(n))) continue;
    docs.push({ k: 'note', t: clean(noteTitleOf(n)), s: 'note', x: cut(clean(noteText(n.markdown)), noteChars), u: 'notes/' + n.slug + '.html' });
  }

  const index: SearchIndex = { v: 1, dreamId: latest?.dreamId ?? null, docs };
  return fitBudget(index, opts.maxBytes ?? 1_400_000);
}

/** The data script: assigns window.DREAM_SEARCH. JSON is escaped so it cannot close a script tag. */
export function searchScript(index: SearchIndex): string {
  const json = JSON.stringify(index).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return 'window.DREAM_SEARCH=' + json + ';\n';
}

const byteLength = (s: string): number => new TextEncoder().encode(s).length;

/**
 * Shorten body text until the script fits: halve the longest bodies first.
 * Titles, subtitles and links are never cut, so every document stays findable by title.
 */
function fitBudget(index: SearchIndex, maxBytes: number): SearchIndex {
  let size = byteLength(searchScript(index));
  let cap = Math.max(...index.docs.map((d) => d.x.length), 0);
  while (size > maxBytes && cap > 0) {
    cap = Math.floor(cap / 2);
    for (const d of index.docs) if (d.x.length > cap) d.x = cut(d.x, cap);
    size = byteLength(searchScript(index));
  }
  return index;
}

/**
 * Client-side search, shipped as source. Defines window.dreamSearch(index, query, limit):
 * the query is split into lowercase tokens; a document matches when every
 * query token is a prefix of some token in it (AND). A token scores the best
 * field it hits, weighted title 4, subtitle 2, body 1, and an exact token
 * match counts 1.5 times a prefix match. Ties go to the shorter title.
 */
export const SEARCH_CLIENT_JS = String.raw`(function(){
var W={t:4,s:2,x:1};
function toks(s){return String(s||'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);}
var prepCache=null,prepFor=null;
function prep(index){
  if(prepFor===index)return prepCache;
  prepCache=index.docs.map(function(d){var o={};for(var f in W){var u={},a=toks(d[f]);for(var i=0;i<a.length;i++)u[a[i]]=1;o[f]=Object.keys(u);}return o;});
  prepFor=index;return prepCache;
}
function dreamSearch(index,q,limit){
  var qt=toks(q);if(!index||!qt.length)return [];
  var P=prep(index),out=[];
  for(var i=0;i<index.docs.length;i++){
    var score=0,ok=true;
    for(var j=0;j<qt.length&&ok;j++){
      var best=0;
      for(var f in W){var a=P[i][f];for(var k=0;k<a.length;k++){var t=a[k];if(t.lastIndexOf(qt[j],0)===0){var v=W[f]*(t.length===qt[j].length?1.5:1);if(v>best)best=v;}}}
      if(best===0)ok=false;else score+=best;
    }
    if(ok)out.push({doc:index.docs[i],score:score});
  }
  out.sort(function(a,b){return b.score-a.score||a.doc.t.length-b.doc.t.length||(a.doc.t<b.doc.t?-1:a.doc.t>b.doc.t?1:0);});
  return out.slice(0,limit||50);
}
function snippet(text,q){
  var low=text.toLowerCase(),qt=toks(q),at=-1;
  for(var j=0;j<qt.length;j++){var p=low.indexOf(qt[j]);if(p>=0&&(at<0||p<at))at=p;}
  if(at<0)return text.slice(0,160)+(text.length>160?'…':'');
  var s=Math.max(0,at-60);return (s>0?'…':'')+text.slice(s,s+180)+(s+180<text.length?'…':'');
}
window.dreamSearch=dreamSearch;window.dreamSnippet=snippet;
if(typeof document==='undefined')return;
var input=document.getElementById('q'),list=document.getElementById('results'),info=document.getElementById('info');
if(!input||!list)return;
var LABEL={memory:'memory',idea:'idea',finding:'finding',note:'note'};
function run(){
  var q=input.value,idx=window.DREAM_SEARCH;list.textContent='';
  if(!idx){info.textContent='Search data missing (api/search.js).';return;}
  var r=dreamSearch(idx,q,100);
  info.textContent=toks(q).length?r.length+(r.length===100?'+':'')+' results':idx.docs.length+' documents indexed. Type to search.';
  r.forEach(function(h){
    var d=h.doc,li=document.createElement('div');li.className='card';
    var b=document.createElement('span');b.className='badge';b.textContent=LABEL[d.k]||d.k;li.appendChild(b);
    var a=document.createElement('a');a.href=d.u;a.textContent=d.t;li.appendChild(a);
    var s=document.createElement('div');s.className='small dim';s.textContent=d.s;li.appendChild(s);
    if(d.x){var x=document.createElement('div');x.className='small';x.textContent=snippet(d.x,q);li.appendChild(x);}
    list.appendChild(li);
  });
  try{if(history.replaceState)history.replaceState(null,'','#'+encodeURIComponent(q));}catch(e){}
}
input.addEventListener('input',run);
if(location.hash.length>1){try{input.value=decodeURIComponent(location.hash.slice(1));}catch(e){}}
run();
})();
`;

/** The search page (wiki root). */
export function renderSearchPage(index: SearchIndex): string {
  return wikiPage('Search', 0,
    '<h1>Search</h1><p class="dim">Memories (name, description and type only), ideas, findings from every dream and the notes' +
    (index.dreamId ? ', as of ' + esc(index.dreamId) : '') + '. Words match by prefix; every word must match. Runs in the page, nothing is sent anywhere.</p>' +
    '<input type="search" id="q" placeholder="Search the dream wiki" autofocus><div id="info" class="small dim"></div><div id="results"></div>',
    { tail: '<script src="api/search.js"></script><script>' + SEARCH_CLIENT_JS + '</script>' });
}

/** Render search.html and api/search.js. */
export function renderSearchFiles(records: readonly DreamSessionRecord[], notes: readonly WikiNote[] = [], opts: SearchOptions = {}): Map<string, string> {
  const index = buildSearchIndex(records, notes, opts);
  return new Map([
    ['search.html', renderSearchPage(index)],
    ['api/search.js', searchScript(index)],
  ]);
}
