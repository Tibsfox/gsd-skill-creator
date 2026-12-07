/**
 * GSD Discovery Service.
 *
 * Orchestrates scanning, parsing, and caching for full GSD discovery.
 * Scans the filesystem for commands, agents, and teams, then parses
 * each into typed metadata. Uses the install marker's mtime (gsd-core/VERSION,
 * gsd-file-manifest.json or legacy get-shit-done/VERSION) for cache
 * invalidation, ensuring subsequent discover() calls complete in < 50ms.
 *
 * This service is the primary API surface for all downstream phases (37-44).
 */

import { readFile, stat, access } from 'fs/promises';
import { join, basename } from 'path';
import { homedir } from 'os';
import { parseCommandFile } from './command-parser.js';
import { parseAgentFile } from './agent-parser.js';
import { parseTeamConfig } from './team-parser.js';
import { scanDirectory, scanDirectoryForDirs } from './scanner.js';
import { canonicalCommandName } from '../command-name.js';
import type {
  DiscoveryResult,
  GsdCommandMetadata,
  GsdAgentMetadata,
  GsdTeamMetadata,
  DiscoveryWarning,
  GsdLocation,
} from './types.js';

/** Directory of the current gsd-core install (both scopes) under a config dir. */
const GSD_CORE_DIR = 'gsd-core';
/** Directory of the pre-rename (get-shit-done) install; probed only as a fallback. */
const LEGACY_GSD_DIR = 'get-shit-done';
/** Install manifest that gsd-core writes at the root of the config dir. */
const GSD_MANIFEST = 'gsd-file-manifest.json';

/** Which install layout a config dir holds. */
export type GsdInstallLayout = 'gsd-core' | 'manifest' | 'legacy';

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/** Read gsd-file-manifest.json; null when absent or not a JSON object. */
async function readManifest(base: string): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(join(base, GSD_MANIFEST), 'utf-8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * The current-layout install in a config dir, if any: gsd-core/VERSION
 * (the installer's own prior-install marker), else a readable
 * gsd-file-manifest.json.
 */
async function detectCurrentLayout(base: string): Promise<GsdInstallLayout | null> {
  if (await exists(join(base, GSD_CORE_DIR, 'VERSION'))) return 'gsd-core';
  if (await readManifest(base)) return 'manifest';
  return null;
}

/** The legacy layout (get-shit-done/VERSION) in a config dir, if present. */
async function detectLegacyLayout(base: string): Promise<GsdInstallLayout | null> {
  return (await exists(join(base, LEGACY_GSD_DIR, 'VERSION'))) ? 'legacy' : null;
}

/** Any install layout in a config dir, current layouts first. */
async function detectLayout(base: string): Promise<GsdInstallLayout | null> {
  return (await detectCurrentLayout(base)) ?? (await detectLegacyLayout(base));
}

/** Global config dir: CLAUDE_CONFIG_DIR when set and non-empty, else ~/.claude. */
function defaultGlobalBase(): string {
  const configDir = process.env.CLAUDE_CONFIG_DIR;
  return configDir ? configDir : join(homedir(), '.claude');
}

/**
 * Detect where GSD is installed.
 *
 * Current gsd-core installs are recognised by <configDir>/gsd-core/VERSION or
 * <configDir>/gsd-file-manifest.json, and are probed project dir first
 * (./.claude/), then the global config dir (CLAUDE_CONFIG_DIR, or ~/.claude/),
 * as upstream does. The legacy get-shit-done/VERSION layout is probed only
 * when neither holds a current install, global first then local, so a stale
 * legacy copy never shadows a current install.
 *
 * When both bases are the same path (e.g. a --gsd-base override), it is
 * probed once and reported as 'global'.
 *
 * Accepts optional overrides for dependency injection in tests (DISC-08).
 *
 * @param overrides - Optional path overrides for testing
 * @returns Installation info with location, basePath and the matched layout, or null if not found
 */
export async function detectGsdInstallation(
  overrides?: { globalBase?: string; localBase?: string },
): Promise<{ location: GsdLocation; basePath: string; layout: GsdInstallLayout } | null> {
  const globalBase = overrides?.globalBase ?? defaultGlobalBase();
  const localBase = overrides?.localBase ?? join(process.cwd(), '.claude');
  const sameBase = globalBase === localBase;

  // Current gsd-core layout: project first, then global.
  if (!sameBase) {
    const layout = await detectCurrentLayout(localBase);
    if (layout) return { location: 'local', basePath: localBase, layout };
  }
  const globalLayout = await detectCurrentLayout(globalBase);
  if (globalLayout) return { location: 'global', basePath: globalBase, layout: globalLayout };

  // Legacy fallback: global first, then local (the historical order).
  if (await detectLegacyLayout(globalBase)) {
    return { location: 'global', basePath: globalBase, layout: 'legacy' };
  }
  if (!sameBase && (await detectLegacyLayout(localBase))) {
    return { location: 'local', basePath: localBase, layout: 'legacy' };
  }

  return null;
}

/**
 * Factory function to create a configured GsdDiscoveryService.
 *
 * Auto-detects the GSD installation location and returns a ready-to-use
 * service instance, or null if no GSD installation is found.
 *
 * This is the recommended public API entry point for consumers who
 * don't want to manage installation paths manually.
 *
 * @param overrides - Optional path overrides for testing
 * @returns Configured discovery service, or null if no GSD installation found
 */
export async function createDiscoveryService(
  overrides?: { globalBase?: string; localBase?: string },
): Promise<GsdDiscoveryService | null> {
  const installation = await detectGsdInstallation(overrides);
  if (!installation) return null;
  return new GsdDiscoveryService(installation.basePath, installation.location);
}

/**
 * Main discovery service for GSD installations.
 *
 * Usage:
 * ```typescript
 * const service = new GsdDiscoveryService('/home/user/.claude');
 * const result = await service.discover();
 * console.log(result.commands, result.agents, result.teams);
 * ```
 */
export class GsdDiscoveryService {
  private cache: { versionMtime: number; result: DiscoveryResult } | null = null;
  private _warnings: DiscoveryWarning[] = [];

  constructor(
    private basePath: string,
    private location: GsdLocation = 'global',
  ) {}

  /**
   * Warnings from the most recent discover() call.
   * Includes parse errors for malformed files, missing directories, etc.
   */
  get warnings(): ReadonlyArray<DiscoveryWarning> {
    return this._warnings;
  }

  /**
   * Discover all GSD commands, agents, and teams.
   *
   * Returns a typed DiscoveryResult with all discovered artifacts.
   * Uses the install marker's mtime for cache invalidation -- subsequent
   * calls return cached results if the marker has not been modified.
   */
  async discover(): Promise<DiscoveryResult> {
    // Clear warnings for this run
    this._warnings = [];

    // Check VERSION mtime for cache key
    const versionMtime = await this.getVersionMtime();

    // Cache hit: same mtime, non-zero (zero means VERSION doesn't exist = no caching)
    if (this.cache && this.cache.versionMtime === versionMtime && versionMtime !== 0) {
      return this.cache.result;
    }

    // Full scan
    const commands = await this.discoverCommands();
    const agents = await this.discoverAgents();
    const teams = await this.discoverTeams();
    const version = await this.readVersion();

    const result: DiscoveryResult = {
      commands,
      agents,
      teams,
      location: this.location,
      basePath: this.basePath,
      version,
      discoveredAt: Date.now(),
    };

    // Cache the result
    this.cache = { versionMtime, result };

    return result;
  }

  /**
   * Get the mtime of the install marker for cache invalidation: the first of
   * gsd-core/VERSION, gsd-file-manifest.json, get-shit-done/VERSION that exists.
   * Returns 0 if none exists (disables caching).
   */
  private async getVersionMtime(): Promise<number> {
    for (const marker of [
      join(this.basePath, GSD_CORE_DIR, 'VERSION'),
      join(this.basePath, GSD_MANIFEST),
      join(this.basePath, LEGACY_GSD_DIR, 'VERSION'),
    ]) {
      try {
        const stats = await stat(marker);
        return stats.mtimeMs;
      } catch {
        /* try the next marker */
      }
    }
    return 0;
  }

  /**
   * Read the installed version for the layout found under basePath.
   *
   * gsd-core: gsd-core/VERSION, trusted (as upstream does) only when
   * gsd-core/workflows/update.md is also present; otherwise the manifest's
   * version. Manifest-only: the manifest's version. Legacy:
   * get-shit-done/VERSION.
   */
  private async readVersion(): Promise<string | undefined> {
    const layout = await detectLayout(this.basePath);
    if (layout === 'gsd-core' || layout === 'manifest') {
      if (
        layout === 'gsd-core' &&
        (await exists(join(this.basePath, GSD_CORE_DIR, 'workflows', 'update.md')))
      ) {
        try {
          const content = (
            await readFile(join(this.basePath, GSD_CORE_DIR, 'VERSION'), 'utf-8')
          ).trim();
          if (content) return content;
        } catch {
          /* fall through to the manifest */
        }
      }
      const manifest = await readManifest(this.basePath);
      const version = manifest?.version;
      return typeof version === 'string' && version.trim() ? version.trim() : undefined;
    }
    if (layout === 'legacy') {
      try {
        const content = await readFile(join(this.basePath, LEGACY_GSD_DIR, 'VERSION'), 'utf-8');
        return content.trim();
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  /**
   * List the GSD command files under basePath.
   *
   * gsd-core layouts: skills/gsd-<cmd>/SKILL.md (global install) and flat
   * commands/gsd-<cmd>.md (local install). A legacy install
   * (get-shit-done/VERSION) is read from commands/gsd/*.md only; with no
   * install marker, commands/gsd/*.md is read when neither current layout
   * yields a file. Command bodies kept
   * under gsd-core/commands/gsd/ are delegation targets, not registered
   * commands, and are not read.
   */
  private async listCommandFiles(): Promise<string[]> {
    const legacyFiles = () => scanDirectory(join(this.basePath, 'commands', 'gsd'), '.md');

    // A legacy install keeps its commands in commands/gsd/ only; gsd- skills
    // beside it are not GSD commands.
    if ((await detectLayout(this.basePath)) === 'legacy') return legacyFiles();

    const skillsDir = join(this.basePath, 'skills');
    const skillDirs = (await scanDirectoryForDirs(skillsDir))
      .filter((name) => name.startsWith('gsd-'))
      .sort();
    const skillFiles: string[] = [];
    for (const dir of skillDirs) {
      const skillFile = join(skillsDir, dir, 'SKILL.md');
      if (await exists(skillFile)) skillFiles.push(skillFile);
    }

    const flatFiles = (await scanDirectory(join(this.basePath, 'commands'), '.md'))
      .filter((f) => basename(f).startsWith('gsd-'));

    const current = [...skillFiles, ...flatFiles];
    if (current.length > 0) return current;

    return legacyFiles();
  }

  /**
   * Discover GSD command files (see listCommandFiles for the layouts read).
   * A command present in more than one layout is reported once, from the
   * first file read.
   */
  private async discoverCommands(): Promise<GsdCommandMetadata[]> {
    const files = await this.listCommandFiles();
    const results: GsdCommandMetadata[] = [];
    const seen = new Set<string>();

    for (const filePath of files) {
      try {
        const content = await readFile(filePath, 'utf-8');
        const metadata = parseCommandFile(content, filePath);

        if (metadata) {
          const key = canonicalCommandName(metadata.name);
          if (!seen.has(key)) {
            seen.add(key);
            results.push(metadata);
          }
        } else {
          this._warnings.push({
            type: 'parse-error',
            path: filePath,
            message: `Failed to parse command file: missing required frontmatter fields`,
          });
        }
      } catch (err) {
        this._warnings.push({
          type: 'parse-error',
          path: filePath,
          message: `Error reading command file: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }

    return results;
  }

  /**
   * Discover GSD agent files from agents/ directory.
   * Only includes files with gsd-* prefix (per DISC-03).
   */
  private async discoverAgents(): Promise<GsdAgentMetadata[]> {
    const agentsDir = join(this.basePath, 'agents');
    const files = await scanDirectory(agentsDir, '.md');

    // Filter to gsd-* prefix only
    const gsdFiles = files.filter((f) => basename(f).startsWith('gsd-'));
    const results: GsdAgentMetadata[] = [];

    for (const filePath of gsdFiles) {
      try {
        const content = await readFile(filePath, 'utf-8');
        const metadata = parseAgentFile(content, filePath);

        if (metadata) {
          results.push(metadata);
        } else {
          this._warnings.push({
            type: 'parse-error',
            path: filePath,
            message: `Failed to parse agent file: missing required frontmatter fields`,
          });
        }
      } catch (err) {
        this._warnings.push({
          type: 'parse-error',
          path: filePath,
          message: `Error reading agent file: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }

    return results;
  }

  /**
   * Discover team configs from teams/ subdirectories.
   * Each team is a subdirectory containing a config.json file.
   */
  private async discoverTeams(): Promise<GsdTeamMetadata[]> {
    const teamsDir = join(this.basePath, 'teams');
    const teamNames = await scanDirectoryForDirs(teamsDir);
    const results: GsdTeamMetadata[] = [];

    for (const teamName of teamNames) {
      const configPath = join(teamsDir, teamName, 'config.json');
      try {
        const content = await readFile(configPath, 'utf-8');
        const metadata = parseTeamConfig(content, configPath);

        if (metadata) {
          results.push(metadata);
        } else {
          this._warnings.push({
            type: 'parse-error',
            path: configPath,
            message: `Failed to parse team config: missing required fields`,
          });
        }
      } catch (err) {
        this._warnings.push({
          type: 'parse-error',
          path: configPath,
          message: `Error reading team config: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }

    return results;
  }
}
