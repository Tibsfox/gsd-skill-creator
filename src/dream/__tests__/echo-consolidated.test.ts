import { describe, it, expect } from 'vitest';
import { runDreamSession } from '../session.js';
import { parseMemoryDoc } from '../memory-docs.js';

const NOW = Date.parse('2026-06-01T00:00:00Z');
const body = (tag: string) => 'Release ' + tag + ' shipped the parser, the cli and the docs site; tag ' + tag + '-1 on the main line.';
function md(name: string, type: string, text: string, extra = ''): string {
  return '---\nname: ' + name + '\ndescription: "' + name + ' shipped"\n' + extra + 'metadata:\n  type: ' + type + '\n---\n\n' + text + '\n';
}
const run = (withRollup: boolean) => {
  const docs = [
    parseMemoryDoc('project_release-alpha.md', md('project_release-alpha', 'project', body('alpha')), NOW - 3 * 86_400_000),
    parseMemoryDoc('project_release-beta.md', md('project_release-beta', 'project', body('beta')), NOW - 2 * 86_400_000),
  ];
  if (withRollup) docs.push(parseMemoryDoc('project_series-rollup.md', md('project_series-rollup', 'project', 'One table per series of releases with tag dates.', 'supersedes:\n  - project_release-alpha.md\n  - project_release-beta.md\n'), NOW - 86_400_000));
  return runDreamSession({ dreamId: 'd', now: NOW, lastDreamTs: 0, docs, index: null, signals: [], sessionsSinceLast: 0, recentOutcomes: [], full: true }).phases.find((p) => p.id === 'echo')!;
};

describe('echo scan and declared supersession', () => {
  it('flags a templated family for review when nothing consolidates it', () => {
    const echo = run(false);
    expect(echo.findings).toHaveLength(1);
    expect(echo.findings[0]!.severity).toBe('review');
    expect(echo.stats['already consolidated']).toBe(0);
  });
  it('shows the family as info, naming the rollup, when its members are superseded', () => {
    const echo = run(true);
    const f = echo.findings.find((x) => x.memoryIds.includes('project_release-alpha.md'))!;
    expect(f.severity).toBe('info');
    expect(f.detail).toContain('Already consolidated: 2 of 2 are superseded by project_series-rollup.md');
    expect(echo.stats['already consolidated']).toBe(1);
  });
});
