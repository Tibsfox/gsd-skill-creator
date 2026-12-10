import * as p from '@clack/prompts';
import pc from 'picocolors';
import { BudgetValidator, formatProgressBar } from '../../validation/budget-validation.js';
import { formatCeilingLine, runBudgetCeiling } from './budget-ceiling.js';

export interface BudgetCommandOptions {
  skillsDir?: string;
  /**
   * Opt-in (`--record-ceiling`): append one `token_budget.max_percent`
   * calibration event for the projected context share. Default false, so
   * `budget` stays read-only.
   */
  recordCeiling?: boolean;
  /** Override the TokenBudgetMaxEvent JSONL path (tests). */
  eventsPath?: string;
  /** Override the integration config path (tests). */
  configPath?: string;
  /** Agent profile for the context-share projection (default gsd-executor). */
  agent?: string;
  /** Context window in tokens for the projection (default 200,000). */
  contextWindowSize?: number;
  /** Project root for the default events/config paths (default process.cwd()). */
  projectRoot?: string;
}

/**
 * Budget command - shows current character budget usage across all skills.
 *
 * Displays:
 * - Overall budget usage with visual progress bar
 * - Per-skill breakdown sorted by size
 * - Warnings if approaching or exceeding limit
 * - Actionable suggestions for large skills
 * - Projected context share vs `token_budget.max_percent` (one line);
 *   with `recordCeiling` it also appends one calibration event
 *
 * @param options - Optional configuration including skillsDir
 */
export async function budgetCommand(options?: BudgetCommandOptions): Promise<number> {
  const skillsDir = options?.skillsDir ?? '.claude/skills';
  p.intro(pc.bgCyan(pc.black(' Skill Budget Status ')));

  try {
    const validator = BudgetValidator.load();
    const result = await validator.checkCumulative(skillsDir);

    // Main budget display
    const bar = formatProgressBar(result.totalChars, result.budget);
    const pctStr = result.usagePercent.toFixed(0);

    // Color based on severity
    let pctColored: string;
    switch (result.severity) {
      case 'error':
        pctColored = pc.red(`${pctStr}%`);
        break;
      case 'warning':
        pctColored = pc.yellow(`${pctStr}%`);
        break;
      case 'info':
        pctColored = pc.cyan(`${pctStr}%`);
        break;
      default:
        pctColored = pc.green(`${pctStr}%`);
    }

    p.log.message('');
    p.log.message(pc.bold('Character Budget'));
    p.log.message(`${bar} ${pctColored} (${result.totalChars.toLocaleString('en-US')} / ${result.budget.toLocaleString('en-US')} chars)`);
    p.log.message('');

    if (result.skills.length === 0) {
      p.log.info('No skills found.');
      p.outro('Done.');
      return 0;
    }

    // Per-skill breakdown
    p.log.message(pc.bold('Per-Skill Breakdown'));
    p.log.message(pc.dim('(sorted by size, largest first)'));
    p.log.message('');

    // Sort skills by size descending
    const sortedSkills = [...result.skills].sort((a, b) => b.totalChars - a.totalChars);

    for (const skill of sortedSkills) {
      const pct = ((skill.totalChars / result.budget) * 100).toFixed(1);
      const miniBar = formatProgressBar(skill.totalChars, result.budget, 10);

      // Color name based on individual usage
      const skillPct = (skill.totalChars / validator.getBudget()) * 100;
      let nameColored: string;
      if (skillPct >= 100) {
        nameColored = pc.red(skill.name);
      } else if (skillPct >= 80) {
        nameColored = pc.yellow(skill.name);
      } else {
        nameColored = pc.white(skill.name);
      }

      p.log.message(`  ${miniBar} ${nameColored}`);
      p.log.message(pc.dim(`       ${skill.totalChars.toLocaleString('en-US')} chars (${pct}% of budget)`));
      p.log.message(pc.dim(`       desc: ${skill.descriptionChars}, body: ${skill.bodyChars}`));
    }

    // Warnings
    if (result.hiddenCount > 0) {
      p.log.message('');
      p.log.error(`${result.hiddenCount} skill(s) may be hidden by Claude Code due to budget overflow.`);
    }

    if (result.severity === 'warning' || result.severity === 'error') {
      p.log.message('');
      p.log.warn('Tips to reduce budget usage:');
      p.log.message('  - Shorten long descriptions (keep under 200 chars)');
      p.log.message('  - Move detailed content to reference files (reference.md)');
      p.log.message('  - Disable rarely-used skills');
      p.log.message('  - Split large skills into focused smaller skills');
    }

    // Environment info
    p.log.message('');
    p.log.message(pc.dim(`Budget: ${result.budget.toLocaleString('en-US')} chars (set via SLASH_COMMAND_TOOL_CHAR_BUDGET)`));

    // Projected context share vs token_budget.max_percent (percent of the
    // context window, not of the character budget above). Without
    // --record-ceiling a failure here never fails the command; with it, a
    // failed or refused write exits 1 so scripts can tell.
    let ceilingExit = 0;
    try {
      const ceiling = await runBudgetCeiling({
        skillsDir,
        ...(options?.recordCeiling !== undefined ? { recordCeiling: options.recordCeiling } : {}),
        ...(options?.eventsPath !== undefined ? { eventsPath: options.eventsPath } : {}),
        ...(options?.configPath !== undefined ? { configPath: options.configPath } : {}),
        ...(options?.agent !== undefined ? { agent: options.agent } : {}),
        ...(options?.contextWindowSize !== undefined ? { contextWindowSize: options.contextWindowSize } : {}),
        ...(options?.projectRoot !== undefined ? { projectRoot: options.projectRoot } : {}),
      });
      if (ceiling.record.status === 'failed') {
        p.log.error(formatCeilingLine(ceiling));
        ceilingExit = 1;
      } else {
        p.log.message(pc.dim(formatCeilingLine(ceiling)));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (options?.recordCeiling === true) {
        p.log.error(`--record-ceiling failed: projection unavailable (${msg}); nothing recorded`);
        ceilingExit = 1;
      } else {
        p.log.message(pc.dim(`Projected load: unavailable (${msg})`));
      }
    }

    p.outro('Done.');
    return ceilingExit;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    p.log.error(`Failed to check budget: ${message}`);
    return 1;
  }
}
