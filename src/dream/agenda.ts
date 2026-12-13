/**
 * Dream session agenda: what a dream SESSION works through after the engine
 * has run.
 *
 * The engine (session.ts) is deterministic and takes about a minute. A dream
 * session is the slower work on top of it: reading the wiki section by
 * section, researching, exploring ideas and writing notes. Until now nothing
 * defined that work, so a session ended whenever the agent running it stopped.
 * The agenda fixes the scope up front: every wiki section gets concrete work
 * items, and the session is over when every item is covered, each by an
 * artifact on disk or by a written reason why there was nothing to do.
 * Coverage, not elapsed time, ends a session; the timestamps on each item
 * show how the time was spent.
 *
 * Items rotate: refs (ideas, papers, notes, modules) covered by an earlier
 * agenda are passed over, so successive sessions work through the backlog
 * instead of revisiting its head.
 *
 * The findings station also reads the finding-verdict ledger (verdicts.ts,
 * passed in parsed): a finding whose verdict still stands is counted, not
 * handed out, so review slots go to findings nobody has judged and to those
 * whose verdict was re-opened, has expired, or covers only part of the
 * finding's units now (a delta). The agenda only reads the ledger; verdicts
 * are recorded with `dream judge`.
 *
 * Recording a verdict is the only way out of review. A findings item names
 * the findings it hands out by their identity key (finding-identity.ts, the
 * key the ledger uses), and it can be marked done only when each of them has
 * a verdict recorded since the agenda was built, or when the mark says which
 * it leaves open. An earlier agenda's coverage never hides a finding: until
 * 2026-12-13 it did, through a second key of the agenda's own, and 29 of 67
 * reviewable findings were parked that way with no verdict
 * (notes/dream-2026-12-13-s7-explore-leverage.md).
 *
 * Pure: no IO, no clock (the caller passes now). Built from a record that the
 * caller has already read through the withheld scrub.
 *
 * @module dream/agenda
 */

import { ideaBoard, rankScore, type IdeaBoard, type IdeaDecisions, type IdeaEntry } from './ideation.js';
import { isUnwired } from './survey.js';
import type { DreamFinding, DreamSessionRecord } from './types.js';
import { identityKeys } from './finding-identity.js';
import { unjudgedFindings, type CarriedVerdict, type FindingVerdicts } from './verdicts.js';

export type AgendaItemStatus = 'open' | 'done' | 'skipped';

export interface AgendaStation {
  id: string;
  title: string;
  /** Wiki page(s) the station reads, relative to the wiki root. */
  pages: string[];
  /** What the station is for. */
  purpose: string;
  /** How to work an item at this station. */
  method: string[];
}

export interface AgendaItem {
  /** Stable within the agenda: <station>-<n>. */
  id: string;
  station: string;
  /** What the item refers to: an idea id, a phase id, an arXiv id, a note slug, a src area. */
  ref: string;
  title: string;
  /** The question to work on. */
  prompt: string;
  status: AgendaItemStatus;
  /** Repo-relative path of the artifact that covers the item (done). */
  artifact?: string;
  /** Why the item was skipped, or a one-line summary of what was found. */
  note?: string;
  /** ISO time the item was marked. */
  markedAt?: string;
  /** findings station: identity keys of the findings the item hands out (finding-identity.ts), the keys their verdicts are recorded under. */
  covers?: string[];
  /** findings station: the ids of those findings in the agenda's dream, in the same order as covers. */
  findings?: string[];
}

export interface DreamAgenda {
  schema: 1;
  /** agenda-<ISO time>, also the file name under <wiki>/agenda/. */
  id: string;
  dreamId: string;
  createdAt: string;
  stations: AgendaStation[];
  items: AgendaItem[];
  /**
   * findings station: ids of the phases left off the agenda because every
   * review or attention finding in them carries a standing verdict in the
   * verdict ledger. Absent when there is none (and in agendas built before
   * the ledger existed).
   */
  judgedPhases?: string[];
}

export interface AgendaOptions {
  /** Creation time, epoch ms. */
  now: number;
  /** Items per list station (ideas, papers, notes, modules). Default 5. */
  perStation?: number;
  /** Hand-written wiki notes (slug and markdown). */
  notes?: ReadonlyArray<{ slug: string; markdown: string; mtimeMs?: number }>;
  /** Operator decisions: decided ideas are not put on the agenda. */
  decisions?: IdeaDecisions;
  /** Earlier agendas: refs they covered are passed over (rotation). */
  previous?: readonly DreamAgenda[];
  /**
   * The finding-verdict ledger (findings-decisions.json, parsed by the
   * caller). A finding whose verdict still stands is not handed out; one
   * with no verdict, or a re-opened or expired one, is. Default: no verdicts.
   */
  verdicts?: FindingVerdicts;
}

/** CHOSEN default: items per list station. About 40 items in total (the first agenda session: ~2 h of agent time). */
export const DEFAULT_AGENDA_PER_STATION = 5;

/** CHOSEN: a skip reason shorter than this is not a reason. */
export const MIN_SKIP_NOTE = 20;

const RESEARCH = 'Research: search the web and arXiv (export.arxiv.org/api/query) for work newer than what the wiki cites; resolve every arXiv id you write down through the API.';
const JUDGE = 'Record each verdict with dream judge <id> <verdict> --note <note path> (verdict: real, stale, false-positive or mixed). A judged finding keeps its place on the pages and is not handed out again while its evidence is unchanged.';
const WRITE = 'Write the result into a note under notes/ (one note may cover several items) and mark the item done with that note as its artifact.';

/** The stations, in the order a session visits them. */
export const AGENDA_STATIONS: readonly AgendaStation[] = Object.freeze([
  { id: 'findings', title: 'Report findings, phase by phase', pages: ['report.html', 'sessions/index.html'],
    purpose: 'Each engine phase that raised review or attention findings gets a look from someone who can check them against the repository.',
    method: ['Read the phase on the latest session page and its top findings.', 'Check each against the repository or the memory index text the finding names: is it real, stale, or a false positive of the lexical check?', 'For a false positive, say what rule produced it and how the phase could avoid it. For a real one, write the action the operator would take.', JUDGE, WRITE] },
  { id: 'work', title: 'Work board ideas', pages: ['ideas.html'],
    purpose: 'Undecided work ideas pile up (WIP limit). Each one is brought to a verdict the operator can accept in one command.',
    method: ['Find the source the idea came from and check whether the work is already done in the repository (git log, grep, the resolution badge).', 'Propose accept, dismiss or done with evidence, as the exact `dream decide` command. The dream never records the decision itself.', 'For an accept, sketch the smallest change that would close it: files, test, size.', WRITE] },
  { id: 'research', title: 'Research board ideas', pages: ['ideas.html', 'papers.html'],
    purpose: 'Research ideas are open questions. Each gets real reading, not a restatement.',
    method: [RESEARCH, 'Read at least the abstract and the method of the two most relevant papers you find; say what they measured and on what.', 'State what this repository could test, with a pre-registered pass/fail criterion, or why it cannot.', WRITE] },
  { id: 'inventory', title: 'Inventory: unwritten concepts', pages: ['ideas.html', 'project.html'],
    purpose: 'Concepts the College references but nobody wrote. Each is either worth writing, a typo for an existing concept, or a reference to drop.',
    method: ['Find the referencing files and the nearest existing concept.', 'Decide: write it (outline the concept in three to five lines), retarget the reference, or drop it.', WRITE] },
  { id: 'project', title: 'Project: unwired and dormant areas', pages: ['project.html'],
    purpose: 'Unwired modules are expansion candidates, never retire candidates. Each gets a wiring sketch.',
    method: ['Read the module: what it exports, its tests, what imports it.', 'Find the shipped command or subsystem it would serve and sketch the wiring (entry point, flags, test).', 'Note what blocks it, if anything.', WRITE] },
  { id: 'papers', title: 'Papers the engine rests on', pages: ['papers.html', 'about.html'],
    purpose: 'The phases borrow thresholds and methods from papers. Each session follows a few of them forward in time.',
    method: [RESEARCH, 'Find citing or follow-up work since the paper; does any of it contradict, supersede or sharpen what the phase takes from it?', 'If the phase uses the paper outside the regime the paper measured, say so.', WRITE] },
  { id: 'notes', title: 'Open threads in earlier notes', pages: ['notes/index.html'],
    purpose: 'Earlier sessions left verdicts (FAIL, inconclusive), proposals and specs. Each thread is moved one step.',
    method: ['Read the note and what it says should come next.', 'Do the next step if it fits in the session (re-run a prototype, run a proposed experiment, check a spec against the code); otherwise write the plan for it.', 'Pre-register any experiment before running it: hypothesis, measure, pass/fail threshold.', WRITE] },
  { id: 'measure', title: 'Eval and timeline', pages: ['eval.html', 'timeline.html', 'journal.html'],
    purpose: 'The dream measures itself. Each session asks which measure is saturated, missing or misleading.',
    method: ['Read eval.html and the timeline; pick the weakest measure.', 'Propose a better one, or implement it if small, with a test.', WRITE] },
  { id: 'explore', title: 'Lucid exploration: new ideas from this session', pages: ['notes/index.html', 'ideas.html'],
    purpose: 'The stations above check what exists. This one dreams forward: it takes what this session found and develops new ideas that no board holds yet.',
    method: ['Read the notes this session wrote so far and pick the finding with the most leverage (a root cause several stations hit, a surprising number, a contradiction).', 'Develop it into a new idea: the problem, two or three alternative designs, the one you prefer and why.', RESEARCH + ' Name the closest prior art and what is different here.', 'Pre-register a prototype or experiment that would tell whether the idea works: hypothesis, measure, pass/fail threshold.', WRITE] },
  { id: 'studio', title: 'Studio', pages: ['studio.html'],
    purpose: 'A creative piece in creative/ about what this session found: a different angle on the same material.',
    method: ['Write one short piece into creative/ (markdown) that reflects a finding of this session; no memory text, no private material.', 'Mark the item done with the piece as its artifact.'] },
  { id: 'synthesis', title: 'Synthesis', pages: ['notes/index.html'],
    purpose: 'Close the session: what changed, what to do next.',
    method: ['Write a session index note: what each station found, with links to the notes.', 'Pick the three ideas worth the operator’s time, each with its `dream decide` command or a milestone sketch.', 'Mark the items done with the index note as the artifact, then run dream render.'] },
] as AgendaStation[]);

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

function oneLine(s: string, max = 160): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

/** Refs an earlier agenda covered (done or skipped), per station. */
export function coveredRefs(previous: readonly DreamAgenda[] = []): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const a of previous) for (const i of a.items) {
    if (i.status === 'open') continue;
    if (!out.has(i.station)) out.set(i.station, new Set());
    out.get(i.station)!.add(i.ref);
  }
  return out;
}

/** The UTC day of an ISO time, for a verdict date in a prompt or a listing; '?' when it does not parse. */
export function isoDay(iso: string): string {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : '?';
}

/** Note markers of an open thread: a verdict to follow up, a proposal, a plan not run. */
const OPEN_THREAD = /\b(FAIL|inconclusive|undecided|not run|not yet|pending|proposal|proposed|open question|next step|follow-?up)\b/i;

/** Build a new agenda from the newest dream record. */
export function buildAgenda(record: DreamSessionRecord, opts: AgendaOptions): DreamAgenda {
  const per = Math.max(1, Math.floor(opts.perStation ?? DEFAULT_AGENDA_PER_STATION));
  const covered = coveredRefs(opts.previous);
  const seen = (station: string, ref: string) => covered.get(station)?.has(ref) ?? false;
  const items: AgendaItem[] = [];
  const add = (station: string, ref: string, title: string, prompt: string, covers?: string[], findings?: string[]) => {
    const n = items.filter((i) => i.station === station).length + 1;
    items.push({ id: station + '-' + n, station, ref, title: oneLine(title), prompt, status: 'open', ...(covers?.length ? { covers } : {}), ...(findings?.length ? { findings } : {}) });
  };
  const keyOf = identityKeys(record);
  // Findings the verdict ledger says still need a reviewer, with the earlier verdict when one was re-opened, has expired or covers part of the units.
  const needs = new Map<DreamFinding, CarriedVerdict | undefined>(unjudgedFindings(record, opts.verdicts ?? {}, opts.now).map((u) => [u.finding, u.previous] as const));
  const judgedPhases: string[] = [];

  // findings: one item per phase with review or attention findings that still need a reviewer (phases repeat every session).
  for (const p of record.phases) {
    if (p.id === 'survey' || p.id === 'lucid') continue; // covered by the project and idea stations
    const flagged = p.findings.filter((f) => f.severity !== 'info');
    const unjudged = flagged.filter((f) => needs.has(f));
    // Every flagged finding carries a standing verdict: a review slot here would re-ask a settled question.
    if (flagged.length > 0 && unjudged.length === 0) { judgedPhases.push(p.id); continue; }
    const pick = unjudged.slice(0, 3);
    if (pick.length === 0) continue;
    const was = (f: DreamFinding): string => {
      const v = needs.get(f);
      if (!v) return '';
      if (v.state === 'delta' && v.delta) return '; ' + v.delta.delta + ' of ' + v.delta.of + ' ' + v.delta.unit + 's new or edited since ' + v.verdict + ' on ' + isoDay(v.judgedAt) + (v.delta.unit === 'member' ? ', check only those' : ', judge the group again');
      return '; ' + (v.state === 'expired' ? 'verdict expired' : 're-opened') + ', was ' + v.verdict + ' on ' + isoDay(v.judgedAt);
    };
    const top = pick.map((f) => f.id + ' (' + oneLine(f.title, 90) + was(f) + ')').join('; ');
    const carried = flagged.length - unjudged.length;
    add('findings', p.id, p.stage + ': ' + p.title + ' — ' + flagged.length + ' flagged' + (carried ? ', ' + carried + ' already judged, not listed' : '') + (unjudged.length > pick.length ? ', ' + (unjudged.length - pick.length) + ' more waiting' : ''),
      'Check these flagged findings of phase ' + p.id + ' against the repository: ' + top + '. Real, stale, or a false positive of the check? Record each verdict with dream judge <id> <verdict> --note <note path>; the item can be marked done once each has one.',
      pick.map((f) => keyOf.get(f)!), pick.map((f) => f.id));
  }

  // idea boards: open, undecided, not covered before; ranked.
  const decided = opts.decisions ?? {};
  const open = (record.ideas ?? []).filter((i) => i.status === 'open' && !decided[i.id] && !i.kinds.every((k) => k === 'memory-thread'));
  const ranked = (b: IdeaBoard, station: string): IdeaEntry[] => open
    .filter((i) => ideaBoard(i) === b && !seen(station, i.id))
    .map((i, k) => ({ i, k, s: rankScore(i) }))
    .sort((a, b2) => b2.s - a.s || a.k - b2.k)
    .map((x) => x.i);
  for (const i of ranked('work', 'work').slice(0, per)) {
    add('work', i.id, i.title, 'Bring ' + i.id + ' to a verdict: is it done, still wanted, or obsolete? Evidence and the dream decide ' + i.id + ' command to propose.' + (i.resolution ? ' Resolution check says ' + i.resolution.status + '.' : ''));
  }
  for (const i of ranked('research', 'research').slice(0, per)) {
    add('research', i.id, i.title, 'Research ' + i.id + (i.bridge ? ' (bridged to arXiv ' + i.bridge.arxiv + ')' : '') + ': what is known, what this repository could test, and how.');
  }
  for (const i of ranked('inventory', 'inventory').slice(0, Math.max(1, Math.ceil(per / 2)))) {
    add('inventory', i.id, i.title, 'Write, retarget or drop: ' + i.id + '.');
  }

  // project: unwired modules, minus those a work item on this agenda already covers.
  // ... or an earlier agenda's work item covered (done or skipped).
  const onWork = [...items.filter((i) => i.station === 'work'), ...(opts.previous ?? []).flatMap((a) => a.items.filter((i) => i.station === 'work' && i.status !== 'open'))].map((i) => i.title);
  const areas = record.project?.areas ?? [];
  const unwired = areas.filter((a) => isUnwired(a) && !seen('project', a.path) && !onWork.some((t) => new RegExp('(^|\\s)' + a.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)').test(t))).sort((a, b) => b.files - a.files || a.path.localeCompare(b.path));
  for (const a of unwired.slice(0, per)) {
    add('project', a.path, 'Unwired: ' + a.path + ' (' + a.files + ' files, ' + a.tests + ' tests)', 'Sketch how ' + a.path + ' would be wired into a shipped command, and what blocks it.');
  }

  // papers: rotate through the arXiv ids the phases cite.
  const papers = new Map<string, string>();
  for (const p of record.phases) for (const ref of p.papers) if (/^\d{4}\.\d{4,5}$/.test(ref.arxiv) && !papers.has(ref.arxiv)) papers.set(ref.arxiv, p.id + ': ' + ref.use);
  const seed = opts.now.toString(36) + record.dreamId;
  const paperList = [...papers.entries()].filter(([id]) => !seen('papers', id)).sort((a, b) => fnv(seed + a[0]) - fnv(seed + b[0]));
  for (const [id, use] of paperList.slice(0, Math.max(1, per - 1))) {
    add('papers', id, 'arXiv ' + id + ' — ' + use, 'Follow arXiv ' + id + ' forward: newer, citing or contradicting work, and whether the phase uses it inside its measured regime.');
  }

  // notes: newest hand notes with an open thread, not covered before.
  // Notes an earlier agenda produced are left out: the session that wrote them closed them in its synthesis, and
  // listing them would crowd out older specs and proposals (newest-first would otherwise always pick them).
  const produced = new Set((opts.previous ?? []).flatMap((a) => a.items.flatMap((i) => (i.artifact ? [i.artifact.replace(/^.*\/notes\//, '').replace(/\.md$/, '')] : []))));
  const notes = [...(opts.notes ?? [])]
    .filter((n) => n.slug !== 'brainstorm' && !n.slug.startsWith('agenda') && !produced.has(n.slug) && OPEN_THREAD.test(n.markdown) && !seen('notes', n.slug))
    .sort((a, b) => (b.mtimeMs ?? 0) - (a.mtimeMs ?? 0) || a.slug.localeCompare(b.slug));
  for (const n of notes.slice(0, per)) {
    const h1 = /^#\s+(.+)$/m.exec(n.markdown)?.[1] ?? n.slug;
    add('notes', n.slug, h1, 'Move the open thread in notes/' + n.slug + '.md one step: do the next step, or write its plan.');
  }

  add('measure', 'eval', 'The weakest measure on eval.html', 'Which measure is saturated, missing or misleading, and what would replace it?');
  add('explore', 'leverage', 'The finding with the most leverage, developed into a new idea', 'Which finding of this session points at something no board holds yet? Develop it: designs, prior art, a pre-registered prototype.');
  add('explore', 'connection', 'A connection between two stations', 'Which two findings from different stations share a cause or suggest one mechanism? Develop that into a new idea the same way.');
  add('studio', 'creative', 'A piece for the studio', 'Write one creative piece about a finding of this session into creative/.');
  add('synthesis', 'index', 'Session index note', 'Write the session index: per station what was found, links to the notes.');
  add('synthesis', 'operator', 'Three ideas for the operator', 'Pick three ideas worth the operator’s time, each with its decide command or a milestone sketch.');

  const stationIds = new Set(items.map((i) => i.station));
  return {
    schema: 1,
    id: 'agenda-' + new Date(opts.now).toISOString().replace(/\.\d+Z$/, 'Z').replace(/:/g, '-'),
    dreamId: record.dreamId,
    createdAt: new Date(opts.now).toISOString(),
    stations: AGENDA_STATIONS.filter((s) => stationIds.has(s.id)).map((s) => ({ ...s, pages: [...s.pages], method: [...s.method] })),
    items,
    ...(judgedPhases.length ? { judgedPhases } : {}),
  };
}

/** Identity keys (finding-identity.ts) start with fk-; covers written before 2026-12-13 hold the agenda's old phase|title|hash keys. */
const IDENTITY_COVER = /^fk-[0-9a-f]{20}$/;

/**
 * The findings a findings item hands out that have no verdict recorded since
 * the agenda was built: their ids (or keys, for an item without ids). Empty
 * for other stations and for items written before identity keys.
 * `judgedAt` maps a ledger key to the time its verdict was recorded.
 */
export function findingsWithoutVerdict(a: DreamAgenda, item: AgendaItem, judgedAt: (key: string) => string | undefined): string[] {
  if (item.station !== 'findings' || !item.covers?.length || !item.covers.every((c) => IDENTITY_COVER.test(c))) return [];
  const since = Date.parse(a.createdAt);
  return item.covers.flatMap((k, i) => {
    const t = judgedAt(k);
    const ok = t !== undefined && Number.isFinite(Date.parse(t)) && (!Number.isFinite(since) || Date.parse(t) >= since);
    return ok ? [] : [item.findings?.[i] ?? k];
  });
}

/**
 * Mark one item. done needs an artifact path (the caller checks it exists);
 * skipped needs a reason of at least MIN_SKIP_NOTE characters; open reopens.
 * A findings item is done only when every finding it hands out has a verdict
 * recorded since the agenda was built (`judgedAt`, read from the ledger by
 * the caller), unless `leaveOpen` says the mark leaves the rest open: they
 * are named in the note and stay in the review queue, since only a verdict
 * takes a finding out of it. Without `judgedAt` the check is not made.
 * Returns a new agenda; throws on an unknown item, a missing artifact or
 * reason, or findings without a verdict.
 */
export function markAgendaItem(a: DreamAgenda, itemId: string, status: AgendaItemStatus, opts: { now: number; artifact?: string; note?: string; judgedAt?: (key: string) => string | undefined; leaveOpen?: boolean }): DreamAgenda {
  const item = a.items.find((i) => i.id === itemId);
  if (!item) throw new Error('no item ' + itemId + ' on ' + a.id);
  if (status === 'done' && !(opts.artifact && opts.artifact.trim())) throw new Error('done needs --artifact <path>: the note or file that covers the item');
  if (status === 'skipped' && (opts.note ?? '').trim().length < MIN_SKIP_NOTE) throw new Error('skip needs --note with the reason (at least ' + MIN_SKIP_NOTE + ' characters): why there is nothing to do');
  const open = status === 'done' && opts.judgedAt ? findingsWithoutVerdict(a, item, opts.judgedAt) : [];
  if (open.length && !opts.leaveOpen) {
    throw new Error(itemId + ' hands out ' + open.length + ' finding' + (open.length === 1 ? '' : 's') + ' with no verdict recorded since the agenda was built (' + open.join(', ') + '). Record each with dream judge <id> <verdict> --note <note path>, or mark with --leave-open to leave them in the review queue.');
  }
  const next: AgendaItem = { id: item.id, station: item.station, ref: item.ref, title: item.title, prompt: item.prompt, status, ...(item.covers ? { covers: item.covers } : {}), ...(item.findings ? { findings: item.findings } : {}) };
  if (status !== 'open') {
    next.markedAt = new Date(opts.now).toISOString();
    if (status === 'done') next.artifact = opts.artifact!.trim();
    const note = [opts.note?.trim() ?? '', open.length ? 'left open without a verdict: ' + open.join(', ') : ''].filter(Boolean).join('; ');
    if (note) next.note = oneLine(note, 400);
  }
  return { ...a, items: a.items.map((i) => (i.id === itemId ? next : i)) };
}

export interface AgendaCoverage {
  total: number;
  done: number;
  skipped: number;
  open: number;
  complete: boolean;
  /** Minutes from creation to the last mark (0 before any mark). */
  elapsedMin: number;
  byStation: { station: string; total: number; covered: number }[];
  /** Distinct artifacts the done items point at. */
  artifacts: number;
}

export function agendaCoverage(a: DreamAgenda): AgendaCoverage {
  const done = a.items.filter((i) => i.status === 'done').length;
  const skipped = a.items.filter((i) => i.status === 'skipped').length;
  const marks = a.items.flatMap((i) => (i.markedAt ? [Date.parse(i.markedAt)] : [])).filter(Number.isFinite);
  const last = marks.length ? Math.max(...marks) : NaN;
  const start = Date.parse(a.createdAt);
  return {
    total: a.items.length,
    done,
    skipped,
    open: a.items.length - done - skipped,
    complete: a.items.length > 0 && done + skipped === a.items.length,
    elapsedMin: Number.isFinite(last) && Number.isFinite(start) ? Math.max(0, Math.round((last - start) / 60_000)) : 0,
    byStation: a.stations.map((s) => {
      const its = a.items.filter((i) => i.station === s.id);
      return { station: s.id, total: its.length, covered: its.filter((i) => i.status !== 'open').length };
    }),
    artifacts: new Set(a.items.flatMap((i) => (i.artifact ? [i.artifact] : []))).size,
  };
}

/** The protocol a session follows, printed with the agenda. */
export const AGENDA_PROTOCOL: readonly string[] = Object.freeze([
  'A dream session works through every station below. It is over when every item is done (an artifact on disk) or skipped (a written reason), not when time runs out. A 45-item agenda is about two hours of agent work; run in parallel it takes well under an hour of wall-clock, run one station at a time it takes hours.',
  'Refresh the inputs first: ingest-conversations, then dream --full, then dream agenda --new.',
  'Work the stations in order. Spend real effort per item: read the sources, check claims against the repository, research outward, write down what you found and how you know.',
  'Write notes under notes/ (dream-<date>-<station>.md) and creative pieces under creative/. Never edit memory, never record idea decisions: propose the dream decide command instead.',
  'Finding verdicts are yours to record: at the findings station, record each verdict with dream judge <id> <verdict> --note <note path> (verdict: real, stale, false-positive or mixed). The next agenda then spends its review slots on findings nobody has judged; dream judge with no id lists them.',
  'Mark each item as you finish it: dream agenda <item> done --artifact <path> [--note "..."] or dream agenda <item> skip --note "why". A findings item is done only when each finding it hands out has a verdict; --leave-open marks it done and leaves the rest in the review queue.',
  'Subagents: one station per agent; give them wiki pages or --json slices under 26k characters, never the raw memory directory.',
  'Close with dream render and a leak check of the rendered pages.',
]);

/** Markdown view of an agenda with its coverage. */
export function formatAgenda(a: DreamAgenda, opts: { protocol?: boolean; openOnly?: boolean } = {}): string {
  const c = agendaCoverage(a);
  const lines: string[] = ['# Dream session agenda ' + a.id, '',
    'Built from ' + a.dreamId + ' at ' + a.createdAt.slice(0, 16).replace('T', ' ') + 'Z. Coverage: ' + (c.done + c.skipped) + ' of ' + c.total +
      ' items (' + c.done + ' done, ' + c.skipped + ' skipped' + (c.open ? ', ' + c.open + ' open' : '') + '), ' + c.artifacts + ' artifacts, ' + c.elapsedMin + ' min from start to last mark.' +
      (c.complete ? ' The session is complete.' : ' The session is not over.')];
  // Phase ids only, cleaned: the agenda file can be edited by hand and this text is rendered into the wiki.
  const skipped = (Array.isArray(a.judgedPhases) ? a.judgedPhases : []).filter((x): x is string => typeof x === 'string').map((x) => x.replace(/[^A-Za-z0-9._-]/g, '')).filter((x) => x.length > 0);
  if (skipped.length) lines.push('findings: ' + skipped.length + ' phase' + (skipped.length === 1 ? '' : 's') + ' fully judged, skipped (' + skipped.join(', ') + ').');
  lines.push('');
  if (opts.protocol) { lines.push('## How to run the session', ''); for (const p of AGENDA_PROTOCOL) lines.push('- ' + p); lines.push(''); }
  for (const s of a.stations) {
    const its = a.items.filter((i) => i.station === s.id && (!opts.openOnly || i.status === 'open'));
    if (its.length === 0) continue;
    const st = c.byStation.find((b) => b.station === s.id);
    lines.push('## ' + s.title + ' (' + (st?.covered ?? 0) + '/' + (st?.total ?? 0) + ')', '', s.purpose + ' Pages: ' + s.pages.join(', ') + '.', '');
    if (opts.protocol) { for (const m of s.method) lines.push('> ' + m); lines.push(''); }
    for (const i of its) {
      const box = i.status === 'done' ? '[x]' : i.status === 'skipped' ? '[-]' : '[ ]';
      lines.push('- ' + box + ' **' + i.id + '** ' + i.title + (i.status === 'open' ? ' — ' + i.prompt : ''));
      if (i.artifact) lines.push('  - artifact: ' + i.artifact);
      if (i.note) lines.push('  - ' + (i.status === 'skipped' ? 'skipped: ' : 'note: ') + i.note);
    }
    lines.push('');
  }
  return lines.join('\n');
}
