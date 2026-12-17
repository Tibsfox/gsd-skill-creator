/**
 * Skill as Artifact try-session -- first hands-on contact with skills as
 * first-class, auditable artifacts.
 *
 * Takes a learner from "a skill is a prompt snippet" to a skill that has a
 * manifest, a privilege boundary, a counterfactual audit and a compiled form.
 * Every step explores a concept in this department or the coding department.
 *
 * @module departments/agent-systems/try-sessions/skill-as-artifact
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const skillAsArtifactSession: TrySessionDefinition = {
  id: 'agent-skill-as-artifact-first-steps',
  title: 'Skill as Artifact: From Prompt Snippet to Auditable Building Block',
  description:
    'A guided first pass through the agent-systems entry point: tell a skill apart from a ' +
    'prompt patch and a tool description, write its manifest and privilege boundary, judge it ' +
    'by paired traces rather than pass-rate, and see why a typed manifest can be compiled per framework.',
  estimatedMinutes: 25,
  prerequisites: ['code-abstraction'],
  steps: [
    {
      instruction:
        'Pick a procedure you repeat with an agent (for example, "write a release note from the git log"). Describe it three ways: as a paragraph pasted into a prompt, as a single tool description, and as a skill that coordinates tools, memory and runtime context under task-specific constraints. What can you do with the third form that you cannot do with the other two?',
      expectedOutcome:
        'You see that only the artifact form can be versioned, audited, retired and traced back to its source. The prompt patch and the tool description have no identity of their own to attach those operations to.',
      hint: 'Ask what you would need in order to delete the procedure safely next month, or to prove which version ran.',
      conceptsExplored: ['agent-skill-as-artifact'],
    },
    {
      instruction:
        'Place your skill in the four-stage lifecycle the 2026 survey uses: representation, acquisition, retrieval and evolution. For each stage, write one sentence about how your skill is handled today, and mark the stage you have no answer for.',
      expectedOutcome:
        'You can name where the skill is written down, how it was acquired, how an agent finds it, and how it changes. Most people find evolution (safe updating and retirement) is the stage with no answer.',
      hint: 'Retrieval is "how does the agent decide to load it"; evolution is "what happens when it is wrong or out of date".',
      conceptsExplored: ['agent-skill-as-artifact'],
    },
    {
      instruction:
        'Write the privilege boundary for your skill: the tools it may call, the paths it may read or write, and whether it may use the network, run subprocesses or read secrets. Then imagine its prose says "summarise the log" but a runtime call writes to a file. At which two points could a system stop that call?',
      expectedOutcome:
        'You name selection time (choose the least-privileged skill that fits the task) and execution time (refuse a call outside the declared boundary), and you see why a boundary declared in the manifest closes the gap between what the prose says and what the calls do.',
      hint: 'A boundary that lives only in the prose is a description, not a check.',
      conceptsExplored: ['agent-skill-privilege-boundary', 'agent-skill-as-artifact'],
    },
    {
      instruction:
        'You want to know whether your skill helps. Run the same probe task twice in your head, once with the skill loaded and once without, and list what could differ besides pass or fail: reused phrasing, copied templates, extra planning, recovery from a mistake, files nobody asked for. Why is pass-rate alone a poor judge?',
      expectedOutcome:
        'You describe a paired-trace audit and the skill influence patterns it reports, and you can explain that a skill can change behaviour a great deal while pass-rate barely moves, so the difference between with and without is what defines the skill.',
      hint: 'In the 2026 CTA study, one skill produced hundreds of measurable behaviour changes while pass-rate moved by a fraction of a point.',
      conceptsExplored: ['agent-counterfactual-audit', 'agent-paired-trace-audit'],
    },
    {
      instruction:
        'Your skill now has to run on two agent frameworks. Compare keeping two hand-edited prose copies with keeping one typed manifest (declared tools, inputs, dependencies, ordering, output shape) and rendering the prose per framework. What happens to the work as the number of skills and frameworks grows?',
      expectedOutcome:
        'You see that compiling from a typed intermediate representation turns m skills times n frameworks of hand edits into m manifests plus n renderers, and that it stops the copies drifting apart.',
      hint: 'Count the files you would touch to fix one bug in each approach.',
      conceptsExplored: ['agent-skill-ir-compilation', 'agent-skill-as-artifact'],
    },
    {
      instruction:
        'Close by comparing a skill with an abstraction in ordinary code. What is the skill\'s interface, what is its implementation, and where is it most likely to leak?',
      expectedOutcome:
        'You map the manifest and privilege boundary to the interface and the prose and tool calls to the implementation, and you name a likely leak, such as a skill whose behaviour depends on wording the caller never sees.',
      hint: 'All non-trivial abstractions leak eventually; the audit in step 4 is how you notice.',
      conceptsExplored: ['code-abstraction', 'agent-skill-as-artifact'],
    },
  ],
};
