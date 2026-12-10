/**
 * Project survey: the dream walks the whole repository, not only memory.
 *
 * Pure analysis over gathered facts: src modules (with the adoption-scan
 * baseline for wiring and tests), College departments (concepts, try
 * sessions, cross-references that point at unwritten concepts) and every
 * other tracked top-level area (size and git activity). It yields findings
 * and idea seeds aimed at expansion: built-but-unwired modules, concepts the
 * College already expects, and areas nobody has open work for.
 *
 * Wording rule: an unwired module is an expansion candidate, never a retire
 * candidate. Default-off modules are isolated by design, and some (amiga)
 * are explicitly kept.
 *
 * @module dream/survey
 */

import type { DreamFinding, DreamPhase } from './types.js';
import type { IdeaSeed } from './ideation.js';

export type AreaKind = 'src-module' | 'college-department' | 'top-level';

/** One module's row from the newest docs/ADOPTION-BASELINE-v*.json. */
export interface AdoptionInfo {
  status: string;
  reachable: boolean;
  realCallers: number;
  testCount: number;
  allowlisted: boolean;
  /** Set when the live reachability tool reached a module the baseline had as unreachable (wired since the baseline). */
  reachedLive?: boolean;
}

export interface AreaStat {
  /** Stable slug: src/<m>, .college/departments/<d>, or the top-level dir. */
  path: string;
  kind: AreaKind;
  files: number;
  tests: number;
  /** Newest commit touching the area within the git window, epoch ms; null = none. */
  lastChangeMs: number | null;
  /** Commits touching the area in the last 90 days. */
  commits90: number;
  adoption?: AdoptionInfo;
  concepts?: number;
  trySessions?: number;
  /** .gitkeep placeholder files (scaffolded, not yet filled). */
  placeholders?: number;
  /** Cross-references from this department to concept ids that do not exist. */
  unwrittenRefs?: number;
}

/** A concept id that College concepts reference but no concept defines. */
export interface UnwrittenConcept {
  target: string;
  /** A defined concept id the target differs from only in its prefix (elec- vs elc-1.13-): likely a typo to retarget, not a concept to write. */
  nearMiss?: string;
  /** Department of the first referencing concept. */
  dept: string;
  from: { file: string; line: number }[];
  /** Newest modification time of the referencing files, epoch ms. */
  ts: number;
}

export interface ProjectInput {
  areas: AreaStat[];
  unwritten: UnwrittenConcept[];
  /** Version of the adoption baseline read, e.g. v1.49.1137; null if none. */
  baselineVersion: string | null;
  gitAvailable: boolean;
  /** Days of git history read. */
  gitWindowDays: number;
  /** True when tools/module-reachability.mjs ran at dream time and its live reach was applied over the baseline. */
  liveReach?: boolean;
}

/** What the record keeps (the input, bounded). */
export type ProjectSurvey = ProjectInput;

export interface SurveyConfig {
  /** CHOSEN: an area this size or larger with no commit in dormantDays is dormant. */
  dormantMinFiles: number;
  dormantDays: number;
  /** CHOSEN: departments with fewer concepts than this are thin. */
  thinDepartment: number;
  maxListed: number;
}

export const DEFAULT_SURVEY_CONFIG: SurveyConfig = { dormantMinFiles: 15, dormantDays: 180, thinDepartment: 3, maxListed: 25 };

const DAY = 86_400_000;

/**
 * Unwired: the adoption baseline finds no static path from a shipped entry
 * point (npm bin/main, registered hooks, desktop) to the module. Import-surface
 * status alone is not used: hook entry files are "isolated" yet shipped.
 */
export function isUnwired(a: AreaStat): boolean {
  return a.kind === 'src-module' && !!a.adoption && !a.adoption.allowlisted && !a.adoption.reachable;
}

function ago(now: number, ms: number | null, windowDays: number): string {
  if (ms === null) return 'no commit in the last ' + windowDays + ' days';
  const d = Math.max(0, Math.round((now - ms) / DAY));
  return 'last change ' + d + ' day' + (d === 1 ? '' : 's') + ' ago';
}

/** Run the survey: findings for the phase, seeds for the lucid stage. */
export function surveyProject(p: ProjectInput, now: number, config: Partial<SurveyConfig> = {}): { phase: DreamPhase; seeds: IdeaSeed[] } {
  const cfg = { ...DEFAULT_SURVEY_CONFIG, ...config };
  const findings: DreamFinding[] = [];
  const seeds: IdeaSeed[] = [];
  const mods = p.areas.filter((a) => a.kind === 'src-module');
  const depts = p.areas.filter((a) => a.kind === 'college-department');
  const tops = p.areas.filter((a) => a.kind === 'top-level');

  // 1. Built but not in a shipped product: the cheapest places to expand.
  const unwired = mods.filter(isUnwired).sort((a, b) => b.files - a.files);
  for (const a of unwired.slice(0, cfg.maxListed)) {
    const ad = a.adoption as AdoptionInfo;
    findings.push({
      id: 'unwired-' + a.path.replace(/[^a-z0-9]+/gi, '-'),
      title: 'Built, not in a shipped product: ' + a.path,
      detail: 'Adoption ' + ad.status + (ad.reachable ? ', reachable' : ', not reachable from a shipped entry point') + '; ' +
        a.files + ' files, ' + ad.testCount + ' test importers, ' + ad.realCallers + ' real callers; ' + ago(now, a.lastChangeMs, p.gitWindowDays) + '.',
      memoryIds: [],
      evidence: [a.path],
      action: 'Expansion candidate: wire it into the CLI, a hook or the desktop app, or record why it stays default-off. Not a retire signal.',
      severity: 'review',
    });
  }
  for (const a of unwired) {
    const ad = a.adoption as AdoptionInfo;
    seeds.push({
      kind: 'module-wiring', source: a.path, line: 0, ts: a.lastChangeMs ?? now - 365 * DAY,
      text: 'Wire ' + a.path + ' into a shipped entry point or record why it stays off (adoption ' + ad.status + ', ' + ad.testCount + ' test importers, ' + a.files + ' files).',
    });
  }

  // 2. Unwritten College concepts, grouped per department.
  const byDept = new Map<string, UnwrittenConcept[]>();
  for (const u of p.unwritten) { const l = byDept.get(u.dept) ?? []; l.push(u); byDept.set(u.dept, l); }
  const deptOrder = [...byDept.entries()].sort((a, b) => b[1].length - a[1].length);
  for (const [dept, list] of deptOrder.slice(0, cfg.maxListed)) {
    const top = [...list].sort((a, b) => b.from.length - a.from.length);
    findings.push({
      id: 'unwritten-' + dept,
      title: 'Unwritten College concepts in ' + dept + ': ' + list.length,
      detail: 'Concepts in this department cross-reference ids that no concept defines. Most referenced: ' +
        top.slice(0, 6).map((u) => u.target + ' (' + u.from.length + ')').join(', ') + '.' +
        (list.some((u) => u.nearMiss) ? ' ' + list.filter((u) => u.nearMiss).length + ' of them differ from an existing concept id only in the prefix (likely typos to retarget).' : ''),
      memoryIds: [],
      evidence: top.slice(0, 4).map((u) => u.from[0].file + ':' + u.from[0].line),
      action: 'Write the most-referenced ones (each is a concept the College already expects), or fix the id if it is a typo. .college/CONCEPT-AUTHORING.md (D-13) accepts dangling ids and defers this sweep; this list is that sweep\'s input.',
      severity: 'review',
    });
  }
  for (const u of p.unwritten) {
    const n = u.from.length + ' concept' + (u.from.length === 1 ? '' : 's') + ' already refer to it.';
    seeds.push({
      kind: 'concept-gap', source: u.from[0].file, line: u.from[0].line, ts: u.ts,
      text: u.nearMiss
        ? 'Retarget ' + u.target + ' to the existing College concept ' + u.nearMiss + ' (' + u.dept + '); ' + n
        : 'Write the College concept ' + u.target + ' (' + u.dept + '); ' + n,
    });
  }

  // 3. Thin departments.
  const thin = depts.filter((d) => (d.concepts ?? 0) < cfg.thinDepartment).sort((a, b) => (a.concepts ?? 0) - (b.concepts ?? 0));
  if (thin.length) findings.push({
    id: 'thin-departments',
    title: thin.length + ' College department' + (thin.length === 1 ? ' has' : 's have') + ' fewer than ' + cfg.thinDepartment + ' concepts',
    detail: thin.map((d) => d.path.split('/').pop() + ' (' + (d.concepts ?? 0) + ')').join(', ') + '.',
    memoryIds: [],
    evidence: thin.slice(0, 6).map((d) => d.path),
    action: 'Pick one to grow, or merge it into a neighbouring department.',
    severity: 'info',
  });
  for (const d of thin) seeds.push({ kind: 'concept-gap', source: d.path, line: 0, ts: d.lastChangeMs ?? now - 365 * DAY, text: 'Grow the thin College department ' + d.path.split('/').pop() + ' (' + (d.concepts ?? 0) + ' concepts).' });

  // 4. Dormant areas (context, not a defect).
  const dormant = p.gitAvailable
    ? p.areas.filter((a) => a.files >= cfg.dormantMinFiles && (a.lastChangeMs === null || now - a.lastChangeMs > cfg.dormantDays * DAY)).sort((a, b) => b.files - a.files)
    : [];
  if (dormant.length) findings.push({
    id: 'dormant-areas',
    title: dormant.length + ' sizeable area' + (dormant.length === 1 ? '' : 's') + ' with no commit in ' + cfg.dormantDays + ' days',
    detail: dormant.slice(0, cfg.maxListed).map((a) => a.path + ' (' + a.files + ' files)').join(', ') + '.',
    memoryIds: [],
    evidence: dormant.slice(0, 6).map((a) => a.path),
    action: 'Dormant is not dead. For each, decide: finished, parked on purpose, or waiting for a revival idea.',
    severity: 'info',
  });

  // 5. Where the work is going now.
  const hot = [...p.areas].filter((a) => a.commits90 > 0).sort((a, b) => b.commits90 - a.commits90).slice(0, 10);
  if (hot.length) findings.push({
    id: 'active-areas',
    title: 'Most active areas in the last 90 days',
    detail: hot.map((a) => a.path + ' (' + a.commits90 + ' commits)').join(', ') + '.',
    memoryIds: [],
    evidence: hot.slice(0, 4).map((a) => a.path),
    action: 'Context for the report: ideas in these areas build on fresh work.',
    severity: 'info',
  });

  const files = p.areas.reduce((s, a) => s + a.files, 0);
  return {
    seeds,
    phase: {
      id: 'survey',
      title: 'Project survey',
      stage: 'Dream walk',
      summary: 'Walks every tracked area of the repository: src modules (wiring and tests from the adoption baseline), College departments (concepts, try sessions, cross-references to concepts not yet written) and the other top-level folders (size and git activity). Unwired modules and unwritten concepts become idea seeds.',
      papers: [
        { arxiv: '2609.05510', use: 'Health checks that make every failure visible: here applied to the project itself (unwired code, dangling references), not only the memory store.' },
        { arxiv: '2607.16256', use: 'Recombination needs a wide pool: the survey adds code and College material to what the lucid stage can pair.' },
      ],
      findings,
      stats: {
        'src modules': mods.length,
        'College departments': depts.length,
        'other areas': tops.length,
        'tracked files': files,
        'unwired modules': unwired.length,
        'unwritten concepts': p.unwritten.length,
        'thin departments': thin.length,
        'dormant areas': dormant.length,
        'adoption baseline': (p.baselineVersion ?? 'none found') + (p.liveReach ? ' + live reach' : ''),
        ...(p.liveReach ? { 'wired since baseline': mods.filter((a) => a.adoption?.reachedLive).length } : {}),
        'git history': p.gitAvailable ? p.gitWindowDays + ' days' : 'unavailable',
      },
    },
  };
}
