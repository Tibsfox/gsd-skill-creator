/**
 * agent-systems Department — arXiv 18-month scan 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { brittleMemorySourceFirstCompression, supportCertificateMemoryRepair, contradictionResolutionIsolationContract, indexTraversalParametricBypass, behavioralSignalSignReversal, processComplianceGap, integrativeCompromiseExpertDilution, zeroCostCooperationFailure, messageSequenceChartProjection, informationDecompositionEmergenceTest, evidentiaryAdequacyCriterion, selfAuthoredGoalPropagation } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [brittleMemorySourceFirstCompression, supportCertificateMemoryRepair, contradictionResolutionIsolationContract, indexTraversalParametricBypass, behavioralSignalSignReversal, processComplianceGap, integrativeCompromiseExpertDilution, zeroCostCooperationFailure, messageSequenceChartProjection, informationDecompositionEmergenceTest, evidentiaryAdequacyCriterion, selfAuthoredGoalPropagation];
const names = ["brittleMemorySourceFirstCompression","supportCertificateMemoryRepair","contradictionResolutionIsolationContract","indexTraversalParametricBypass","behavioralSignalSignReversal","processComplianceGap","integrativeCompromiseExpertDilution","zeroCostCooperationFailure","messageSequenceChartProjection","informationDecompositionEmergenceTest","evidentiaryAdequacyCriterion","selfAuthoredGoalPropagation"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — arXiv 18-month scan 2025-2026 concepts', () => {
  it('the cohort is exactly 12 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(12);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(12);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-behavioral-signal-sign-reversal","agent-brittle-memory-source-first-compression","agent-contradiction-resolution-isolation-contract","agent-evidentiary-adequacy-criterion","agent-index-traversal-parametric-bypass","agent-information-decomposition-emergence-test","agent-integrative-compromise-expert-dilution","agent-message-sequence-chart-projection","agent-process-compliance-gap","agent-self-authored-goal-propagation","agent-support-certificate-memory-repair","agent-zero-cost-cooperation-failure"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('agent-systems');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('agent-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels is Map', (_n, c) => {
    expect(c.panels).toBeInstanceOf(Map);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('agent-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
});
