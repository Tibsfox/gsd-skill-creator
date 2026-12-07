/**
 * Loader tests — LD-01..LD-08 from 02-test-plan.md.
 *
 * Uses tmpdir fixtures so each test builds its own little file tree of
 * cartridge.yaml + external chipset files and tears them down after.
 */

import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadAnyCartridge, loadCartridge, parseCartridge } from '../loader.js';
import { isResearchOutputCartridge } from '../types.js';

function writeYaml(path: string, obj: unknown): void {
  // A minimal YAML emitter: JSON is a strict subset of YAML, so round-tripping
  // via JSON.stringify is sufficient for these fixture shapes.
  writeFileSync(path, JSON.stringify(obj, null, 2));
}

// ---------------------------------------------------------------------------
// Fixture helpers
// ---------------------------------------------------------------------------

const identityFields = {
  id: 'loader-fixture',
  name: 'Loader Fixture',
  version: '1.0.0',
  author: 'tester',
  description: 'a loader fixture',
  trust: 'system',
  provenance: { origin: 'tester', createdAt: '2026-04-14T00:00:00Z' },
};

const groveInline = {
  kind: 'grove',
  namespace: 'loader-fixture',
  record_types: [{ name: 'R1', description: 'record one' }],
};

const evalInline = {
  kind: 'evaluation',
  pre_deploy: ['schema_valid'],
  benchmark: {
    trigger_accuracy_threshold: 0.85,
    test_cases_minimum: 25,
    domains_covered: ['x'],
  },
};

// ---------------------------------------------------------------------------

describe('loader — LD-01..LD-08', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = mkdtempSync(join(tmpdir(), 'cartridge-loader-'));
  });

  afterEach(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('LD-01 inline chipsets load correctly', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [groveInline, evalInline],
    });
    const loaded = loadCartridge(cartPath);
    expect(loaded.chipsets).toHaveLength(2);
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('loader-fixture');
  });

  it('LD-02 external src: references resolve', () => {
    mkdirSync(join(workDir, 'chipsets'), { recursive: true });
    writeYaml(join(workDir, 'chipsets', 'grove.yaml'), {
      namespace: 'external-ns',
      record_types: [{ name: 'E1', description: 'external record' }],
    });

    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [
        { kind: 'grove', src: './chipsets/grove.yaml' },
        evalInline,
      ],
    });

    const loaded = loadCartridge(cartPath);
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('external-ns');
    expect(grove.record_types[0]?.name).toBe('E1');
  });

  it('LD-03 fragment #/section resolves against a multi-section YAML', () => {
    writeYaml(join(workDir, 'chipset.yaml'), {
      department: {
        skills: { s1: { description: 'd' } },
        agents: {
          topology: 'router',
          router_agent: 'a',
          agents: [{ name: 'a', role: 'r' }],
        },
        teams: { t1: { description: 'd', agents: ['a'] } },
      },
      grove: {
        namespace: 'from-fragment',
        record_types: [{ name: 'F1', description: 'fragment record' }],
      },
    });

    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './chipset.yaml#/grove' }, evalInline],
    });

    const loaded = loadCartridge(cartPath);
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('from-fragment');
    expect(grove.record_types[0]?.name).toBe('F1');
  });

  it('LD-04 mixed inline + external + fragment references coexist', () => {
    mkdirSync(join(workDir, 'chipsets'), { recursive: true });
    writeYaml(join(workDir, 'chipsets', 'eval.yaml'), {
      pre_deploy: ['from_external'],
      benchmark: {
        trigger_accuracy_threshold: 0.9,
        test_cases_minimum: 30,
        domains_covered: ['ext'],
      },
    });
    writeYaml(join(workDir, 'multi.yaml'), {
      grove: {
        namespace: 'mixed-fragment',
        record_types: [{ name: 'M1', description: 'mixed' }],
      },
    });
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [
        groveInline,
        { kind: 'grove', src: './multi.yaml#/grove' },
        { kind: 'evaluation', src: './chipsets/eval.yaml' },
      ],
    });

    const loaded = loadCartridge(cartPath);
    expect(loaded.chipsets).toHaveLength(3);
    const groveCount = loaded.chipsets.filter((c) => c.kind === 'grove').length;
    expect(groveCount).toBe(2);
    const ev = loaded.chipsets.find((c) => c.kind === 'evaluation');
    if (ev?.kind !== 'evaluation') throw new Error('unreachable');
    expect(ev.pre_deploy).toEqual(['from_external']);
    expect(ev.benchmark.trigger_accuracy_threshold).toBe(0.9);
  });

  it('LD-05 missing external file errors clearly', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [
        { kind: 'grove', src: './does-not-exist.yaml' },
        evalInline,
      ],
    });
    expect(() => loadCartridge(cartPath)).toThrow(/does-not-exist\.yaml/);
  });

  it('LD-06 missing fragment section errors clearly', () => {
    writeYaml(join(workDir, 'chipset.yaml'), { grove: groveInline });
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [
        { kind: 'grove', src: './chipset.yaml#/nonexistent' },
        evalInline,
      ],
    });
    expect(() => loadCartridge(cartPath)).toThrow(/nonexistent/);
  });

  it('LD-07 circular external references are detected', () => {
    // a.yaml has a grove section whose src: points at b.yaml#/grove; b.yaml
    // has a grove section that refs back at a.yaml#/grove. Loading the
    // cartridge which points at a should trip the circular guard.
    writeYaml(join(workDir, 'a.yaml'), {
      grove: { src: './b.yaml#/grove' },
    });
    writeYaml(join(workDir, 'b.yaml'), {
      grove: { src: './a.yaml#/grove' },
    });
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './a.yaml#/grove' }, evalInline],
    });
    expect(() => loadCartridge(cartPath)).toThrow(/circular/);
  });

  it('LD-08 relative paths resolve from the cartridge.yaml location', () => {
    mkdirSync(join(workDir, 'nested'), { recursive: true });
    mkdirSync(join(workDir, 'sibling'), { recursive: true });
    writeYaml(join(workDir, 'sibling', 'g.yaml'), {
      namespace: 'sibling-ns',
      record_types: [{ name: 'S1', description: 'sibling record' }],
    });

    const cartPath = join(workDir, 'nested', 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [
        { kind: 'grove', src: '../sibling/g.yaml' },
        evalInline,
      ],
    });

    const loaded = loadCartridge(cartPath);
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('sibling-ns');
  });
});

describe('loader — AC-1 src: containment (allowedRoots opt-in)', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = mkdtempSync(join(tmpdir(), 'cartridge-loader-ac1-'));
  });

  afterEach(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('rejects a src: ../ escape when allowedRoots contains only the cartridge dir', () => {
    const cartDir = join(workDir, 'pkg');
    mkdirSync(cartDir, { recursive: true });
    // A secret one level above the cartridge dir, still inside workDir.
    writeYaml(join(workDir, 'secret.yaml'), {
      namespace: 'secret-ns',
      record_types: [{ name: 'X', description: 'secret' }],
    });
    const cartPath = join(cartDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: '../secret.yaml' }, evalInline],
    });
    expect(() =>
      loadCartridge(cartPath, { allowedRoots: [cartDir] }),
    ).toThrow(/escapes allowed roots/);
  });

  it('rejects an absolute src: outside the allowed roots before reading it', () => {
    const cartDir = join(workDir, 'pkg');
    mkdirSync(cartDir, { recursive: true });
    // Absolute path to a sibling of the cartridge dir (outside the allowlist).
    const absOutside = join(workDir, 'outside.yaml');
    writeYaml(absOutside, {
      namespace: 'outside-ns',
      record_types: [{ name: 'X', description: 'outside' }],
    });
    const cartPath = join(cartDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: absOutside }, evalInline],
    });
    expect(() =>
      loadCartridge(cartPath, { allowedRoots: [cartDir] }),
    ).toThrow(/escapes allowed roots/);
  });

  it('still allows a self-subtree src: even with a tight allowlist', () => {
    const cartDir = join(workDir, 'pkg');
    mkdirSync(join(cartDir, 'chipsets'), { recursive: true });
    writeYaml(join(cartDir, 'chipsets', 'g.yaml'), {
      namespace: 'self-ns',
      record_types: [{ name: 'S', description: 'self' }],
    });
    const cartPath = join(cartDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './chipsets/g.yaml' }, evalInline],
    });
    const loaded = loadCartridge(cartPath, { allowedRoots: [cartDir] });
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('self-ns');
  });

  it('permits a legitimate cross-tree sibling ref when the shared root is allowlisted', () => {
    mkdirSync(join(workDir, 'nested'), { recursive: true });
    mkdirSync(join(workDir, 'sibling'), { recursive: true });
    writeYaml(join(workDir, 'sibling', 'g.yaml'), {
      namespace: 'sibling-ns',
      record_types: [{ name: 'S1', description: 'sibling record' }],
    });
    const cartPath = join(workDir, 'nested', 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: '../sibling/g.yaml' }, evalInline],
    });
    // workDir is the shared ancestor of nested/ and sibling/ — allowlist it.
    const loaded = loadCartridge(cartPath, { allowedRoots: [workDir] });
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('sibling-ns');
  });

  // a04-cartridge-chipset-4: containment is about the file actually read, so a
  // src: that names a symlink inside the tree but resolves outside every
  // allowed root is an escape, the same as ../ or an absolute path.
  it('rejects a src: symlink inside the cartridge dir that points outside the allowed roots', () => {
    const cartDir = join(workDir, 'pkg');
    mkdirSync(join(cartDir, 'chipsets'), { recursive: true });
    const outside = join(workDir, 'outside.yaml');
    writeYaml(outside, {
      namespace: 'outside-ns',
      record_types: [{ name: 'X', description: 'outside' }],
    });
    symlinkSync(outside, join(cartDir, 'chipsets', 'g.yaml'));
    const cartPath = join(cartDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './chipsets/g.yaml' }, evalInline],
    });
    expect(() =>
      loadCartridge(cartPath, { allowedRoots: [cartDir] }),
    ).toThrow(/escapes allowed roots/);
  });

  it('still loads when the cartridge dir and allowed root are reached through a symlink', () => {
    const realDir = join(workDir, 'real-pkg');
    mkdirSync(join(realDir, 'chipsets'), { recursive: true });
    writeYaml(join(realDir, 'chipsets', 'g.yaml'), {
      namespace: 'linked-ns',
      record_types: [{ name: 'L', description: 'linked' }],
    });
    writeYaml(join(realDir, 'cartridge.yaml'), {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './chipsets/g.yaml' }, evalInline],
    });
    const linkDir = join(workDir, 'link-pkg');
    symlinkSync(realDir, linkDir);
    const loaded = loadCartridge(join(linkDir, 'cartridge.yaml'), { allowedRoots: [linkDir] });
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('linked-ns');
  });

  it('reports a missing src: file as a read failure when allowedRoots is set', () => {
    const cartDir = join(workDir, 'pkg');
    mkdirSync(cartDir, { recursive: true });
    const cartPath = join(cartDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: './chipsets/missing.yaml' }, evalInline],
    });
    expect(() =>
      loadCartridge(cartPath, { allowedRoots: [cartDir] }),
    ).toThrow(/failed to read src/);
  });

  it('leaves containment off (legacy behavior) when allowedRoots is omitted', () => {
    mkdirSync(join(workDir, 'nested'), { recursive: true });
    mkdirSync(join(workDir, 'sibling'), { recursive: true });
    writeYaml(join(workDir, 'sibling', 'g.yaml'), {
      namespace: 'legacy-ns',
      record_types: [{ name: 'S1', description: 'sibling record' }],
    });
    const cartPath = join(workDir, 'nested', 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [{ kind: 'grove', src: '../sibling/g.yaml' }, evalInline],
    });
    // No allowedRoots → the cross-tree ref resolves (opt-in security).
    const loaded = loadCartridge(cartPath);
    const grove = loaded.chipsets.find((c) => c.kind === 'grove');
    if (grove?.kind !== 'grove') throw new Error('unreachable');
    expect(grove.namespace).toBe('legacy-ns');
  });
});

describe('parseCartridge — in-memory docs', () => {
  it('parses an already-loaded object against a base directory', () => {
    const doc = {
      ...identityFields,
      chipsets: [groveInline, evalInline],
    };
    const parsed = parseCartridge(doc, '/tmp/nonexistent-basedir');
    expect(parsed.id).toBe('loader-fixture');
    expect(parsed.chipsets).toHaveLength(2);
  });

  it('rejects non-mapping input', () => {
    expect(() => parseCartridge(['an', 'array'], '/tmp')).toThrow(/mapping/);
    expect(() => parseCartridge('a string', '/tmp')).toThrow(/mapping/);
  });
});

// ---------------------------------------------------------------------------
// Research-output cartridge loader (LD-RO-01..LD-RO-05)
// ---------------------------------------------------------------------------

const researchOutputFields = {
  id: 'ro-fixture',
  kind: 'research-output' as const,
  name: 'RO Fixture',
  version: '1.0.0',
  author: 'tester',
  description: 'a research-output loader fixture',
  trust: 'user' as const,
  provenance: {
    origin: 'research-mission',
    mission: 'test-mission',
    createdAt: '2026-05-09',
  },
  artifacts: [
    { path: './README.md', kind: 'doc', purpose: 'orientation' },
    { path: './data.json', kind: 'data', purpose: 'structured data' },
  ],
};

describe('loadAnyCartridge — research-output kind (LD-RO-01..LD-RO-05)', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = mkdtempSync(join(tmpdir(), 'cartridge-ro-loader-'));
  });

  afterEach(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('LD-RO-01 loads a research-output cartridge.yaml and returns ResearchOutputCartridge', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, researchOutputFields);
    const loaded = loadAnyCartridge(cartPath);
    expect(isResearchOutputCartridge(loaded)).toBe(true);
    expect(loaded.id).toBe('ro-fixture');
    if (isResearchOutputCartridge(loaded)) {
      expect(loaded.kind).toBe('research-output');
      expect(loaded.artifacts).toHaveLength(2);
      expect(loaded.artifacts[0]?.path).toBe('./README.md');
    }
  });

  it('LD-RO-02 research-output cartridge has no chipsets field', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, researchOutputFields);
    const loaded = loadAnyCartridge(cartPath);
    expect(isResearchOutputCartridge(loaded)).toBe(true);
    // TypeScript narrows: ResearchOutputCartridge has no chipsets.
    // At runtime, the property should be absent.
    expect((loaded as Record<string, unknown>)['chipsets']).toBeUndefined();
  });

  it('LD-RO-03 loadCartridge throws a descriptive error for research-output cartridges', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, researchOutputFields);
    expect(() => loadCartridge(cartPath)).toThrow(/research-output/);
    expect(() => loadCartridge(cartPath)).toThrow(/loadAnyCartridge/);
  });

  it('LD-RO-04 loadAnyCartridge still loads standard cartridges unchanged', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, {
      ...identityFields,
      chipsets: [groveInline, evalInline],
    });
    const loaded = loadAnyCartridge(cartPath);
    expect(isResearchOutputCartridge(loaded)).toBe(false);
    if (!isResearchOutputCartridge(loaded)) {
      expect(loaded.chipsets).toHaveLength(2);
    }
  });

  it('LD-RO-05 research-output cartridge fails Zod parse when artifacts is empty', () => {
    const cartPath = join(workDir, 'cartridge.yaml');
    writeYaml(cartPath, { ...researchOutputFields, artifacts: [] });
    expect(() => loadAnyCartridge(cartPath)).toThrow();
  });
});
