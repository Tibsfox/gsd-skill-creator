import { describe, it, expect, vi } from 'vitest';
import { runCritiqueReview, isBlockingFinding } from './review.js';
import type { CritiqueFinding, CritiqueStage, SkillDraft } from './types.js';

const draft: SkillDraft = {
  skillName: 's',
  skillDir: '/tmp/s',
  body: '---\nname: s\n---\nbody',
  metadata: { name: 's' },
  files: new Map(),
};

function stage(name: string, findings: CritiqueFinding[] | Error): CritiqueStage & { run: ReturnType<typeof vi.fn> } {
  return {
    name,
    run: vi.fn(async () => {
      if (findings instanceof Error) throw findings;
      return findings;
    }),
  } as never;
}

const hashBody = (b: string): string => `hash:${b.length}`;

describe('runCritiqueReview', () => {
  it('passes with no findings', async () => {
    const r = await runCritiqueReview(draft, [stage('a', []), stage('b', [])], { hashBody });
    expect(r.status).toBe('passed');
    expect(r.iterations).toBe(1);
    expect(r.finalFindings).toEqual([]);
  });

  it('passes with warnings and info only, and reports them', async () => {
    const r = await runCritiqueReview(
      draft,
      [stage('a', [{ stage: 'a', severity: 'warning', message: 'w' }]), stage('b', [{ stage: 'b', severity: 'info', message: 'i' }])],
      { hashBody },
    );
    expect(r.status).toBe('passed');
    expect(r.finalFindings).toHaveLength(2);
  });

  it('fails on any error finding', async () => {
    const r = await runCritiqueReview(draft, [stage('a', [{ stage: 'a', severity: 'error', message: 'e' }]), stage('b', [])], { hashBody });
    expect(r.status).toBe('failed');
  });

  it('turns a stage that throws into an error finding and still runs the others', async () => {
    const other = stage('b', [{ stage: 'b', severity: 'info', message: 'i' }]);
    const r = await runCritiqueReview(draft, [stage('a', new Error('boom')), other], { hashBody });
    expect(r.status).toBe('failed');
    expect(r.finalFindings[0]).toMatchObject({ stage: 'a', severity: 'error', message: 'Stage a failed: boom' });
    expect(other.run).toHaveBeenCalledTimes(1);
  });

  it('runs each stage once on the draft as given and never rewrites it', async () => {
    const a = stage('a', [{ stage: 'a', severity: 'error', message: 'e' }]);
    const r = await runCritiqueReview(draft, [a], { hashBody });
    expect(a.run).toHaveBeenCalledTimes(1);
    expect(a.run).toHaveBeenCalledWith(draft);
    expect(r.draft).toBe(draft);
    expect(r.skillHash).toBe(hashBody(draft.body));
  });

  it('stamps the stage name on findings that lack one', async () => {
    const r = await runCritiqueReview(draft, [stage('named', [{ stage: '', severity: 'info', message: 'i' }])], { hashBody });
    expect(r.finalFindings[0]?.stage).toBe('named');
  });

  it('logs one iteration with its duration', async () => {
    let t = 100;
    const r = await runCritiqueReview(draft, [stage('a', [])], { hashBody, now: () => (t += 5) });
    expect(r.log).toEqual([{ iteration: 1, findings: [], durationMs: 5 }]);
  });
});

describe('isBlockingFinding', () => {
  it('blocks on anything that is not a warning or info', () => {
    expect(isBlockingFinding({ stage: 'x', severity: 'error', message: '' })).toBe(true);
    expect(isBlockingFinding({ stage: 'x', severity: 'warning', message: '' })).toBe(false);
    expect(isBlockingFinding({ stage: 'x', severity: 'info', message: '' })).toBe(false);
    expect(isBlockingFinding({ stage: 'x', severity: 'critical' as never, message: '' })).toBe(true);
  });
});
