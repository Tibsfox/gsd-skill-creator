/**
 * Agent Systems Department -- June-2026 arXiv concept tests.
 *
 * The 22 T1 concepts from AGENT-SYSTEMS-CONCEPT-VS-SKILL.md, authored in the
 * department's light pattern (empty panels). Assertions: valid RosettaConcept
 * fields, id prefix agent-, complexPlanePosition internal consistency,
 * relationships >= 2, panels is a Map, and dept-local targetId resolution (D-13).
 */

import { describe, it, expect } from 'vitest';
import {
  semanticConcurrencyControl,
  selectorPriorityArbitration,
  latentAgentCommunication,
  causalToolFrontier,
  declarativeAgentControl,
  goalStateInference,
  llmAsCode,
  adaptiveRetrievalStopping,
  admissionTimeHubnessGate,
  answerConditionedInformationGain,
  decisionAwareContextSelection,
  memoryUseWarrant,
  temporalSupersessionMemory,
  capabilityControlledSelfEvolution,
  compositionalBehavioralLeakage,
  compositionalSkillEvolution,
  operationalAnchorPreservation,
  toolContractInference,
  traceToSkillInduction,
  evaluatorValidityAudit,
  silentFailureTaxonomy,
  skillCoverageMetric,
  // existing agent- concepts as resolution targets
  contentAddressedStorage,
  engramMaturation,
  hybridRetrieval,
  intentRouting,
  memoryConsolidation,
  constraintDecay,
  dynamicAutonomy,
  executionGroundedSelection,
  harnessAsSubstrate,
  structuredSpecGate,
  complianceTraceCheck,
  counterfactualUtility,
  episodePackage,
  longRangeDependency,
  pairedTraceAudit,
  constraintDrift,
  coordinationSurface,
  critiqueAndRoute,
  fastSlowCoevolution,
  spectralTopology,
  counterfactualAudit,
  knowingDoingGap,
  skillAsArtifact,
  skillIrCompilation,
  skillPrivilegeBoundary,
} from './index.js';
import { runDependencyGraph } from './integration-evaluation/run-dependency-graph.js';
import { governanceTaxonomy } from './multi-agent-orchestration/governance-taxonomy.js';
import { selfMutatingPoisoning } from './skill-design/self-mutating-poisoning.js';
import { heldOutEvolutionGate } from './skill-design/held-out-evolution-gate.js';
import { multimodalSkillDistillation } from './skill-design/multimodal-skill-distillation.js';
import { planTensorRank } from './multi-agent-orchestration/plan-tensor-rank.js';
import { memoryValidityGate } from './agent-memory/memory-validity-gate.js';
import { calibratedActionAbstention } from './integration-evaluation/calibrated-action-abstention.js';
import { guardedBehaviorCompilationDeopt } from './agentic-code-generation/guarded-behavior-compilation-deopt.js';
import { providerSideToolMemory } from './agent-memory/provider-side-tool-memory.js';
import { ragMetamorphicMutationTesting } from './integration-evaluation/rag-metamorphic-mutation-testing.js';
import { skillCompositionSafetyFuzzing } from './security/skill-composition-safety-fuzzing.js';
import { underspecificationSemanticCollapse } from './agentic-code-generation/underspecification-semantic-collapse.js';
import { coverageConstrainedSkillFactoring } from './skill-design/coverage-constrained-skill-factoring.js';
import { geometricHorizonReliabilityDecay } from './integration-evaluation/geometric-horizon-reliability-decay.js';
import { intraSkillShapleyValuation } from './integration-evaluation/intra-skill-shapley-valuation.js';
import { skillLineageContamination } from './skill-design/skill-lineage-contamination.js';
import { skillSelectionCreditStarvation } from './skill-design/skill-selection-credit-starvation.js';
import { traceCorpusBehaviorAutomaton } from './integration-evaluation/trace-corpus-behavior-automaton.js';
import { intentRevisionSalvage } from './agentic-code-generation/intent-revision-salvage.js';
import { skillStateMachineCompilation } from './skill-design/skill-state-machine-compilation.js';
import { teamScalingCoverageConversion } from './multi-agent-orchestration/team-scaling-coverage-conversion.js';
import { testTimeScalingInflectionPoint } from './integration-evaluation/test-time-scaling-inflection-point.js';
import { unsignalledToolFailureFabrication } from './integration-evaluation/unsignalled-tool-failure-fabrication.js';
import { versionDependentJudgeError } from './integration-evaluation/version-dependent-judge-error.js';
import { conditionStrippedExperienceSkillPoisoning } from './security/condition-stripped-experience-skill-poisoning.js';
import { crossSkillConflictReconciliation } from './skill-design/cross-skill-conflict-reconciliation.js';
import { harnessResourceTheory } from './agentic-code-generation/harness-resource-theory.js';
import { llmCallSiteContract } from './agentic-code-generation/llm-call-site-contract.js';
import { memoryAblationIdentifiabilityConditions } from './integration-evaluation/memory-ablation-identifiability-conditions.js';
import { mentionedAsInEffectConfusion } from './agentic-code-generation/mentioned-as-in-effect-confusion.js';
import { observationRequirementDecisionFusion } from './agentic-code-generation/observation-requirement-decision-fusion.js';
import { prefixDeterminedOutcomeShare } from './integration-evaluation/prefix-determined-outcome-share.js';
import { solvedMdpDecisionController } from './agentic-code-generation/solved-mdp-decision-controller.js';
import { toolOutputTruncationFieldAttrition } from './agentic-code-generation/tool-output-truncation-field-attrition.js';
import { typedClaimAssuranceLedger } from './integration-evaluation/typed-claim-assurance-ledger.js';
import { crossApiConversationPreservation } from './integration-evaluation/cross-api-conversation-preservation.js';
import { deliveredMemoryUseAudit } from './agent-memory/delivered-memory-use-audit.js';
import { experienceMemoryReferenceLeakage } from './integration-evaluation/experience-memory-reference-leakage.js';
import { knownOrderingBenchmarkAnchors } from './integration-evaluation/known-ordering-benchmark-anchors.js';
import { modelScaffoldVariancePartition } from './integration-evaluation/model-scaffold-variance-partition.js';
import { priorPullSkillErosion } from './skill-design/prior-pull-skill-erosion.js';
import { refutationOrientedActionVerification } from './integration-evaluation/refutation-oriented-action-verification.js';
import { teamSafetyResponsibilityDiffusion } from './multi-agent-orchestration/team-safety-responsibility-diffusion.js';
import { toolAblationOperationalPerceptualSplit } from './integration-evaluation/tool-ablation-operational-perceptual-split.js';
import { toolCallReturnAssumption } from './integration-evaluation/tool-call-return-assumption.js';
import { userSimulatorFidelityConfound } from './integration-evaluation/user-simulator-fidelity-confound.js';
import { operationalAmbiguityGuaranteePlacement } from './integration-evaluation/operational-ambiguity-guarantee-placement.js';
import { completionInvariantAuthorizationGate } from './multi-agent-orchestration/completion-invariant-authorization-gate.js';
import { improvementDynamicsForecasting } from './skill-design/improvement-dynamics-forecasting.js';
import { populationReproductionSafetyCertificates } from './security/population-reproduction-safety-certificates.js';
import { retentionSelectionDisentanglement } from './agent-memory/retention-selection-disentanglement.js';
import { semanticInterferenceCollapse } from './agent-memory/semantic-interference-collapse.js';
import { behavioralSignalSignReversal } from './integration-evaluation/behavioral-signal-sign-reversal.js';
import { evidentiaryAdequacyCriterion } from './security/evidentiary-adequacy-criterion.js';
import { indexTraversalParametricBypass } from './agent-memory/index-traversal-parametric-bypass.js';
import { informationDecompositionEmergenceTest } from './multi-agent-orchestration/information-decomposition-emergence-test.js';
import { integrativeCompromiseExpertDilution } from './multi-agent-orchestration/integrative-compromise-expert-dilution.js';
import { causalAbstractionCollectiveAgency } from './multi-agent-orchestration/causal-abstraction-collective-agency.js';
import { institutionalGovernanceGraph } from './security/institutional-governance-graph.js';
import { integrationBottleneckCoordinationCascades } from './multi-agent-orchestration/integration-bottleneck-coordination-cascades.js';
import { renderMatchedMemoryEvaluation } from './integration-evaluation/render-matched-memory-evaluation.js';
import { reproductionPathUnderspecification } from './integration-evaluation/reproduction-path-underspecification.js';
import { rereadRevertAmbiguity } from './agent-memory/reread-revert-ambiguity.js';
import { retrievalLevelPositivityViolation } from './agent-memory/retrieval-level-positivity-violation.js';
import { searchProvenanceHypergraph } from './integration-evaluation/search-provenance-hypergraph.js';
import { verificationDiscountTrustMeasure } from './multi-agent-orchestration/verification-discount-trust-measure.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const juneConcepts: RosettaConcept[] = [
  semanticConcurrencyControl,
  selectorPriorityArbitration,
  latentAgentCommunication,
  causalToolFrontier,
  declarativeAgentControl,
  goalStateInference,
  llmAsCode,
  adaptiveRetrievalStopping,
  admissionTimeHubnessGate,
  answerConditionedInformationGain,
  decisionAwareContextSelection,
  memoryUseWarrant,
  temporalSupersessionMemory,
  capabilityControlledSelfEvolution,
  compositionalBehavioralLeakage,
  compositionalSkillEvolution,
  operationalAnchorPreservation,
  toolContractInference,
  traceToSkillInduction,
  evaluatorValidityAudit,
  silentFailureTaxonomy,
  skillCoverageMetric,
];

const juneConceptNames = [
  'semanticConcurrencyControl',
  'selectorPriorityArbitration',
  'latentAgentCommunication',
  'causalToolFrontier',
  'declarativeAgentControl',
  'goalStateInference',
  'llmAsCode',
  'adaptiveRetrievalStopping',
  'admissionTimeHubnessGate',
  'answerConditionedInformationGain',
  'decisionAwareContextSelection',
  'memoryUseWarrant',
  'temporalSupersessionMemory',
  'capabilityControlledSelfEvolution',
  'compositionalBehavioralLeakage',
  'compositionalSkillEvolution',
  'operationalAnchorPreservation',
  'toolContractInference',
  'traceToSkillInduction',
  'evaluatorValidityAudit',
  'silentFailureTaxonomy',
  'skillCoverageMetric',
];

// Resolution target set for agent- targetIds (new cohort + existing dept concepts).
const allDeptConcepts: RosettaConcept[] = [
  ...juneConcepts,
  contentAddressedStorage,
  engramMaturation,
  hybridRetrieval,
  intentRouting,
  memoryConsolidation,
  constraintDecay,
  dynamicAutonomy,
  executionGroundedSelection,
  harnessAsSubstrate,
  structuredSpecGate,
  complianceTraceCheck,
  counterfactualUtility,
  episodePackage,
  longRangeDependency,
  pairedTraceAudit,
  constraintDrift,
  coordinationSurface,
  critiqueAndRoute,
  fastSlowCoevolution,
  spectralTopology,
  counterfactualAudit,
  knowingDoingGap,
  skillAsArtifact,
  skillIrCompilation,
  skillPrivilegeBoundary,
  runDependencyGraph,
  governanceTaxonomy,
  selfMutatingPoisoning,
  compositionalSkillEvolution,
  heldOutEvolutionGate,
  traceToSkillInduction,
  skillCoverageMetric,
  capabilityControlledSelfEvolution,
  multimodalSkillDistillation,
  selectorPriorityArbitration,
  planTensorRank,
  memoryValidityGate,
  calibratedActionAbstention,
  guardedBehaviorCompilationDeopt,
  providerSideToolMemory,
  ragMetamorphicMutationTesting,
  skillCompositionSafetyFuzzing,
  underspecificationSemanticCollapse,
  coverageConstrainedSkillFactoring,
  geometricHorizonReliabilityDecay,
  intraSkillShapleyValuation,
  skillLineageContamination,
  skillSelectionCreditStarvation,
  traceCorpusBehaviorAutomaton,
  intentRevisionSalvage,
  skillStateMachineCompilation,
  teamScalingCoverageConversion,
  testTimeScalingInflectionPoint,
  unsignalledToolFailureFabrication,
  versionDependentJudgeError,
  conditionStrippedExperienceSkillPoisoning,
  crossSkillConflictReconciliation,
  harnessResourceTheory,
  llmCallSiteContract,
  memoryAblationIdentifiabilityConditions,
  mentionedAsInEffectConfusion,
  observationRequirementDecisionFusion,
  prefixDeterminedOutcomeShare,
  solvedMdpDecisionController,
  toolOutputTruncationFieldAttrition,
  typedClaimAssuranceLedger,
  crossApiConversationPreservation,
  deliveredMemoryUseAudit,
  experienceMemoryReferenceLeakage,
  knownOrderingBenchmarkAnchors,
  modelScaffoldVariancePartition,
  priorPullSkillErosion,
  refutationOrientedActionVerification,
  teamSafetyResponsibilityDiffusion,
  toolAblationOperationalPerceptualSplit,
  toolCallReturnAssumption,
  userSimulatorFidelityConfound,
  operationalAmbiguityGuaranteePlacement,
  completionInvariantAuthorizationGate,
  improvementDynamicsForecasting,
  populationReproductionSafetyCertificates,
  retentionSelectionDisentanglement,
  semanticInterferenceCollapse,
  behavioralSignalSignReversal,
  evidentiaryAdequacyCriterion,
  indexTraversalParametricBypass,
  informationDecompositionEmergenceTest,
  integrativeCompromiseExpertDilution,
  causalAbstractionCollectiveAgency,
  institutionalGovernanceGraph,
  integrationBottleneckCoordinationCascades,
  renderMatchedMemoryEvaluation,
  reproductionPathUnderspecification,
  rereadRevertAmbiguity,
  retrievalLevelPositivityViolation,
  searchProvenanceHypergraph,
  verificationDiscountTrustMeasure,
];

describe('Agent Systems Department -- June-2026 arXiv concepts', () => {
  describe('ASJ-01: Valid RosettaConcept fields', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has non-empty id, name, domain=agent-systems, and description',
      (_n, c) => {
        expect(c.id).toBeTruthy();
        expect(c.name).toBeTruthy();
        expect(c.domain).toBe('agent-systems');
        expect(c.description.length).toBeGreaterThan(10);
      }
    );
  });

  describe('ASJ-02: id prefix agent-', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s id starts with agent-',
      (_n, c) => {
        expect(c.id.startsWith('agent-')).toBe(true);
      }
    );
  });

  describe('ASJ-03: complexPlanePosition validation', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s complexPlanePosition magnitude and angle agree with real/imaginary',
      (_n, c) => {
        const pos = c.complexPlanePosition!;
        expect(pos).toBeDefined();
        const expectedMag = Math.sqrt(pos.real * pos.real + pos.imaginary * pos.imaginary);
        expect(pos.magnitude).toBeCloseTo(expectedMag, 5);
        const expectedAngle = Math.atan2(pos.imaginary, pos.real);
        expect(pos.angle).toBeCloseTo(expectedAngle, 5);
      }
    );
  });

  describe('ASJ-04: relationships (>= 2)', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has >= 2 relationships',
      (_n, c) => {
        expect(c.relationships.length).toBeGreaterThanOrEqual(2);
      }
    );
  });

  describe('ASJ-05: panels is a Map (empty allowed for this wave)', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has panels as a Map',
      (_n, c) => {
        expect(c.panels).toBeInstanceOf(Map);
      }
    );
  });

  describe('ASJ-06: Dept-local targetId resolution', () => {
    const deptPrefix = 'agent-';
    const localIds = new Set(allDeptConcepts.map((c) => c.id));

    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s agent- targetIds resolve within the dept',
      (_n, c) => {
        for (const rel of c.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
          // external refs (ai-computation-*, ct-*, etc.) accepted per D-13
        }
      }
    );
  });
});
