/**
 * IO boundary for follow-up resolution: gathers the deterministic repository
 * facts that resolution.ts judges claims against. Read-only: runs git
 * plumbing and reads files, writes nothing, never contacts a remote
 * (origin/dev is the local remote-tracking ref, as of the last fetch).
 *
 * @module dream/repo-facts
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ensureProcessAllowed, type ProcessContext } from '../security/process-context.js';
import type { RepoFacts, SkillParity } from './resolution.js';
import { driftCandidates, DEFAULT_TOP_DIRS, type IndexDriftFacts } from './index-drift.js';
import type { MemoryDoc, MemoryIndex } from './types.js';

export interface GatherRepoFactsOptions {
  /** Repo-relative paths to stat directly (e.g. paths named in follow-ups under ignored trees). */
  probePaths?: readonly string[];
  /** Repo-relative files whose last-commit time is wanted (seed sources). */
  sources?: readonly string[];
  /** Branch compared with origin/<branch>; default 'dev'. */
  branch?: string;
  ctx?: ProcessContext;
}

function git(repoRoot: string, args: string[], ctx?: ProcessContext): string | null {
  ensureProcessAllowed(ctx, 'dream/repo-facts', 'exec-file-sync', 'git', args);
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

function zsplit(out: string | null): string[] {
  return out === null ? [] : out.split('\0').filter(Boolean);
}

function safeRel(p: string): string | null {
  const s = p.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
  if (!s || s.startsWith('/') || s.split('/').includes('..') || /^[A-Za-z]:/.test(s)) return null;
  return s;
}

function readSkill(path: string): string | null {
  try { return readFileSync(path, 'utf8'); } catch { return null; }
}

function skillNames(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => {
    try { return statSync(join(dir, n)).isDirectory(); } catch { return false; }
  });
}

/** Parity of project-claude/skills/<name>/SKILL.md against .claude/skills/<name>/SKILL.md (byte compare). */
export function skillParityMap(repoRoot: string): Map<string, SkillParity> {
  const src = join(repoRoot, 'project-claude', 'skills');
  const dep = join(repoRoot, '.claude', 'skills');
  const out = new Map<string, SkillParity>();
  const names = [...new Set([...skillNames(src), ...skillNames(dep)])].sort();
  for (const n of names) {
    const a = readSkill(join(src, n, 'SKILL.md'));
    const b = readSkill(join(dep, n, 'SKILL.md'));
    if (a === null && b === null) continue;
    out.set(n, a === null ? 'deployed-only' : b === null ? 'not-deployed' : a === b ? 'in-sync' : 'drift');
  }
  return out;
}

/** Last commit time (epoch ms) per path, from one history walk per chunk of paths. */
function lastCommitTimes(repoRoot: string, paths: readonly string[], ctx?: ProcessContext): Map<string, number> {
  const out = new Map<string, number>();
  const want = new Set(paths);
  const list = [...want];
  for (let i = 0; i < list.length; i += 200) {
    const chunk = list.slice(i, i + 200);
    const log = git(repoRoot, ['log', '--format=%x00%ct', '--name-only', '--no-renames', '--', ...chunk], ctx);
    if (log === null) continue;
    let t = 0;
    for (const line of log.split('\n')) {
      if (line.startsWith('\0')) { t = Number(line.slice(1)) * 1000; continue; }
      const p = line.trim();
      if (p && want.has(p) && !out.has(p) && Number.isFinite(t) && t > 0) out.set(p, t);
    }
  }
  return out;
}

/**
 * Tracked paths with staged or unstaged changes, from `git status --porcelain=v1 -z`.
 * A rename or copy entry carries its source path as the next field; both count.
 * null when git failed (working-tree state unknown).
 */
export function dirtyPaths(out: string | null): Set<string> | null {
  if (out === null) return null;
  const set = new Set<string>();
  const parts = out.split('\0');
  for (let i = 0; i < parts.length; i++) {
    const e = parts[i];
    if (e.length < 4) continue;
    const xy = e.slice(0, 2);
    if (xy === '??' || xy === '!!') continue;
    set.add(e.slice(3));
    if (/[RC]/.test(xy[0]) && parts[i + 1]) set.add(parts[++i]);
  }
  return set;
}

/**
 * Gather RepoFacts for repoRoot. Without git every set is empty and
 * devSynced is null, so every verdict falls back to 'unknown'.
 */
export function gatherRepoFacts(repoRoot: string, opts: GatherRepoFactsOptions = {}): RepoFacts {
  const ctx = opts.ctx;
  const branch = opts.branch ?? 'dev';
  const tracked = new Set(zsplit(git(repoRoot, ['ls-files', '-z'], ctx)));
  const existing = new Set<string>(tracked);
  for (const f of zsplit(git(repoRoot, ['ls-files', '-z', '--others', '--exclude-standard'], ctx))) existing.add(f);
  const opaqueDirs = zsplit(git(repoRoot, ['ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--directory'], ctx))
    .filter((p) => p.endsWith('/'))
    .map((p) => p.replace(/\/+$/, ''));
  const probed = new Set<string>();
  for (const raw of opts.probePaths ?? []) {
    const p = safeRel(raw);
    if (!p) continue;
    probed.add(p);
    if (existsSync(join(repoRoot, p))) existing.add(p);
  }
  let devSynced: boolean | null = null;
  let devAhead: number | null = null;
  const a = git(repoRoot, ['rev-parse', '--verify', '-q', branch + '^{commit}'], ctx)?.trim();
  const b = git(repoRoot, ['rev-parse', '--verify', '-q', 'origin/' + branch + '^{commit}'], ctx)?.trim();
  {
    if (a && b) {
      devSynced = a === b;
      const n = git(repoRoot, ['rev-list', '--count', 'origin/' + branch + '..' + branch], ctx);
      if (n !== null && /^\d+$/.test(n.trim())) devAhead = Number(n.trim());
    }
  }
  const dirty = dirtyPaths(git(repoRoot, ['status', '--porcelain=v1', '-z', '--untracked-files=no'], ctx));
  const sources = (opts.sources ?? []).map(safeRel).filter((p): p is string => p !== null && tracked.has(p));
  return {
    tracked,
    existing,
    opaqueDirs,
    probed,
    ...(dirty ? { dirty } : {}),
    branch,
    devSynced,
    devAhead,
    skillParity: skillParityMap(repoRoot),
    lastCommitMs: lastCommitTimes(repoRoot, sources, ctx),
  };
}

/**
 * Facts for the index-drift phase: resolves the shas and paths stated on the
 * visible MEMORY.md lines (driftCandidates; withheld lines never reach git or
 * stat), the tag targets (annotated tags peeled) and the ignored dirs.
 * Read-only. null when git is unavailable, so the phase is skipped instead of
 * reading every sha as dead.
 */
export function gatherIndexDriftFacts(
  repoRoot: string,
  memory: { index: MemoryIndex | null; indexRaw: string; docs: readonly MemoryDoc[] },
  withheldIds: ReadonlySet<string>,
  opts: { branch?: string; ownRepo?: string; ctx?: ProcessContext } = {},
): IndexDriftFacts | null {
  const ctx = opts.ctx;
  if (git(repoRoot, ['rev-parse', '--verify', '-q', 'HEAD'], ctx) === null) return null;
  const topDirs = new Set<string>(DEFAULT_TOP_DIRS);
  for (const d of readdirSync(repoRoot, { withFileTypes: true })) if (d.isDirectory() && d.name !== '.git' && d.name !== 'node_modules') topDirs.add(d.name);
  const ownRepo = opts.ownRepo;
  const cand = driftCandidates(memory.index, memory.indexRaw, memory.docs, withheldIds, { topDirs, ownRepo });
  const devSha = git(repoRoot, ['rev-parse', '--verify', '-q', (opts.branch ?? 'dev') + '^{commit}'], ctx)?.trim() ?? null;
  const exists = new Map<string, boolean>();
  const onDev = new Map<string, boolean | null>();
  for (const s of cand.shas) {
    if (!/^[0-9a-f]{7,40}$/.test(s)) continue;
    const full = git(repoRoot, ['rev-parse', '--verify', '-q', s + '^{commit}'], ctx)?.trim() ?? null;
    exists.set(s, full !== null && full !== '');
    // merge-base --is-ancestor prints nothing: '' (not null) means yes.
    onDev.set(s, !full || !devSha ? null : git(repoRoot, ['merge-base', '--is-ancestor', full, devSha], ctx) !== null);
  }
  const tags = new Set<string>();
  const tagSha = new Map<string, string>();
  const refs = git(repoRoot, ['for-each-ref', 'refs/tags', '--format=%(refname:short) %(objectname) %(*objectname)'], ctx) ?? '';
  for (const row of refs.split('\n')) {
    const [t, obj, peeled] = row.trim().split(' ');
    if (!t || !obj) continue;
    tags.add(t);
    tagSha.set(t, peeled || obj);
  }
  const rf = gatherRepoFacts(repoRoot, { probePaths: cand.paths, ctx });
  return {
    shaExists: (s) => exists.get(s) ?? null,
    shaOnDev: (s) => onDev.get(s) ?? null,
    tags,
    tagSha,
    pathExists: (p) => rf.existing.has(p) || ((rf.probed?.has(p) ?? false) && existsSync(join(repoRoot, p))),
    ignoredDirs: rf.opaqueDirs,
    probed: rf.probed,
    topDirs,
    ownRepo,
  };
}
