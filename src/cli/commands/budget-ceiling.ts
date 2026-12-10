/**
 * Context-share projection for `skill-creator budget` and the opt-in
 * `--record-ceiling` caller of the `token_budget.max_percent` substrate.
 *
 * Units. `token_budget.max_percent` is a percent of the CONTEXT WINDOW
 * (`src/integration/config/schema.ts`), not of the cumulative character
 * budget that the rest of `budget` reports. So the reading fed to
 * `runTokenBudgetCeilingCheck` here is:
 *
 *   (tokens of the skills BudgetStage would load) / contextWindowSize * 100
 *
 * Token counts come from the same `TokenCounter` BudgetStage uses, over the
 * skill body (BudgetStage counts `skillData.body`). Selection reuses
 * `projectLoading`, whose arithmetic is unit-agnostic: it is fed token counts
 * and a token-sized window, so its budgets are token budgets here.
 *
 * A projection is not observed usage, and it is capped by the profile's own
 * load budget, so its under/over side reflects how the profile and the config
 * compare rather than any operator outcome. Recorded events therefore carry
 * `projected: true` and `reason: 'budget-cli projection'`, and
 * `eventsToObservations` (bounded-learning/token-budget-max-events.ts) drops
 * them: they never count as calibration evidence. Recording is idempotent
 * within PROJECTION_DEDUP_WINDOW_MS, reports a failed append, and refuses to
 * create a .planning/ that does not exist.
 *
 * @module cli/commands/budget-ceiling
 */

import { TokenCounter } from '../../application/token-counter.js';
import { getBudgetProfile } from '../../application/budget-profiles.js';
import { projectLoading } from '../../validation/loading-projection.js';
import type { SkillBudgetInfo } from '../../validation/budget-validation.js';
import { SkillStore } from '../../storage/skill-store.js';
import { readIntegrationConfig } from '../../integration/config/reader.js';
import { runTokenBudgetCeilingCheck, type CeilingCheckResult } from '../../token-budget/ceiling-substrate.js';
import {
  BUDGET_CLI_PROJECTION_REASON,
  appendTokenBudgetMaxEvent,
  isProjectionEvent,
  readTokenBudgetMaxEvents,
} from '../../bounded-learning/token-budget-max-events.js';
import { createHash } from 'node:crypto';
import { statSync } from 'node:fs';
import { join } from 'node:path';

/** Context window used when none is given (matches BudgetStage's default). */
export const DEFAULT_CONTEXT_WINDOW_TOKENS = 200_000;

/** Agent profile used when none is given (matches budget-estimate's default). */
export const DEFAULT_PROJECTION_AGENT = 'gsd-executor';

/** Reason recorded on every event from this caller (defined beside the reader that excludes it). */
export { BUDGET_CLI_PROJECTION_REASON };

/** Convert a token count to a percent of the context window. */
export function contextSharePercent(tokens: number, contextWindowSize: number): number {
  if (!(contextWindowSize > 0)) {
    throw new Error(`contextWindowSize must be positive, got ${contextWindowSize}`);
  }
  return (tokens / contextWindowSize) * 100;
}

export interface ContextShareProjection {
  /** Tokens of the skills that would load. */
  loadedTokens: number;
  /** Number of skills that would load / be deferred. */
  loadedCount: number;
  /** Names of the skills that would load. */
  loadedNames: string[];
  deferredCount: number;
  /** Context window in tokens. */
  contextWindowSize: number;
  /** Agent profile used for tiering and budgets. */
  profileName: string;
  /** loadedTokens as a percent of contextWindowSize. */
  percent: number;
}

export interface ProjectContextShareOptions {
  skillsDir: string;
  agent?: string;
  contextWindowSize?: number;
}

/** Project which skills would load for an agent profile and their context share. */
export async function projectContextShare(
  options: ProjectContextShareOptions,
): Promise<ContextShareProjection> {
  const contextWindowSize = options.contextWindowSize ?? DEFAULT_CONTEXT_WINDOW_TOKENS;
  const agent = options.agent ?? DEFAULT_PROJECTION_AGENT;
  const profile = getBudgetProfile(agent);
  if (!profile) throw new Error(`Unknown agent profile: "${agent}"`);

  const store = new SkillStore(options.skillsDir);
  const counter = new TokenCounter();
  let names: string[];
  try {
    names = await store.list();
  } catch {
    names = [];
  }

  // SkillBudgetInfo carries TOKEN counts in totalChars here (see module doc).
  const sized: SkillBudgetInfo[] = [];
  for (const name of names) {
    try {
      const skill = await store.read(name);
      const { count } = await counter.count(skill.body);
      sized.push({ name, descriptionChars: 0, bodyChars: count, totalChars: count, path: '' });
    } catch {
      // Skip unreadable skills, as budget-estimate does.
    }
  }

  const projection = projectLoading(sized, profile, { contextWindowSize });
  return {
    loadedTokens: projection.loadedTotal,
    loadedCount: projection.loaded.length,
    loadedNames: projection.loaded.map((s) => s.name),
    deferredCount: projection.deferred.length,
    contextWindowSize,
    profileName: profile.name,
    percent: contextSharePercent(projection.loadedTotal, contextWindowSize),
  };
}

export interface BudgetCeilingOptions extends ProjectContextShareOptions {
  /** Append one projected TokenBudgetMaxEvent. Default false. */
  recordCeiling?: boolean;
  /** Override the events JSONL path (tests). Skips the .planning/ check. */
  eventsPath?: string;
  /** Override the integration config path (tests). */
  configPath?: string;
  /**
   * Project root that owns the default events file and config
   * (default process.cwd()). Recording to the default path requires an
   * existing `<projectRoot>/.planning/` directory; it is never created here.
   */
  projectRoot?: string;
  /** Clock for the duplicate window (tests). */
  now?: Date;
  /** Duplicate window in ms (default PROJECTION_DEDUP_WINDOW_MS). */
  dedupWindowMs?: number;
}

/** An identical projection recorded within this window is not appended again. */
export const PROJECTION_DEDUP_WINDOW_MS = 24 * 60 * 60 * 1000;

export type CeilingRecordStatus = 'not-requested' | 'recorded' | 'duplicate' | 'failed';

export interface CeilingRecordOutcome {
  status: CeilingRecordStatus;
  /** Target events file (when recording was requested). */
  path?: string;
  /** Why recording failed (status 'failed'). */
  error?: string;
}

export interface BudgetCeilingResult {
  projection: ContextShareProjection;
  check: CeilingCheckResult;
  record: CeilingRecordOutcome;
  /** True only when an event was actually appended. */
  recorded: boolean;
}

/** Identity of the inputs a projection was computed from. */
export function projectionKey(pr: ContextShareProjection, maxPercent: number): string {
  const material = JSON.stringify([
    [...pr.loadedNames].sort(), pr.loadedTokens, pr.profileName, pr.contextWindowSize, maxPercent,
  ]);
  return createHash('sha256').update(material).digest('hex').slice(0, 16);
}

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Resolve where a projected event would be written. With no override, the
 * file lives under `<projectRoot>/.planning/patterns/` and `.planning/` must
 * already exist, so the command never scatters a .planning/ into an unrelated
 * directory (home, a scratch dir, another project).
 */
export function resolveCeilingEventsPath(
  options: Pick<BudgetCeilingOptions, 'eventsPath' | 'projectRoot'>,
): { path: string } | { error: string } {
  if (options.eventsPath !== undefined) return { path: options.eventsPath };
  const root = options.projectRoot ?? process.cwd();
  const planning = join(root, '.planning');
  if (!isDirectory(planning)) {
    return { error: `no .planning/ directory in ${root}; run from the project root (refusing to create one)` };
  }
  return { path: join(planning, 'patterns', 'token-budget-max-events.jsonl') };
}

async function recordProjection(
  options: BudgetCeilingOptions,
  projection: ContextShareProjection,
  check: CeilingCheckResult,
): Promise<CeilingRecordOutcome> {
  const target = resolveCeilingEventsPath(options);
  if ('error' in target) return { status: 'failed', error: target.error };
  const path = target.path;
  const key = projectionKey(projection, check.maxPercent);
  const now = options.now ?? new Date();
  const windowMs = options.dedupWindowMs ?? PROJECTION_DEDUP_WINDOW_MS;
  try {
    const prior = (await readTokenBudgetMaxEvents(path)).filter(isProjectionEvent);
    const last = prior[prior.length - 1];
    if (last !== undefined) {
      const age = now.getTime() - Date.parse(last.timestamp);
      const same = last.projectionKey !== undefined
        ? last.projectionKey === key
        : last.usagePercent === check.usagePercent && last.maxPercent === check.maxPercent;
      if (same && age >= 0 && age < windowMs) return { status: 'duplicate', path };
    }
    await appendTokenBudgetMaxEvent(
      {
        timestamp: now.toISOString(),
        kind: check.emittedKind,
        usagePercent: check.usagePercent,
        maxPercent: check.maxPercent,
        reason: BUDGET_CLI_PROJECTION_REASON,
        projected: true,
        projectionKey: key,
      },
      { path },
    );
    return { status: 'recorded', path };
  } catch (err) {
    return { status: 'failed', path, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Compute the projected context share and compare it with
 * `token_budget.max_percent` (comparison only; the substrate never writes here).
 * With `recordCeiling`, append one projected event and report whether the
 * append actually happened. A projection identical to the last one recorded
 * within the dedup window is not appended again.
 */
export async function runBudgetCeiling(options: BudgetCeilingOptions): Promise<BudgetCeilingResult> {
  const configPath = options.configPath
    ?? (options.projectRoot !== undefined ? join(options.projectRoot, '.planning', 'skill-creator.json') : undefined);
  const config = await readIntegrationConfig(configPath);
  const projection = await projectContextShare(options);
  const check = runTokenBudgetCeilingCheck(
    { token_budget: { max_percent: config.token_budget.max_percent } },
    projection.percent,
    { autoEmit: false },
  );
  const record: CeilingRecordOutcome = options.recordCeiling === true
    ? await recordProjection(options, projection, check)
    : { status: 'not-requested' };
  return { projection, check, record, recorded: record.status === 'recorded' };
}

/**
 * One-line summary printed by `budget`. Worded as a projection: the figure is
 * what the skills would take at the profile's load budget, not observed usage,
 * so it carries no breach verdict.
 */
export function formatCeilingLine(r: BudgetCeilingResult): string {
  const { projection: pr, check, record } = r;
  const base = `Projected load for ${pr.profileName}: ${pr.percent.toFixed(2)}% of ` +
    `${pr.contextWindowSize.toLocaleString('en-US')}-token window ` +
    `(${pr.loadedTokens.toLocaleString('en-US')} tokens, ${pr.loadedCount} skills at the profile load budget) ` +
    `vs token_budget.max_percent ${check.maxPercent}%`;
  switch (record.status) {
    case 'recorded':
      return base + ` [recorded projection ${check.emittedKind} to ${record.path}; not used as calibration evidence]`;
    case 'duplicate':
      return base + ` [identical projection already recorded within 24h; nothing appended to ${record.path}]`;
    case 'failed':
      return base + ` [record failed: ${record.error ?? 'unknown error'}]`;
    default:
      return base;
  }
}
