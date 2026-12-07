/**
 * data-science Department — Q4-2026 arXiv picks scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { inferenceUnderPerformativity, conformalSetSizeInformation } from './index.js';
import { inferenceUnderPerformativitySession } from '../try-sessions/inference-under-performativity.js';
import { conformalSetSizeInformationSession } from '../try-sessions/conformal-set-size-information.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [inferenceUnderPerformativity, conformalSetSizeInformation];
const names = ["inferenceUnderPerformativity","conformalSetSizeInformation"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — Q4-2026 arXiv picks scan concepts', () => {
  it('the cohort is exactly 2 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(2);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(2);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-conformal-set-size-information","data-science-inference-under-performativity"]);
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
  it.each([["data-science-inference-under-performativity", inferenceUnderPerformativitySession] as const, ["data-science-conformal-set-size-information", conformalSetSizeInformationSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
