/**
 * adaptive-systems Department — Q4-2026 arXiv picks scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { softUpdateEquilibriumSelection, transportSeparationCooperativeMarl, trustWeightedBregmanConsensus } from './index.js';
import { softUpdateEquilibriumSelectionSession } from '../try-sessions/soft-update-equilibrium-selection.js';
import { transportSeparationCooperativeMarlSession } from '../try-sessions/transport-separation-cooperative-marl.js';
import { trustWeightedBregmanConsensusSession } from '../try-sessions/trust-weighted-bregman-consensus.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [softUpdateEquilibriumSelection, transportSeparationCooperativeMarl, trustWeightedBregmanConsensus];
const names = ["softUpdateEquilibriumSelection","transportSeparationCooperativeMarl","trustWeightedBregmanConsensus"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('adaptive-systems Department — Q4-2026 arXiv picks scan concepts', () => {
  it('the cohort is exactly 3 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(3);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(3);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["adaptive-systems-soft-update-equilibrium-selection","adaptive-systems-transport-separation-cooperative-marl","adaptive-systems-trust-weighted-bregman-consensus"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('adaptive-systems');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('adaptive-systems-')).toBe(true);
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
      if (rel.targetId.startsWith('adaptive-systems-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["adaptive-systems-soft-update-equilibrium-selection", softUpdateEquilibriumSelectionSession] as const, ["adaptive-systems-transport-separation-cooperative-marl", transportSeparationCooperativeMarlSession] as const, ["adaptive-systems-trust-weighted-bregman-consensus", trustWeightedBregmanConsensusSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
