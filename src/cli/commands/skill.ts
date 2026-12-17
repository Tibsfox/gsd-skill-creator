import * as p from '@clack/prompts';
import pc from 'picocolors';
import { parseScope } from '../../types/scope.js';

/**
 * The first positional argument: the first token that does not start with
 * '-' and is not the value of a bare value flag (`--flag value`). The
 * `--flag=value` form is one token and starts with '-'. A value flag followed
 * by another flag has no value (parseStringFlag reads it that way), and that
 * flag is skipped like any other. Used for the skill name, so
 * `ship --reviewer-timeout 900 my-skill` names my-skill, not 900 (the rule
 * the validate handler in src/cli/dispatch.ts applies to --skills-dir).
 */
export function firstPositional(args: readonly string[], valueFlags: readonly string[]): string | undefined {
  const valueAt = new Set<number>();
  args.forEach((a, i) => {
    if (valueFlags.includes(a)) valueAt.add(i + 1);
  });
  return args.find((a, i) => !valueAt.has(i) && !a.startsWith('-'));
}

/**
 * Value flags of skill ship, test-triggering and critique whose value is not
 * the skill name. A flag a command does not take never appears in its args,
 * so one list serves all three.
 */
export const SKILL_NAME_VALUE_FLAGS: readonly string[] = [
  '--skills-dir',
  '--reviewer-timeout',
  '--override-triggering',
  '--max-iter',
];

export async function skillCommand(
  args: string[],
  parseSkillsDir: (args: string[], scope: ReturnType<typeof parseScope>) => string,
  parseStringFlag: (args: string[], name: string) => string | undefined,
): Promise<number> {
  // skill <subcommand> [args] — namespaced entry point for skill-level commands.
  // Provides `skill-creator skill test-triggering <name>` alongside the top-level
  // `skill-creator test-triggering <name>` (Q3 dual registration).
  const subcommand = args[1];
  const subArgs = args.slice(2);

  switch (subcommand) {
    case 'test-triggering': {
      const scope = parseScope(subArgs);
      const skillName = firstPositional(subArgs, SKILL_NAME_VALUE_FLAGS);
      const { testTriggeringCommand } = await import('./test-triggering.js');
      return testTriggeringCommand(skillName, {
        skillsDir: parseSkillsDir(subArgs, scope),
        mock: subArgs.includes('--mock'),
        overrideTriggering: parseStringFlag(subArgs, '--override-triggering'),
        reviewerTimeout: parseStringFlag(subArgs, '--reviewer-timeout'),
      });
    }

    case 'ship': {
      // Run the ship pipeline in order: validate -> critique -> test-triggering,
      // printing a per-gate verdict. Short-circuits on the first failure unless
      // --continue is given. --mock forwards to critique/triggering (no live calls,
      // and no status files, so a dry run never satisfies the publish gates).
      const scope = parseScope(subArgs);
      const skillName = firstPositional(subArgs, SKILL_NAME_VALUE_FLAGS);
      if (!skillName) {
        p.log.error('skill ship requires a skill name. Usage: skill-creator skill ship <name>');
        return 1;
      }
      const skillsDir = parseSkillsDir(subArgs, scope);
      const mock = subArgs.includes('--mock');
      const continueOnFail = subArgs.includes('--continue');
      const reviewerTimeout = parseStringFlag(subArgs, '--reviewer-timeout');
      const { validateCommand } = await import('./validate.js');
      const { critiqueCommand } = await import('./critique.js');
      const { testTriggeringCommand } = await import('./test-triggering.js');

      p.log.message(pc.bold(`Shipping ${skillName}: validate -> critique -> test-triggering`));
      let failed = 0;
      // Each gate that ran, for the improvement ledger. A gate whose run function
      // throws counts as failed (threw: true); the error is reported, not rethrown.
      // A gate skipped by the short-circuit is absent.
      const gates: import('../../self-improvement/ship-recorder.js').ShipGateResult[] = [];
      const gate = async (
        label: import('../../self-improvement/ship-recorder.js').ShipGateName,
        run: () => Promise<number>,
      ): Promise<boolean> => {
        let ok = false;
        let threw = false;
        try {
          ok = (await run()) === 0;
        } catch (err) {
          threw = true;
          p.log.error(`${label} threw: ${err instanceof Error ? err.message : String(err)}`);
        }
        p.log.message(`  ${ok ? pc.green('PASS') : pc.red('FAIL')}  ${label}`);
        if (!ok) failed++;
        gates.push(threw ? { name: label, ok: false, threw: true } : { name: label, ok });
        return ok;
      };

      const okValidate = await gate('validate', () => validateCommand(skillName, { skillsDir }));
      if (okValidate || continueOnFail) {
        const okCritique = await gate('critique', () => critiqueCommand(skillName, { skillsDir, mock, reviewerTimeout }));
        if (okCritique || continueOnFail) {
          await gate('test-triggering', () => testTriggeringCommand(skillName, { skillsDir, mock, reviewerTimeout }));
        }
      }

      // Record the real run in the improvement ledger (ASGM Evolution Memory,
      // arXiv 2612.12732). A --mock run measures nothing and is not recorded.
      // Kill switch: feature_flags.improvement_ledger_disabled, read from the
      // settings files under the repository root, where the ledger goes.
      // Recording never changes the exit code.
      const SKIP_LEDGER = Symbol('ledger disabled');
      if (!mock) {
        try {
          const [{ findRepoRoot, recordShipAttempt }, { UNCHANGED_REASON_PREFIX, OUTSIDE_REPO_REASON_PREFIX, MISSING_SKILL_REASON_PREFIX }, { DEFAULT_ATTEMPTS_PATH }, { DEDICATED_SETTINGS_PATH, HARNESS_SETTINGS_PATH, readBooleanFlag }, { join, relative, resolve }] = await Promise.all([
            import('../../self-improvement/ship-record-io.js'),
            import('../../self-improvement/ship-recorder.js'),
            import('../../self-improvement/attempt-io.js'),
            import('../../settings/read-settings.js'),
            import('node:path'),
          ]);
          // The ledger belongs to the repository the command runs in: the nearest
          // directory at or above cwd with a .git entry, not cwd itself (cwd may be
          // $HOME above a user-scope ~/.claude/skills, or a subdirectory of the
          // repository). No repository: a quiet skip, as for a skill outside it.
          // skillsDir is cwd-relative, as the gates read it, so it is made
          // absolute before the recorder resolves it against the root.
          const cwd = process.cwd();
          const repoRoot = findRepoRoot(cwd);
          if (
            repoRoot !== null &&
            readBooleanFlag(['feature_flags', 'improvement_ledger_disabled'], [join(repoRoot, DEDICATED_SETTINGS_PATH), join(repoRoot, HARNESS_SETTINGS_PATH)])
          ) {
            throw SKIP_LEDGER;
          }
          const res: import('../../self-improvement/ship-record-io.js').RecordShipAttemptResult = repoRoot === null
            ? { recorded: false, labels: [], reason: OUTSIDE_REPO_REASON_PREFIX + 'no repository (.git entry) at or above ' + cwd }
            : recordShipAttempt({
              repoRoot,
              skillsDir: resolve(cwd, skillsDir),
              skillName,
              gates,
              now: new Date().toISOString(),
            });
          if (res.recorded) {
            const labels = res.labels.length > 0 ? ` — labels: ${res.labels.join(', ')}` : '';
            // The ledger sits under the repository root; the path shown is relative to cwd.
            const ledger = relative(cwd, resolve(repoRoot ?? cwd, DEFAULT_ATTEMPTS_PATH)).split('\\').join('/');
            p.log.message(`Recorded attempt ${res.id} (${res.outcome}) in ${ledger}${labels}`);
          } else if (
            res.reason.startsWith(UNCHANGED_REASON_PREFIX) ||
            res.reason.startsWith(OUTSIDE_REPO_REASON_PREFIX) ||
            res.reason.startsWith(MISSING_SKILL_REASON_PREFIX)
          ) {
            // A skip, not a failure: shown only with --verbose. A missing skill
            // directory is a mistyped name, which validate has already reported.
            if (subArgs.includes('--verbose') || subArgs.includes('-v')) {
              p.log.message(pc.dim(`Attempt not recorded: ${res.reason}`));
            }
          } else {
            p.log.warn(`Attempt not recorded: ${res.reason}`);
          }
        } catch (err) {
          if (err !== SKIP_LEDGER) p.log.warn(`Attempt not recorded: ${err instanceof Error ? err.message : String(err)}`);
        }
      }

      if (failed === 0 && mock) {
        p.log.success(
          `${skillName} passed the dry run. --mock makes no model call and records no status: run without it before publishing.`,
        );
        return 0;
      }
      if (failed === 0) {
        p.log.success(`${skillName} is ship-ready. Next: skill-creator publish ${skillName}`);
        return 0;
      }
      p.log.error(`${failed} gate(s) failed — fix and re-run \`skill-creator skill ship ${skillName}\`.`);
      return 1;
    }

    case 'retire': {
      // Suggest-first, human-confirmed retirement. `--suggest` only RANKS
      // candidates from the measured activation signal (nothing moves). Naming a
      // skill MOVES it out of the auto-load path (reversible via `restore`);
      // never deletes.
      const scope = parseScope(subArgs);
      const skillsDir = parseSkillsDir(subArgs, scope);
      const { buildRetireCandidates, retireSkill } = await import('../../skill/retire.js');

      if (subArgs.includes('--suggest')) {
        const candidates = await buildRetireCandidates({ skillsDir });
        if (candidates.length === 0) {
          p.log.success('No retire candidates. (Run `activations --write` first so the signal is measured.)');
          return 0;
        }
        p.log.message(pc.bold('Retire candidates (suggest-only — nothing changed):'));
        for (const c of candidates) {
          p.log.message(`  ${pc.yellow(c.name)} — ${c.reason}`);
        }
        p.log.message('Retire one with: skill-creator skill retire <name> [--reason="..."]');
        return 0;
      }

      const skillName = subArgs.filter((a) => !a.startsWith('-'))[0];
      if (!skillName) {
        p.log.error('skill retire requires a skill name or --suggest. Usage: skill-creator skill retire <name> | --suggest');
        return 1;
      }
      const res = await retireSkill({
        name: skillName,
        skillsDir,
        reason: parseStringFlag(subArgs, '--reason'),
        dryRun: subArgs.includes('--dry-run'),
      });
      if (!res.ok) {
        p.log.error(res.error ?? 'retire failed');
        return 1;
      }
      if (res.planned) {
        p.log.message(`[dry-run] would move ${skillName} -> ${res.movedTo}`);
        return 0;
      }
      p.log.success(`Retired ${skillName} -> ${res.movedTo}`);
      if (res.bundled) {
        p.log.warn(`${skillName} has a project-claude/ source — \`node project-claude/install.cjs\` will resurrect it. Retire the source too for a durable removal.`);
      }
      p.log.message(`Restore with: skill-creator skill restore ${skillName}`);
      return 0;
    }

    case 'restore': {
      const scope = parseScope(subArgs);
      const skillsDir = parseSkillsDir(subArgs, scope);
      const skillName = subArgs.filter((a) => !a.startsWith('-'))[0];
      if (!skillName) {
        p.log.error('skill restore requires a skill name. Usage: skill-creator skill restore <name>');
        return 1;
      }
      const { restoreSkill } = await import('../../skill/retire.js');
      const res = await restoreSkill({ name: skillName, skillsDir });
      if (!res.ok) {
        p.log.error(res.error ?? 'restore failed');
        return 1;
      }
      p.log.success(`Restored ${skillName} -> ${res.movedTo}`);
      return 0;
    }

    default: {
      // Bare `skill` prints help (exit 0); unknown subcommand is a usage
      // error (exit 1). (CLI-4)
      if (subcommand !== undefined) {
        p.log.error(`Unknown skill subcommand: ${subcommand}`);
      }
      p.log.message('');
      p.log.message('Skill subcommands:');
      p.log.message('  test-triggering <name>   Run triggering test for a skill');
      p.log.message('  ship <name>              Run validate -> critique -> test-triggering gates');
      p.log.message('                           (--reviewer-timeout=<s> raises the 300 s reviewer limit)');
      p.log.message('  retire <name>|--suggest  Retire a skill (move out of auto-load) or list candidates');
      p.log.message('  restore <name>           Restore a retired skill back into auto-load');
      p.log.message('');
      p.log.message('Examples:');
      p.log.message('  skill-creator skill test-triggering my-skill');
      p.log.message('  skill-creator skill ship my-skill --mock');
      p.log.message('  skill-creator skill retire --suggest');
      p.log.message('  skill-creator skill retire stale-skill --reason="zero activations"');
      return subcommand === undefined ? 0 : 1;
    }
  }
}
