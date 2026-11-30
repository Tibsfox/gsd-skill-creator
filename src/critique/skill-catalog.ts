/**
 * The list of installed skills a router chooses from, for test-triggering.
 *
 * One entry per directory under skillsDir that holds a SKILL.md, with the name
 * and description from its frontmatter (directory name when the frontmatter
 * has no name). Hidden entries are skipped. Entries are sorted by name so the
 * catalog text, and its hash, are stable.
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { safeParseFrontmatter } from '../validation/yaml-safety.js';

export interface SkillCatalogEntry {
  name: string;
  description: string;
}

export async function buildSkillCatalog(skillsDir: string): Promise<SkillCatalogEntry[]> {
  let names: string[];
  try {
    names = await readdir(skillsDir);
  } catch {
    return [];
  }

  const entries: SkillCatalogEntry[] = [];
  for (const dir of names) {
    if (dir.startsWith('.')) continue;
    let raw: string;
    try {
      raw = await readFile(join(skillsDir, dir, 'SKILL.md'), 'utf8');
    } catch {
      continue; // not a skill directory
    }
    const parsed = safeParseFrontmatter(raw);
    const data = parsed.success ? parsed.data : {};
    const name = typeof data['name'] === 'string' && data['name'].trim() ? data['name'].trim() : dir;
    const description =
      typeof data['description'] === 'string' ? data['description'].replace(/\s+/g, ' ').trim() : '';
    entries.push({ name, description });
  }

  return entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/** One line per skill: "- name: description". */
export function formatSkillCatalog(entries: readonly SkillCatalogEntry[]): string {
  return entries.map((e) => `- ${e.name}: ${e.description || '(no description)'}`).join('\n');
}
