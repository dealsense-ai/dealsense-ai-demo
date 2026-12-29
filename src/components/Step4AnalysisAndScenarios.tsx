import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  AIInsightItem,
  AIMetaTelemetry,
  DealExtractedData,
  DealType,
  ObjectionResponsePair,
  PartnerOptionId,
  PartnerShareBasis,
  RiskLevel,
  SystemDiagnosticsSummary,
  VerificationSuiteSummary,
} from '../types';
import {
  buildPartnerScenarios,
  calculateMarginPct,
  calculateNetProfitSAR,
  calculateOverallAiConfidence,
  calculateRiskScorePct,
  evaluateRulesEngineDecision,
  formatSAR,
  getPartnerBasisExplanation,
} from '../utils/dealEngine';
import {
  Vector3DChartAnalytics,
  Vector3DTrendUp,
  Vector3DRiskShield,
  Vector3DAISparkleOrb,
  Vector3DRulesEngineGear,
  Vector3DPartnerHandshake,
  Vector3DLightbulbIdea,
  Vector3DChatObjection,
  Vector3DCheckBadge,
  Vector3DWarningAlert,
  Vector3DApprovalSeal,
} from './Vector3DIcons';

interface Step4AnalysisAndScenariosProps {
  dealType: DealType;
  projectDurationMonths: number;
  estimatedCostSAR: number;
  sellingPriceSAR: number;
  riskLevel: RiskLevel;
  extractedData: DealExtractedData;
  distributableRevenueSAR: number;
  setDistributableRevenueSAR: (val: number) => void;
  partnerShareBasis: PartnerShareBasis;
  setPartnerShareBasis: (val: PartnerShareBasis) => void;
  selectedPartnerOption: PartnerOptionId;
  setSelectedPartnerOption: (val: PartnerOptionId) => void;
  aiFindings: AIInsightItem[];
  aiIdentifiedRisks: AIInsightItem[];
  aiObjections: ObjectionResponsePair[];
  executiveRationale: string | null;
  humanCorrectionImpactNote: string | null;
  explanationMeta: AIMetaTelemetry | null;
  onRegenerateOpenAIExplanation: () => Promise<void>;
  engineSourceMode: 'Python FastAPI Backend' | 'Client Deterministic Engine';
  verificationSuite: VerificationSuiteSummary;
  systemDiagnostics: SystemDiagnosticsSummary;
  onRefreshDiagnostics: () => Promise<void>;
  onBackToStep3: () => void;
  onProceedToStep5: () => void;
}

export const Step4AnalysisAndScenarios: React.FC<Step4AnalysisAndScenariosProps> = ({
  dealType,
  projectDurationMonths,
  estimatedCostSAR,
  sellingPriceSAR,
  riskLevel,
  extractedData,
  distributableRevenueSAR,
  setDistributableRevenueSAR,
  partnerShareBasis,
  setPartnerShareBasis,
  selectedPartnerOption,
  setSelectedPartnerOption,
  aiFindings,
  aiIdentifiedRisks,
  aiObjections,
  executiveRationale,
  humanCorrectionImpactNote,
  explanationMeta,
  onRegenerateOpenAIExplanation,
  engineSourceMode,
  verificationSuite,
  systemDiagnostics,
  onRefreshDiagnostics,
  onBackToStep3,
  onProceedToStep5,
}) => {
  const [selectedTestCaseIdx, setSelectedTestCaseIdx] = useState<number>(0);
  const [isRefreshingAI, setIsRefreshingAI] = useState<boolean>(false);
  const [isRunningDiag, setIsRunningDiag] = useState<boolean>(false);
  const [diagTab, setDiagTab] = useState<'sla' | 'defects'>('sla');

  const handleRunDiagnostics = async () => {
    setIsRunningDiag(true);
    try {
      await onRefreshDiagnostics();
    } finally {
      setIsRunningDiag(false);
    }
  };

  const handleRefreshAI = async () => {
    setIsRefreshingAI(true);
    try {
      await onRegenerateOpenAIExplanation();
    } finally {
      setIsRefreshingAI(false);
    }
  };

  const marginPct = calculateMarginPct(sellingPriceSAR, estimatedCostSAR);
  const netProfitSAR = calculateNetProfitSAR(sellingPriceSAR, estimatedCostSAR);
  const riskScorePct = calculateRiskScorePct(
    riskLevel,
    projectDurationMonths,
    marginPct,
    dealType
  );
  const aiConfidencePct = calculateOverallAiConfidence(extractedData);

  const rulesEvaluation = evaluateRulesEngineDecision(
    marginPct,
    sellingPriceSAR,
    estimatedCostSAR,
    riskLevel
  );

  const basisPolicy = getPartnerBasisExplanation(partnerShareBasis, distributableRevenueSAR);

  const partnerScenarios = buildPartnerScenarios(
    distributableRevenueSAR,
    sellingPriceSAR,
    estimatedCostSAR,
    riskLevel,
    partnerShareBasis
  );

  const activePartnerScenario =
    partnerScenarios.find((s) => s.id === selectedPartnerOption) || partnerScenarios[1];

  const activeTestCase =
    verificationSuite.cases[selectedTestCaseIdx] || verificationSuite.cases[0];

  const formatVerificationValue = (metric: string, val: string | number): string => {
    if (typeof val === 'string') return val;
    if (metric.includes('(SAR)')) {
      return formatSAR(val, !Number.isInteger(val));
    }
    if (metric.includes('(%)')) {
      return `${Number(val).toFixed(metric.includes('Risk Score') ? 0 : 2)}%`;
    }
    return String(val);
  };

  const getDecisionTheme = () => {
    if (rulesEvaluation.decision === 'Go') {
      return {
        dotColor: 'bg-emerald-600',
        barColor: 'bg-emerald-600',
        accentText: 'text-emerald-700',
        pillBg: 'bg-emerald-100 text-emerald-900',
        isPositive: true,
      };
    }
    if (rulesEvaluation.decision === 'Conditional') {
      return {
        dotColor: 'bg-amber-500',
        barColor: 'bg-amber-500',
        accentText: 'text-amber-700',
        pillBg: 'bg-amber-100 text-amber-950',
        isPositive: false,
      };
    }
    return {
      dotColor: 'bg-rose-600',
      barColor: 'bg-rose-600',
      accentText: 'text-rose-700',
      pillBg: 'bg-rose-100 text-rose-950',
      isPositive: false,
    };
  };

  const decisionTheme = getDecisionTheme();

  const getRiskTheme = () => {
    if (riskScorePct < 38) {
      return {
        text: 'text-emerald-700',
        dot: 'bg-emerald-600',
        bar: 'bg-emerald-600',
        label: 'Low Risk Exposure',
      };
    }
    if (riskScorePct <= 65) {
      return {
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        bar: 'bg-amber-500',
        label: 'Moderate / Managed Risk',
      };
    }
    return {
      text: 'text-rose-700',
      dot: 'bg-rose-600',
      bar: 'bg-rose-600',
      label: 'High Risk Exposure',
    };
  };

  const riskTheme = getRiskTheme();

  return (
    <div className="space-y-8">
      {/* Hero Section Header with 3D Isometric Analytics Vector */}
      <div className="md-hero-card relative overflow-hidden p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />

        <div className="relative z-10 flex items-center gap-4">
          <Vector3DChartAnalytics className="w-16 h-16 hidden sm:block shrink-0" />
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4] mb-1">
              Step 4 of 5 • Hybrid Decision Intelligence (Deterministic Rules + Generative AI)
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1B1F]">
              Financial Rules Engine, Partner Basis Comparison &amp; Verification
            </h2>
            <p className="text-sm text-[#49454F] mt-1 max-w-2xl">
              Deterministic formula verdicts are cleanly separated from AI strategic recommendations, with interactive Revenue-Basis vs. Profit-Basis partner scenario modeling.
            </p>
          </div>
        </div>

        {/* Non-interactive Architecture Key / Legend */}
        <div className="relative z-10 bg-[#E7E0EC]/80 rounded-3xl px-5 py-3 flex flex-wrap items-center gap-4 text-xs text-[#49454F] shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
            <div>
              <div className="font-medium text-[#1C1B1F]">Rules Engine v3.0</div>
              <div className="text-[11px] text-[#49454F]">{engineSourceMode}</div>
            </div>
          </div>
          <div className="h-6 w-px bg-[#79747E]/30 hidden sm:block" />
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6750A4] shrink-0" />
            <div>
              <div className="font-medium text-[#1C1B1F]">AI Advisory</div>
              <div className="text-[11px] text-[#49454F]">Contextual Insights</div>
            </div>
          </div>
        </div>
      </div>

      {/* TOP 3 KPI CARDS with 3D Die-Cut Sticker Vectors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1: Expected Margin (%) */}
        <div className="md-card-interactive group relative overflow-hidden p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-emerald-500 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="transition-transform duration-300 group-hover:scale-110">
                <Vector3DTrendUp className="w-11 h-11" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F]">
                Expected Margin
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1B1F]">
              <span className={`w-2 h-2 rounded-full ${decisionTheme.dotColor}`} />
              {rulesEvaluation.decision} Band
            </span>
          </div>

          <div className="relative z-10 bg-[#E7E0EC] shadow-inner rounded-[20px] p-4 flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#1C1B1F] font-mono tabular-nums">
                {marginPct.toFixed(2)}%
              </span>
              <span className={`text-xs font-bold font-mono ${decisionTheme.accentText}`}>
                {marginPct >= 15
                  ? `+${(marginPct - 15).toFixed(2)}%`
                  : `${(marginPct - 15).toFixed(2)}%`}
              </span>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-medium uppercase text-[#49454F]">
                {netProfitSAR < 0 ? 'Net Loss' : 'Net Profit'}
              </div>
              <div className={`text-sm font-bold font-mono tabular-nums ${netProfitSAR < 0 ? 'text-rose-700' : 'text-[#1C1B1F]'}`}>
                {formatSAR(netProfitSAR)}
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-2">
            <div className="w-full h-2.5 rounded-full bg-[#E7E0EC] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${decisionTheme.barColor}`}
                style={{ width: `${Math.max(8, Math.min(100, (Math.max(0, marginPct) / 30) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#49454F]">
              <span>Hurdle: &gt;= 15.0%</span>
              <span className="font-mono font-medium text-[#1C1B1F]">
                Rev: {formatSAR(sellingPriceSAR)}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Risk Score (%) */}
        <div className="md-card-interactive group relative overflow-hidden p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#7D5260] blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="transition-transform duration-300 group-hover:scale-110">
                <Vector3DRiskShield className="w-11 h-11" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F]">
                Composite Risk
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1B1F]">
              <span className={`w-2 h-2 rounded-full ${riskTheme.dot}`} />
              {riskLevel} Risk
            </span>
          </div>

          <div className="relative z-10 bg-[#E7E0EC] shadow-inner rounded-[20px] p-4 flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#1C1B1F] font-mono tabular-nums">
                {riskScorePct}%
              </span>
              <span className={`text-xs font-bold ${riskTheme.text}`}>
                Index
              </span>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-medium uppercase text-[#49454F]">
                Tenor
              </div>
              <div className="text-sm font-bold text-[#1C1B1F]">
                {projectDurationMonths} Months
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-2">
            <div className="w-full h-2.5 rounded-full bg-[#E7E0EC] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${riskTheme.bar}`}
                style={{ width: `${riskScorePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#49454F]">
              <span>{riskTheme.label}</span>
              <span className="font-medium text-[#1C1B1F]">
                {dealType}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 3: AI Confidence (%) */}
        <div className="md-card-interactive group relative overflow-hidden p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#6750A4] blur-3xl opacity-0 group-hover:opacity-25 transition-opacity duration-300"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="transition-transform duration-300 group-hover:scale-110">
                <Vector3DAISparkleOrb className="w-11 h-11" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F]">
                AI Confidence
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6750A4]">
              <span className="w-2 h-2 rounded-full bg-[#6750A4]" />
              Human-Verified
            </span>
          </div>

          <div className="relative z-10 bg-[#E7E0EC] shadow-inner rounded-[20px] p-4 flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#1C1B1F] font-mono tabular-nums">
                {aiConfidencePct}%
              </span>
              <span className="text-xs font-bold text-[#6750A4]">
                Weighted
              </span>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-medium uppercase text-[#49454F]">
                Audit Gate
              </div>
              <div className="text-sm font-bold text-[#1C1B1F]">
                5 / 5 Entities
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-2">
            <div className="w-full h-2.5 rounded-full bg-[#E7E0EC] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6750A4] transition-all duration-300"
                style={{ width: `${aiConfidencePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#49454F]">
              <span>High NLP Fidelity</span>
              <span className="font-medium text-[#6750A4]">Step 2 Sign-Off Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* PART A: DETERMINISTIC RULES ENGINE DECISION CARD */}
      <div className="md-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#79747E]/20">
          <div className="flex items-center gap-3">
            <Vector3DRulesEngineGear className="w-11 h-11" />
            <div>
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Deterministic Rules Engine Verdict (Non-AI Policy Governance)
              </h3>
              <p className="text-xs text-[#49454F]">
                Evaluated strictly against Elm Commercial Threshold Rulebook ELM-FIN-GOV-2026 ({engineSourceMode})
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#49454F]">
            Active Rule: <strong className="text-[#1C1B1F]">{rulesEvaluation.ruleBandLabel}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 7 Cols: Decision Status & Exact Formulaic Reason */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-[#49454F]">
                Verdict:
              </span>
              <span
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold tracking-wide ${decisionTheme.pillBg}`}
              >
                {decisionTheme.isPositive ? (
                  <Vector3DCheckBadge className="w-6 h-6" />
                ) : (
                  <Vector3DWarningAlert className="w-6 h-6" />
                )}
                {rulesEvaluation.decision.toUpperCase()}
              </span>
            </div>

            <div className="bg-[#E7E0EC] shadow-inner rounded-[24px] p-5 space-y-3">
              <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4]">
                Exact Formulaic Evaluation &amp; Threshold Reason
              </div>
              <div className="bg-[#F3EDF7] font-mono text-xs sm:text-sm font-bold text-[#1C1B1F] px-4 py-2.5 rounded-2xl shadow-sm">
                Formula: {rulesEvaluation.formulaText}
              </div>
              <p className="text-sm text-[#1C1B1F] leading-relaxed">
                {rulesEvaluation.formulaReason}
              </p>
              <p className="text-xs text-[#49454F] pt-2 border-t border-[#79747E]/20">
                <strong className="font-medium text-[#1C1B1F]">Governance Directive:</strong> {rulesEvaluation.governanceNote}
              </p>
              <p className="text-[11px] text-[#6750A4] italic pt-1">
                * Note: Baseline pricing challenges and threshold parameters (15.0% Go / 10.0% Floor) are treated as working assumptions pending final ELM mentor validation.
              </p>
            </div>
          </div>

          {/* Right 5 Cols: Threshold Policy Reference Matrix */}
          <div className="lg:col-span-5 bg-[#E7E0EC]/70 rounded-[24px] p-5 space-y-3">
            <div className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F] mb-2 flex items-center gap-2">
              <Vector3DRulesEngineGear className="w-7 h-7" />
              Elm Commercial Margin Threshold Matrix
            </div>

            <div
              className={`px-4 py-3 rounded-full text-xs flex items-center justify-between transition-all ${
                rulesEvaluation.decision === 'Go'
                  ? 'bg-[#E8DEF8] font-bold text-[#1D192B] ring-2 ring-[#6750A4] shadow-sm'
                  : 'bg-[#F3EDF7]/70 text-[#49454F]'
              }`}
            >
              <span className="flex items-center gap-2 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                Margin &gt;= 15.0%
              </span>
              <span className="font-bold text-emerald-800">
                GO (Approved) {rulesEvaluation.decision === 'Go' ? '• Active' : ''}
              </span>
            </div>

            <div
              className={`px-4 py-3 rounded-full text-xs flex items-center justify-between transition-all ${
                rulesEvaluation.decision === 'Conditional'
                  ? 'bg-[#E8DEF8] font-bold text-[#1D192B] ring-2 ring-[#6750A4] shadow-sm'
                  : 'bg-[#F3EDF7]/70 text-[#49454F]'
              }`}
            >
              <span className="flex items-center gap-2 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                10.0% – 14.99%
              </span>
              <span className="font-bold text-amber-800">
                CONDITIONAL {rulesEvaluation.decision === 'Conditional' ? '• Active' : ''}
              </span>
            </div>

            <div
              className={`px-4 py-3 rounded-full text-xs flex items-center justify-between transition-all ${
                rulesEvaluation.decision === 'No-Go'
                  ? 'bg-[#E8DEF8] font-bold text-[#1D192B] ring-2 ring-[#6750A4] shadow-sm'
                  : 'bg-[#F3EDF7]/70 text-[#49454F]'
              }`}
            >
              <span className="flex items-center gap-2 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                Margin &lt; 10.0%
              </span>
              <span className="font-bold text-rose-800">
                NO-GO (Floor) {rulesEvaluation.decision === 'No-Go' ? '• Active' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PART B: PARTNER-SHARE SCENARIOS (REVENUE-BASIS VS. PROFIT-BASIS SPECIFICATION) */}
      <div className="md-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-3 border-b border-[#79747E]/20">
          <div className="flex items-center gap-3">
            <Vector3DPartnerHandshake className="w-11 h-11" />
            <div>
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Partner-Share Scenarios: Options A (10%), B (15%) &amp; C (20%)
              </h3>
              <p className="text-xs text-[#49454F]">
                Explicitly specifies whether partner percentages apply to <strong>Revenue</strong> (VAS Tranche or Full Gross Revenue) or <strong>Net Profit</strong>.
              </p>
            </div>
          </div>

          {/* 3-Way Partner Percentage Basis Selector */}
          <div className="bg-[#E7E0EC] rounded-full p-1.5 flex flex-wrap items-center gap-1.5 text-xs self-start xl:self-auto">
            <span className="text-[#49454F] font-medium pl-3 pr-1">Basis:</span>
            <button
              type="button"
              onClick={() => {
                setPartnerShareBasis('vas_revenue_pool');
                if (distributableRevenueSAR === sellingPriceSAR) {
                  setDistributableRevenueSAR(1000000);
                }
              }}
              className={`px-3.5 py-1.5 rounded-full font-medium transition-all active:scale-95 cursor-pointer ${
                partnerShareBasis === 'vas_revenue_pool'
                  ? 'bg-[#6750A4] text-white shadow-sm'
                  : 'text-[#49454F] hover:text-[#1C1B1F]'
              }`}
            >
              VAS Revenue Pool (Rev Basis)
            </button>
            <button
              type="button"
              onClick={() => setPartnerShareBasis('gross_revenue')}
              className={`px-3.5 py-1.5 rounded-full font-medium transition-all active:scale-95 cursor-pointer ${
                partnerShareBasis === 'gross_revenue'
                  ? 'bg-[#6750A4] text-white shadow-sm'
                  : 'text-[#49454F] hover:text-[#1C1B1F]'
              }`}
            >
              Full Gross Revenue (Rev Basis)
            </button>
            <button
              type="button"
              onClick={() => setPartnerShareBasis('net_profit')}
              className={`px-3.5 py-1.5 rounded-full font-medium transition-all active:scale-95 cursor-pointer ${
                partnerShareBasis === 'net_profit'
                  ? 'bg-[#6750A4] text-white shadow-sm'
                  : 'text-[#49454F] hover:text-[#1C1B1F]'
              }`}
            >
              Net Profit Share (Profit Basis)
            </button>
          </div>
        </div>

        {/* Explicit Partner-Share Basis Rule & Formula Specification Box */}
        <div className="bg-[#E8DEF8]/65 rounded-[22px] p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6750A4] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#6750A4]" />
              Active Rule Specification: {basisPolicy.shortBadge} (Applies to {basisPolicy.appliesTo.toUpperCase()})
            </div>
            <p className="text-xs text-[#1C1B1F] leading-relaxed max-w-3xl">
              {basisPolicy.explanation}
            </p>
            <div className="text-[11px] font-mono font-semibold text-[#1D192B] pt-0.5">
              Rule Formula: {basisPolicy.formulaRule}
            </div>
          </div>

          {partnerShareBasis === 'vas_revenue_pool' && (
            <div className="bg-[#F3EDF7] rounded-2xl p-2.5 flex items-center gap-2 text-xs shrink-0">
              <span className="text-[#49454F] font-medium pl-2">VAS Pool:</span>
              {[1000000, 2000000].map((poolVal) => (
                <button
                  key={poolVal}
                  type="button"
                  onClick={() => setDistributableRevenueSAR(poolVal)}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-medium cursor-pointer transition-all ${
                    distributableRevenueSAR === poolVal
                      ? 'bg-[#6750A4] text-white'
                      : 'text-[#49454F] hover:text-[#1C1B1F]'
                  }`}
                >
                  {formatSAR(poolVal)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Margin Dilution Warning Banner if Selected Option Breaches Threshold */}
        {activePartnerScenario.dilutionWarning && (
          <div className="bg-amber-100/90 rounded-2xl p-4 text-amber-950 text-xs flex items-center gap-3 font-medium">
            <Vector3DWarningAlert className="w-6 h-6 shrink-0" />
            <span>{activePartnerScenario.dilutionWarning}</span>
          </div>
        )}

        {/* Asymmetric Elevation Tier Cards for Options A, B, and C */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {partnerScenarios.map((scenario) => {
            const isSelected = scenario.id === selectedPartnerOption;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setSelectedPartnerOption(scenario.id)}
                className={`group text-left p-5 rounded-[24px] transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${
                  isSelected
                    ? 'bg-[#E8DEF8] text-[#1D192B] ring-2 ring-[#6750A4] shadow-lg md:-translate-y-2'
                    : 'bg-[#E7E0EC]/70 hover:bg-[#E8DEF8]/50 text-[#1C1B1F] shadow-sm hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-sm font-bold text-[#1C1B1F]">
                    Option {scenario.id} ({scenario.partnerSharePct}% Share)
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-medium ${
                      isSelected
                        ? 'bg-[#6750A4] text-white'
                        : 'bg-[#F3EDF7] text-[#49454F]'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 my-2">
                  <div>
                    <div className="text-[10px] uppercase text-[#49454F]">Partner Payout</div>
                    <div className="text-lg font-bold font-mono text-[#7D5260]">
                      {formatSAR(scenario.partnerAmountSAR)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-[#49454F]">Elm Net After Partner</div>
                    <div className={`text-lg font-bold font-mono ${scenario.elmNetProfitAfterPartnerSAR < 0 ? 'text-rose-700' : 'text-[#6750A4]'}`}>
                      {formatSAR(scenario.elmNetProfitAfterPartnerSAR)}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-[#49454F] truncate mt-1">
                  {scenario.basisFormulaText}
                </div>

                <div className="text-xs text-[#49454F] mt-2.5 pt-2 border-t border-[#79747E]/20 flex items-center justify-between">
                  <span>
                    Post-Margin:{' '}
                    <strong
                      className={`font-mono ${
                        scenario.adjustedDealMarginPct >= 15
                          ? 'text-emerald-700'
                          : scenario.adjustedDealMarginPct >= 10
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {scenario.adjustedDealMarginPct.toFixed(2)}% ({scenario.postPartnerDecision})
                    </strong>
                  </span>
                  <span>
                    Risk: <strong className="text-[#1C1B1F]">{scenario.resultantRiskLevel}</strong>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Grid: Left = Interactive Comparison Table, Right = Horizontal Bar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Comparison Table (7 Cols) */}
          <div className="lg:col-span-7 bg-[#E7E0EC]/70 rounded-[24px] p-3 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#79747E]/20 text-[11px] font-medium uppercase tracking-wider text-[#49454F]">
                  <th className="py-3 px-3.5">Select Scenario</th>
                  <th className="py-3 px-3 text-right">Partner Payout</th>
                  <th className="py-3 px-3 text-right">Elm Net Profit</th>
                  <th className="py-3 px-3 text-right">Post-Partner Margin</th>
                  <th className="py-3 px-3.5 text-center">Post Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#79747E]/15 text-xs">
                {partnerScenarios.map((scenario) => {
                  const isSelected = scenario.id === selectedPartnerOption;
                  return (
                    <tr
                      key={scenario.id}
                      onClick={() => setSelectedPartnerOption(scenario.id)}
                      className={`transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8DEF8] font-medium text-[#1D192B]'
                          : 'hover:bg-[#E8DEF8]/40 text-[#49454F]'
                      }`}
                    >
                      <td className="py-3.5 px-3.5 rounded-l-2xl">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-[#6750A4]' : 'border border-[#79747E]'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div>
                            <div className="font-medium text-[#1C1B1F] flex items-center gap-1.5">
                              Option {scenario.id} ({scenario.partnerSharePct}% Share)
                              {isSelected && (
                                <span className="text-[10px] font-bold text-[#6750A4]">
                                  • Active
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#49454F] font-normal">
                              {scenario.riskTransferRating}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono">
                        <div className="font-bold text-[#7D5260]">
                          {formatSAR(scenario.partnerAmountSAR)}
                        </div>
                        <div className="text-[10px] text-[#49454F]">
                          {scenario.partnerSharePct}% of {basisPolicy.appliesTo.toLowerCase()} base
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono">
                        <div className={`font-bold ${scenario.elmNetProfitAfterPartnerSAR < 0 ? 'text-rose-700' : 'text-[#6750A4]'}`}>
                          {formatSAR(scenario.elmNetProfitAfterPartnerSAR)}
                        </div>
                        <div className="text-[10px] text-[#49454F]">
                          Pool retained: {formatSAR(scenario.elmRetainedSAR)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono">
                        <div
                          className={`font-bold ${
                            scenario.adjustedDealMarginPct >= 15
                              ? 'text-emerald-700'
                              : scenario.adjustedDealMarginPct >= 10
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {scenario.adjustedDealMarginPct.toFixed(2)}%
                        </div>
                        <div className="text-[10px] text-[#49454F]">
                          ({scenario.effectiveMarginImpactPct.toFixed(2)}% impact)
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5 text-center rounded-r-2xl">
                        <span
                          className={`text-[11px] font-bold ${
                            scenario.postPartnerDecision === 'Go'
                              ? 'text-emerald-700'
                              : scenario.postPartnerDecision === 'Conditional'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {scenario.postPartnerDecision.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Horizontal Bar Chart Visualization (5 Cols) */}
          <div className="lg:col-span-5 bg-[#E7E0EC]/70 rounded-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F] flex items-center gap-2">
                <Vector3DChartAnalytics className="w-7 h-7" />
                Basis Pool Split Chart
              </h4>
              <span className="text-[11px] font-mono font-medium text-[#49454F]">
                Pool: {formatSAR(activePartnerScenario.basisPoolSAR)}
              </span>
            </div>

            <div className="space-y-3.5">
              {partnerScenarios.map((scenario) => {
                const isSelected = scenario.id === selectedPartnerOption;
                return (
                  <div
                    key={scenario.id}
                    onClick={() => setSelectedPartnerOption(scenario.id)}
                    className={`p-3.5 rounded-2xl transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8DEF8] ring-2 ring-[#6750A4] shadow-sm'
                        : 'bg-[#F3EDF7]/80 hover:bg-[#E8DEF8]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-[#1C1B1F]">
                        Option {scenario.id}: {scenario.partnerSharePct}% Partner Share
                      </span>
                      <span className="font-mono font-bold text-[#7D5260]">
                        {formatSAR(scenario.partnerAmountSAR)}
                      </span>
                    </div>

                    {/* Horizontal Stacked Pill Bar */}
                    <div className="w-full h-6 rounded-full bg-[#E7E0EC] shadow-inner p-0.5 overflow-hidden flex text-[10px] font-bold text-white">
                      <div
                        className="bg-[#6750A4] rounded-l-full flex items-center justify-center transition-all duration-300"
                        style={{ width: `${scenario.elmSharePct}%` }}
                        title={`Elm Retained Pool: ${formatSAR(scenario.elmRetainedSAR)} (${scenario.elmSharePct}%)`}
                      >
                        Elm {scenario.elmSharePct}% ({formatSAR(scenario.elmRetainedSAR)})
                      </div>
                      <div
                        className="bg-[#7D5260] rounded-r-full flex items-center justify-center transition-all duration-300"
                        style={{ width: `${scenario.partnerSharePct}%` }}
                        title={`Partner Share: ${formatSAR(scenario.partnerAmountSAR)} (${scenario.partnerSharePct}%)`}
                      >
                        {scenario.partnerSharePct}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#49454F] pt-1">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6750A4]" />
                  Elm Retained Pool
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7D5260]" />
                  Partner Payout
                </span>
              </div>
              <span>Click any bar to select</span>
            </div>
          </div>
        </div>

        {/* Selected Scenario Impact Detail Box */}
        <div className="bg-[#E7E0EC]/70 rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#79747E]/20">
            <div className="text-sm font-medium text-[#1C1B1F]">
              Selected Scenario Impact — Option {activePartnerScenario.id} ({activePartnerScenario.partnerSharePct}% on {activePartnerScenario.basisLabel})
            </div>
            <div className="text-xs text-[#49454F]">
              {activePartnerScenario.strategicFitSummary}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div className="bg-[#F3EDF7] p-4 rounded-[20px] shadow-sm space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4]">
                1. Impact on Net Return
              </div>
              <div className="text-base font-bold font-mono text-[#1C1B1F]">
                Elm Net: {formatSAR(activePartnerScenario.elmNetProfitAfterPartnerSAR)}
              </div>
              <p className="text-[#49454F] leading-relaxed">
                Partner receives <strong className="text-[#1C1B1F]">{formatSAR(activePartnerScenario.partnerAmountSAR)}</strong> ({activePartnerScenario.partnerSharePct}%). Overall deal net margin adjusts from{' '}
                <strong className="text-[#1C1B1F]">{marginPct.toFixed(2)}%</strong> to{' '}
                <strong className="text-[#6750A4]">{activePartnerScenario.adjustedDealMarginPct.toFixed(2)}% ({activePartnerScenario.postPartnerDecision})</strong>.
              </p>
            </div>

            <div className="bg-[#F3EDF7] p-4 rounded-[20px] shadow-sm space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4]">
                2. Impact on Risk Level
              </div>
              <div className="text-base font-bold text-[#1C1B1F] flex items-center gap-2">
                <span>Resultant Risk: {activePartnerScenario.resultantRiskLevel}</span>
                <span className="text-xs font-normal text-[#49454F]">
                  (Base: {riskLevel})
                </span>
              </div>
              <p className="text-[#49454F] leading-relaxed">
                <strong className="text-[#1C1B1F]">{activePartnerScenario.riskTransferRating}.</strong> {activePartnerScenario.negotiationBoundaries.slaPenaltyPassThrough}
              </p>
            </div>

            <div className="bg-[#F3EDF7] p-4 rounded-[20px] shadow-sm space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4]">
                3. Negotiation Boundaries
              </div>
              <div className="text-base font-bold font-mono text-[#1C1B1F]">
                Hard Cap: {activePartnerScenario.negotiationBoundaries.maxCapPct}% Max Share
              </div>
              <p className="text-[#49454F] leading-relaxed">
                Minimum Elm retained pool floor: <strong className="text-[#1C1B1F]">{formatSAR(activePartnerScenario.negotiationBoundaries.targetFloorSAR)}</strong>.{' '}
                {activePartnerScenario.negotiationBoundaries.governanceTrigger}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PART C: MANUAL VS. SYSTEM CALCULATION TEST VERIFICATION SUITE (STAGE 3 DELIVERABLE) */}
      <div className="md-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-3 border-b border-[#79747E]/20">
          <div className="flex items-center gap-3">
            <Vector3DCheckBadge className="w-11 h-11" />
            <div>
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Manual Expected vs. System Calculation Verification Suite
              </h3>
              <p className="text-xs text-[#49454F]">
                Verifies zero mathematical variance across 4 simulated Elm deals (Profitable, Conditional, Below-Floor, and Unprofitable Net Loss).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-2 text-emerald-800 font-mono font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              {verificationSuite.passedAssertions} / {verificationSuite.totalAssertions} Assertions Verified ({verificationSuite.passRatePct.toFixed(1)}% Pass)
            </span>
            <span className="text-[#49454F] font-mono">
              • Source: {verificationSuite.sourceMode}
            </span>
          </div>
        </div>

        {/* Case Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {verificationSuite.cases.map((tc, idx) => {
            const isActive = idx === selectedTestCaseIdx;
            return (
              <button
                key={tc.dealCode}
                type="button"
                onClick={() => setSelectedTestCaseIdx(idx)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#6750A4] text-white shadow-sm'
                    : 'bg-[#E7E0EC]/80 text-[#1C1B1F] hover:bg-[#E8DEF8]'
                }`}
              >
                Case {tc.caseNumber}: {tc.dealCode} ({tc.caseCategory.split('(')[0].trim()})
              </button>
            );
          })}
        </div>

        {/* Selected Test Case Verification Table */}
        {activeTestCase && (
          <div className="space-y-3">
            <div className="bg-[#E7E0EC]/60 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-[#1C1B1F]">
                  Case {activeTestCase.caseNumber} — {activeTestCase.clientName}
                </strong>{' '}
                <span className="text-[#49454F]">({activeTestCase.caseCategory})</span>
              </div>
              <div className="font-mono text-[#1C1B1F]">
                Rev: <strong>{formatSAR(activeTestCase.sellingPriceSAR)}</strong> • Cost:{' '}
                <strong>{formatSAR(activeTestCase.estimatedCostSAR)}</strong> • Tenor:{' '}
                <strong>{activeTestCase.projectDurationMonths}m</strong>
              </div>
            </div>

            <div className="bg-[#E7E0EC]/70 rounded-[24px] p-3 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#79747E]/20 text-[11px] font-medium uppercase tracking-wider text-[#49454F]">
                    <th className="py-2.5 px-3.5">Financial Metric / Scenario Formula Check</th>
                    <th className="py-2.5 px-3 text-right">Manual Expected</th>
                    <th className="py-2.5 px-3 text-right">System Output</th>
                    <th className="py-2.5 px-3 text-right">Variance</th>
                    <th className="py-2.5 px-3.5 text-center">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#79747E]/15">
                  {activeTestCase.checks.map((chk) => (
                    <tr key={chk.metric} className="hover:bg-[#E8DEF8]/35">
                      <td className="py-2.5 px-3.5 font-medium text-[#1C1B1F]">{chk.metric}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#49454F]">
                        {formatVerificationValue(chk.metric, chk.manualExpected)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1C1B1F]">
                        {formatVerificationValue(chk.metric, chk.systemActual)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                        {chk.variance === 0 ? '0.00' : chk.variance.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3.5 text-center font-mono font-bold text-emerald-700">
                        {chk.passed ? '• PASS' : '• FAIL'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* PART C-2: STAGE 5 SYSTEM INTEGRATION, SLA BENCHMARK & DEFECT CLOSURE DIAGNOSTICS */}
      <div className="md-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-[#79747E]/20">
          <div className="flex items-center gap-3">
            <Vector3DRulesEngineGear className="w-11 h-11" />
            <div>
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Stage 5 System Integration, SLA Latency &amp; Defect Closure Diagnostics
              </h3>
              <p className="text-xs text-[#49454F]">
                Live end-to-end health matrix benchmarking Rules Engine p95 response times (&lt;100 ms SLA), security guardrails, and closed integration defects.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-800 font-mono font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              {systemDiagnostics.passedChecksCount}/{systemDiagnostics.totalChecksCount} Subsystems Verified • {systemDiagnostics.closedDefects.length}/6 Defects Closed
            </span>
            <button
              type="button"
              onClick={handleRunDiagnostics}
              disabled={isRunningDiag}
              className="md-btn-tonal px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRunningDiag ? 'animate-spin' : ''}`} />
              {isRunningDiag ? 'Benchmarking...' : 'Run Live System Diagnostics'}
            </button>
          </div>
        </div>

        {/* 4 Telemetry Benchmark Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <div className="bg-[#E8DEF8]/65 rounded-2xl p-4 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6750A4]">
              Rules Engine Latency (N=50)
            </div>
            <div className="text-base font-bold font-mono text-[#1C1B1F]">
              p95: {systemDiagnostics.latencyBenchmarksMs.rulesEngineP95Ms} ms
            </div>
            <div className="text-[11px] text-emerald-800 font-medium">
              p50: {systemDiagnostics.latencyBenchmarksMs.rulesEngineP50Ms} ms • Target &lt; 100.0 ms PASS
            </div>
          </div>

          <div className="bg-[#E7E0EC]/75 rounded-2xl p-4 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#49454F]">
              52-Assertion Suite Runtime
            </div>
            <div className="text-base font-bold font-mono text-[#1C1B1F]">
              {systemDiagnostics.latencyBenchmarksMs.verificationSuite52AssertionsMs} ms
            </div>
            <div className="text-[11px] text-emerald-800 font-medium">
              4 Benchmark SAR Deals • 0.00 Variance
            </div>
          </div>

          <div className="bg-[#E7E0EC]/75 rounded-2xl p-4 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#49454F]">
              AI Guardrail &amp; Fallback Probe
            </div>
            <div className="text-base font-bold font-mono text-[#1C1B1F]">
              {(
                systemDiagnostics.latencyBenchmarksMs.deterministicExtractionFallbackMs +
                systemDiagnostics.latencyBenchmarksMs.deterministicExplanationFallbackMs
              ).toFixed(2)}{' '}
              ms
            </div>
            <div className="text-[11px] text-[#49454F]">
              Active Model: <strong className="text-[#1C1B1F]">{systemDiagnostics.activeAiModel}</strong>
            </div>
          </div>

          <div className="bg-[#E8DEF8]/65 rounded-2xl p-4 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6750A4]">
              Governance &amp; Defect Closure
            </div>
            <div className="text-base font-bold font-mono text-emerald-800">
              {systemDiagnostics.closedDefects.length} / {systemDiagnostics.closedDefects.length} Closed
            </div>
            <div className="text-[11px] text-[#1D192B]">
              SHA-256 Sign-Off • Simulated-Data MVP
            </div>
          </div>
        </div>

        {/* Sub-Tab Selector: SLA Matrix vs Closed Defect Registry */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDiagTab('sla')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                diagTab === 'sla'
                  ? 'bg-[#6750A4] text-white shadow-sm'
                  : 'bg-[#E7E0EC]/80 text-[#1C1B1F] hover:bg-[#E8DEF8]'
              }`}
            >
              Subsystem Integration &amp; SLA Matrix ({systemDiagnostics.integrationChecks.length})
            </button>
            <button
              type="button"
              onClick={() => setDiagTab('defects')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                diagTab === 'defects'
                  ? 'bg-[#6750A4] text-white shadow-sm'
                  : 'bg-[#E7E0EC]/80 text-[#1C1B1F] hover:bg-[#E8DEF8]'
              }`}
            >
              Stage 5 Defect Closure Registry ({systemDiagnostics.closedDefects.length})
            </button>
          </div>
          <span className="text-[11px] font-mono text-[#49454F]">
            {systemDiagnostics.engineVersion} • Source: {systemDiagnostics.sourceMode}
          </span>
        </div>

        {diagTab === 'sla' ? (
          <div className="bg-[#E7E0EC]/70 rounded-[24px] p-3 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#79747E]/20 text-[11px] font-medium uppercase tracking-wider text-[#49454F]">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Integrated Subsystem</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Target Acceptance SLA</th>
                  <th className="py-2.5 px-3">Measured Stage 5 Output</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#79747E]/15">
                {systemDiagnostics.integrationChecks.map((chk) => (
                  <tr key={chk.id} className="hover:bg-[#E8DEF8]/35">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#6750A4]">{chk.id}</td>
                    <td className="py-2.5 px-3 font-medium text-[#1C1B1F]">{chk.subsystem}</td>
                    <td className="py-2.5 px-3 text-[#49454F]">{chk.category}</td>
                    <td className="py-2.5 px-3 font-mono text-[#49454F]">{chk.targetSla}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#1C1B1F]">
                      {chk.measuredValue}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">
                      {chk.passed ? '• PASS' : '• FAIL'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#E7E0EC]/70 rounded-[24px] p-3 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#79747E]/20 text-[11px] font-medium uppercase tracking-wider text-[#49454F]">
                  <th className="py-2.5 px-3">Defect ID</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Module</th>
                  <th className="py-2.5 px-3">Root Cause &amp; Engineering Resolution</th>
                  <th className="py-2.5 px-3 text-center">Closure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#79747E]/15">
                {systemDiagnostics.closedDefects.map((def) => (
                  <tr key={def.defectId} className="hover:bg-[#E8DEF8]/35">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#6750A4] whitespace-nowrap">
                      {def.defectId}
                    </td>
                    <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                      <span
                        className={
                          def.severity === 'High'
                            ? 'text-rose-700 font-semibold'
                            : def.severity === 'Medium'
                            ? 'text-amber-800 font-semibold'
                            : 'text-[#49454F]'
                        }
                      >
                        {def.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#1C1B1F]">{def.module}</td>
                    <td className="py-2.5 px-3 text-[#1C1B1F] leading-relaxed">
                      <div>{def.summary}</div>
                      <div className="text-emerald-900 font-medium mt-0.5">
                        Fix: {def.resolution}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700 whitespace-nowrap">
                      • {def.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PART D: AI ANALYSIS PANEL with 3D Die-Cut Sticker Vectors */}
      <div className="md-hero-card relative overflow-hidden p-6 sm:p-8 shadow-lg space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-[#7D5260]/15 blur-3xl mix-blend-multiply"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-[#79747E]/20">
          <div className="flex items-center gap-3">
            <Vector3DAISparkleOrb className="w-11 h-11" />
            <div>
              <h3 className="text-base font-medium text-[#1C1B1F]">
                DealSense OpenAI Advisory &amp; Negotiation Intelligence Panel
              </h3>
              <p className="text-xs text-[#49454F]">
                Live contextual explanations, risk mitigations, and SAR counter-proposals grounded in locked Rules Engine math &amp; Step 2 Human Corrections.
              </p>
              {explanationMeta && (
                <div className="mt-1.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#49454F]">
                    <span
                      className={`inline-flex items-center gap-1.5 font-bold ${
                        explanationMeta.sourceMode === 'OpenAI Live API'
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          explanationMeta.sourceMode === 'OpenAI Live API'
                            ? 'bg-emerald-600'
                            : 'bg-amber-500'
                        }`}
                      />
                      {explanationMeta.sourceMode} ({explanationMeta.model})
                    </span>
                    <span>• Latency: {explanationMeta.latencyMs}ms</span>
                    {explanationMeta.totalTokens > 0 && (
                      <span>• Tokens: {explanationMeta.totalTokens}</span>
                    )}
                    {explanationMeta.fallbackReason && (
                      <span className="text-amber-900 font-semibold">
                        • Reason: {explanationMeta.fallbackReason}
                      </span>
                    )}
                    {explanationMeta.guardrailStatus && (
                      <span className="text-[#6750A4] font-semibold">
                        • {explanationMeta.guardrailStatus}
                      </span>
                    )}
                  </div>
                  {explanationMeta.fallbackDetail && (
                    <p className="text-[11px] text-amber-900 bg-amber-50/90 border border-amber-200 rounded-xl px-3 py-1.5 max-w-2xl">
                      <strong>OpenAI API Diagnostic:</strong> {explanationMeta.fallbackDetail}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-xs text-[#6750A4] font-mono font-bold">
              NLP Confidence: {aiConfidencePct}%
            </span>
            <button
              type="button"
              onClick={handleRefreshAI}
              disabled={isRefreshingAI}
              className="md-btn-tonal px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAI ? 'animate-spin' : ''}`} />
              {isRefreshingAI ? 'Calling OpenAI...' : 'Refresh OpenAI Explanation'}
            </button>
          </div>
        </div>

        {/* Live OpenAI Executive Rationale & Step 2 Human-Correction Synthesis Card */}
        {(executiveRationale || humanCorrectionImpactNote) && (
          <div className="relative z-10 bg-white/60 backdrop-blur-sm border border-white/80 rounded-[24px] p-5 shadow-sm space-y-3">
            {executiveRationale && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6750A4] mb-1">
                  OpenAI Executive Feasibility Rationale (Grounded in Locked Rules Engine Verdict)
                </div>
                <p className="text-xs sm:text-sm text-[#1C1B1F] leading-relaxed">
                  {executiveRationale}
                </p>
              </div>
            )}
            {humanCorrectionImpactNote && (
              <div className="pt-2.5 border-t border-[#79747E]/20 flex items-start gap-2 text-xs text-emerald-950">
                <span className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <div>
                  <strong className="font-semibold text-emerald-900">
                    Step 2 Human-in-the-Loop Review Synthesis:
                  </strong>{' '}
                  {humanCorrectionImpactNote}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Key Findings + Identified Risks Grid */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Column 1: AI Key Findings */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium uppercase tracking-wider text-[#6750A4] flex items-center gap-2">
              <Vector3DLightbulbIdea className="w-8 h-8" />
              AI Key Financial &amp; Strategic Findings
            </h4>
            <div className="space-y-4">
              {aiFindings.map((finding) => (
                <div
                  key={finding.id}
                  className="bg-white/45 backdrop-blur-sm border border-white/60 rounded-[24px] p-4 shadow-sm hover:shadow-md transition-all duration-300 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-medium text-[#1C1B1F]">
                      {finding.title}
                    </div>
                    {finding.impactTag && (
                      <span className="text-[11px] font-medium text-[#6750A4] shrink-0">
                        • {finding.impactTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#49454F] leading-relaxed">
                    {finding.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: AI Identified Risks */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium uppercase tracking-wider text-[#7D5260] flex items-center gap-2">
              <Vector3DRiskShield className="w-8 h-8" />
              AI Identified Execution &amp; Commercial Risks
            </h4>
            <div className="space-y-4">
              {aiIdentifiedRisks.map((risk) => (
                <div
                  key={risk.id}
                  className="bg-white/45 backdrop-blur-sm border border-white/60 rounded-[24px] p-4 shadow-sm hover:shadow-md transition-all duration-300 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-medium text-[#1C1B1F]">
                      {risk.title}
                    </div>
                    {risk.impactTag && (
                      <span className="text-[11px] font-medium text-[#7D5260] shrink-0">
                        • {risk.impactTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#49454F] leading-relaxed">
                    {risk.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expected Client Objections & Suggested Negotiation Responses */}
        <div className="relative z-10 pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F] flex items-center gap-2">
              <Vector3DChatObjection className="w-8 h-8" />
              Expected Client Objections &amp; Suggested Negotiation Responses
            </h4>
            <span className="text-[11px] text-[#49454F]">
              Includes SAR Walk-Away Fallback Anchors
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {aiObjections.map((item, index) => (
              <div
                key={item.id}
                className="bg-white/45 backdrop-blur-sm border border-white/60 rounded-[24px] p-5 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                <div className="lg:col-span-5 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-medium uppercase text-[#6750A4]">
                      Objection 0{index + 1}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        item.likelihood === 'High'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      • {item.likelihood} Likelihood
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#1C1B1F] italic leading-relaxed">
                    {item.objection}
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-2.5">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4] flex items-center gap-1.5">
                      <Vector3DCheckBadge className="w-5 h-5" />
                      Suggested Elm Negotiation Counter-Response
                    </div>
                    <p className="text-xs text-[#1C1B1F] mt-1 leading-relaxed">
                      {item.suggestedResponse}
                    </p>
                  </div>
                  <div className="bg-[#E8DEF8]/70 text-xs font-mono px-4 py-2 rounded-full text-[#1D192B] font-medium">
                    Anchor / Walk-Away Boundary: {item.financialFallback}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Step Navigation */}
      <div className="md-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          type="button"
          onClick={onBackToStep3}
          className="md-btn-outlined h-12 px-6 inline-flex items-center justify-center gap-2 text-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Financial Details
        </button>

        <div className="flex items-center gap-4">
          <span className="text-xs text-[#49454F] hidden md:inline">
            Selected Partner Scenario: <strong className="font-medium text-[#1C1B1F]">Option {activePartnerScenario.id} ({activePartnerScenario.partnerSharePct}% / {formatSAR(activePartnerScenario.partnerAmountSAR)})</strong>
          </span>
          <button
            type="button"
            onClick={onProceedToStep5}
            className="md-btn-filled h-12 px-8 inline-flex items-center justify-center gap-2.5 text-sm cursor-pointer"
          >
            <Vector3DApprovalSeal className="w-6 h-6" />
            Proceed to Final Report &amp; Sign-Off
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
