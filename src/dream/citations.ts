/**
 * The arXiv papers the dream session draws on, with titles as recorded in
 * the memory-systems campaign picks (.planning/arxiv-funnel/2026-memory). Most
 * are summarized in docs/research/memory-systems-2025-2026; the rest in the
 * repo file their chapter names.
 *
 * @module dream/citations
 */

export interface DreamPaper {
  arxiv: string;
  title: string;
  area: string;
  /**
   * Where the repo summarizes it: a bare file name is a chapter of
   * docs/research/memory-systems-2025-2026; a path is relative to the repo root.
   */
  chapter: string;
}

export const DREAM_PAPERS: readonly DreamPaper[] = Object.freeze([
  { arxiv: '2608.01679', title: 'AuthMem-Bench: authority collapse when memory is consolidated (as cited by the memory-authority-label skill)', area: 'eval-security', chapter: 'project-claude/skills/memory-authority-label/SKILL.md' },
  { arxiv: '2610.20927', title: 'Source-judged compaction of agent context (as cited by the memory-authority-label skill)', area: 'working-memory', chapter: 'project-claude/skills/memory-authority-label/SKILL.md' },
  { arxiv: '2605.28009', title: 'MemGuard: Preventing Memory Contamination in Long-Term Memory-Augmented Large Language Models', area: 'long-term-memory', chapter: '03-long-term-memory.md' },
  { arxiv: '2605.20616', title: 'Auto-Dreamer: Learning Offline Memory Consolidation for Language Agents', area: 'dreaming', chapter: '05-dreaming.md' },
  { arxiv: '2607.16256', title: 'Discovery by Dreaming: Cross-Domain Recombination in Artificial Memory', area: 'dreaming', chapter: '05-dreaming.md' },
  { arxiv: '2611.02216', title: 'Do agents need to sleep?', area: 'dreaming', chapter: '05-dreaming.md' },
  { arxiv: '2611.21648', title: 'Can an LLM dream? Testing the overfitted brain hypothesis on an agent with text memory', area: 'dreaming', chapter: '05-dreaming.md' },
  { arxiv: '2606.24428', title: 'Beyond Self-Reflection: An Execute-Distill-Verify Framework for Agentic Experience Learning', area: 'dreaming', chapter: '05-dreaming.md' },
  { arxiv: '2610.25561', title: 'Let Them Sleep: Recursive Self-Pruning Memory for Long-Horizon LLM Agents', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
  { arxiv: '2508.03341', title: 'What Deserves Memory: Adaptive Memory Distillation for LLM Agents', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
  { arxiv: '2611.07631', title: 'MEMOIR: A Training-Free Memory Lifecycle for Long-Horizon LLM Agents', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
  { arxiv: '2603.18718', title: 'MemMA: Coordinating the Memory Cycle through Multi-Agent Reasoning and In-Situ Self-Evolution', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
  { arxiv: '2610.24453', title: 'Hippo: Training-Free Agent Self-Evolution via Hippocampal Replay', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
  { arxiv: '2609.05510', title: 'Memory as Infrastructure: Reliability Engineering for Persistent Agent Memory in Months-Long LLM-Assisted Development', area: 'agent-memory', chapter: '01-agent-memory.md' },
  { arxiv: '2607.26637', title: 'Filesystem-Based Memory for LLM Agents: Organization, Evolution, and Sustainability', area: 'agent-memory', chapter: '01-agent-memory.md' },
  { arxiv: '2608.05784', title: 'Activity Frames: Deterministic Screen-Activity Compilation for Agent Memory and Replay', area: 'agent-memory', chapter: '01-agent-memory.md' },
  { arxiv: '2611.14326', title: 'When Should Agents Remember? Falsification-Gated Self-Evolution for LLM Agents', area: 'agent-memory', chapter: '01-agent-memory.md' },
  { arxiv: '2610.17763', title: 'Memory Echo in Single-Agent Long-Term Memory: Lifecycle Evaluation and Provenance-Guided Mitigation', area: 'long-term-memory', chapter: '03-long-term-memory.md' },
  { arxiv: '2605.06527', title: 'STALE: Can LLM Agents Know When Their Memories Are No Longer Valid?', area: 'long-term-memory', chapter: '03-long-term-memory.md' },
  { arxiv: '2608.31057', title: 'Measure Before You Manage: Evaluating Agent Working Memory in Coding Agents', area: 'working-memory', chapter: '02-working-memory.md' },
  { arxiv: '2612.03740', title: 'DUNE: Keeping Derived Memories Consistent with Changing Facts', area: 'long-term-memory', chapter: '03-long-term-memory.md' },
  { arxiv: '2611.02912', title: 'A State Change Is Local, Its Consequences Are Not: Dependency-Aware State Revision for Long-Term Agent Memory', area: 'long-term-memory', chapter: '03-long-term-memory.md' },
  { arxiv: '2608.04746', title: 'Caching for the Future: Scrub Jay Episodic Memory Principles for Agent Memory Systems', area: 'forgetting', chapter: '06-forgetting.md' },
  // Read for the 2026-12-10 dreaming addendum (docs/research/dreaming-2026-12).
  { arxiv: '2608.11775', title: 'The Sleeping Agent: What Gist-Based Context Compression Loses and Why', area: 'dreaming', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2608.20664', title: 'DreamBench-SWE: A Multi-Session Memory-Hygiene Benchmark for Software Agents', area: 'dreaming', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2611.39784', title: 'Sleep-Time Training: From Deployment Experience to Persistent Agent Improvement', area: 'dreaming', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2604.12034', title: 'Memory as Metabolism: A Design for Companion Knowledge Systems', area: 'forgetting', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2609.32049', title: 'EngramRAG: Dynamic Usage-Weighted Topology and Synaptic Consolidation for Multi-Hop Agentic Memory', area: 'forgetting', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2611.24165', title: 'MemoSync: Co-Managing Developer-Agent Metamemory Across Contexts', area: 'agent-memory', chapter: 'docs/research/dreaming-2026-12/README.md' },
  { arxiv: '2609.33013', title: 'The Epistemics of Agent Memory: Measuring, and Governing, the Consolidation Decision in Long-Horizon LLM Agents', area: 'consolidation-replay', chapter: '04-consolidation-replay.md' },
]);

/** Look up a paper by arXiv id. */
export function paperById(arxiv: string): DreamPaper | undefined {
  return DREAM_PAPERS.find((p) => p.arxiv === arxiv);
}
