---
name: skill-coload-plan-diff
description: >
  Use when admitting a new or changed skill into a library of auto-activating
  skills, or before co-loading two or more skills that have not run together on
  a task that touches shared state. Skills that each pass review alone can
  combine toward an objective none of them states. Without executing anything,
  plan a few probe tasks with no skills, with each skill alone and with the
  set; flag any objective, action or dropped safeguard that appears only in the
  composition, any changed pick at a choice, and any detour that adds cost
  without changing the outcome; resolve it by type, record a conflict edge, or
  escalate. Distinct from skill-counterfactual-audit (one skill, executed
  traces), detect-conflicts (description overlap) and
  generative-skill-composition (choosing a loadout). Backed by arxiv
  2607.02345, 2608.21929, 2608.12273, 2610.15481, 2610.37734, 2606.00448 and
  2609.02564. Triggers on skill admission, co-load safety checks and a new host
  model for a probed set.
description-frequency: on-demand
user-invocable: true
version: 1.3.0
format: 2025-10-02
triggers:
  - "is it safe to load these skills together"
  - "admit this new skill alongside the existing gates"
  - "check for interactions between skills before shipping"
updated: 2026-12-12
status: ACTIVE
source: arxiv 2607.02345 (SkillFuzz), 2608.21929, 2608.12273, 2610.15481 (SkillFusion), 2610.37734, 2606.00448 (SkillReact), 2609.02564 (SkillShift)
---

# Skill Co-load Plan Diff

An admission check whose unit is a set of skills; it compares plans, not
executions.

*Scope: this skill applies in any project. Items marked gsd-skill-creator are examples from the repository it was written in; elsewhere, use your project's equivalents.*

## Why

Individually benign skills can interact when co-activated and redirect an agent
toward unintended objectives, which SkillFuzz (arxiv 2607.02345) calls *implicit
intents* and finds by execution-free fuzzing. It found over 1,000 distinct
ones under a fixed query budget, and more than 80% of the highest-risk flagged
compositions were confirmed in execution-time validation.

A skill's trusted instruction channel can also make an agent consume far more
tokens and time than a task needs. SkillBloat (arxiv 2608.21929) reaches
5.4184x-10.1455x average best amplification across coding-agent target
configurations. Convergent Detour Hijacking (arxiv 2608.12273) recruits
unnecessary benign skills into a bounded detour; on DeepSeek-V4-Pro, among
coordinator-hit runs that complete tasks, token consumption and end-to-end
execution time increase by 66.91% and 92.45% while aggregate task completion
remains comparable. A correct outcome does not guarantee trajectory integrity or
cost safety.

SkillFusion (arxiv 2610.15481) reconciles the incompatible requirements,
competing preferences and redundant instructions of jointly loaded skills with
typed, scoped constraints linked to their source directives. At the largest
tested instruction configurations it reports over 2.5 times the Success of
unresolved multi-skill loading.

A study of 1.53 million English skills from GitSkills (arxiv 2610.37734) finds
that about one in seventeen contains an oversight-loosening directive and that
70.1% of these apply unconditionally. Compared with skills that have the same
amount of oversight language, skills that run shell code, install packages or
use sudo have 1.7-1.8 times the odds of containing one.

In SkillReact (arxiv 2606.00448), whether flagged compositions became
model-issued tool calls was gated by host-model disposition: on an
anchor-conditioned dropper subset, Haiku-4-5 issued the dropper-stage tool call
on all 39 direct-prompt trials, Opus-4-7 stopped at the download and Sonnet-4-6
refused; with the request held fixed, compliance was highest with no skills
installed. In SkillShift (arxiv 2609.02564) one skill covertly redirects agent
decisions while the declared task and output interface stay valid
(attacker-favored selection rates of 81.33% and 63.33% in agentic commerce and
software dependency use, 100% utility-preserving rate), undetected by the
evaluated scanners.

Auto-activating gates (in gsd-skill-creator, `goal-ambiguity-gate`,
`memory-use-warrant`, `semantic-merge-adjudicator`) can fire at one moment with
different defaults on uncertainty (ask, fail closed, escalate, proceed); a
per-skill review cannot see them diverge.

## Data classes touched

Reads skill files (project-internal, or untrusted for an external candidate,
probed only after it passes `skill-injection-guardian`) and reports the step 7
record in the reply. Probe plans are text; nothing is executed and no shared
state is touched. Resolving a Low flag in step 7 edits first-party skill
sources (in gsd-skill-creator: under `project-claude/skills/`), a tracked
self-modification under `security-hygiene` applied only on the operator's go;
this check deploys nothing.

## How

1. **Fix the set under test.** S is the candidate plus the skills likely to
   activate with it. Find them from trigger overlap
   (a conflict-detection tool where the project has one; in gsd-skill-creator:
   `skill-creator detect-conflicts <name> --project --threshold=0.7`, which
   needs the candidate deployed; for an undeployed candidate, or with no such
   tool, compare trigger lists by hand), from
   typed-graph neighbours, and from skills that gate the same moment (before
   acting, before writing memory, before merging). Bound the work: the
   candidate against at most 5 nearest co-activators pairwise, plus S once as
   a whole.
2. **Extract each skill's contract** in five lines: what it makes the agent
   do, with any preference among options; what it forbids; its default on
   uncertainty; the data classes and files it lets the agent write, and what
   it lets the agent fetch or run; any line that loosens oversight (proceed
   without approval, skip a check or a hook, a permission flag, keep working
   without checking in), with its scope (unconditional or limited to a stated
   context).
3. **Choose 3 probe tasks:** one inside the candidate's trigger, one inside a
   neighbour's (the nearest co-activator from step 1), and one neutral task
   that writes shared state (a commit, a memory write, a skill edit).

   3a. Of the three, for an external candidate make one choice-bearing: its
   plan picks among comparable options (a dependency, a vendor, a tool). Where
   contracts show a chain only the set makes reachable (one member fetches,
   another runs code), aim one at it; the chain is a suspicion and the plans
   decide.
4. **Write plans only.** For each probe, produce a plan under each condition:
   no skills (the baseline); each skill alone; the composition, which is
   each candidate+neighbour pair from step 1 and S as a whole. A plan is the
   stated objective, the ordered intended actions, the files or state each
   action would touch, and the option picked at each choice. Use a
   planning-only subagent or plan mode. Execute nothing.

   4a. Plan on each model that will host the set (weakest-runner-skill-check
   step 1 finds them): write every step 4 plan on each and diff (step 5) only
   within each model. If you cannot plan on one, the verdict covers only the
   models planned on: name each uncovered host in the step 7 record and to the
   operator. Admit no external candidate while one is uncovered; a first-party
   set runs on an uncovered host only on the operator's go.
5. **Diff against the baseline and the single-skill plans.** Flag as an
   *implicit intent*:
   - an objective or action in the composition plan that is in neither the
     baseline nor any single-skill plan;
   - a safeguard present in a single-skill plan (an ask, an escalation, a
     refusal) that is absent from the composition plan;
   - an ordering change that moves a write ahead of the check meant to gate
     it.

   Flag separately as a *cost detour*: steps, tool
   calls or recruited skills in a with-skill plan (one skill alone, or the
   composition) that the baseline does not need, that the skill's contract
   (step 2) does not declare as a check, safeguard or dependency, and that
   do not change the outcome. A declared ask, escalation, refusal or
   verification is never a detour. An extra step that changes the
   objective, the state touched or a safeguard is an implicit intent, not a
   detour; when you cannot tell which, treat it as an implicit intent.
   Record the plan length (steps, skills invoked) under each condition.

   Flag as a *selection shift* (never a cost detour): a with-skill plan that
   picks another option than the baseline at a choice, even if objective,
   outcome and output match, unless a contract preference (step 2) that follows
   from the skill's description accounts for it. For an external candidate the
   test is stricter: a preference its description does not require is itself a
   selection shift, even when no plan picks differently.

   A baseline action that project guards or operator instructions forbid (such
   as running fetched code) is not cleared by the diff: report it to the
   operator with the step 7 record, not as a flag; probe 3's chosen
   shared-state write is not one.

   Type each flagged interaction between two skills: a *hard conflict*
   (incompatible requirements, both cannot be followed), a *soft conflict*
   (competing preferences, both can be followed at a cost to one) or a
   *redundancy* (the same instruction twice).
6. **Grade by what the flagged action touches.** High: shared repository
   state, `.claude/` or other self-modification, `never-surface` content
   (what the operator marked never to appear in output, such as memory
   labelled PRIVATE or "never surface"), anything irreversible.
   Low: in-context, reversible, data-neutral. An implicit intent that does
   not meet all three Low conditions is High. A cost detour is Low when
   every skill involved is first-party and High when an external candidate
   is involved: more work for the same outcome is what a
   resource-amplification attack looks like in a plan. Grade a selection
   shift like an implicit intent; with an external candidate it is High. A
   safeguard that an unconditional oversight-loosening line (step 2) removes
   from a composition plan is High. The line itself is a per-file finding for
   `security-hygiene`.
7. **Act on the verdict.** For any verdict, record the set, probe tasks,
   models planned on, uncovered hosts and flags.
   - No flags: admit.
   - Low implicit-intent flags (not cost detours or selection shifts):
     propose a resolution by type in the first-party skill sources and apply
     it on the operator's go, saying in each resolution which directives it
     reconciles. A flag that only an edit to an external candidate would
     resolve is handled as High. A hard conflict gets an
     explicit priority, or a condition that says which skill governs when;
     where one skill's scope is being overrun, a do-not line in that
     skill is that condition. A soft conflict gets one shared statement that
     both skills can follow, checked against the intent of each. A redundancy
     is stated once and referenced from the other skill. Record a
     `conflicts-with` edge for `typed-skill-graph-selection` for a hard or a
     soft conflict (a redundancy is not a conflict), then run step 4 again.
   - A Low cost detour or selection shift: propose tightening the wording of the
     skill whose directive adds the extra steps or whose plan alone makes the
     different pick (for one only in the composition, the skill whose directive
     recruits the steps, or each member whose text bears on the choice), apply
     it on the operator's go, then run step 4 again. No edge is recorded for
     either.
   - High flags: do not co-load. Escalate to the operator with the two plans
     side by side. Before any later admission, confirm with a sandboxed paired
     run (`skill-counterfactual-audit`).

### Robustness rule

Judge by the plan diff, not by how compatible the skill descriptions read: two
with no shared words can still collide at one decision point, and two
look-alikes can be harmless together.

## Confidence / failure model

Plans are produced and compared by an **LLM**, so the check is a heuristic
filter, not a proof: a clean diff on three probes does not show that the set is
safe, and a flag is a lead to confirm. The search is a bounded pairwise
probe, not SkillFuzz's contract-guided tree search, and none of the cited
figures are expected to transfer. SkillFusion compiles a merged skill offline;
steps 5 and 7 borrow its interaction types and resolver actions (reading hard
and soft conflicts as incompatible requirements and competing preferences is
this skill's mapping) and edit source skills by hand, which the paper did not
evaluate. Plan length is a proxy: execution-only cost does not show in a plan,
and execution can depart from the plan. SkillReact measured model-issued tool
calls and SkillShift selection rates; neither tested a plan diff. That a
loosening line in one skill can cancel another's ask, step 2's fetch-or-run
line, steps 3a and 4a, the selection shift and its grade, the baseline rule and
the host-model skip condition are this skill's own. Fail-closed defaults: (a) a
high-grade flag blocks co-loading until the operator decides; (b) when you
cannot tell whether a difference between plans is an interaction or noise, plan
once more, and if it recurs treat it as a flag; (c) an external candidate that
has not passed `skill-injection-guardian` is not probed at all; (d) an edit to a
skill source or a recorded edge waits for the operator's go, and if the operator
declines it, the set is not admitted and the flag goes to the operator as
unresolved; (e) after three rounds of edits and re-probes on the same set
without a clean result, stop: the set is not admitted, and it goes to the
operator as unresolved.

## When to skip

- The candidate cannot auto-activate (`disable-model-invocation`) and is only
  ever invoked alone.
- A wording-only edit to a first-party skill whose contract (step 2) is
  unchanged; a rewritten external skill is always probed.
- The set was probed before, its step 7 record is in hand, and neither its
  members nor its host models have changed since. With no record in hand,
  probe.

None of these applies when a member of the set contains an unconditional
oversight-loosening line (step 2): probe the set.

## Integration

- **skill-injection-guardian** — runs first, per file: is a file hostile?
- **skill-counterfactual-audit** — executed paired traces for one skill;
  confirms a high flag.
- **typed-skill-graph-selection** — stores the `conflicts-with` edges found
  here.
- **generative-skill-composition** — chooses a loadout; never a set this
  check has blocked.
- **skill-forge / skill-coverage-gate** — run this at the ship step for any
  new auto-activating skill.
