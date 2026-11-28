/**
 * ai-computation Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { selfAuthoredRetrievalCollapse } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [selfAuthoredRetrievalCollapse];
const names = ["selfAuthoredRetrievalCollapse"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('ai-computation Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 1 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(1);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(1);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["ai-computation-self-authored-retrieval-collapse"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('ai-computation');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('ai-computation-')).toBe(true);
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
      if (rel.targetId.startsWith('ai-computation-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
});
