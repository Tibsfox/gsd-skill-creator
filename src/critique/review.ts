/**
 * runCritiqueReview — single-pass critique of a skill as it is on disk.
 *
 * Every stage reviews the same draft once, concurrently. Nothing is rewritten,
 * so the verdict and the hash both describe the SKILL.md that was read, which
 * is the file the publish gate hashes.
 *
 * Verdict: 'passed' when no stage reports an error-severity finding. Warnings
 * and info are reported and logged but do not fail. A stage that throws becomes
 * one error finding (fail closed), and so does any finding whose severity is
 * not 'warning' or 'info'.
 *
 * The iterative loop in loop.ts is unchanged and still used by
 * cartridge/distill.ts; the `critique` command uses this function.
 */

import type { CritiqueFinding, CritiqueResult, CritiqueStage, SkillDraft } from './types.js';

export interface CritiqueReviewDeps {
  /** Hash the skill body to produce the sidecar skillHash. */
  hashBody(body: string): string;
  /** Optional clock for logging (defaults to Date.now). */
  now?: () => number;
}

/** True for findings that fail the review: anything not plainly a warning or info. */
export function isBlockingFinding(f: CritiqueFinding): boolean {
  return f.severity !== 'warning' && f.severity !== 'info';
}

export async function runCritiqueReview(
  draft: SkillDraft,
  stages: CritiqueStage[],
  deps: CritiqueReviewDeps,
): Promise<CritiqueResult> {
  const now = deps.now ?? (() => Date.now());
  const start = now();

  const perStage = await Promise.all(
    stages.map(async (stage): Promise<CritiqueFinding[]> => {
      try {
        const findings = await stage.run(draft);
        return findings.map((f) => ({ ...f, stage: f.stage || stage.name }));
      } catch (err) {
        return [
          {
            stage: stage.name,
            severity: 'error',
            message: `Stage ${stage.name} failed: ${err instanceof Error ? err.message : String(err)}`,
          },
        ];
      }
    }),
  );

  const findings = perStage.flat();
  const blocking = findings.filter(isBlockingFinding).length;

  return {
    status: blocking === 0 ? 'passed' : 'failed',
    iterations: 1,
    finalFindings: findings,
    log: [{ iteration: 1, findings, durationMs: now() - start }],
    draft,
    skillHash: deps.hashBody(draft.body),
  };
}
