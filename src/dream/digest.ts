/**
 * Dream digest: a short, bounded summary of the latest dream for other
 * tools (a session-start hook, an MCP tool, a status line). Pure.
 *
 * @module dream/digest
 */

import { scrubHomePaths } from './session.js';
import { IDEA_BOARDS, ideaBoard, rankScore, type IdeaBoard, type IdeaEntry } from './ideation.js';
import type { DreamSessionRecord } from './types.js';

/** CHOSEN digest quota per board (2026-12-10 review, item 8): up to 5 work, 2 research, 0 inventory. */
export const DEFAULT_DIGEST_QUOTAS: Readonly<Record<IdeaBoard, number>> = Object.freeze({ work: 5, research: 2, inventory: 0 });

/**
 * CHOSEN WIP limit: an idea still undecided (status open) after this many
 * dreams (timesSeen, from ideaHistory) drops out of the digest. It is not
 * deleted: it stays in the record, the wiki and `dream history`.
 */
export const IDEA_WIP_DREAMS = 5;

export interface DreamDigestOptions {
  /** Ideas per board; missing boards take DEFAULT_DIGEST_QUOTAS. */
  quotas?: Partial<Record<IdeaBoard, number>>;
  /** Dreams an idea may stay undecided before it leaves the digest (default IDEA_WIP_DREAMS). */
  wipDreams?: number;
}

/** True when an idea has stayed undecided for more than `wipDreams` dreams. */
export function pastWip(i: Pick<IdeaEntry, 'status' | 'timesSeen'>, wipDreams = IDEA_WIP_DREAMS): boolean {
  return i.status === 'open' && (i.timesSeen ?? 0) > wipDreams;
}

/**
 * Digest ideas: open or accepted, not only legacy memory-thread, not past the WIP limit, ranked within each
 * board by rankScore (recomputed, so older records get the actionability term
 * too), and cut to each board's quota. When `total` is below the quota sum,
 * every board with a candidate keeps one slot first (board order), then the
 * rest are filled in board order.
 */
export function selectDigestIdeas(ideas: readonly IdeaEntry[], total?: number, opts: DreamDigestOptions = {}): { ideas: IdeaEntry[]; held: number } {
  const quotas = { ...DEFAULT_DIGEST_QUOTAS, ...(opts.quotas ?? {}) };
  const wip = opts.wipDreams ?? IDEA_WIP_DREAMS;
  // Ideas made only of legacy memory-thread seeds (MEMORY.md index lines, which
  // are state, not follow-ups) are left out; new dreams no longer produce them.
  const live = ideas.filter((i) => (i.status === 'open' || i.status === 'accepted') && !i.kinds.every((k) => k === 'memory-thread'));
  const held = live.filter((i) => pastWip(i, wip)).length;
  const ranked = live.filter((i) => !pastWip(i, wip))
    .map((i, k) => ({ i, k, s: rankScore(i) }))
    .sort((a, b) => b.s - a.s || a.k - b.k)
    .map((x) => x.i);
  const per = new Map<IdeaBoard, IdeaEntry[]>(IDEA_BOARDS.map((b) => [b, ranked.filter((i) => ideaBoard(i) === b).slice(0, Math.max(0, Math.floor(quotas[b] ?? 0)))]));
  const want = IDEA_BOARDS.reduce((s, b) => s + per.get(b)!.length, 0);
  const cap = total === undefined || !Number.isFinite(total) ? want : Math.max(0, Math.floor(total));
  const take = new Map<IdeaBoard, number>(IDEA_BOARDS.map((b) => [b, 0]));
  let left = Math.min(cap, want);
  for (const b of IDEA_BOARDS) if (left > 0 && per.get(b)!.length > 0) { take.set(b, 1); left--; }
  for (const b of IDEA_BOARDS) { const more = Math.min(left, per.get(b)!.length - take.get(b)!); take.set(b, take.get(b)! + more); left -= more; }
  return { ideas: IDEA_BOARDS.flatMap((b) => per.get(b)!.slice(0, take.get(b))), held };
}

export interface DreamDigest {
  dreamId: string;
  ageHours: number | null;
  attention: string[];
  ideas: { id: string; title: string; why: string; board: IdeaBoard }[];
  /** Open ideas left out because they stayed undecided past the WIP limit (still in the record). */
  heldBack: number;
  proposals: string[];
  /** Project survey counts, when the dream surveyed the repository. */
  project?: string;
  wiki: string;
}

/** The report link used when the caller does not say where the wiki is. */
export const DEFAULT_DIGEST_WIKI = '.planning/dream-wiki/report.html';

/**
 * Build the digest from one record. `now` is optional so the function stays
 * pure. `wiki` is the report link to print: pass the report of the wiki the
 * record was read from (relative, never an absolute home path). `limit`
 * caps the attention list (default 5) and, when given, the total ideas; the
 * ideas come per board (selectDigestIdeas, opts.quotas).
 */
export function dreamDigest(r: DreamSessionRecord, limit?: number, now?: number, wiki: string = DEFAULT_DIGEST_WIKI, opts: DreamDigestOptions = {}): DreamDigest {
  const attention = r.phases.flatMap((p) => p.findings.filter((f) => f.severity === 'attention').map((f) => f.title)).slice(0, limit ?? 5);
  const picked = selectDigestIdeas(r.ideas ?? [], limit, opts);
  const ideas = picked.ideas
    .map((i) => ({
      id: i.id,
      board: ideaBoard(i),
      title: i.title,
      why: [i.status === 'accepted' ? 'accepted' : null, i.momentum >= 0.25 ? 'momentum' : null, i.bridge ? 'arXiv ' + i.bridge.arxiv : null, i.support > 1 ? i.support + ' sources' : null]
        .filter((x): x is string => x !== null).join(', ') || i.kinds.join(', '),
    }));
  const proposals = r.phases
    .filter((p) => p.id === 'replay' || p.id === 'echo')
    .map((p) => p.findings.length + ' ' + p.title.toLowerCase() + ' proposal(s)');
  const survey = r.phases.find((p) => p.id === 'survey');
  return {
    dreamId: r.dreamId,
    ageHours: now === undefined ? null : Number(((now - r.now) / 3_600_000).toFixed(1)),
    attention,
    ideas,
    heldBack: picked.held,
    proposals,
    ...(survey ? { project: Object.entries(survey.stats).filter(([k]) => ['unwired modules', 'unwritten concepts', 'dormant areas'].includes(k)).map(([k, v]) => v + ' ' + k).join(', ') } : {}),
    wiki: scrubHomePaths(wiki),
  };
}

/** Markdown rendering, at most about limit*2 + 8 lines. */
export function formatDigest(d: DreamDigest): string {
  const lines = ['## Dream digest (' + d.dreamId + ')'];
  if (d.attention.length) { lines.push('Needs attention:'); for (const a of d.attention) lines.push('- ' + a); }
  if (d.ideas.length) { lines.push('Top ideas:'); for (const i of d.ideas) lines.push('- [' + i.board + '] ' + i.title + ' (' + i.why + ') ' + i.id); }
  if (d.heldBack) lines.push(d.heldBack + ' undecided idea(s) past the WIP limit held back (still in the wiki; decide with: skill-creator dream decide <id> accept|dismiss|done).');
  if (d.proposals.length) lines.push('Proposals: ' + d.proposals.join('; ') + '.');
  if (d.project) lines.push('Project: ' + d.project + ' (project.html).');
  lines.push('Report: ' + d.wiki);
  return lines.join('\n');
}
