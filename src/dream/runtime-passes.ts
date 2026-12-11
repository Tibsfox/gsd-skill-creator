/**
 * Dream phase 'runtime-passes': what the runtime memory's own dream pass did
 * since the last dream.
 *
 * The runtime memory (src/memory, ReadWriteReflect) runs an advisory dream
 * pass on reflection and appends one audit line per fired pass
 * (src/memory/dream-pass-log.ts). Those lines hold counts and reason names
 * only: no entry id, no content, no rule text. This phase adds the counts up
 * over the window and raises a finding when a pass refused its whole plan or
 * refused a merge because a fact would have been lost.
 *
 * Pure: no file access here (runtime-passes-file.ts reads the log). Finding
 * text is built from fixed wording and numbers; a pass label or a name read
 * from the log is never copied into it, and memoryIds is always empty, so
 * nothing in this phase can name a memory.
 *
 * @module dream/runtime-passes
 * @see arXiv 2609.33013
 */

import type { DreamPassLogRecord } from '../memory/dream-pass-log.js';
import type { DreamFinding, DreamPhase } from './types.js';

/** Fact kinds reported under facts.missingByKind, in display order. Looked up by name, never echoed from the log. */
const FACT_KINDS = ['number', 'version', 'date', 'path', 'sha', 'identifier', 'negation', 'unique', 'unsupported', 'error', 'other'] as const;

const sum = (xs: readonly number[]): number => xs.reduce((s, n) => s + n, 0);
const plural = (n: number, one: string, many: string): string => n + ' ' + (n === 1 ? one : many);

/** UTC minute of an epoch ms, or '' when it is not a time a Date can hold (records may come from any caller). */
function minuteOf(ms: number): string {
  return Number.isFinite(ms) && Math.abs(ms) <= 8.64e15 ? new Date(ms).toISOString().slice(0, 16) + 'Z' : '';
}

/** Merges one pass refused for fact presence: the reason count, or the fact report when the reason map lacks it. */
function factRefusals(p: DreamPassLogRecord): number {
  return Math.max(p.refusalReasons['fact-presence'] ?? 0, p.facts.refused);
}

/**
 * Build the phase from parsed log records. Considers the passes that ran
 * after the last dream (every pass when `full`). An empty window gives a
 * phase with zeroed stats and no findings.
 */
export function phaseRuntimePasses(
  passes: readonly DreamPassLogRecord[],
  opts: { lastDreamTs: number; full: boolean },
): DreamPhase {
  const window = passes.filter((p) => opts.full || p.now > opts.lastDreamTs);
  const fired = window.filter((p) => p.fired);
  const committed = fired.filter((p) => p.committed);
  const refusedPlans = fired.filter((p) => !p.committed);
  const merges = sum(window.map((p) => p.counts.merged));
  const rules = sum(window.map((p) => p.counts.rules));
  const routineDrops = sum(window.map((p) => p.counts.droppedRoutine));
  const refusedMerges = sum(window.map((p) => p.counts.refusedMerges));
  const factRefused = sum(window.map(factRefusals));
  const routineKept = sum(window.map((p) => p.facts.routineKept));
  const distortionMax = window.reduce((m, p) => Math.max(m, p.probe.distortion), 0);
  const span = opts.full ? 'in the whole log' : 'since the last dream';

  const findings: DreamFinding[] = [];

  if (refusedPlans.length > 0) {
    const lost = sum(refusedPlans.map((p) => p.probe.lost));
    const probes = sum(refusedPlans.map((p) => p.probe.probes));
    const latest = minuteOf(refusedPlans.reduce((m, p) => Math.max(m, p.now), 0));
    findings.push({
      id: 'runtime-' + findings.length, severity: 'attention',
      title: 'Runtime dream pass refused its plan',
      detail: refusedPlans.length + ' of ' + plural(fired.length, 'fired runtime pass', 'fired runtime passes') + ' ' + span +
        ' did not commit: ' + lost + ' of ' + plural(probes, 'probe answer', 'probe answers') + ' would have been lost' +
        ' (highest distortion ' + distortionMax.toFixed(3) + ').' + (latest ? ' The latest ran at ' + latest + '.' : '') +
        ' A refused pass changes nothing.',
      memoryIds: [], evidence: [],
      action: 'Nothing was applied. Before the next runtime consolidation, find out which merge or drop loses a probe answer; the same plan will be refused again.',
    });
  }

  if (factRefused > 0) {
    const inPasses = window.filter((p) => factRefusals(p) > 0).length;
    const checked = sum(window.map((p) => p.facts.checked));
    const kinds = FACT_KINDS
      .map((k) => ({ k, n: sum(window.map((p) => p.facts.missingByKind[k] ?? 0)) }))
      .filter((x) => x.n > 0)
      .map((x) => x.k + ' ' + x.n);
    findings.push({
      id: 'runtime-' + findings.length, severity: 'review',
      title: plural(factRefused, 'runtime merge', 'runtime merges') + ' refused for fact presence',
      detail: 'In ' + plural(inPasses, 'pass', 'passes') + ' ' + span + ', a merged candidate lacked a fact one of its sources held, or stated a value no source held (' +
        checked + ' merges checked).' + (kinds.length ? ' Missing by kind: ' + kinds.join(', ') + '.' : ''),
      memoryIds: [], evidence: [],
      action: 'Read the runtime ledger before trusting later merges: a refusal here means a summary dropped or changed a fact, and the sources were left separate.',
    });
  }

  if (findings.length === 0 && window.length > 0) {
    findings.push({
      id: 'runtime-' + findings.length, severity: 'info',
      title: plural(window.length, 'runtime dream pass', 'runtime dream passes') + ' ' + span,
      detail: fired.length + ' fired and ' + committed.length + ' committed: ' + merges + ' entries merged into ' + plural(rules, 'rule', 'rules') + ', ' +
        routineDrops + ' routine entries dropped, ' + plural(refusedMerges, 'merge', 'merges') + ' refused, ' +
        routineKept + ' routine entries kept for their facts.',
      memoryIds: [], evidence: [],
      action: 'Nothing to do.',
    });
  }

  return {
    id: 'runtime-passes', title: 'Runtime dream passes', stage: 'NREM',
    summary: 'Reads the audit log of the runtime memory\'s own dream pass (counts and reasons, no ids or text) and reports plans it refused and merges it refused for a missing fact.',
    papers: [
      { arxiv: '2609.33013', use: 'governance record per consolidation decision; the runtime pass now persists counts and reasons' },
    ],
    findings,
    stats: {
      passes: window.length,
      fired: fired.length,
      committed: committed.length,
      merges,
      rules,
      'refused merges': refusedMerges,
      'fact refusals': factRefused,
      'routine kept for facts': routineKept,
      'probe distortion max': distortionMax.toFixed(3),
    },
  };
}
