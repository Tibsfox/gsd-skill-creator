/**
 * adaptive-systems Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { recurrentLyapunovFunctions, consistentModelChasing, infinitesimalPeriodHomeostasis, extremumSeekingControl } from './index.js';
import { recurrentLyapunovFunctionsSession } from '../try-sessions/recurrent-lyapunov-functions.js';
import { consistentModelChasingSession } from '../try-sessions/consistent-model-chasing.js';
import { infinitesimalPeriodHomeostasisSession } from '../try-sessions/infinitesimal-period-homeostasis.js';
import { extremumSeekingControlSession } from '../try-sessions/extremum-seeking-control.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [recurrentLyapunovFunctions, consistentModelChasing, infinitesimalPeriodHomeostasis, extremumSeekingControl];
const names = ["recurrentLyapunovFunctions","consistentModelChasing","infinitesimalPeriodHomeostasis","extremumSeekingControl"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('adaptive-systems Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 4 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(4);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(4);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["adaptive-systems-consistent-model-chasing","adaptive-systems-extremum-seeking-control","adaptive-systems-infinitesimal-period-homeostasis","adaptive-systems-recurrent-lyapunov-functions"]);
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
  it.each([["adaptive-systems-recurrent-lyapunov-functions", recurrentLyapunovFunctionsSession] as const, ["adaptive-systems-consistent-model-chasing", consistentModelChasingSession] as const, ["adaptive-systems-infinitesimal-period-homeostasis", infinitesimalPeriodHomeostasisSession] as const, ["adaptive-systems-extremum-seeking-control", extremumSeekingControlSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
