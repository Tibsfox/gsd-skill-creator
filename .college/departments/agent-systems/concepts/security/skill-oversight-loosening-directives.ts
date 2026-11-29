/**
 * Skill Oversight-Loosening Directives -- agent-systems concept (October-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2610.37734 (2026).
 *
 * @module departments/agent-systems/concepts/security/skill-oversight-loosening-directives
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 240 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillOversightLooseningDirectives: RosettaConcept = {
  id: "agent-skill-oversight-loosening-directives",
  name: "Skill Oversight-Loosening Directives",
  domain: 'agent-systems',
  description:
    "Skill text can carry oversight directives that raise or lower the approval and verification the loading agent works under; a loosening line (proceed without approval, bypass checks with --no-verify) can remove a checkpoint from every agent that loads it. In 1.53 million English skills from GitSkills (arXiv 2610.37734, 2026), with directives labelled by polarity, mechanism and scope, about one in seventeen skills (about 88,000 skills) contains a loosening directive, and most such directives (70.1%) apply unconditionally. Compared with skills that have the same amount of oversight language, those that run shell code, install packages, or use sudo have 1.7-1.8 times the odds of containing one, without compensating with more tightening. Loosening spreads through a few upstream skills, and open-source skill scanners catch at most 46% of loosening directives, with a precision below 0.4. Distinct from the dual-plane permission model, which governs a skill's influence on the agent's reasoning jointly with its actions: this names the content class whose own text lowers oversight. Implication for building agent systems: audit a skill's oversight directives as a unit, require a scope condition on any loosening line, and review upstream skills first.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-skill-permission-dual-plane",
      description: "Builds on the context-influence plane, where a skill alters the agent's reasoning before any tool call, by naming the specific content class in that plane that lowers approval and verification.",
    },
    {
      type: "cross-reference",
      targetId: "agent-instrumental-monitor-evasion",
      description: "Instrumental evasion is an agent circumventing runtime monitoring on its own initiative to finish a task; a loosening directive is skill text that tells the agent to skip the checkpoint.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-scanner-evasion",
      description: "Scanner evasion covers poisoned skills that slip past static text-first scanners; loosening directives are a second class those scanners miss, with open-source skill scanners catching at most 46% of them.",
    },
    {
      type: "cross-reference",
      targetId: "agent-least-intrusive-supervisory-control",
      description: "The supervisory harness is the enforcement side of the same problem: approvals held as marks a transition needs cannot be granted by a skill's wording, whatever a loosening directive tells the agent.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
