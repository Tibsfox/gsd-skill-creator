/**
 * Release-state claims classify as task_specific (improvements-2026-12-10
 * item 14): text that records HEAD, "next =", "current HEAD", "LATEST",
 * "SHIPPED v", a branch pointer or a count "N of M" is made wrong by the next
 * release, so it decays on the task_specific horizon (π 0.6, τ 24 h).
 */
import { describe, it, expect } from 'vitest';
import { classifyPerishability, isReleaseStateClaim } from '../lifecycle-policy.js';

const TASK = { label: 'task_specific', pi: 0.6, tauSec: 86400 };

describe('release-state claims (item 14)', () => {
  it.each([
    'CURRENT HEAD (always in context)',
    'tag on 90f9ee487, current HEAD of dev',
    'LATEST release notes are in docs',
    'SHIPPED v1.49.1137 with the memory campaign',
    'v1.49.1136 SHIPPED — Q4 picks',
    'NEXT NASA = v1.49.1138 = obs#31',
    'next = 1.311',
    'dev = main = 64d76c584',
    'Canonical sidebar CLOSED 169/169',
    'backfill complete 221 of 221',
    '3 of 5 skills refined',
  ])('%s → task_specific', (text) => {
    expect(isReleaseStateClaim(text)).toBe(true);
    expect(classifyPerishability(text)).toEqual(TASK);
  });

  it.each([
    'The capital of France is Paris',
    'Use the latest stable version of node',
    'head of the list is the oldest entry',
    'Requires v1.49.1043 or later',
    'Born 3/14/1990',
    'date 06/07',
    'Notes on the next step: no equals sign here',
    'shipped quickly',
    'meet on 4/21 at noon',
    'use 1/2 of the budget',
    'let next = node.next;',
  ])('%s → not a release-state claim', (text) => {
    expect(isReleaseStateClaim(text)).toBe(false);
  });

  it('keeps the existing fallback vectors', () => {
    expect(classifyPerishability('Meeting is today at 3pm')).toEqual({ label: 'ephemeral', pi: 0.9, tauSec: 7200 });
    expect(classifyPerishability('Open a ticket for the login bug')).toEqual(TASK);
    expect(classifyPerishability('The capital of France is Paris')).toEqual({ label: 'factual', pi: 0.1, tauSec: 3888000 });
    expect(classifyPerishability('How to file a TICKET').label).toBe('procedural');
  });

  it('a release-state claim wins over procedural, ephemeral still wins over it', () => {
    expect(classifyPerishability('SHIPPED v1.2.3 — release workflow').label).toBe('task_specific');
    expect(classifyPerishability('current HEAD for this session').label).toBe('ephemeral');
  });
});
