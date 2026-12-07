/**
 * c02-agents-teams-2 (ecosystem alignment 2026-12): flight-ops must HOLD at the
 * G3 release gate until the team lead relays the operator's authorization.
 * Expected texts come from lab-director.md's G3 boundary, not from flight-ops.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const flightOps = readFileSync(join(root, 'project-claude/agents/flight-ops.md'), 'utf8');
const labDirector = readFileSync(join(root, 'project-claude/agents/lab-director.md'), 'utf8');

/** Lines of the fenced block under the "### Phase 5" heading. */
function phase5Lines(text: string): string[] {
  const start = text.indexOf('### Phase 5');
  expect(start, 'flight-ops has a Phase 5').toBeGreaterThan(-1);
  const rest = text.slice(start);
  const open = rest.indexOf('```');
  const close = rest.indexOf('```', open + 3);
  return rest.slice(open + 3, close).split('\n').map((l) => l.trim()).filter(Boolean);
}

// Steps that cross G3: tagging, pushing, publishing a release, or the GSD
// command that creates the milestone tag.
const RELEASE_STEP = /complete-milestone|\bgit tag\b|\btag\b|\bpush\b|gh release|merge .*main/i;

describe('flight-ops G3 hold (c02-agents-teams-2)', () => {
  it('lab-director still states the boundary this test mirrors', () => {
    expect(labDirector).toMatch(/HOLD flight-ops until team-lead relays operator authorization/);
    expect(labDirector).toMatch(/You do NOT have G3/);
  });

  it('Phase 5 holds at G3 before any release step', () => {
    const lines = phase5Lines(flightOps);
    const hold = lines.findIndex((l) => /G3/.test(l) && /HOLD/.test(l));
    expect(hold, 'a G3 HOLD step exists in Phase 5').toBeGreaterThan(-1);
    const before = lines.slice(0, hold).filter((l) => RELEASE_STEP.test(l));
    expect(before, 'no release step precedes the HOLD').toEqual([]);
  });

  it('release steps run only on operator authorization relayed by the team lead', () => {
    const lines = phase5Lines(flightOps);
    const run = lines.find((l) => /complete-milestone/.test(l) && !/HOLD/.test(l));
    expect(run, 'complete-milestone still runs after the hold').toBeDefined();
    expect(run).toMatch(/operator/i);
    expect(run).toMatch(/team lead|team-lead/i);
    expect(flightOps).not.toMatch(/^\s*\d+\.\s*Push and tag\s*$/m);
  });

  it('says that agent approvals are not release authorization', () => {
    expect(flightOps).toMatch(/lab-director[^\n]*not[^\n]*(release )?authori[sz]ation/i);
  });

  it('the never-idle rule yields to the G3 hold', () => {
    const rule = flightOps.split('\n').find((l) => l.includes('Critical Rule'));
    expect(rule).toMatch(/G3/);
  });
});
