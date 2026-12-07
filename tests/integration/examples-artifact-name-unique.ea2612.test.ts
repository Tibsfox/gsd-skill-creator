// === ea2612 e01-examples-9: example artifact names are unique per type ===
//
// Spec: Claude Code keeps one agent (and one skill, team, chipset) per name,
// and examples/tools/install.mjs installs each artifact to
// <target>/<type>/<name> (agents may also land at agents/<name>.md). Two
// artifacts of the same type with the same name therefore collide: install
// --all keeps one and skips the other ("already exists"), and --overwrite
// silently replaces the first. So (a) the shipped examples/ tree must hold no
// duplicate (type, name) pair, and (b) validate.mjs must report such a pair as
// an error, so that validate --strict cannot stay green over a collision.
//
// The duplicate scan below re-derives the artifact layout from disk on its own
// (it does not import catalog-core.mjs), so it is independent of the tools it
// checks.

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  existsSync,
  readdirSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const REPO = process.cwd();
const EX = join(REPO, 'examples');
const CATEGORIZED = ['skills', 'agents', 'teams'] as const;

function isArtifactDir(type: string, dir: string): boolean {
  if (type === 'teams') return existsSync(join(dir, 'config.json'));
  if (type === 'skills') return existsSync(join(dir, 'SKILL.md'));
  if (type === 'agents') return existsSync(join(dir, 'AGENT.md'));
  return existsSync(join(dir, 'chipset.yaml')) || existsSync(join(dir, 'README.md'));
}

function subdirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name);
}

/** Every artifact as { type, name, where }, keyed the way install.mjs keys its destination. */
function listArtifacts(): Array<{ type: string; name: string; where: string }> {
  const out: Array<{ type: string; name: string; where: string }> = [];
  for (const type of CATEGORIZED) {
    const typeDir = join(EX, type);
    for (const top of subdirs(typeDir)) {
      const topPath = join(typeDir, top);
      if (isArtifactDir(type, topPath)) {
        out.push({ type, name: top, where: `${type}/${top}` });
        continue;
      }
      for (const inner of subdirs(topPath)) {
        if (isArtifactDir(type, join(topPath, inner))) {
          out.push({ type, name: inner, where: `${type}/${top}/${inner}` });
        }
      }
    }
  }
  const chipsets = join(EX, 'chipsets');
  for (const top of subdirs(chipsets)) {
    if (top === 'deprecated') {
      for (const inner of subdirs(join(chipsets, top))) {
        out.push({ type: 'chipsets', name: inner, where: `chipsets/deprecated/${inner}` });
      }
    } else {
      out.push({ type: 'chipsets', name: top, where: `chipsets/${top}` });
    }
  }
  return out;
}

describe('examples/ artifact names are unique per type (e01-examples-9)', () => {
  it('the scan is not vacuous', () => {
    const all = listArtifacts();
    for (const type of [...CATEGORIZED, 'chipsets']) {
      expect(all.filter((a) => a.type === type).length, `${type} found`).toBeGreaterThan(0);
    }
  });

  it('no two artifacts of the same type share a name', () => {
    const byKey = new Map<string, string[]>();
    for (const a of listArtifacts()) {
      const key = `${a.type}/${a.name}`;
      byKey.set(key, [...(byKey.get(key) ?? []), a.where]);
    }
    const dups = [...byKey.entries()]
      .filter(([, wheres]) => wheres.length > 1)
      .map(([key, wheres]) => `${key}: ${wheres.join(', ')}`);
    expect(dups).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// validate.mjs must flag a duplicate name. The script resolves its examples
// root as the parent of its own directory, so a copy of examples/tools inside a
// temp tree validates only the fixture artifacts written there.
// ---------------------------------------------------------------------------

const FIELDS = (name: string, type: string, category: string, firstPath: string) =>
  [
    '---',
    `name: ${name}`,
    `description: "Fixture ${type} ${name} in ${category}."`,
    `type: ${type}`,
    `category: ${category}`,
    'status: stable',
    'origin: tibsfox',
    'modified: false',
    'first_seen: 2026-01-01',
    `first_path: ${firstPath}`,
    '---',
    '',
    `# ${name}`,
    '',
  ].join('\n');

function writeAgent(root: string, category: string, name: string): void {
  const dir = join(root, 'examples', 'agents', category, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'AGENT.md'), FIELDS(name, 'agent', category, `examples/agents/${category}/${name}/AGENT.md`));
}

function writeTeam(root: string, category: string, name: string): void {
  const dir = join(root, 'examples', 'teams', category, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'README.md'), FIELDS(name, 'team', category, `examples/teams/${category}/${name}/README.md`));
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ name, description: `Fixture team ${name}`, members: [] }, null, 2));
}

function makeTree(): string {
  const root = mkdtempSync(join(tmpdir(), 'ea2612-examples-dup-'));
  const tools = join(root, 'examples', 'tools');
  mkdirSync(tools, { recursive: true });
  // Copy every tool module, so a fix that adds a helper module still loads.
  for (const f of readdirSync(join(EX, 'tools')).filter((n) => n.endsWith('.mjs'))) {
    copyFileSync(join(EX, 'tools', f), join(tools, f));
  }
  return root;
}

function runValidate(root: string) {
  const r = spawnSync(process.execPath, [join(root, 'examples', 'tools', 'validate.mjs'), '--strict'], {
    encoding: 'utf8',
    cwd: root,
  });
  return { status: r.status, out: `${r.stdout}\n${r.stderr}` };
}

describe('validate.mjs reports duplicate artifact names (e01-examples-9)', () => {
  const roots: string[] = [];
  const tree = () => {
    const r = makeTree();
    roots.push(r);
    return r;
  };

  afterAll(() => {
    for (const r of roots) rmSync(r, { recursive: true, force: true });
  });

  let control: { status: number | null; out: string };
  beforeAll(() => {
    // Control: the same shapes with distinct names validate clean, so a
    // failure below is caused by the duplicate and not by a bad fixture.
    const root = tree();
    writeAgent(root, 'alpha', 'agent-one');
    writeAgent(root, 'beta', 'agent-two');
    writeTeam(root, 'alpha', 'team-one');
    writeTeam(root, 'beta', 'team-two');
    control = runValidate(root);
  });

  it('control fixture with unique names passes --strict', () => {
    expect(control.status, control.out).toBe(0);
  });

  it('two agents named alike in different categories fail --strict', () => {
    const root = tree();
    writeAgent(root, 'alpha', 'twin-agent');
    writeAgent(root, 'beta', 'twin-agent');
    const r = runValidate(root);
    expect(r.status, r.out).not.toBe(0);
    expect(r.out).toMatch(/twin-agent/);
    expect(r.out).toMatch(/duplicat|collid|not unique/i);
  });

  it('two teams named alike in different categories fail --strict', () => {
    const root = tree();
    writeTeam(root, 'alpha', 'twin-team');
    writeTeam(root, 'beta', 'twin-team');
    const r = runValidate(root);
    expect(r.status, r.out).not.toBe(0);
    expect(r.out).toMatch(/twin-team/);
    expect(r.out).toMatch(/duplicat|collid|not unique/i);
  });
});
