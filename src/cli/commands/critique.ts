/**
 * critique.ts — CLI handler for `skill-creator critique <name>`
 *
 * Runs: draft → [spec-compliance, code-quality, link-check, cso-description,
 * triggering-structure] once, on SKILL.md as it is on disk. Nothing is rewritten.
 * Writes: .critique-status.json (sidecar), .local/critique-logs/<skill>-<ts>.json
 * Exit: 0 when no stage reports an error-severity finding, 1 otherwise
 *
 * Flags:
 *   --project, -p       Use project scope (.claude/skills) instead of user scope
 *   --check-external    Enable external HEAD checks in link-check stage
 *   --mock              Use MockSubagentClient (all stages return []); a mock
 *                       run makes no model call and writes no status file
 *   --max-iter <N>      Accepted and ignored (the revise loop was removed)
 *   --reviewer-timeout=<s>  Seconds before a reviewer call is cut off (default 300)
 */

import * as p from '@clack/prompts';
import pc from 'picocolors';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { loadDraft } from '../../critique/draft.js';
import { runCritiqueReview } from '../../critique/review.js';
import { MockSubagentClient } from '../../critique/subagent-client.js';
import { createSubagentClient, describeCritiqueBackend } from '../../critique/client-factory.js';
import { specComplianceStage } from '../../critique/stages/spec-compliance.js';
import { codeQualityStage } from '../../critique/stages/code-quality.js';
import { linkCheckStage } from '../../critique/stages/link-check.js';
import { csoDescriptionStage } from '../../critique/stages/cso-description.js';
import { triggeringStructureStage } from '../../critique/stages/triggering-structure.js';
import type { CritiqueFinding, SkillDraft, SubagentClient } from '../../critique/types.js';

// ============================================================================
// Public interface
// ============================================================================

export interface CritiqueOptions {
  skillsDir?: string;
  /** Ignored: critique reviews the skill once. Kept so old invocations still parse. */
  maxIter?: number;
  /** Enable external HEAD checks */
  checkExternal?: boolean;
  /** Use MockSubagentClient (immediate convergence) */
  mock?: boolean;
  /** Seconds before one reviewer call is cut off (claude-cli backend; default 300, or SC_CRITIQUE_TIMEOUT_S). */
  reviewerTimeout?: string;
  /** For tests: scripted findings override on mock client */
  _mockFindingsOverride?: CritiqueFinding[];
  /** For tests: injected reviewer client (the run then counts as a real review). */
  _client?: SubagentClient;
}

// ============================================================================
// Help text
// ============================================================================

function showCritiqueHelp(): void {
  console.log(`
skill-creator critique - Review a skill once against the skill-authoring rules

Usage:
  skill-creator critique <skill-name> [options]

Options:
  --project, -p         Read from project scope (.claude/skills/); the default
                        is user scope (~/.claude/skills/)
  --check-external      Enable external HEAD checks in link-check stage
  --mock                Dry run with a mock reviewer (no model calls, CI-safe);
                        writes no status file, so it never satisfies the publish gate
  --reviewer-timeout=<s>
                        Seconds before one reviewer call is cut off (default 300)
  --help, -h            Show this help message

Reviewer backend (environment):
  SC_CRITIQUE_BACKEND   claude-cli | sdk (default: sdk when ANTHROPIC_API_KEY is
                        set, else claude-cli, which runs \`claude -p\` on the
                        Claude Code login)
  SC_CRITIQUE_MODEL     reviewer model (claude-cli default: opus)
  SC_CLAUDE_BIN         claude executable for the claude-cli backend
  SC_CRITIQUE_TIMEOUT_S reviewer call timeout in seconds (default 300)

Each run reviews SKILL.md as it is on disk, once, in five stages:
  1. spec-compliance       model review against the skill-authoring rules
  2. code-quality          model review for clarity and internal consistency
  3. link-check            verifies links in the skill directory
  4. cso-description       flags capability verbs in the description
  5. triggering-structure  checks triggering.test.md structure

Nothing is rewritten. The run passes (exit 0) when no stage reports an
error-severity finding; warnings and info are printed and logged but do not
fail. A reviewer call that fails, times out or replies without a findings list
counts as an error.

Outputs:
  .critique-status.json     Sidecar file in the skill directory (read by publish gate)
  .local/critique-logs/     Per-run JSON log files
`);
}

// ============================================================================
// critiqueCommand
// ============================================================================

/**
 * Run the critique loop on a named skill.
 *
 * @param skillName - Skill name to critique
 * @param options - Command options
 * @returns Exit code (0 = passed, 1 = an error-severity finding, or a failure)
 */
export async function critiqueCommand(
  skillName: string | undefined,
  options: CritiqueOptions,
): Promise<number> {
  if (!skillName) {
    showCritiqueHelp();
    return 1;
  }

  const skillsDir = options.skillsDir ?? '.claude/skills';
  const checkExternal = options.checkExternal ?? false;
  // A mock run reviews nothing, so it must not leave a verdict the publish gate reads.
  const useMock = (options.mock ?? false) && !options._client;

  const skillDir = join(skillsDir, skillName);

  p.intro(pc.bgCyan(pc.black(` Critiquing skill: ${skillName} `)));
  if (options.maxIter !== undefined) {
    p.log.warn('--max-iter is ignored: critique reviews the skill once, with no revise loop');
  }

  // --- Load draft ---
  let draft: SkillDraft;
  try {
    draft = await loadDraft(skillDir, {
      readFile: async (p: string) => {
        const { readFile } = await import('node:fs/promises');
        return readFile(p, 'utf-8');
      },
      readDir: async (dir: string) => {
        const { readdir } = await import('node:fs/promises');
        try {
          const entries = await readdir(dir, { withFileTypes: true });
          return entries
            .filter((e) => e.isFile())
            .map((e) => e.name);
        } catch {
          return [];
        }
      },
    });
  } catch (err) {
    p.log.error(`Failed to load skill: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }

  // --- Build subagent client ---
  let client: SubagentClient;
  if (options._client) {
    client = options._client;
  } else if (useMock) {
    const scriptedFindings = options._mockFindingsOverride
      ? [options._mockFindingsOverride, options._mockFindingsOverride, options._mockFindingsOverride]
      : [];
    client = new MockSubagentClient(scriptedFindings);
  } else {
    try {
      client = createSubagentClient(process.env, { structuredFindings: true, reviewerTimeout: options.reviewerTimeout });
      p.log.message(pc.dim(`Reviewer backend: ${describeCritiqueBackend()}`));
    } catch (err) {
      p.log.error(`Failed to initialize reviewer client: ${err instanceof Error ? err.message : String(err)}`);
      return 1;
    }
  }

  // --- Build stages ---
  const linkOpts = {
    readFile: async (f: string) => {
      const { readFile } = await import('node:fs/promises');
      return readFile(f, 'utf-8');
    },
    walkDir: async (dir: string) => {
      const { readdir } = await import('node:fs/promises');
      try {
        const entries = await readdir(dir, { recursive: true, withFileTypes: true });
        return (entries as { isFile: () => boolean; name: string; parentPath?: string }[])
          .filter((e) => e.isFile())
          .map((e) => (e.parentPath ? `${e.parentPath}/${e.name}` : e.name).replace(`${dir}/`, ''));
      } catch {
        return [];
      }
    },
    checkExternal,
  };

  const stages = [
    specComplianceStage(client),
    codeQualityStage(client),
    linkCheckStage(linkOpts),
    csoDescriptionStage(),           // Phase B — pure
    triggeringStructureStage(),      // Phase B — pure
  ];

  // --- Run the review ---
  p.log.message(pc.dim(`Reviewing ${stages.length} stages...`));

  let result;
  try {
    result = await runCritiqueReview(draft, stages, {
      hashBody: (body: string) => createHash('sha256').update(body).digest('hex'),
    });
  } catch (err) {
    p.log.error(`Critique failed: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }

  // --- Render result ---
  const count = (sev: CritiqueFinding['severity']): number =>
    result.finalFindings.filter((f) => f.severity === sev).length;
  const errors = result.finalFindings.length - count('warning') - count('info');
  for (const f of result.finalFindings) {
    const line = `[${f.stage}] ${f.message}${f.fixHint ? pc.dim(` — ${f.fixHint}`) : ''}`;
    if (f.severity === 'warning') p.log.warn(line);
    else if (f.severity === 'info') p.log.info(pc.dim(line));
    else p.log.error(line);
  }
  const summary = `${errors} error(s), ${count('warning')} warning(s), ${count('info')} info`;
  if (result.status === 'passed') p.log.success(`Passed — ${summary}`);
  else p.log.warn(`Failed — ${summary}`);

  // --- Write log ---
  const logDir = '.local/critique-logs';
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const logPath = join(logDir, `${skillName}-${timestamp}.json`);

  try {
    await mkdir(logDir, { recursive: true });
    await writeFile(logPath, JSON.stringify({
      skillName,
      skillDir,
      mock: useMock,
      status: result.status,
      iterations: result.iterations,
      finalFindingCount: result.finalFindings.length,
      errors,
      skillHash: result.skillHash,
      log: result.log,
      ranAt: new Date().toISOString(),
    }, null, 2));
    p.log.message(pc.dim(`Log: ${logPath}`));
  } catch (err) {
    p.log.warn(`Could not write log: ${err instanceof Error ? err.message : String(err)}`);
  }

  // --- Write .critique-status.json sidecar ---
  // A mock run writes none: its "passed" would be read as a model review.
  const statusPath = join(skillDir, '.critique-status.json');
  if (useMock) {
    p.log.message(pc.dim('Mock run: no status file written (the publish gate needs a live review)'));
  } else {
    try {
      await writeFile(statusPath, JSON.stringify({
        lastRun: new Date().toISOString(),
        skillHash: result.skillHash,
        status: result.status,
        findings: result.finalFindings.length,
        errors,
      }, null, 2));
      p.log.message(pc.dim(`Status: ${statusPath}`));
    } catch (err) {
      p.log.warn(`Could not write status file: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  p.outro(result.status === 'passed'
    ? pc.green(`Skill "${skillName}" critique passed`)
    : pc.yellow(`Skill "${skillName}" critique failed — fix the error findings and re-run`));

  return result.status === 'passed' ? 0 : 1;
}
