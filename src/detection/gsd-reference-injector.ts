/**
 * GSD command reference injection for generated skill bodies.
 *
 * When a generated skill relates to GSD workflows (planning, debugging,
 * executing, research, etc.), this module appends a "Related GSD Commands"
 * section with relevant `/gsd-*` command references (the form Claude Code
 * registers; the colon form is deprecated upstream).
 *
 * Uses a static keyword map (no runtime discovery) for zero overhead.
 * Only active when the caller has detected a GSD install (checkGsdInstalled)
 * and passes that result in. Today only `discover` does; skills generated
 * through `suggest` (SuggestionManager builds SkillGenerator with
 * gsdInstalled=false) never get the section.
 */

import { readdir, stat } from 'fs/promises';
import { join } from 'path';

// ============================================================================
// Static command map
// ============================================================================

/**
 * Maps keywords to GSD commands that are relevant when those keywords
 * appear in a skill's body or description.
 *
 * Multiple keywords may map to the same command (synonyms).
 * Each entry has a command (the /gsd-* reference) and a description.
 */
export const GSD_COMMAND_MAP: Record<string, { command: string; description: string }[]> = {
  plan: [
    { command: '/gsd-plan-phase', description: 'Create detailed execution plan for a phase' },
    { command: '/gsd-discuss-phase', description: 'Discuss approach before planning' },
  ],
  execute: [
    { command: '/gsd-execute-phase', description: 'Execute a planned phase' },
  ],
  build: [
    { command: '/gsd-execute-phase', description: 'Execute a planned phase' },
  ],
  debug: [
    { command: '/gsd-debug', description: 'Systematic debugging with persistent state' },
  ],
  troubleshoot: [
    { command: '/gsd-debug', description: 'Systematic debugging with persistent state' },
  ],
  research: [
    { command: '/gsd-plan-phase', description: 'Research a phase before planning it (with --research)' },
  ],
  investigate: [
    { command: '/gsd-plan-phase', description: 'Research a phase before planning it (with --research)' },
  ],
  verify: [
    { command: '/gsd-verify-work', description: 'User acceptance testing for completed work' },
  ],
  validate: [
    { command: '/gsd-verify-work', description: 'User acceptance testing for completed work' },
  ],
  milestone: [
    { command: '/gsd-new-milestone', description: 'Initialize a new project milestone' },
    { command: '/gsd-audit-milestone', description: 'Comprehensive milestone completion check' },
  ],
  commit: [
    { command: '/gsd-quick', description: 'Lightweight path for ad-hoc tasks' },
  ],
};

// ============================================================================
// injectGsdReferences
// ============================================================================

/**
 * Inject GSD command references into a skill body when relevant keywords
 * are detected in the body or description.
 *
 * @param body - The skill body markdown content
 * @param description - The skill description text
 * @param hasGsdInstalled - Whether GSD is installed in the project
 * @returns The body with appended "Related GSD Commands" section, or unchanged if no matches
 */
export function injectGsdReferences(
  body: string,
  description: string,
  hasGsdInstalled: boolean,
): string {
  if (!hasGsdInstalled) {
    return body;
  }

  // Combine body and description, lowercase for case-insensitive matching
  const combined = `${description} ${body}`.toLowerCase();

  // Collect unique command references using a Map keyed by command string
  // to deduplicate across synonym keywords
  const matchedCommands = new Map<string, string>();

  for (const [keyword, entries] of Object.entries(GSD_COMMAND_MAP)) {
    if (combined.includes(keyword)) {
      for (const entry of entries) {
        if (!matchedCommands.has(entry.command)) {
          matchedCommands.set(entry.command, `- \`${entry.command}\` - ${entry.description}`);
        }
      }
    }
  }

  if (matchedCommands.size === 0) {
    return body;
  }

  return body + '\n\n## Related GSD Commands\n\n' + Array.from(matchedCommands.values()).join('\n') + '\n';
}

// ============================================================================
// checkGsdInstalled
// ============================================================================

/**
 * Check whether GSD is installed in the project's .claude/ directory.
 *
 * Recognises the gsd-core layouts (flat .claude/commands/gsd-<cmd>.md and
 * .claude/skills/gsd-<cmd>/SKILL.md) and the legacy .claude/commands/gsd/
 * directory.
 *
 * @param projectRoot - Project root directory (defaults to cwd)
 * @returns true if any GSD command layout is present
 */
export async function checkGsdInstalled(projectRoot?: string): Promise<boolean> {
  const root = projectRoot ?? process.cwd();
  const claudeDir = join(root, '.claude');

  // Legacy layout: .claude/commands/gsd/
  try {
    if ((await stat(join(claudeDir, 'commands', 'gsd'))).isDirectory()) return true;
  } catch {
    /* not present */
  }

  // gsd-core local layout: flat .claude/commands/gsd-<cmd>.md
  try {
    const entries = await readdir(join(claudeDir, 'commands'), { withFileTypes: true });
    if (entries.some((e) => e.isFile() && e.name.startsWith('gsd-') && e.name.endsWith('.md'))) {
      return true;
    }
  } catch {
    /* not present */
  }

  // gsd-core skill layout: .claude/skills/gsd-<cmd>/SKILL.md
  try {
    const entries = await readdir(join(claudeDir, 'skills'), { withFileTypes: true });
    for (const e of entries) {
      if (!e.isDirectory() || !e.name.startsWith('gsd-')) continue;
      try {
        if ((await stat(join(claudeDir, 'skills', e.name, 'SKILL.md'))).isFile()) return true;
      } catch {
        /* no SKILL.md */
      }
    }
  } catch {
    /* not present */
  }

  return false;
}
