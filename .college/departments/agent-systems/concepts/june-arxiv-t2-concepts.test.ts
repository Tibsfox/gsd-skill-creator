/**
 * Agent Systems Department -- June-2026 arXiv T2 concept tests.
 *
 * The 38 T2 concepts from AGENT-SYSTEMS-CONCEPT-SHORTLIST.md, authored in the
 * department's light pattern (empty panels). Assertions mirror the T1 suite:
 * valid RosettaConcept fields, id prefix agent-, complexPlanePosition internal
 * consistency, relationships >= 2, panels is a Map, and dept-local targetId
 * resolution (D-13; external ai-computation and skill refs accepted).
 */

import { describe, it, expect } from 'vitest';
import {
  governanceTaxonomy,
  algorithmSteering,
  biTemporalFactInvalidation,
  constraintCompatibleRetrieval,
  constraintInducedToolSuppression,
  contextProprioception,
  costAwareSpeculation,
  declarativeProtocolEnactment,
  evolvableContextUnits,
  experienceInternalizationCollapse,
  formalAgentVerification,
  hierarchicalMemoryNavigation,
  inWeightSkill,
  indexSideReasoning,
  intentionGraphToolDiscovery,
  loopSpecification,
  memoryDepth,
  memoryValidityGate,
  multiOrderCommunication,
  multimodalSkillDistillation,
  nuggetGroundedJudging,
  onDemandToolForging,
  operatorVocabularyThesis,
  orchestrationMetaSkill,
  persistentDecisionHistory,
  planTensorRank,
  queryAwareGraphTraversal,
  riemannianMemoryRetrieval,
  safetyRuleEvolution,
  sameCapabilityRiskRetrieval,
  selfMutatingPoisoning,
  skillIncidenceComposition,
  skillInternalization,
  submodularContextSelection,
  transactiveMemory,
  verifiableSkillContract,
  compositionalKvCache,
  labelFreeSkillRefinement,
  // existing agent- concepts (25 original + 22 T1) as resolution targets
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
} from './index.js';
import { memoryValidityGate } from './agent-memory/memory-validity-gate.js';
import { runDependencyGraph } from './integration-evaluation/run-dependency-graph.js';
import { governanceTaxonomy } from './multi-agent-orchestration/governance-taxonomy.js';
import { planTensorRank } from './multi-agent-orchestration/plan-tensor-rank.js';
import { heldOutEvolutionGate } from './skill-design/held-out-evolution-gate.js';
import { multimodalSkillDistillation } from './skill-design/multimodal-skill-distillation.js';
import { selfMutatingPoisoning } from './skill-design/self-mutating-poisoning.js';
import { federatedSkillEvolution } from './skill-design/federated-skill-evolution.js';
import { effectTypedAgentPrograms } from './agentic-code-generation/effect-typed-agent-programs.js';
import { environmentIndexedConstrainedDecoding } from './agentic-code-generation/environment-indexed-constrained-decoding.js';
import { logitExpectationVerifierScoring } from './integration-evaluation/logit-expectation-verifier-scoring.js';
import { partialProgramCompilerFeedback } from './agentic-code-generation/partial-program-compiler-feedback.js';
import { semanticEditOperatorAlgebra } from './agentic-code-generation/semantic-edit-operator-algebra.js';
import { canaryToolProbes } from './integration-evaluation/canary-tool-probes.js';
import { coverageConstrainedSkillFactoring } from './skill-design/coverage-constrained-skill-factoring.js';
import { geometricHorizonReliabilityDecay } from './integration-evaluation/geometric-horizon-reliability-decay.js';
import { incentiveCompatibleTaskMarket } from './multi-agent-orchestration/incentive-compatible-task-market.js';
import { instructionFileCatastrophicRemembering } from './skill-design/instruction-file-catastrophic-remembering.js';
import { intraSkillShapleyValuation } from './integration-evaluation/intra-skill-shapley-valuation.js';
import { judgePanelRoleAllocation } from './integration-evaluation/judge-panel-role-allocation.js';
import { silentSkillStaleness } from './skill-design/silent-skill-staleness.js';
import { skillLineageContamination } from './skill-design/skill-lineage-contamination.js';
import { skillSelectionCreditStarvation } from './skill-design/skill-selection-credit-starvation.js';
import { traceCorpusBehaviorAutomaton } from './integration-evaluation/trace-corpus-behavior-automaton.js';
import { intentRevisionSalvage } from './agentic-code-generation/intent-revision-salvage.js';
import { readTimeMemoryCuration } from './agent-memory/read-time-memory-curation.js';
import { skillStateMachineCompilation } from './skill-design/skill-state-machine-compilation.js';
import { teamScalingCoverageConversion } from './multi-agent-orchestration/team-scaling-coverage-conversion.js';
import { testTimeScalingInflectionPoint } from './integration-evaluation/test-time-scaling-inflection-point.js';
import { toolSchemaInterfaceInvariance } from './skill-design/tool-schema-interface-invariance.js';
import { unsignalledToolFailureFabrication } from './integration-evaluation/unsignalled-tool-failure-fabrication.js';
import { versionDependentJudgeError } from './integration-evaluation/version-dependent-judge-error.js';
import { conditionStrippedExperienceSkillPoisoning } from './security/condition-stripped-experience-skill-poisoning.js';
import { crossSkillConflictReconciliation } from './skill-design/cross-skill-conflict-reconciliation.js';
import { failureDerivedExperienceTransferGap } from './skill-design/failure-derived-experience-transfer-gap.js';
import { guardSurfaceFormInvariance } from './security/guard-surface-form-invariance.js';
import { harnessResourceTheory } from './agentic-code-generation/harness-resource-theory.js';
import { llmCallSiteContract } from './agentic-code-generation/llm-call-site-contract.js';
import { memoryAblationIdentifiabilityConditions } from './integration-evaluation/memory-ablation-identifiability-conditions.js';
import { mentionedAsInEffectConfusion } from './agentic-code-generation/mentioned-as-in-effect-confusion.js';
import { multiToolRetrievalCompleteness } from './integration-evaluation/multi-tool-retrieval-completeness.js';
import { prefixDeterminedOutcomeShare } from './integration-evaluation/prefix-determined-outcome-share.js';
import { toolOutputTruncationFieldAttrition } from './agentic-code-generation/tool-output-truncation-field-attrition.js';
import { typedClaimAssuranceLedger } from './integration-evaluation/typed-claim-assurance-ledger.js';
import { crossApiConversationPreservation } from './integration-evaluation/cross-api-conversation-preservation.js';
import { deliveredMemoryUseAudit } from './agent-memory/delivered-memory-use-audit.js';
import { experienceMemoryReferenceLeakage } from './integration-evaluation/experience-memory-reference-leakage.js';
import { harnessKnowledgeWeightReliabilitySplit } from './skill-design/harness-knowledge-weight-reliability-split.js';
import { inFlightCodeMetricFeedback } from './agentic-code-generation/in-flight-code-metric-feedback.js';
import { knownOrderingBenchmarkAnchors } from './integration-evaluation/known-ordering-benchmark-anchors.js';
import { modelScaffoldVariancePartition } from './integration-evaluation/model-scaffold-variance-partition.js';
import { priorPullSkillErosion } from './skill-design/prior-pull-skill-erosion.js';
import { removedSkillReferenceLeakage } from './skill-design/removed-skill-reference-leakage.js';
import { replayedCheckSkillMaintenance } from './skill-design/replayed-check-skill-maintenance.js';
import { sufficientStateMemoryFilter } from './agent-memory/sufficient-state-memory-filter.js';
import { teamSafetyResponsibilityDiffusion } from './multi-agent-orchestration/team-safety-responsibility-diffusion.js';
import { toolAblationOperationalPerceptualSplit } from './integration-evaluation/tool-ablation-operational-perceptual-split.js';
import { toolCallReturnAssumption } from './integration-evaluation/tool-call-return-assumption.js';
import { userSimulatorFidelityConfound } from './integration-evaluation/user-simulator-fidelity-confound.js';
import { verifiedMemoryRelease } from './agent-memory/verified-memory-release.js';
import { operationalAmbiguityGuaranteePlacement } from './integration-evaluation/operational-ambiguity-guarantee-placement.js';
import { completionInvariantAuthorizationGate } from './multi-agent-orchestration/completion-invariant-authorization-gate.js';
import { improvementDynamicsForecasting } from './skill-design/improvement-dynamics-forecasting.js';
import { populationReproductionSafetyCertificates } from './security/population-reproduction-safety-certificates.js';
import { retentionSelectionDisentanglement } from './agent-memory/retention-selection-disentanglement.js';
import { semanticInterferenceCollapse } from './agent-memory/semantic-interference-collapse.js';
import { behavioralSignalSignReversal } from './integration-evaluation/behavioral-signal-sign-reversal.js';
import { contradictionResolutionIsolationContract } from './agent-memory/contradiction-resolution-isolation-contract.js';
import { evidentiaryAdequacyCriterion } from './security/evidentiary-adequacy-criterion.js';
import { indexTraversalParametricBypass } from './agent-memory/index-traversal-parametric-bypass.js';
import { informationDecompositionEmergenceTest } from './multi-agent-orchestration/information-decomposition-emergence-test.js';
import { integrativeCompromiseExpertDilution } from './multi-agent-orchestration/integrative-compromise-expert-dilution.js';
import { messageSequenceChartProjection } from './multi-agent-orchestration/message-sequence-chart-projection.js';
import { causalAbstractionCollectiveAgency } from './multi-agent-orchestration/causal-abstraction-collective-agency.js';
import { institutionalGovernanceGraph } from './security/institutional-governance-graph.js';
import { integrationBottleneckCoordinationCascades } from './multi-agent-orchestration/integration-bottleneck-coordination-cascades.js';
import { reasoningContractionChangeDetection } from './agent-memory/reasoning-contraction-change-detection.js';
import { renderMatchedMemoryEvaluation } from './integration-evaluation/render-matched-memory-evaluation.js';
import { rereadRevertAmbiguity } from './agent-memory/reread-revert-ambiguity.js';
import { retrievalLevelPositivityViolation } from './agent-memory/retrieval-level-positivity-violation.js';
import { searchProvenanceHypergraph } from './integration-evaluation/search-provenance-hypergraph.js';
import { verificationDiscountTrustMeasure } from './multi-agent-orchestration/verification-discount-trust-measure.js';
import { workDivisionAsMessage } from './multi-agent-orchestration/work-division-as-message.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const t2Concepts: RosettaConcept[] = [
  governanceTaxonomy,
  algorithmSteering,
  biTemporalFactInvalidation,
  constraintCompatibleRetrieval,
  constraintInducedToolSuppression,
  contextProprioception,
  costAwareSpeculation,
  declarativeProtocolEnactment,
  evolvableContextUnits,
  experienceInternalizationCollapse,
  formalAgentVerification,
  hierarchicalMemoryNavigation,
  inWeightSkill,
  indexSideReasoning,
  intentionGraphToolDiscovery,
  loopSpecification,
  memoryDepth,
  memoryValidityGate,
  multiOrderCommunication,
  multimodalSkillDistillation,
  nuggetGroundedJudging,
  onDemandToolForging,
  operatorVocabularyThesis,
  orchestrationMetaSkill,
  persistentDecisionHistory,
  planTensorRank,
  queryAwareGraphTraversal,
  riemannianMemoryRetrieval,
  safetyRuleEvolution,
  sameCapabilityRiskRetrieval,
  selfMutatingPoisoning,
  skillIncidenceComposition,
  skillInternalization,
  submodularContextSelection,
  transactiveMemory,
  verifiableSkillContract,
  compositionalKvCache,
  labelFreeSkillRefinement,
];

const t2ConceptNames = [
  'governanceTaxonomy',
  'algorithmSteering',
  'biTemporalFactInvalidation',
  'constraintCompatibleRetrieval',
  'constraintInducedToolSuppression',
  'contextProprioception',
  'costAwareSpeculation',
  'declarativeProtocolEnactment',
  'evolvableContextUnits',
  'experienceInternalizationCollapse',
  'formalAgentVerification',
  'hierarchicalMemoryNavigation',
  'inWeightSkill',
  'indexSideReasoning',
  'intentionGraphToolDiscovery',
  'loopSpecification',
  'memoryDepth',
  'memoryValidityGate',
  'multiOrderCommunication',
  'multimodalSkillDistillation',
  'nuggetGroundedJudging',
  'onDemandToolForging',
  'operatorVocabularyThesis',
  'orchestrationMetaSkill',
  'persistentDecisionHistory',
  'planTensorRank',
  'queryAwareGraphTraversal',
  'riemannianMemoryRetrieval',
  'safetyRuleEvolution',
  'sameCapabilityRiskRetrieval',
  'selfMutatingPoisoning',
  'skillIncidenceComposition',
  'skillInternalization',
  'submodularContextSelection',
  'transactiveMemory',
  'verifiableSkillContract',
  'compositionalKvCache',
  'labelFreeSkillRefinement',
];

// Resolution target set for agent- targetIds (T2 cohort + all 47 existing dept concepts).
const allDeptConcepts: RosettaConcept[] = [
  ...t2Concepts,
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
  memoryValidityGate,
  runDependencyGraph,
  governanceTaxonomy,
  planTensorRank,
  heldOutEvolutionGate,
  multimodalSkillDistillation,
  selfMutatingPoisoning,
  skillInternalization,
  compositionalKvCache,
  federatedSkillEvolution,
  effectTypedAgentPrograms,
  environmentIndexedConstrainedDecoding,
  logitExpectationVerifierScoring,
  partialProgramCompilerFeedback,
  semanticEditOperatorAlgebra,
  canaryToolProbes,
  coverageConstrainedSkillFactoring,
  geometricHorizonReliabilityDecay,
  incentiveCompatibleTaskMarket,
  instructionFileCatastrophicRemembering,
  intraSkillShapleyValuation,
  judgePanelRoleAllocation,
  silentSkillStaleness,
  skillLineageContamination,
  skillSelectionCreditStarvation,
  traceCorpusBehaviorAutomaton,
  intentRevisionSalvage,
  readTimeMemoryCuration,
  skillStateMachineCompilation,
  teamScalingCoverageConversion,
  testTimeScalingInflectionPoint,
  toolSchemaInterfaceInvariance,
  unsignalledToolFailureFabrication,
  versionDependentJudgeError,
  conditionStrippedExperienceSkillPoisoning,
  crossSkillConflictReconciliation,
  failureDerivedExperienceTransferGap,
  guardSurfaceFormInvariance,
  harnessResourceTheory,
  llmCallSiteContract,
  memoryAblationIdentifiabilityConditions,
  mentionedAsInEffectConfusion,
  multiToolRetrievalCompleteness,
  prefixDeterminedOutcomeShare,
  toolOutputTruncationFieldAttrition,
  typedClaimAssuranceLedger,
  crossApiConversationPreservation,
  deliveredMemoryUseAudit,
  experienceMemoryReferenceLeakage,
  harnessKnowledgeWeightReliabilitySplit,
  inFlightCodeMetricFeedback,
  knownOrderingBenchmarkAnchors,
  modelScaffoldVariancePartition,
  priorPullSkillErosion,
  removedSkillReferenceLeakage,
  replayedCheckSkillMaintenance,
  sufficientStateMemoryFilter,
  teamSafetyResponsibilityDiffusion,
  toolAblationOperationalPerceptualSplit,
  toolCallReturnAssumption,
  userSimulatorFidelityConfound,
  verifiedMemoryRelease,
  operationalAmbiguityGuaranteePlacement,
  completionInvariantAuthorizationGate,
  improvementDynamicsForecasting,
  populationReproductionSafetyCertificates,
  retentionSelectionDisentanglement,
  semanticInterferenceCollapse,
  behavioralSignalSignReversal,
  contradictionResolutionIsolationContract,
  evidentiaryAdequacyCriterion,
  indexTraversalParametricBypass,
  informationDecompositionEmergenceTest,
  integrativeCompromiseExpertDilution,
  messageSequenceChartProjection,
  causalAbstractionCollectiveAgency,
  institutionalGovernanceGraph,
  integrationBottleneckCoordinationCascades,
  reasoningContractionChangeDetection,
  renderMatchedMemoryEvaluation,
  rereadRevertAmbiguity,
  retrievalLevelPositivityViolation,
  searchProvenanceHypergraph,
  verificationDiscountTrustMeasure,
  workDivisionAsMessage,
];

describe('Agent Systems Department -- June-2026 arXiv T2 concepts', () => {
  describe('ASJT-01: Valid RosettaConcept fields', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has non-empty id, name, domain=agent-systems, and description',
      (_n, c) => {
        expect(c.id).toBeTruthy();
        expect(c.name).toBeTruthy();
        expect(c.domain).toBe('agent-systems');
        expect(c.description.length).toBeGreaterThan(10);
      }
    );
  });

  describe('ASJT-02: id prefix agent-', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s id starts with agent-',
      (_n, c) => {
        expect(c.id.startsWith('agent-')).toBe(true);
      }
    );
  });

  describe('ASJT-03: complexPlanePosition validation', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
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

  describe('ASJT-04: relationships (>= 2)', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has >= 2 relationships',
      (_n, c) => {
        expect(c.relationships.length).toBeGreaterThanOrEqual(2);
      }
    );
  });

  describe('ASJT-05: panels is a Map (empty allowed for this wave)', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has panels as a Map',
      (_n, c) => {
        expect(c.panels).toBeInstanceOf(Map);
      }
    );
  });

  describe('ASJT-06: Dept-local targetId resolution', () => {
    const deptPrefix = 'agent-';
    const localIds = new Set(allDeptConcepts.map((c) => c.id));

    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s agent- targetIds resolve within the dept',
      (_n, c) => {
        for (const rel of c.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
          // external refs (ai-computation-*, typed-skill-graph-selection, skill-injection-guardian) accepted per D-13
        }
      }
    );
  });
});
