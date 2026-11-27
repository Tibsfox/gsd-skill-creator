/**
 * data-science Department — July-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { martingalePosteriorPredictiveResampling, robustBayesContaminationInference, causalSdeSigmaSeparation, monteCarloTestValidity, invalidInstrumentPluralityIdentification, decisionInducedUncertaintyMeasures, jeffreysApproximateBayesFactor } from './index.js';
import { martingalePosteriorPredictiveResamplingSession } from '../try-sessions/martingale-posterior-predictive-resampling.js';
import { robustBayesContaminationInferenceSession } from '../try-sessions/robust-bayes-contamination-inference.js';
import { causalSdeSigmaSeparationSession } from '../try-sessions/causal-sde-sigma-separation.js';
import { monteCarloTestValiditySession } from '../try-sessions/monte-carlo-test-validity.js';
import { invalidInstrumentPluralityIdentificationSession } from '../try-sessions/invalid-instrument-plurality-identification.js';
import { decisionInducedUncertaintyMeasuresSession } from '../try-sessions/decision-induced-uncertainty-measures.js';
import { jeffreysApproximateBayesFactorSession } from '../try-sessions/jeffreys-approximate-bayes-factor.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [martingalePosteriorPredictiveResampling, robustBayesContaminationInference, causalSdeSigmaSeparation, monteCarloTestValidity, invalidInstrumentPluralityIdentification, decisionInducedUncertaintyMeasures, jeffreysApproximateBayesFactor];
const names = ["martingalePosteriorPredictiveResampling","robustBayesContaminationInference","causalSdeSigmaSeparation","monteCarloTestValidity","invalidInstrumentPluralityIdentification","decisionInducedUncertaintyMeasures","jeffreysApproximateBayesFactor"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — July-2026 arXiv concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('data-science');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('data-science-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + unison', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('unison')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('data-science-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["data-science-martingale-posterior-predictive-resampling", martingalePosteriorPredictiveResamplingSession] as const, ["data-science-robust-bayes-contamination-inference", robustBayesContaminationInferenceSession] as const, ["data-science-causal-sde-sigma-separation", causalSdeSigmaSeparationSession] as const, ["data-science-monte-carlo-test-validity", monteCarloTestValiditySession] as const, ["data-science-invalid-instrument-plurality-identification", invalidInstrumentPluralityIdentificationSession] as const, ["data-science-decision-induced-uncertainty-measures", decisionInducedUncertaintyMeasuresSession] as const, ["data-science-jeffreys-approximate-bayes-factor", jeffreysApproximateBayesFactorSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
