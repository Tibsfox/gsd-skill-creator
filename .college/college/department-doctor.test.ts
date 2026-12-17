import { describe, it, expect } from 'vitest';
import {
  DEFAULT_THRESHOLDS,
  diagnoseDepartment,
  buildDoctorReport,
  formatDoctorReport,
  gatherAuditInputs,
  type DepartmentAuditInput,
} from './department-doctor.js';

const healthy: DepartmentAuditInput = {
  id: 'zeta',
  name: 'Zeta',
  wings: [
    { id: 'w1', name: 'W1', conceptCount: 5 },
    { id: 'w2', name: 'W2', conceptCount: 4 },
  ],
  trySessionCount: 2,
  referencesState: 'populated',
};

const thin: DepartmentAuditInput = {
  id: 'alpha',
  name: 'Alpha',
  wings: [
    { id: 'a', name: 'A', conceptCount: 0 },
    { id: 'b', name: 'B', conceptCount: 1 },
  ],
  trySessionCount: 0,
  referencesState: 'missing',
};

describe('diagnoseDepartment', () => {
  it('scores a fully-covered department as healthy with no proposals', () => {
    const d = diagnoseDepartment(healthy);
    expect(d.score).toBe(1);
    expect(d.healthy).toBe(true);
    expect(d.flags).toEqual([]);
    expect(d.proposals).toEqual([]);
    expect(d.conceptCount).toBe(9);
    expect(d.conceptsPerWing).toBe(4.5);
  });

  it('flags every thin dimension and emits a proposal per gap', () => {
    const d = diagnoseDepartment(thin);
    expect(d.score).toBe(0);
    expect(d.healthy).toBe(false);
    // two thin wings + no try-sessions + missing references
    expect(d.flags).toContain('2 thin wing(s)');
    expect(d.flags).toContain('no try-sessions');
    expect(d.flags).toContain('references missing');
    const kinds = d.proposals.map((p) => p.kind).sort();
    expect(kinds).toEqual(['add-concepts', 'add-concepts', 'author-reference', 'author-try-session']);
    // deficit-scaled severity: empty wing (0 concepts) is more urgent than the 1-concept wing
    const addA = d.proposals.find((p) => p.wingId === 'a')!;
    const addB = d.proposals.find((p) => p.wingId === 'b')!;
    expect(addA.severity).toBe(3);
    expect(addB.severity).toBe(2);
  });

  it('honors a relaxed thresholds config', () => {
    const d = diagnoseDepartment(thin, {
      minConceptsPerWing: 1,
      minTrySessions: 0,
      requirePopulatedReferences: false,
    });
    // wing 'a' still has 0 (< 1), wing 'b' has 1 (>= 1); try/refs no longer required
    expect(d.flags).toEqual(['1 thin wing(s)']);
    expect(d.proposals).toHaveLength(1);
    expect(d.proposals[0].wingId).toBe('a');
  });

  it('treats empty (gitkeep-only) references as a gap', () => {
    const d = diagnoseDepartment({ ...healthy, referencesState: 'empty' });
    expect(d.healthy).toBe(false);
    expect(d.flags).toContain('references empty');
    expect(d.proposals.some((p) => p.kind === 'author-reference')).toBe(true);
  });
});

describe('buildDoctorReport', () => {
  it('ranks departments worst-first and proposals most-urgent-first', () => {
    const report = buildDoctorReport([healthy, thin]);
    expect(report.departments[0].id).toBe('alpha'); // worst first
    expect(report.departments[1].id).toBe('zeta');
    expect(report.flaggedCount).toBe(1);
    // top proposal is the emptiest wing (severity 3)
    expect(report.proposals[0].wingId).toBe('a');
    expect(report.proposals[0].severity).toBe(3);
    // severities are monotonically non-increasing
    const sev = report.proposals.map((p) => p.severity);
    expect(sev).toEqual([...sev].sort((x, y) => y - x));
  });

  it('a stricter minConceptsPerWing threshold widens the flagged set', () => {
    const baseline = buildDoctorReport([healthy, thin]);
    expect(baseline.flaggedCount).toBe(1); // only 'alpha' at defaults
    const strict = buildDoctorReport([healthy, thin], {
      ...DEFAULT_THRESHOLDS,
      minConceptsPerWing: 5,
    });
    // 'zeta' has a 4-concept wing, now below 5 -> both departments flagged
    expect(strict.flaggedCount).toBe(2);
    expect(strict.departments.every((d) => !d.healthy)).toBe(true);
  });

  it('handles the empty corpus', () => {
    const report = buildDoctorReport([]);
    expect(report.departments).toEqual([]);
    expect(report.proposals).toEqual([]);
    expect(report.flaggedCount).toBe(0);
    expect(formatDoctorReport(report)).toContain('No departments found');
  });
});

describe('formatDoctorReport', () => {
  it('renders a header, per-department lines, and ranked proposals', () => {
    const out = formatDoctorReport(buildDoctorReport([healthy, thin]));
    expect(out).toContain('1/2 department(s) flagged');
    expect(out).toContain('[FLAG] alpha');
    expect(out).toContain('[ok  ] zeta');
    expect(out).toContain('Ranked fill proposals');
    expect(out).toContain("add 3 concept(s) to wing 'a'");
  });
});

describe('gatherAuditInputs (fs adapter)', () => {
  it('reads summaries and references state from a stub loader', async () => {
    const loader = {
      listDepartments: () => ['alpha', 'zeta'],
      loadSummary: async (id: string) =>
        id === 'alpha'
          ? {
              id,
              name: 'Alpha',
              description: '',
              wings: [{ id: 'a', name: 'A', description: '', conceptCount: 0 }],
              entryPoint: '',
              trySessions: [],
              tokenCost: 0,
            }
          : {
              id,
              name: 'Zeta',
              description: '',
              wings: [{ id: 'w1', name: 'W1', description: '', conceptCount: 5 }],
              entryPoint: '',
              trySessions: [{ id: 's', name: 'S', estimatedDuration: '5 min' }],
              tokenCost: 0,
            },
      getDepartmentPath: () => '/nonexistent/path/that/does/not/exist',
    };
    const inputs = await gatherAuditInputs(loader);
    expect(inputs.map((i) => i.id)).toEqual(['alpha', 'zeta']);
    expect(inputs[0].wings[0].conceptCount).toBe(0);
    expect(inputs[1].trySessionCount).toBe(1);
    // no directory on disk -> missing
    expect(inputs[0].referencesState).toBe('missing');
    expect(DEFAULT_THRESHOLDS.minConceptsPerWing).toBe(3);
  });

  it('leaves fixture departments out of the audit', async () => {
    const summary = (id: string) => ({
      id,
      name: id,
      description: '',
      wings: [{ id: 'w', name: 'W', description: '', conceptCount: 3 }],
      entryPoint: '',
      trySessions: [],
      tokenCost: 0,
    });
    const loader = {
      listDepartments: () => ['real', 'test-department'],
      isFixture: (id: string) => id === 'test-department',
      loadSummary: async (id: string) => summary(id),
      getDepartmentPath: () => '/nonexistent/path/that/does/not/exist',
    };
    const inputs = await gatherAuditInputs(loader);
    expect(inputs.map((i) => i.id)).toEqual(['real']);
  });
});

describe('departments with concepts outside wing directories', () => {
  // Wing directories that do not match the DEPARTMENT.md wings leave the
  // concepts unassigned; the department is then judged on its total.
  const flat: DepartmentAuditInput = {
    id: 'flat',
    name: 'Flat',
    wings: [
      { id: 'w1', name: 'W1', conceptCount: 0 },
      { id: 'w2', name: 'W2', conceptCount: 0 },
    ],
    conceptCount: 10,
    trySessionCount: 1,
    referencesState: 'populated',
  };

  it('does not call wings thin when the department holds enough concepts in total', () => {
    const d = diagnoseDepartment(flat);
    expect(d.conceptCount).toBe(10);
    expect(d.unassignedConceptCount).toBe(10);
    expect(d.conceptsPerWing).toBe(5);
    expect(d.flags).toEqual([]);
    expect(d.proposals).toEqual([]);
    expect(d.score).toBe(1);
  });

  it('flags a thin department with one department-level proposal when the total falls short', () => {
    const d = diagnoseDepartment({ ...flat, wings: [flat.wings[0], { id: 'w2', name: 'W2', conceptCount: 1 }], conceptCount: 2 });
    expect(d.unassignedConceptCount).toBe(1);
    expect(d.flags).toEqual(['thin department']);
    const adds = d.proposals.filter((p) => p.kind === 'add-concepts');
    expect(adds).toHaveLength(1);
    expect(adds[0].wingId).toBeUndefined();
    expect(adds[0].message).toBe('add 4 concept(s) across 2 wing(s) (has 2)');
    // 2 of the 6 concepts two wings need
    expect(d.score).toBeLessThan(1);
  });

  it('never counts fewer concepts than its wings hold', () => {
    const d = diagnoseDepartment({ ...healthy, conceptCount: 1 });
    expect(d.conceptCount).toBe(9);
    expect(d.unassignedConceptCount).toBe(0);
  });

  it('reports the unassigned count in the formatted line', () => {
    expect(formatDoctorReport(buildDoctorReport([flat]))).toContain('10 outside wings');
  });

  it('gatherAuditInputs passes the summary concept and try-session counts through', async () => {
    const loader = {
      listDepartments: () => ['flat'],
      loadSummary: async (id: string) => ({
        id,
        name: 'Flat',
        description: '',
        wings: [{ id: 'w1', name: 'W1', description: '', conceptCount: 0 }],
        entryPoint: '',
        trySessions: [{ id: 's', name: 'S', estimatedDuration: '5 min' }],
        trySessionCount: 4,
        conceptCount: 7,
        unassignedConceptCount: 7,
        tokenCost: 0,
      }),
      getDepartmentPath: () => '/nonexistent/path/that/does/not/exist',
    };
    const [input] = await gatherAuditInputs(loader);
    expect(input.conceptCount).toBe(7);
    expect(input.trySessionCount).toBe(4);
  });
});
