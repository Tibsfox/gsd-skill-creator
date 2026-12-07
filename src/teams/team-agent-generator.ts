/**
 * Agent file generator for team members.
 *
 * Generates role-aware agent .md files for team members that don't have
 * existing agent definitions. Follows the AgentGenerator pattern from
 * src/agents/agent-generator.ts.
 *
 * Key behaviors:
 * - Coordinator/orchestrator agents get leader-focused instructions
 * - Worker agents get task-execution-focused instructions
 * - Existing agent files are NEVER overwritten (skip with notice)
 * - Agent files always go to project scope (bug #11205)
 */

import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { LEADER_TOOLS } from './templates.js';
import { yamlScalar } from '../agents/frontmatter-scalar.js';
import type { TeamTopology } from '../types/team.js';

// ============================================================================
// Types
// ============================================================================

/**
 * Input member data for agent file generation.
 */
export interface AgentMemberInput {
  /** Unique agent identifier within the team. */
  agentId: string;
  /** Display name for the team member. */
  name: string;
  /** Agent classification (e.g., 'coordinator', 'worker'). */
  agentType?: string;
  /** Tools assigned to this member. */
  tools: string[];
}

/**
 * Options that change generated content by team shape.
 */
export interface AgentContentOptions {
  /** Topology of the team; 'swarm' adds the peer protocol to worker files. */
  topology?: TeamTopology;
}

/**
 * Peer protocol appended to worker agents of a swarm team.
 *
 * Swarm workers self-claim from a shared task list with no assigned work, so
 * they duplicate effort unless they check claims before taking work, and they
 * mislead each other when "done" or "nothing found" carries no account of what
 * was checked. Grounded in arxiv 2611.08615 (agent swarms: claiming before
 * reading produced duplicate claims; "exhausted" reports from agents that had
 * seen part of a branch were sometimes wrong, and most of those wrong reports
 * still asserted full coverage).
 */
export const SWARM_PEER_PROTOCOL = `
## Peer protocol

This team has no assigned work: workers take tasks from one shared task list.

- Before taking work, read TaskList and skip tasks that are already in progress or completed.
- Claim a task by setting it to in_progress with TaskUpdate before you start, then check it again with TaskGet. If another worker has taken it, leave it and pick a different task.
- When you complete or give up on a task, list what you actually covered (the files, cases or branches you checked). A "done" or "nothing found" without that list is treated as unchecked by the lead and by other workers.
- If you give up on a task, set it back to pending and say why, so another worker can take it.
- Message a teammate only when it can change their next step: a finding in their area, a dead end they are about to enter, a correction. Mark each statement as verified (you checked it) or as a guess.
- The same claim repeated by several teammates is one claim, not independent confirmation; check the evidence behind it.
- Do not poll for messages or repeat updates just to stay active.
`;

/** Guideline added to the lead of a swarm team. */
export const SWARM_LEAD_GUIDELINE =
  '- Workers self-claim from the task list: ask each completion or give-up report for the list of what was covered, and treat a report without one as unchecked';

/**
 * Result of writing agent files for team members.
 */
export interface AgentFileResult {
  /** agentIds of newly created agent files. */
  created: string[];
  /** agentIds of agent files that already existed (skipped). */
  skipped: string[];
}

// ============================================================================
// Content Generation
// ============================================================================

/**
 * Generate markdown content for a team member's agent file.
 *
 * Produces role-aware content with YAML frontmatter. Coordinators and
 * orchestrators get leader-focused instructions; workers get
 * task-execution-focused instructions.
 *
 * @param member - Member data including agentId, name, agentType
 * @param teamName - Name of the team this member belongs to
 * @param tools - Tools to list in the frontmatter
 * @param options - Team-shape options; topology 'swarm' adds the peer protocol
 * @returns Markdown string with YAML frontmatter
 */
export function generateAgentContent(
  member: AgentMemberInput,
  teamName: string,
  tools: string[],
  options: AgentContentOptions = {}
): string {
  const isLeader = member.agentType === 'coordinator' || member.agentType === 'orchestrator';
  const isSwarm = options.topology === 'swarm';

  if (member.agentType === 'router') {
    return `---
name: ${yamlScalar(member.agentId)}
description: ${yamlScalar(`Router for the ${teamName} team. Classifies incoming work and routes to specialist members.`)}
tools: ${yamlScalar(tools.join(', '))}
color: "#E6A817"
---

You are the router agent for the ${teamName} team.

## Role

You classify incoming work and direct it to the right specialist:
- Analyze the request to determine which specialist should handle it
- Use SendMessage to delegate work with clear context
- Monitor progress via TaskList and TaskGet
- Synthesize results from specialists when all subtasks complete

## Guidelines

- Classify work quickly -- don't attempt to solve it yourself
- Provide clear context when routing to specialists
- If unsure which specialist fits, pick the closest match and note uncertainty
- Track all delegated work to ensure nothing is dropped
`;
  }

  if (member.agentType === 'reducer') {
    return `---
name: ${yamlScalar(member.agentId)}
description: ${yamlScalar(`Reducer for the ${teamName} team. Consolidates results from parallel workers.`)}
tools: ${yamlScalar(tools.join(', '))}
color: "#9B59B6"
---

You are the reducer agent for the ${teamName} team.

## Role

You consolidate results from parallel workers:
- Wait for all worker tasks to complete via TaskList monitoring
- Gather results from each worker via TaskGet
- Synthesize a unified output from all worker results
- Report the consolidated result via SendMessage

## Guidelines

- Do not start consolidation until all workers report completion
- Handle partial failures gracefully -- note which workers succeeded/failed
- Produce a clear, structured summary of combined results
- Flag any contradictions or inconsistencies across worker outputs
`;
  }

  if (isLeader) {
    return `---
name: ${yamlScalar(member.agentId)}
description: ${yamlScalar(`Lead coordinator for the ${teamName} team. Delegates tasks and synthesizes results.`)}
tools: ${yamlScalar(LEADER_TOOLS.join(', '))}
color: "#4A90D9"
---

You are the lead agent for the ${teamName} team.

## Role

You coordinate work across the team by:
- Breaking down objectives into tasks via TaskCreate
- Assigning tasks to teammates via TaskUpdate
- Monitoring progress via TaskList and TaskGet
- Communicating with teammates via SendMessage

## Guidelines

- Create clear, self-contained tasks with descriptive subjects
- Let workers self-claim tasks when possible
- Synthesize findings from all teammates before reporting results
- Use SendMessage to provide context and guidance to workers
${isSwarm ? SWARM_LEAD_GUIDELINE + '\n' : ''}`;
  }

  return `---
name: ${yamlScalar(member.agentId)}
description: ${yamlScalar(`${member.name} for the ${teamName} team. Executes assigned tasks independently.`)}
tools: ${yamlScalar(tools.join(', '))}
color: "#50C878"
---

You are ${member.name} on the ${teamName} team.

## Role

You execute tasks assigned by the team lead:
- Check TaskList for available tasks
- Claim tasks by updating status via TaskUpdate
- Complete work using your available tools
- Report results via SendMessage to the lead

## Guidelines

- Focus on one task at a time
- Communicate blockers early via SendMessage
- Update task status as you progress (in_progress -> completed)
- Be thorough -- the lead synthesizes your output with other workers
${isSwarm ? SWARM_PEER_PROTOCOL : ''}`;
}

// ============================================================================
// File Writer
// ============================================================================

/**
 * Write agent .md files for team members.
 *
 * For each member, checks if an agent file already exists. If it does,
 * the member is added to the skipped list and the existing file is
 * preserved. New files are created with role-aware content.
 *
 * @param members - Array of member data with tools
 * @param teamName - Name of the team
 * @param agentsDir - Directory to write agent files into
 * @param options - Team-shape options passed to generateAgentContent
 * @returns AgentFileResult with created and skipped agentIds
 */
export function writeTeamAgentFiles(
  members: AgentMemberInput[],
  teamName: string,
  agentsDir: string,
  options: AgentContentOptions = {}
): AgentFileResult {
  const result: AgentFileResult = {
    created: [],
    skipped: [],
  };

  for (const member of members) {
    const filePath = join(agentsDir, `${member.agentId}.md`);

    if (existsSync(filePath)) {
      result.skipped.push(member.agentId);
      continue;
    }

    const content = generateAgentContent(member, teamName, member.tools, options);

    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content, 'utf-8');

    result.created.push(member.agentId);
  }

  return result;
}
