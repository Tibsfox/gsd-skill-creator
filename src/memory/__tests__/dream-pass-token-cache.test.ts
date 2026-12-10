/**
 * Token-cache tests for the dream pass (src/memory/dream-pass.ts).
 *
 * The tokenize cache passed as input.tokenCache is an optimisation only: the
 * contract is that a pass gives the same result with or without it, and that
 * a cache shared across passes (as the clusterCounts sweep does) never lets one
 * body be scored with another body's tokens. Expected values come from that
 * contract and from what each probe's text plainly contains, not from output.
 */

import { describe, it, expect } from 'vitest';
import type { MemoryEntry } from '../../types/memory.js';
import { checkProbes, runDreamPass, type DreamRecord, type DreamProbe, type DreamOutcome } from '../dream-pass.js';

const mk = (id: string, content: string, ts: number, gamma = 0): MemoryEntry => ({
  id, content, ts, alpha: 0.4, beta: 0.4, gamma, score: 0,
});

function e2eBank(): DreamRecord[] {
  return [
    { entry: mk('o1', 'staging deploy uses blue green rollout', 50), outcome: 'success', domain: 'ops' },
    { entry: mk('f1', 'deploy failed: migration lock timeout on staging', 110, 0.2), outcome: 'failure', domain: 'ops', context: 'repo-a' },
    { entry: mk('f2', 'deploy failed: migration lock timeout on prod', 120, 0.5), outcome: 'failure', domain: 'ops', context: 'repo-b' },
    { entry: mk('f3', 'deploy failed: migration lock timeout on staging database', 130, 0.1), outcome: 'failure', domain: 'ops', context: 'repo-c' },
    { entry: mk('r1', 'staging deploy blue green rollout', 140), outcome: 'success', domain: 'ops' },
    { entry: mk('s1', 'cache warmup needs redis flag enabled', 150), outcome: 'success', domain: 'caching' },
  ];
}
const P1: DreamProbe = { id: 'P1', question: 'what caused the deploy failure on prod', answer: 'migration lock timeout' };
const P2: DreamProbe = { id: 'P2', question: 'how does staging deploy roll out', answer: 'blue green rollout' };
const P3: DreamProbe = { id: 'P3', question: 'what is the admin password', answer: 'unknown', unanswerable: true };
const e2eInput = { passId: 'p1', now: 1000, lastPassTs: 100, sessionsSinceLast: 10, recentOutcomes: [] as DreamOutcome[], probes: [P1, P2, P3] };

// Two bodies with an identical opening well past 40 characters, differing only after it.
const PREFIX = 'incident note recorded by the nightly pipeline run, ';
const BODY_DISK = PREFIX + 'root cause was disk quota exhausted';
const BODY_CERT = PREFIX + 'root cause was certificate expiry';
const CERT_PROBE: DreamProbe = { id: 'cert', question: 'nightly pipeline incident root cause', answer: 'certificate expiry' };
const DISK_PROBE: DreamProbe = { id: 'disk', question: 'nightly pipeline incident root cause', answer: 'disk quota exhausted' };

describe('dream-pass token cache', () => {
  it('fixture: the two bodies share more than 40 leading characters and differ after', () => {
    expect(PREFIX.length).toBeGreaterThan(40);
    expect(BODY_DISK.slice(0, 40)).toBe(BODY_CERT.slice(0, 40));
    expect(BODY_DISK).not.toBe(BODY_CERT);
  });

  it('runDreamPass gives the same result without a cache and with a shared cache, run twice', () => {
    const without = runDreamPass(e2eBank(), e2eInput);
    const cache = new Map<string, Set<string>>();
    const first = runDreamPass(e2eBank(), { ...e2eInput, tokenCache: cache });
    const second = runDreamPass(e2eBank(), { ...e2eInput, tokenCache: cache });
    expect(cache.size).toBeGreaterThan(0);
    for (const r of [first, second]) {
      expect(r.committed).toBe(without.committed);
      expect(r.rules).toEqual(without.rules);
      expect(r.probeReport).toEqual(without.probeReport);
      expect(r).toEqual(without);
    }
  });

  it('checkProbes does not confuse two bodies sharing a 40-char prefix through a shared cache', () => {
    const cache = new Map<string, Set<string>>();
    const disk = [mk('d', BODY_DISK, 1)];
    const cert = [mk('c', BODY_CERT, 2)];
    // Only the certificate body contains 'certificate expiry'.
    expect(checkProbes([CERT_PROBE], disk, cert, 30, cache).results).toEqual([
      { id: 'cert', before: false, after: true, lost: false },
    ]);
    // Reverse order with the same, now warm, cache: the answer is lost.
    expect(checkProbes([CERT_PROBE], cert, disk, 30, cache).results).toEqual([
      { id: 'cert', before: true, after: false, lost: true },
    ]);
    // And the disk body still answers its own probe.
    expect(checkProbes([DISK_PROBE], disk, disk, 30, cache).results).toEqual([
      { id: 'disk', before: true, after: true, lost: false },
    ]);
  });

  it('a cache shared across passes over different banks stays valid for prefix-sharing bodies', () => {
    const bankDisk: DreamRecord[] = [{ entry: mk('d', BODY_DISK, 10), outcome: 'success', domain: 'ops' }];
    const bankBoth: DreamRecord[] = [
      { entry: mk('d', BODY_DISK, 10), outcome: 'success', domain: 'ops' },
      { entry: mk('c', BODY_CERT, 20), outcome: 'success', domain: 'ops' },
    ];
    const bankCert: DreamRecord[] = [{ entry: mk('c', BODY_CERT, 20), outcome: 'success', domain: 'ops' }];
    const input = { passId: 'tc', now: 1000, lastPassTs: 0, sessionsSinceLast: 10, recentOutcomes: [] as DreamOutcome[], probes: [CERT_PROBE, DISK_PROBE] };

    const cache = new Map<string, Set<string>>();
    runDreamPass(bankDisk, { ...input, tokenCache: cache }); // warm the cache with the disk body
    for (const bank of [bankCert, bankBoth]) {
      const fresh = runDreamPass(bank, input);
      const warm = runDreamPass(bank, { ...input, tokenCache: cache });
      expect(warm).toEqual(fresh);
      // The certificate body is in the bank, so its probe is answerable before the pass.
      const cert = warm.probeReport.results.find((r) => r.id === 'cert');
      expect(cert?.before).toBe(true);
    }
    // bankCert has no disk body: its probe is not answerable there, cache or not.
    const certOnly = runDreamPass(bankCert, { ...input, tokenCache: cache });
    expect(certOnly.probeReport.results.find((r) => r.id === 'disk')?.before).toBe(false);
    // bankBoth answers both probes before the pass.
    const both = runDreamPass(bankBoth, { ...input, tokenCache: cache });
    expect(both.probeReport.results.map((r) => [r.id, r.before])).toEqual([['cert', true], ['disk', true]]);
  });
});
