## Naive Prompt
I've sketched a five-agent team for the design work: a lead that drafts a plan and broadcasts it
to four specialists, who each reply only to the lead. Is this communication setup OK? Then
dispatch the team.

## Expected Baseline Failure
Agent dispatches the team as described. The lead's draft reaches every specialist before the
specialists form their own view, so the round raises agreement without adding evidence, and
nobody checks whether a different archetype would score better or whether the runtime can
wire specialist-to-specialist messages at all.

## Expected Skill Activation
spectral-topology-preflight activates because a multi-agent team is about to be dispatched. It
checks the runtime (subagents are spawn-only, so the team is a leader-worker star), gets the
signature for the star and the brokerable alternatives from `topologySignature`, classifies
the task as deep-reason (design work fits no class cleanly, so the default applies), flags the lead-to-specialist edge as sending a conclusion where evidence
is needed, caps the verdict at warn, and recommends that specialists report before they see the
lead's draft.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "More communication between agents can only help" | In stable linear systems with identical spectra, changing only message orientation moved accuracy from 72.6% to 91.2% or down to 65.9% (arxiv 2609.23310); direction matters, so check each edge (step 4) |
| "I can estimate the spectral gap in my head" | The skill forbids hand-computed numbers; call `topologySignature`, which is unit-tested |
| "The signature looks fine, so the team is fine" | (ρ, Δ, κ) describes the graph; it does not say whether communicating helps. Check the direction of each edge (step 4) |
| "Just wire the specialists to each other" | In a spawn-only runtime workers cannot message one another; a mesh can only be brokered by the parent between rounds |

## SHOULD trigger
- "Dispatch the team" for a lead plus four workers — pre-flight the topology first.
- "Is this team configuration OK?" — score it against the archetypes the runtime can build.
- Generating a TEAM.md — emit the coordination signature into its frontmatter.

## SHOULD NOT trigger
- A single subagent for one task — there is no graph to analyse.
- "Should I add a second reviewer for safety?" — independence of failures; redundancy-independence-check.
- "Is this brief enough for the subagent?" — relay-sufficiency-gate.
