/**
 * agent-systems Department — self-improving agents 2026-12 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { steppingStoneArchives, failToPassVerification, misevolution, elicitationVsExpansion, generationVerificationGap, harnessTampering, rsiTax, preserveAndExtendAdmission, metaproductivityPerformanceMismatch, keepIfBetterIsAdaptiveMultipleTesting, boundedGateScoreDrift, metacognitiveSelfModification } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [steppingStoneArchives, failToPassVerification, misevolution, elicitationVsExpansion, generationVerificationGap, harnessTampering, rsiTax, preserveAndExtendAdmission, metaproductivityPerformanceMismatch, keepIfBetterIsAdaptiveMultipleTesting, boundedGateScoreDrift, metacognitiveSelfModification];
const names = ["steppingStoneArchives","failToPassVerification","misevolution","elicitationVsExpansion","generationVerificationGap","harnessTampering","rsiTax","preserveAndExtendAdmission","metaproductivityPerformanceMismatch","keepIfBetterIsAdaptiveMultipleTesting","boundedGateScoreDrift","metacognitiveSelfModification"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — self-improving agents 2026-12 concepts', () => {
  it('the cohort is exactly 12 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(12);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(12);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-bounded-gate-score-drift","agent-elicitation-vs-expansion","agent-fail-to-pass-verification","agent-generation-verification-gap","agent-harness-tampering","agent-keep-if-better-is-adaptive-multiple-testing","agent-metacognitive-self-modification","agent-metaproductivity-performance-mismatch","agent-misevolution","agent-preserve-and-extend-admission","agent-rsi-tax","agent-stepping-stone-archives"]);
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
