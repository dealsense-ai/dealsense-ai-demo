export type ClientType = 'Government' | 'Enterprise' | 'SME';

export type DealType = 'Consulting' | 'Implementation' | 'Revenue-Share Partnership';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export type DecisionOutcome = 'Go' | 'Conditional' | 'No-Go';

export type PartnerOptionId = 'A' | 'B' | 'C';

export type PartnerShareBasis = 'vas_revenue_pool' | 'gross_revenue' | 'net_profit';

export interface CostBreakdownSAR {
  directLaborSAR: number;
  cloudLicensingSecuritySAR: number;
  pmoHypercareOverheadSAR: number;
  totalEstimatedCostSAR: number;
}

export interface ExtractedField {
  key: 'clientNeeds' | 'estimatedScope' | 'keyRisksMentioned' | 'targetTimeline' | 'initialBudgetMentions';
  label: string;
  value: string;
  originalAiValue: string;
  confidence: number;
  sourceExcerpt: string;
  isEdited: boolean;
}

export interface DealExtractedData {
  clientNeeds: ExtractedField;
  estimatedScope: ExtractedField;
  keyRisksMentioned: ExtractedField;
  targetTimeline: ExtractedField;
  initialBudgetMentions: ExtractedField;
}

export interface AIInsightItem {
  id: string;
  title: string;
  detail: string;
  impactTag?: string;
}

export interface ObjectionResponsePair {
  id: string;
  objection: string;
  likelihood: 'High' | 'Medium' | 'Low';
  suggestedResponse: string;
  financialFallback: string;
}

export interface SimulatedDealPreset {
  id: string;
  dealCode: string;
  presetBadge: string;
  presetOutcomeHint: DecisionOutcome;
  // Step 1
  clientName: string;
  clientType: ClientType;
  businessCaseSummary: string;
  unstructuredNotes: string;
  uploadedFileName: string;
  uploadedFileSize: string;
  // Step 2
  extractedData: DealExtractedData;
  // Step 3
  dealType: DealType;
  projectDurationMonths: number;
  estimatedCostSAR: number;
  sellingPriceSAR: number;
  riskLevel: RiskLevel;
  // Step 4
  sampleDistributableRevenueSAR: number;
  defaultPartnerShareBasis?: PartnerShareBasis;
  recommendedPartnerOption: PartnerOptionId;
  aiFindings: AIInsightItem[];
  aiIdentifiedRisks: AIInsightItem[];
  aiObjections: ObjectionResponsePair[];
  // Step 5
  defaultSignOffDecision: 'approve' | 'override';
  defaultJustificationNote: string;
}

export interface PartnerScenarioDetail {
  id: PartnerOptionId;
  name: string;
  partnerSharePct: number;
  elmSharePct: number;
  basisMode: PartnerShareBasis;
  basisLabel: string;
  basisPoolSAR: number;
  basisFormulaText: string;
  partnerAmountSAR: number;
  elmRetainedSAR: number;
  elmNetProfitAfterPartnerSAR: number;
  effectiveMarginImpactPct: number;
  adjustedDealMarginPct: number;
  postPartnerDecision: DecisionOutcome;
  dilutionWarning: string | null;
  riskTransferRating: 'Low Transfer (Elm Retains Delivery Risk)' | 'Balanced Co-Delivery Risk Share' | 'High Risk Offload to Strategic Partner';
  resultantRiskLevel: RiskLevel;
  negotiationBoundaries: {
    targetFloorSAR: number;
    maxCapPct: number;
    slaPenaltyPassThrough: string;
    governanceTrigger: string;
  };
  strategicFitSummary: string;
}

export interface VerificationCheckItem {
  metric: string;
  manualExpected: string | number;
  systemActual: string | number;
  variance: number;
  passed: boolean;
}

export interface VerificationCaseReport {
  caseNumber: number;
  dealCode: string;
  caseCategory: string;
  clientName: string;
  sellingPriceSAR: number;
  estimatedCostSAR: number;
  projectDurationMonths: number;
  riskLevel: RiskLevel;
  dealType: DealType;
  allPassed: boolean;
  checks: VerificationCheckItem[];
}

export interface VerificationSuiteSummary {
  engineVersion: string;
  sourceMode: 'Python FastAPI Backend' | 'Client Deterministic Engine';
  totalCases: number;
  totalAssertions: number;
  passedAssertions: number;
  passRatePct: number;
  cases: VerificationCaseReport[];
}

export interface AIMetaTelemetry {
  sourceMode: string;
  model: string;
  latencyMs: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  timestamp: string;
  humanEditsAppliedCount?: number;
  guardrailStatus?: string;
  httpStatus?: number | null;
  fallbackReason?: string;
  fallbackDetail?: string;
}

export interface SuggestedFinancialHints {
  suggestedDealType: DealType;
  suggestedDurationMonths: number | null;
  suggestedEstimatedCostSAR: number | null;
  suggestedSellingPriceSAR: number | null;
  suggestedRiskLevel: RiskLevel;
  extractionSummaryNote: string;
}

export interface LiveAIExtractionResponse {
  extractedData: DealExtractedData;
  suggestedHints: SuggestedFinancialHints;
  aiMeta: AIMetaTelemetry;
}

export interface LiveAIExplanationResponse {
  executiveRationale: string;
  humanCorrectionImpactNote: string;
  aiFindings: AIInsightItem[];
  aiIdentifiedRisks: AIInsightItem[];
  aiObjections: ObjectionResponsePair[];
  aiMeta: AIMetaTelemetry;
}

export interface ExecutiveSignOffRecord {
  signOffId: string;
  dealCode: string;
  clientName: string;
  signOffMode: 'approve' | 'override';
  lockedRulesDecision: DecisionOutcome;
  finalAuthorizedDecision: DecisionOutcome;
  isExecutiveOverride: boolean;
  expectedMarginPct: number;
  netProfitSAR: number;
  selectedPartnerOption: PartnerOptionId;
  partnerShareBasis: PartnerShareBasis;
  linkedStep2AuditId: string;
  consultantName: string;
  justificationNote: string;
  verificationHash: string;
  simulatedDataOnly: boolean;
  signedAtUtc: string;
}

export interface SystemDiagnosticCheck {
  id: string;
  subsystem: string;
  category: string;
  targetSla: string;
  measuredValue: string;
  passed: boolean;
}

export interface ClosedDefectRecord {
  defectId: string;
  severity: 'High' | 'Medium' | 'Low';
  module: string;
  summary: string;
  resolution: string;
  status: string;
}

export interface SystemDiagnosticsSummary {
  stage: string;
  engineVersion: string;
  timestampUtc: string;
  simulatedDataOnly: boolean;
  openAiConfigured: boolean;
  activeAiModel: string;
  allChecksPassed: boolean;
  passedChecksCount: number;
  totalChecksCount: number;
  totalDiagnosticRuntimeMs: number;
  sourceMode: 'Python FastAPI Backend' | 'Client Deterministic Engine';
  latencyBenchmarksMs: {
    rulesEngineMeanMs: number;
    rulesEngineP50Ms: number;
    rulesEngineP95Ms: number;
    rulesEngineMaxMs: number;
    rulesEngineSlaTargetMs: number;
    verificationSuite52AssertionsMs: number;
    deterministicExtractionFallbackMs: number;
    deterministicExplanationFallbackMs: number;
  };
  integrationChecks: SystemDiagnosticCheck[];
  closedDefects: ClosedDefectRecord[];
}
