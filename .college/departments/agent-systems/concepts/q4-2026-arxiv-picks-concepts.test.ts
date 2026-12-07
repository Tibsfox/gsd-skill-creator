/**
 * agent-systems Department — Q4-2026 arXiv picks scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { unambiguousSpecificationCompilerContract, completionInvariantAuthorizationGate, pullBasedInbox, populationReproductionSafetyCertificates, improvementDynamicsForecasting } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [unambiguousSpecificationCompilerContract, completionInvariantAuthorizationGate, pullBasedInbox, populationReproductionSafetyCertificates, improvementDynamicsForecasting];
const names = ["unambiguousSpecificationCompilerContract","completionInvariantAuthorizationGate","pullBasedInbox","populationReproductionSafetyCertificates","improvementDynamicsForecasting"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — Q4-2026 arXiv picks scan concepts', () => {
  it('the cohort is exactly 5 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(5);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(5);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-completion-invariant-authorization-gate","agent-improvement-dynamics-forecasting","agent-population-reproduction-safety-certificates","agent-pull-based-inbox","agent-unambiguous-specification-compiler-contract"]);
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
