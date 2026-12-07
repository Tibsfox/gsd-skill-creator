import yaml from 'js-yaml';

/**
 * Render a string as a YAML scalar for agent-file frontmatter.
 *
 * Claude Code skips an agent file whose frontmatter does not parse, and a
 * plain scalar cannot hold every string (`: `, ` #`, a leading `*`, `-`
 * or quote, or text that reads as a number or boolean). The value is written
 * plain when it reads back unchanged, and double-quoted otherwise.
 */
export function yamlScalar(value: string): string {
  if (value === value.trim() && !/[\n\r]/.test(value) && roundTrips(value, value)) {
    return value;
  }
  const quoted = JSON.stringify(value);
  if (!roundTrips(quoted, value)) {
    throw new Error(`Cannot render frontmatter value as YAML: ${quoted}`);
  }
  return quoted;
}

function roundTrips(rendered: string, expected: string): boolean {
  try {
    const parsed = yaml.load(`k: ${rendered}\n`) as { k?: unknown } | null;
    return parsed?.k === expected;
  } catch {
    return false;
  }
}

/**
 * Parse the frontmatter block of generated agent markdown and check that the
 * given fields read back exactly. Throws when the YAML does not parse or a
 * field differs, so a file Claude Code would skip is never written.
 */
export function assertFrontmatterRoundTrips(
  content: string,
  expected: Record<string, unknown>,
): void {
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(content);
  if (!match) {
    throw new Error('Generated agent markdown has no frontmatter block');
  }
  let data: unknown;
  try {
    data = yaml.load(match[1]);
  } catch (err) {
    throw new Error(`Generated agent frontmatter is not valid YAML: ${(err as Error).message}`);
  }
  const record = (data ?? {}) as Record<string, unknown>;
  for (const [key, value] of Object.entries(expected)) {
    if (record[key] !== value) {
      throw new Error(
        `Generated agent frontmatter does not round-trip "${key}": expected ${JSON.stringify(value)}, got ${JSON.stringify(record[key])}`,
      );
    }
  }
}
