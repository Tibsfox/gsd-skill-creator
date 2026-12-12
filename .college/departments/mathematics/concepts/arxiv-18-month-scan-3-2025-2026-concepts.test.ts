/**
 * mathematics Department — arXiv 18-month scan 3 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { discGameLatentEmbedding, essentialConvergenceRate, biorthogonalDirectedGraphFourier, sharpPropagationOfChaos } from './index.js';
import { discGameLatentEmbeddingSession } from '../try-sessions/disc-game-latent-embedding.js';
import { essentialConvergenceRateSession } from '../try-sessions/essential-convergence-rate.js';
import { biorthogonalDirectedGraphFourierSession } from '../try-sessions/biorthogonal-directed-graph-fourier.js';
import { sharpPropagationOfChaosSession } from '../try-sessions/sharp-propagation-of-chaos.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [discGameLatentEmbedding, essentialConvergenceRate, biorthogonalDirectedGraphFourier, sharpPropagationOfChaos];
const names = ["discGameLatentEmbedding","essentialConvergenceRate","biorthogonalDirectedGraphFourier","sharpPropagationOfChaos"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — arXiv 18-month scan 3 2025-2026 concepts', () => {
  it('the cohort is exactly 4 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(4);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(4);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-biorthogonal-directed-graph-fourier","math-disc-game-latent-embedding","math-essential-convergence-rate","math-sharp-propagation-of-chaos"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('mathematics');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('math-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + lisp', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('lisp')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('math-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["math-disc-game-latent-embedding", discGameLatentEmbeddingSession] as const, ["math-essential-convergence-rate", essentialConvergenceRateSession] as const, ["math-biorthogonal-directed-graph-fourier", biorthogonalDirectedGraphFourierSession] as const, ["math-sharp-propagation-of-chaos", sharpPropagationOfChaosSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
