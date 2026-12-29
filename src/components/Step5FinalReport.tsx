import React, { useState } from 'react';
import {
  ArrowLeft,
  Lock,
  RotateCcw,
} from 'lucide-react';
import {
  AIInsightItem,
  ClientType,
  DealExtractedData,
  DealType,
  DecisionOutcome,
  ExecutiveSignOffRecord,
  ObjectionResponsePair,
  PartnerOptionId,
  PartnerShareBasis,
  RiskLevel,
} from '../types';
import {
  buildPartnerScenarios,
  calculateCostRatioPct,
  calculateMarginPct,
  calculateNetProfitSAR,
  calculateNpvUniformCashflowSAR,
  calculateOverallAiConfidence,
  calculateRiskScorePct,
  calculateRoiMarkupPct,
  calculateThresholdTargetPrices,
  computeCostBreakdown,
  computeLocalSignOffHash,
  evaluateRulesEngineDecision,
  formatSAR,
  generateDynamicJustificationNote,
  getPartnerBasisExplanation,
} from '../utils/dealEngine';
import {
  Vector3DApprovalSeal,
  Vector3DExecutiveSign,
  Vector3DPrinterDoc,
  Vector3DCheckBadge,
  Vector3DWarningAlert,
  Vector3DDecisionStamp,
} from './Vector3DIcons';

interface Step5FinalReportProps {
  dealCode: string;
  clientName: string;
  clientType: ClientType;
  businessCaseSummary: string;
  dealType: DealType;
  projectDurationMonths: number;
  estimatedCostSAR: number;
  sellingPriceSAR: number;
  riskLevel: RiskLevel;
  extractedData: DealExtractedData;
  distributableRevenueSAR: number;
  partnerShareBasis: PartnerShareBasis;
  selectedPartnerOption: PartnerOptionId;
  aiFindings: AIInsightItem[];
  aiIdentifiedRisks: AIInsightItem[];
  aiObjections: ObjectionResponsePair[];
  executiveRationale: string | null;
  humanCorrectionImpactNote: string | null;
  humanAuditId: string | null;
  signOffMode: 'approve' | 'override';
  setSignOffMode: (val: 'approve' | 'override') => void;
  overrideDecision: DecisionOutcome;
  setOverrideDecision: (val: DecisionOutcome) => void;
  justificationNote: string;
  setJustificationNote: (val: string) => void;
  isSignedOff: boolean;
  setIsSignedOff: (val: boolean) => void;
  signOffRecord: ExecutiveSignOffRecord | null;
  onRecordBackendSignOff: (params: {
    consultantName: string;
    signOffMode: 'approve' | 'override';
    overrideDecision: DecisionOutcome;
    justificationNote: string;
  }) => Promise<ExecutiveSignOffRecord>;
  onBackToStep4: () => void;
}

export const Step5FinalReport: React.FC<Step5FinalReportProps> = ({
  dealCode,
  clientName,
  clientType,
  businessCaseSummary,
  dealType,
  projectDurationMonths,
  estimatedCostSAR,
  sellingPriceSAR,
  riskLevel,
  extractedData,
  distributableRevenueSAR,
  partnerShareBasis,
  selectedPartnerOption,
  aiFindings,
  aiIdentifiedRisks,
  aiObjections,
  executiveRationale,
  humanCorrectionImpactNote,
  humanAuditId,
  signOffMode,
  setSignOffMode,
  overrideDecision,
  setOverrideDecision,
  justificationNote,
  setJustificationNote,
  isSignedOff,
  setIsSignedOff,
  signOffRecord,
  onRecordBackendSignOff,
  onBackToStep4,
}) => {
  const currentAstDateUpper = new Date()
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
  const initialAstTimestamp = `${new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, 16:00 AST`;

  const [justificationError, setJustificationError] = useState('');
  const [signedTimestamp, setSignedTimestamp] = useState<string>(initialAstTimestamp);
  const [isRecordingSignOff, setIsRecordingSignOff] = useState<boolean>(false);
  const [consultantName, setConsultantName] = useState<string>(
    'Faisal Al-Harbi — Principal Commercial Advisor (Elm Digital Strategy)'
  );

  const marginPct = calculateMarginPct(sellingPriceSAR, estimatedCostSAR);
  const netProfitSAR = calculateNetProfitSAR(sellingPriceSAR, estimatedCostSAR);
  const costRatioPct = calculateCostRatioPct(sellingPriceSAR, estimatedCostSAR);
  const roiMarkupPct = calculateRoiMarkupPct(sellingPriceSAR, estimatedCostSAR);
  const costBreakdown = computeCostBreakdown(estimatedCostSAR);
  const thresholdPrices = calculateThresholdTargetPrices(estimatedCostSAR);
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
  const selectedScenario =
    partnerScenarios.find((s) => s.id === selectedPartnerOption) || partnerScenarios[1];

  const finalEffectiveDecision: DecisionOutcome =
    signOffMode === 'approve' ? rulesEvaluation.decision : overrideDecision;

  const npvNetProfitSAR =
    calculateNpvUniformCashflowSAR(sellingPriceSAR, projectDurationMonths) -
    calculateNpvUniformCashflowSAR(estimatedCostSAR, projectDurationMonths);

  const previewSealHash =
    signOffRecord?.verificationHash ||
    computeLocalSignOffHash(
      `${dealCode}|${clientName}|${rulesEvaluation.decision}|${finalEffectiveDecision}|${marginPct.toFixed(
        2
      )}|${selectedPartnerOption}|${partnerShareBasis}|${
        humanAuditId || 'STEP2-VERIFIED'
      }|${consultantName}|${justificationNote.trim()}`
    );

  const getDocumentStatusTextClass = (decision: DecisionOutcome) => {
    if (decision === 'Go') return 'text-emerald-800 bg-emerald-50 border-emerald-700';
    if (decision === 'Conditional') return 'text-amber-900 bg-amber-50 border-amber-700';
    return 'text-rose-800 bg-rose-50 border-rose-700';
  };

  const handleSelectOverrideMode = () => {
    setSignOffMode('override');
    setIsSignedOff(false);
    if (overrideDecision === rulesEvaluation.decision) {
      const nextStatus: DecisionOutcome =
        rulesEvaluation.decision === 'Go'
          ? 'Conditional'
          : rulesEvaluation.decision === 'Conditional'
          ? 'Go'
          : 'Conditional';
      setOverrideDecision(nextStatus);
    }
  };

  const handleConfirmSignOff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (justificationNote.trim().length < 5) {
      setJustificationError(
        'A mandatory justification note (at least 5 characters) is required before locking executive sign-off.'
      );
      return;
    }
    setJustificationError('');
    setIsRecordingSignOff(true);
    try {
      await onRecordBackendSignOff({
        consultantName,
        signOffMode,
        overrideDecision,
        justificationNote,
      });
      const nowStr = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      setSignedTimestamp(`${nowStr} AST`);
      setIsSignedOff(true);
    } finally {
      setIsRecordingSignOff(false);
    }
  };

  const handlePrintReport = () => {
    if (!justificationNote.trim()) {
      setJustificationError(
        'Please enter a mandatory justification note before printing or exporting the report.'
      );
      return;
    }
    setJustificationError('');
    window.print();
  };

  return (
    <div className="space-y-8 print:space-y-0">
      {/* ===================================================================== */}
      {/* INTERACTIVE CONTROLS & HUMAN-IN-THE-LOOP SIGN-OFF PANEL (Screen Only) */}
      {/* ===================================================================== */}
      <div className="no-print md-hero-card relative overflow-hidden p-6 sm:p-8 space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />

        {/* Top Header Bar */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-[#79747E]/20">
          <div className="flex items-center gap-4">
            <Vector3DApprovalSeal className="w-16 h-16 hidden sm:block shrink-0" />
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4] mb-1">
                Step 5 of 5 • Human-in-the-Loop Sign-Off &amp; Printable Financial Summary
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1B1F]">
                Final Financial Summary &amp; Executive Decision Sign-Off
              </h2>
              <p className="text-sm text-[#49454F] mt-1">
                Complete the Human-in-the-Loop decision controls below. Your sign-off updates the formal printable memorandum document underneath in real time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToStep4}
              className="md-btn-outlined h-12 px-6 inline-flex items-center gap-2 text-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Analysis
            </button>

            <button
              type="button"
              onClick={handlePrintReport}
              className="md-btn-filled h-12 px-7 inline-flex items-center gap-2 text-xs cursor-pointer"
            >
              <Vector3DPrinterDoc className="w-6 h-6" />
              Download / Print Report
            </button>
          </div>
        </div>

        {/* Interactive Human-in-the-Loop Sign-Off Form */}
        <form onSubmit={handleConfirmSignOff} noValidate className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Vector3DExecutiveSign className="w-10 h-10" />
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Human-in-the-Loop Sign-Off Controls
              </h3>
            </div>
            {isSignedOff && (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium bg-[#E8DEF8] text-[#1D192B] shadow-sm">
                <Lock className="w-3.5 h-3.5 text-[#6750A4]" />
                Sign-Off Recorded ({signedTimestamp})
              </span>
            )}
          </div>

          {/* Decision Radio Options: Approve vs Override */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label
              onClick={() => {
                setSignOffMode('approve');
                setIsSignedOff(false);
              }}
              className={`p-5 rounded-[24px] cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] flex items-start gap-3.5 ${
                signOffMode === 'approve'
                  ? 'bg-[#E8DEF8] text-[#1D192B] ring-2 ring-[#6750A4] shadow-md'
                  : 'bg-[#E7E0EC]/70 hover:bg-[#E8DEF8]/50 text-[#1C1B1F]'
              }`}
            >
              <div
                className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  signOffMode === 'approve' ? 'bg-[#6750A4]' : 'border-2 border-[#79747E]'
                }`}
              >
                {signOffMode === 'approve' && <span className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#1C1B1F]">
                    Approve AI Recommendation
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    • Verdict: {rulesEvaluation.decision.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-[#49454F] mt-1.5 leading-relaxed">
                  Endorse the deterministic Rules Engine verdict ({rulesEvaluation.decision}) and selected Partner Scenario (Option {selectedScenario.id} — {selectedScenario.partnerSharePct}% {basisPolicy.appliesTo}-Basis / {formatSAR(selectedScenario.partnerAmountSAR)}).
                </p>
              </div>
            </label>

            <label
              onClick={handleSelectOverrideMode}
              className={`p-5 rounded-[24px] cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] flex items-start gap-3.5 ${
                signOffMode === 'override'
                  ? 'bg-[#E8DEF8] text-[#1D192B] ring-2 ring-[#6750A4] shadow-md'
                  : 'bg-[#E7E0EC]/70 hover:bg-[#E8DEF8]/50 text-[#1C1B1F]'
              }`}
            >
              <div
                className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  signOffMode === 'override' ? 'bg-[#6750A4]' : 'border-2 border-[#79747E]'
                }`}
              >
                {signOffMode === 'override' && <span className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#1C1B1F]">
                    Override Decision
                  </span>
                  <span className="text-[11px] font-bold text-[#7D5260]">
                    • Executive Exception
                  </span>
                </div>
                <p className="text-xs text-[#49454F] mt-1.5 leading-relaxed">
                  Supersede the automated {rulesEvaluation.decision} recommendation with an alternative status and mandatory justification.
                </p>

                {signOffMode === 'override' && (
                  <div
                    className="mt-3 pt-3 border-t border-[#79747E]/20 flex items-center gap-2 flex-wrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] font-medium text-[#1C1B1F]">
                      Override Status From {rulesEvaluation.decision} To:
                    </span>
                    {(['Go', 'Conditional', 'No-Go'] as DecisionOutcome[])
                      .filter((outcome) => outcome !== rulesEvaluation.decision)
                      .map((outcome) => (
                        <button
                          key={outcome}
                          type="button"
                          onClick={() => {
                            setOverrideDecision(outcome);
                            setIsSignedOff(false);
                          }}
                          className={`px-4 py-1 rounded-full text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                            overrideDecision === outcome
                              ? 'bg-[#6750A4] text-white shadow-sm'
                              : 'bg-[#F3EDF7] text-[#1C1B1F] hover:bg-white'
                          }`}
                        >
                          {outcome}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Approver Name + Justification Note (Material 3 Filled Text Fields) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div>
                <label
                  htmlFor="consultantName"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-1.5"
                >
                  Approving Consultant / Officer
                </label>
                <input
                  id="consultantName"
                  type="text"
                  value={consultantName}
                  onChange={(e) => setConsultantName(e.target.value)}
                  className="md-input h-14 w-full px-4 text-xs font-medium text-[#1C1B1F]"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const synced = generateDynamicJustificationNote({
                      signOffMode,
                      rulesDecision: rulesEvaluation.decision,
                      overrideDecision,
                      marginPct,
                      netProfitSAR,
                      sellingPriceSAR,
                      estimatedCostSAR,
                      selectedPartnerOption,
                      distributableRevenueSAR,
                      partnerShareBasis,
                      riskLevel,
                    });
                    setJustificationNote(synced);
                    setJustificationError('');
                  }}
                  className="md-btn-tonal px-4 py-1.5 text-[11px] cursor-pointer"
                >
                  Regenerate Synced Note
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setJustificationNote('');
                    setIsSignedOff(false);
                  }}
                  className="md-btn-outlined px-3.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="justificationNote"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider"
                >
                  Mandatory Justification Note <span className="text-rose-700">*</span>
                </label>
                <span className="text-[11px] text-[#49454F]">
                  Appears in Section 5.0 of the printed document below
                </span>
              </div>
              <textarea
                id="justificationNote"
                rows={3}
                required
                value={justificationNote}
                onChange={(e) => {
                  setJustificationNote(e.target.value);
                  if (e.target.value.trim()) setJustificationError('');
                  setIsSignedOff(false);
                }}
                placeholder="Enter mandatory justification for approving or overriding the recommendation..."
                className={`md-input w-full p-3.5 text-xs leading-relaxed ${
                  justificationError ? 'border-b-rose-600 bg-rose-50/50' : ''
                }`}
              />
              {justificationError && (
                <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <Vector3DWarningAlert className="w-5 h-5" />
                  {justificationError}
                </p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#79747E]/20 flex items-center justify-between gap-4 flex-wrap">
            <span className="text-xs text-[#49454F]">
              Document Preview Below: <strong className="font-medium text-[#1C1B1F]">Formal A4 Investment Committee Memorandum &amp; Financial Summary</strong>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isRecordingSignOff}
                className="md-btn-tertiary h-12 px-6 inline-flex items-center gap-2 text-xs cursor-pointer"
              >
                <Vector3DCheckBadge className="w-5 h-5" />
                {isRecordingSignOff
                  ? 'Sealing Sign-Off...'
                  : isSignedOff
                  ? 'Update Sign-Off Stamp'
                  : 'Confirm & Record Sign-Off'}
              </button>
              <button
                type="button"
                onClick={handlePrintReport}
                className="md-btn-filled h-12 px-7 inline-flex items-center gap-2 text-xs cursor-pointer"
              >
                <Vector3DPrinterDoc className="w-6 h-6" />
                Print / Save as PDF
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ===================================================================== */}
      {/* FORMAL PRINTABLE EXECUTIVE DOCUMENT (Looks like a real paper document) */}
      {/* ===================================================================== */}
      <article className="document-sheet relative overflow-hidden bg-white rounded-[24px] shadow-md border border-[#CAC4D0] max-w-[210mm] mx-auto px-8 py-10 sm:px-12 sm:py-12 text-slate-950">
        {/* DOCUMENT LETTERHEAD WITH NON-OVERLAPPING 3D EMBOSSED COMMITTEE STAMP */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              ELM COMPANY (شركة علم) • COMMERCIAL INVESTMENT &amp; FEASIBILITY COMMITTEE
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 uppercase mt-0.5">
              Business Deal Evaluation &amp; Financial Feasibility Summary
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-700">
              <span className="font-bold text-slate-950">REF: {dealCode}</span>
              <span>• DATE: {currentAstDateUpper}</span>
              <span>• CURRENCY: SAR</span>
              <span>• {projectDurationMonths > 24 ? `8% WACC NPV PROFIT: ${formatSAR(npvNetProfitSAR)}` : 'SIMULATED-DATA MVP'}</span>
            </div>
          </div>
          <div
            className="pointer-events-none select-none shrink-0 flex items-center justify-end"
            title={`Official 3D Committee Stamp: ${finalEffectiveDecision.toUpperCase()}`}
          >
            <Vector3DDecisionStamp
              decision={finalEffectiveDecision}
              dealCode={dealCode}
              className="w-24 h-24 sm:w-28 sm:h-28"
            />
          </div>
        </div>

        {/* CLASSIFICATION LINE */}
        <div className="border border-slate-400 bg-slate-50 px-3 py-1.5 mb-5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-700">
          <span>CLASSIFICATION: SIMULATED-DATA MVP ADVISORY MEMORANDUM • DEALSENSE AI ENGINE v5.0</span>
          <span className="font-bold">CURRENCY: SAR • NO CONFIDENTIAL DATA</span>
        </div>

        {/* FORMAL MEMORANDUM HEADER BLOCK */}
        <table className="w-full border-collapse border-t border-b border-slate-400 text-xs mb-6">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500 w-36">Client Entity:</td>
              <td className="py-1.5 pr-4 font-bold text-slate-950">{clientName}</td>
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500 w-36">Client Sector:</td>
              <td className="py-1.5 font-semibold text-slate-900">{clientType} Tier</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500">Deal Model:</td>
              <td className="py-1.5 pr-4 font-semibold text-slate-900">{dealType}</td>
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500">Contract Tenor:</td>
              <td className="py-1.5 font-semibold text-slate-900">{projectDurationMonths} Months</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500">Prepared By:</td>
              <td className="py-1.5 pr-4 text-slate-800">{consultantName}</td>
              <td className="py-1.5 pr-3 font-bold uppercase text-slate-500">Rules Verdict:</td>
              <td className="py-1.5 font-mono font-bold text-slate-900">
                {rulesEvaluation.decision.toUpperCase()} ({marginPct.toFixed(2)}% Margin)
              </td>
            </tr>
            <tr>
              <td className="py-2 pr-3 font-bold uppercase text-slate-500">Final Verdict:</td>
              <td colSpan={3} className="py-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-block px-2.5 py-0.5 border font-mono text-xs font-extrabold uppercase ${getDocumentStatusTextClass(
                      finalEffectiveDecision
                    )}`}
                  >
                    FINAL AUTHORIZED STATUS: {finalEffectiveDecision.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-700 font-medium">
                    {signOffMode === 'approve' || overrideDecision === rulesEvaluation.decision
                      ? '— Concurs with Deterministic Rules Engine & AI Recommendation'
                      : `— Executive Consultant Override Applied (Supersedes Rules Engine: ${rulesEvaluation.decision})`}
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* SECTION 1.0: EXECUTIVE SUMMARY & VERIFIED ENGAGEMENT SCOPE */}
        <section className="mb-6">
          <div className="flex flex-wrap items-baseline justify-between border-b border-slate-900 pb-1 mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
              1.0 Executive Business Case &amp; Human-Verified Scope (Step 2 Audit Record)
            </h2>
            {humanAuditId && (
              <span className="font-mono text-[10px] font-bold text-slate-800">
                STEP 2 REVIEW AUDIT: {humanAuditId}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-800 leading-relaxed mb-3">
            <strong>Business Case Summary:</strong> {businessCaseSummary}
          </p>

          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-left text-[11px] uppercase text-slate-700">
                <th className="py-1.5 px-2.5 border-r border-slate-300 w-44">Extracted Parameter</th>
                <th className="py-1.5 px-2.5 border-r border-slate-300">Verified Structured Specification</th>
                <th className="py-1.5 px-2.5 w-28 text-right">Audit / Conf.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {[
                extractedData.clientNeeds,
                extractedData.estimatedScope,
                extractedData.targetTimeline,
                extractedData.keyRisksMentioned,
                extractedData.initialBudgetMentions,
              ].map((fld) => (
                <tr key={fld.key}>
                  <td className="py-1.5 px-2.5 border-r border-slate-300 font-bold text-slate-800 align-top">
                    {fld.label}
                  </td>
                  <td className="py-1.5 px-2.5 border-r border-slate-300 text-slate-800 leading-snug">
                    {fld.value}
                  </td>
                  <td className="py-1.5 px-2.5 text-right font-mono text-slate-700 align-top">
                    {fld.confidence}%{fld.isEdited ? ' [EDITED]' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* SECTION 2.0: FINANCIAL FEASIBILITY SCHEDULE & RULES ENGINE DETERMINATION */}
        <section className="mb-6 print-avoid-break">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 border-b border-slate-900 pb-1 mb-2.5">
            2.0 Financial Feasibility Schedule, Cost Breakdown &amp; Threshold Determination
          </h2>

          <table className="w-full border-collapse border border-slate-300 text-xs mb-2.5">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[11px] uppercase text-slate-700">
                <th className="py-1.5 px-2.5 text-left border-r border-slate-300">Financial Line Item</th>
                <th className="py-1.5 px-2.5 text-right border-r border-slate-300">Amount / Value</th>
                <th className="py-1.5 px-2.5 text-right border-r border-slate-300">% of Revenue</th>
                <th className="py-1.5 px-2.5 text-left">Governance Policy Benchmark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900">
                  Selling Price / Expected Gross Revenue (R)
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono font-bold text-slate-950">
                  {formatSAR(sellingPriceSAR)}
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-700">
                  100.00%
                </td>
                <td className="py-1.5 px-2.5 text-slate-700">
                  Avg. {formatSAR(Math.round(sellingPriceSAR / Math.max(1, projectDurationMonths)))} / month over {projectDurationMonths} months
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900">
                  Estimated Direct &amp; Delivery Cost (C)
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                  ({formatSAR(estimatedCostSAR)})
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-700">
                  {costRatioPct.toFixed(2)}%
                </td>
                <td className="py-1.5 px-2.5 text-slate-700">
                  Labor: {formatSAR(costBreakdown.directLaborSAR)} (62%) • Infra: {formatSAR(costBreakdown.cloudLicensingSecuritySAR)} (23%) • PMO: {formatSAR(costBreakdown.pmoHypercareOverheadSAR)} (15%)
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-slate-950">
                  Expected Net {netProfitSAR < 0 ? 'Loss' : 'Profit'} (R − C) &amp; Gross Margin
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-950">
                  {formatSAR(netProfitSAR)}
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-950">
                  {marginPct.toFixed(2)}%
                </td>
                <td className="py-1.5 px-2.5 text-slate-900">
                  Rule Verdict: {rulesEvaluation.ruleBandLabel} (ROI Markup: {roiMarkupPct.toFixed(2)}%)
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900">
                  Threshold Price Benchmarks &amp; Risk Score
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                  {formatSAR(thresholdPrices.target15PctGoPriceSAR)} (15% Go)
                </td>
                <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                  {riskScorePct}% Risk | {aiConfidencePct}% AI
                </td>
                <td className="py-1.5 px-2.5 text-slate-700">
                  10% Floor Price: {formatSAR(thresholdPrices.breakeven10PctFloorSAR)} | Thresholds: &gt;=15% Go • 10–14.99% Cond • &lt;10% No-Go
                </td>
              </tr>
            </tbody>
          </table>

          <div className="text-xs text-slate-800 border-l-2 border-slate-800 pl-3 py-0.5 space-y-0.5">
            <div>
              <strong>Formulaic Basis:</strong> <span className="font-mono">{rulesEvaluation.formulaText}</span>. {rulesEvaluation.formulaReason}
            </div>
            <div className="text-[11px] text-slate-600 italic">
              Assumption Notice: Statements regarding current pricing challenges and baseline margin thresholds are treated as working assumptions until validated with the ELM mentor.
            </div>
          </div>
        </section>

        {/* SECTION 3.0: PARTNER-SHARE SCHEDULE & REVENUE VS. PROFIT BASIS SPECIFICATION */}
        <section className="mb-6 print-avoid-break">
          <div className="flex flex-wrap items-baseline justify-between border-b border-slate-900 pb-1 mb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
              3.0 Partner-Share Schedule ({basisPolicy.shortBadge} — Base Pool: {formatSAR(selectedScenario.basisPoolSAR)})
            </h2>
            <span className="text-[11px] font-mono font-bold text-slate-800">
              Preferred Selection: Option {selectedScenario.id} ({selectedScenario.partnerSharePct}% of {basisPolicy.appliesTo})
            </span>
          </div>

          <p className="text-[11px] text-slate-700 mb-2 leading-snug">
            <strong>Percentage Application Policy:</strong> {basisPolicy.explanation}
          </p>

          <table className="w-full border-collapse border border-slate-300 text-xs mb-2.5">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[11px] uppercase text-slate-700">
                <th className="py-1.5 px-2.5 text-left border-r border-slate-300">Scenario Option</th>
                <th className="py-1.5 px-2.5 text-right border-r border-slate-300">Partner Payout</th>
                <th className="py-1.5 px-2.5 text-right border-r border-slate-300">Elm Net After Partner</th>
                <th className="py-1.5 px-2.5 text-right border-r border-slate-300">Post-Margin</th>
                <th className="py-1.5 px-2.5 text-left">Post-Partner Verdict &amp; Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {partnerScenarios.map((sc) => {
                const isSel = sc.id === selectedPartnerOption;
                return (
                  <tr key={sc.id} className={isSel ? 'bg-slate-100 font-bold' : ''}>
                    <td className="py-1.5 px-2.5 border-r border-slate-300 text-slate-900">
                      Option {sc.id} ({sc.partnerSharePct}% Share){' '}
                      {isSel && (
                        <span className="ml-1 font-mono text-[10px] uppercase px-1.5 py-0.2 border border-slate-900 bg-white text-slate-950">
                          [SELECTED]
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                      {formatSAR(sc.partnerAmountSAR)} ({sc.partnerSharePct}%)
                    </td>
                    <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                      {formatSAR(sc.elmNetProfitAfterPartnerSAR)}
                    </td>
                    <td className="py-1.5 px-2.5 border-r border-slate-300 text-right font-mono text-slate-900">
                      {sc.adjustedDealMarginPct.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-2.5 text-slate-800">
                      {sc.postPartnerDecision.toUpperCase()} ({sc.resultantRiskLevel} Risk) — {sc.riskTransferRating}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="text-xs text-slate-800 leading-snug">
            <strong>Contractual Negotiation Boundary (Option {selectedScenario.id}):</strong> Walk-away partner share capped at{' '}
            <strong>{selectedScenario.negotiationBoundaries.maxCapPct}%</strong> (minimum Elm retained basis pool floor:{' '}
            <strong>{formatSAR(selectedScenario.negotiationBoundaries.targetFloorSAR)}</strong>).{' '}
            {selectedScenario.negotiationBoundaries.slaPenaltyPassThrough}
          </p>
        </section>

        {/* SECTION 4.0: AI ADVISORY FINDINGS & NEGOTIATION PLAYBOOK */}
        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 border-b border-slate-900 pb-1 mb-2.5">
            4.0 OpenAI Strategic Rationale, Risk Mitigations &amp; Negotiation Playbook
          </h2>

          {executiveRationale && (
            <p className="text-xs text-slate-900 leading-snug mb-2 border-l-2 border-slate-800 pl-2.5">
              <strong>Executive AI Feasibility Rationale:</strong> {executiveRationale}
              {humanCorrectionImpactNote ? ` (${humanCorrectionImpactNote})` : ''}
            </p>
          )}

          <div className="space-y-1.5 text-xs text-slate-800 mb-3">
            {aiFindings.map((f, idx) => (
              <p key={f.id} className="leading-snug">
                <strong>4.{idx + 1} [Finding — {f.title}]:</strong> {f.detail}
              </p>
            ))}
            {aiIdentifiedRisks.map((r, idx) => (
              <p key={r.id} className="leading-snug">
                <strong>
                  4.{aiFindings.length + idx + 1} [Risk Mitigation — {r.title}]:
                </strong>{' '}
                {r.detail}
              </p>
            ))}
          </div>

          <table className="w-full border-collapse border border-slate-300 text-xs print-avoid-break">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[11px] uppercase text-slate-700 text-left">
                <th className="py-1.5 px-2.5 border-r border-slate-300 w-1/3">Expected Client Objection</th>
                <th className="py-1.5 px-2.5 border-r border-slate-300">Recommended Elm Counter-Strategy</th>
                <th className="py-1.5 px-2.5 w-1/4">SAR Walk-Away Boundary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {aiObjections.map((obj) => (
                <tr key={obj.id}>
                  <td className="py-1.5 px-2.5 border-r border-slate-300 italic text-slate-900 align-top">
                    {obj.objection}
                  </td>
                  <td className="py-1.5 px-2.5 border-r border-slate-300 text-slate-800 leading-snug align-top">
                    {obj.suggestedResponse}
                  </td>
                  <td className="py-1.5 px-2.5 font-mono text-[11px] font-semibold text-slate-900 align-top">
                    {obj.financialFallback}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* SECTION 5.0: FORMAL HUMAN-IN-THE-LOOP SIGN-OFF & AUTHORIZATION BLOCK */}
        <section className="relative print-avoid-break border-2 border-slate-900 p-4">
          <div className="flex items-center justify-between border-b border-slate-400 pb-1.5 mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950">
              5.0 Human-in-the-Loop Governance Sign-Off &amp; Committee Authorization
            </h2>
            <span className="font-mono text-[11px] font-bold text-slate-800">
              {signOffRecord ? `${signOffRecord.signOffId} • ` : ''}SEAL: {previewSealHash}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center mb-3">
            <div className="sm:col-span-8 space-y-2.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="border border-slate-300 px-3 py-2 bg-slate-50">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Governance Action Recorded
                  </div>
                  <div className="font-bold text-slate-950 mt-0.5">
                    {signOffMode === 'approve'
                      ? '[X] APPROVE AI & RULES ENGINE RECOMMENDATION'
                      : `[X] EXECUTIVE OVERRIDE APPLIED (TARGET: ${overrideDecision.toUpperCase()})`}
                  </div>
                </div>

                <div className="border border-slate-300 px-3 py-2 bg-slate-50">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Final Authorized Deal Status
                  </div>
                  <div className="font-mono font-extrabold text-slate-950 mt-0.5">
                    {finalEffectiveDecision.toUpperCase()} — Option {selectedScenario.id} ({selectedScenario.partnerSharePct}% {basisPolicy.appliesTo}-Basis)
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase text-slate-600 mb-1">
                  Mandatory Consultant Justification &amp; Conditions of Approval:
                </div>
                <div className="border border-slate-300 bg-white p-2.5 text-xs text-slate-900 leading-relaxed min-h-[54px]">
                  {justificationNote || 'No justification entered.'}
                </div>
              </div>
            </div>

            {/* 3D Embossed Official Authorization Stamp Over Signature Block */}
            <div className="sm:col-span-4 flex flex-col items-center justify-center py-1">
              <Vector3DDecisionStamp
                decision={finalEffectiveDecision}
                dealCode={dealCode}
                className="w-36 h-36 sm:w-40 sm:h-40"
              />
            </div>
          </div>

          {/* Formal Signature Lines */}
          <div className="grid grid-cols-3 gap-6 pt-3 border-t border-slate-300 text-xs">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">
                Authorized Consultant / Officer
              </div>
              <div className="font-bold text-slate-950 mt-1">{consultantName}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">
                Digital Signature &amp; Stamp
              </div>
              <div className="font-mono font-semibold text-slate-900 mt-1">
                /s/ {consultantName.split('—')[0].trim()} [{finalEffectiveDecision.toUpperCase()} SEALED]
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase text-slate-500">
                Timestamp &amp; Jurisdiction
              </div>
              <div className="font-mono text-slate-900 mt-1">
                {signedTimestamp} • Riyadh, KSA
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};
