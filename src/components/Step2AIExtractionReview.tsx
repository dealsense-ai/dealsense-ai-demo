import React, { useState } from 'react';
import {
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Quote,
  UserCheck,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { AIMetaTelemetry, ClientType, DealExtractedData, ExtractedField } from '../types';
import { calculateOverallAiConfidence } from '../utils/dealEngine';
import {
  Vector3DAIScanner,
  Vector3DFolderBrief,
  Vector3DAISparkleOrb,
  Vector3DCheckBadge,
} from './Vector3DIcons';

interface Step2AIExtractionReviewProps {
  clientName: string;
  clientType: ClientType;
  businessCaseSummary: string;
  unstructuredNotes: string;
  uploadedFileName: string;
  extractedData: DealExtractedData;
  extractionMeta: AIMetaTelemetry | null;
  humanAuditId: string | null;
  onReRunLiveExtraction: () => Promise<void>;
  onUpdateExtractedField: (
    key: ExtractedField['key'],
    newValue: string
  ) => void;
  onResetExtractedField: (key: ExtractedField['key']) => void;
  isVerified: boolean;
  setIsVerified: (val: boolean) => void;
  blockedTargetStep?: number | null;
  onQuickVerifyAndUnlockTargetStep?: (targetStep: number) => Promise<void>;
  onBackToStep1: () => void;
  onConfirmAndProceedToStep3: () => Promise<void>;
}

export const Step2AIExtractionReview: React.FC<Step2AIExtractionReviewProps> = ({
  clientName,
  clientType,
  businessCaseSummary,
  unstructuredNotes,
  uploadedFileName,
  extractedData,
  extractionMeta,
  humanAuditId,
  onReRunLiveExtraction,
  onUpdateExtractedField,
  onResetExtractedField,
  isVerified,
  setIsVerified,
  blockedTargetStep,
  onQuickVerifyAndUnlockTargetStep,
  onBackToStep1,
  onConfirmAndProceedToStep3,
}) => {
  const [isReRunning, setIsReRunning] = useState(false);

  const overallConfidence = calculateOverallAiConfidence(extractedData);
  const fieldsList: ExtractedField[] = [
    extractedData.clientNeeds,
    extractedData.estimatedScope,
    extractedData.keyRisksMentioned,
    extractedData.targetTimeline,
    extractedData.initialBudgetMentions,
  ];

  const editedCount = fieldsList.filter((f) => f.isEdited).length;

  const handleReRun = async () => {
    setIsReRunning(true);
    try {
      await onReRunLiveExtraction();
    } finally {
      setIsReRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      {blockedTargetStep && !isVerified && (
        <div
          role="alert"
          className="bg-[#FFD8E4]/75 border border-[#7D5260]/35 rounded-[24px] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#7D5260] shrink-0 mt-0.5" />
            <div className="text-xs text-[#31111D] leading-relaxed">
              <strong className="font-semibold">
                Mandatory Human-in-the-Loop Verification Gate Active (Step 0{blockedTargetStep} Locked):
              </strong>{' '}
              To prevent unverified AI assumptions from entering financial modeling or executive sign-off, please review the 5 extracted parameters below and confirm verification before advancing to Step 0{blockedTargetStep}.
            </div>
          </div>
          {onQuickVerifyAndUnlockTargetStep && (
            <button
              type="button"
              onClick={() => onQuickVerifyAndUnlockTargetStep(blockedTargetStep)}
              className="md-btn-filled h-10 px-5 text-xs shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Vector3DCheckBadge className="w-4 h-4" />
              Verify 5 Fields &amp; Continue to Step 0{blockedTargetStep}
            </button>
          )}
        </div>
      )}

      {/* Hero Header Banner with 3D AI Scanner Vector & Tonal AI Confidence Container */}
      <div className="md-hero-card relative overflow-hidden p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-12 w-60 h-60 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />

        <div className="relative z-10 flex items-center gap-4">
          <Vector3DAIScanner className="w-16 h-16 hidden sm:block shrink-0" />
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4] mb-1">
              Step 2 of 5 • Mandatory Human-in-the-Loop Correction &amp; Review Gate
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1B1F]">
              OpenAI Extraction Review &amp; Consultant Correction
            </h2>
            <p className="text-sm text-[#49454F] mt-1 max-w-2xl">
              Compare raw client notes (left) against OpenAI-extracted entities (right). Edit any field to record an auditable Human Correction diff that feeds directly into Step 4 AI explanations.
            </p>
            {extractionMeta && (
              <div className="mt-2 space-y-1">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#49454F] font-mono">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      extractionMeta.sourceMode === 'OpenAI Live API'
                        ? 'text-emerald-800'
                        : 'text-amber-800'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        extractionMeta.sourceMode === 'OpenAI Live API'
                          ? 'bg-emerald-600'
                          : 'bg-amber-500'
                      }`}
                    />
                    {extractionMeta.sourceMode} ({extractionMeta.model})
                  </span>
                  <span>• Latency: {extractionMeta.latencyMs}ms</span>
                  {extractionMeta.totalTokens > 0 && (
                    <span>• Tokens: {extractionMeta.totalTokens}</span>
                  )}
                  {extractionMeta.fallbackReason && (
                    <span className="text-amber-900 font-semibold">
                      • Reason: {extractionMeta.fallbackReason}
                    </span>
                  )}
                  {humanAuditId && (
                    <span className="text-[#6750A4] font-bold">• Audit ID: {humanAuditId}</span>
                  )}
                </div>
                {extractionMeta.fallbackDetail && (
                  <p className="text-[11px] text-amber-900 bg-amber-50/90 border border-amber-200 rounded-xl px-3 py-1.5 max-w-2xl">
                    <strong>OpenAI API Diagnostic:</strong> {extractionMeta.fallbackDetail}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Material You Secondary Container Confidence Status */}
        <div className="relative z-10 bg-[#E8DEF8] text-[#1D192B] rounded-full p-2.5 pr-6 flex items-center gap-3.5 shrink-0 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#6750A4] text-white flex items-center justify-center font-bold text-sm shadow-sm">
            {overallConfidence}%
          </div>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4] flex items-center gap-1.5">
              <Vector3DAISparkleOrb className="w-5 h-5" />
              Aggregate AI Confidence
            </div>
            <div className="text-xs text-[#1D192B] font-medium mt-0.5">
              5 Entities •{' '}
              {editedCount > 0 ? (
                <span className="font-bold text-emerald-800">{editedCount} Consultant-Corrected</span>
              ) : (
                <span className="text-[#49454F]">All fields editable</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT PANEL (5 cols): Original Unstructured Client Notes */}
        <div className="lg:col-span-5 md-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Vector3DFolderBrief className="w-10 h-10" />
              <h3 className="text-base font-medium text-[#1C1B1F]">
                Original Unstructured Notes
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#49454F]">
              <Lock className="w-3 h-3" />
              Read-Only Reference
            </span>
          </div>

          <div className="bg-[#E7E0EC]/80 rounded-[20px] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#49454F]">Client:</span>
              <span className="font-medium text-[#1C1B1F] text-right">{clientName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#49454F]">Sector / Tier:</span>
              <span className="font-medium text-[#6750A4]">
                {clientType}
              </span>
            </div>
            {uploadedFileName && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#49454F]">Source Document:</span>
                <span className="font-mono text-[11px] text-[#1C1B1F] font-medium truncate max-w-[220px]">
                  {uploadedFileName}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-[#79747E]/20">
              <span className="text-[#49454F] block mb-1">Business Case Summary:</span>
              <p className="text-[#1C1B1F] leading-relaxed">{businessCaseSummary}</p>
            </div>
          </div>

          <div className="bg-[#E7E0EC] rounded-[20px] p-4 max-h-[540px] overflow-y-auto shadow-inner">
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#1C1B1F]">
              {unstructuredNotes || 'No unstructured notes provided in Step 1.'}
            </pre>
          </div>
        </div>

        {/* RIGHT PANEL (7 cols): AI-Extracted Structured Fields + Human Correction Audit Diff */}
        <div className="lg:col-span-7 space-y-8">
          <div className="md-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#79747E]/20">
              <div className="flex items-center gap-3">
                <Vector3DAISparkleOrb className="w-10 h-10" />
                <div>
                  <h3 className="text-base font-medium text-[#1C1B1F]">
                    AI-Extracted Structured Deal Parameters
                  </h3>
                  <p className="text-xs text-[#49454F] mt-0.5">
                    Edit any field inline to override AI assumptions and record a Human Correction diff.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReRun}
                disabled={isReRunning}
                className="md-btn-tonal px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReRunning ? 'animate-spin' : ''}`} />
                {isReRunning ? 'Calling OpenAI...' : 'Re-Run OpenAI Extraction'}
              </button>
            </div>

            <div className="space-y-6">
              {fieldsList.map((field, idx) => (
                <div key={field.key} className="group space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-[#E8DEF8] text-[#1D192B] flex items-center justify-center text-xs font-mono font-medium">
                        0{idx + 1}
                      </span>
                      <label
                        htmlFor={`extracted-${field.key}`}
                        className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F]"
                      >
                        {field.label}
                      </label>
                      {field.isEdited && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <UserCheck className="w-3.5 h-3.5" />
                          • Consultant Corrected
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {field.isEdited && (
                        <button
                          type="button"
                          onClick={() => onResetExtractedField(field.key)}
                          className="md-btn-tonal px-3 py-1 inline-flex items-center gap-1 text-[11px] cursor-pointer"
                          title="Revert to original AI extraction"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore AI Text
                        </button>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#49454F]">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            field.confidence >= 80
                              ? 'bg-emerald-600'
                              : field.confidence >= 65
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                          }`}
                        />
                        {field.confidence}% AI conf.
                      </span>
                    </div>
                  </div>

                  {/* Editable Material 3 Filled Textarea */}
                  <textarea
                    id={`extracted-${field.key}`}
                    rows={field.key === 'targetTimeline' ? 2 : 3}
                    value={field.value}
                    onChange={(e) => onUpdateExtractedField(field.key, e.target.value)}
                    className={`md-input w-full p-3.5 text-sm leading-relaxed ${
                      field.isEdited ? 'border-b-emerald-600 bg-emerald-50/35' : ''
                    }`}
                  />

                  {/* Auditable Human Correction Diff Viewer */}
                  {field.isEdited && (
                    <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-3 text-[11px] space-y-1">
                      <div className="font-semibold text-emerald-900 uppercase tracking-wider">
                        Human-in-the-Loop Correction Audit Diff
                      </div>
                      <div className="text-[#49454F]">
                        <strong>Original AI Output:</strong> <span className="line-through opacity-80">{field.originalAiValue}</span>
                      </div>
                      <div className="text-emerald-950">
                        <strong>Verified Consultant Override:</strong> {field.value}
                      </div>
                    </div>
                  )}

                  {/* Source Excerpt Traceability */}
                  {field.sourceExcerpt && (
                    <div className="bg-[#E7E0EC]/60 rounded-2xl px-3.5 py-2 flex items-start gap-2 text-[11px] text-[#49454F]">
                      <Quote className="w-3.5 h-3.5 text-[#6750A4] shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-medium text-[#1C1B1F]">Verbatim Source Trace:</strong> {field.sourceExcerpt}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory Human-in-the-Loop Verification Gate Card */}
          <div className="md-card p-6 sm:p-8 space-y-5">
            <label
              htmlFor="humanVerificationCheckbox"
              className="flex items-start gap-4 cursor-pointer select-none"
            >
              <div className="relative mt-0.5">
                <input
                  id="humanVerificationCheckbox"
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="sr-only"
                />
                {isVerified ? (
                  <Vector3DCheckBadge className="w-8 h-8" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#E7E0EC] border-2 border-[#79747E]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-sm font-medium text-[#1C1B1F]">
                    I have reviewed, corrected (where needed), and verified the AI-extracted information
                  </span>
                  <span
                    className={`text-[11px] font-medium uppercase ${
                      isVerified ? 'text-emerald-700' : 'text-[#7D5260]'
                    }`}
                  >
                    {isVerified ? '• Human Verified' : '• Mandatory Before Step 3'}
                  </span>
                </div>
                <p className="text-xs text-[#49454F] mt-1 leading-relaxed">
                  Confirming logs an immutable Human Review Audit record (`POST /api/v1/ai/verify-extractions`) and passes your verified parameters into Step 3 financial modeling and Step 4 OpenAI explanations.
                </p>
              </div>
            </label>

            {/* Bottom Navigation Pill Actions */}
            <div className="pt-4 border-t border-[#79747E]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <button
                type="button"
                onClick={onBackToStep1}
                className="md-btn-outlined h-12 px-6 inline-flex items-center justify-center gap-2 text-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Client Input
              </button>

              <button
                type="button"
                disabled={!isVerified}
                onClick={() => onConfirmAndProceedToStep3()}
                className={`h-12 px-8 rounded-full inline-flex items-center justify-center gap-2.5 text-sm font-medium transition-all duration-300 ${
                  isVerified
                    ? 'md-btn-filled cursor-pointer'
                    : 'bg-[#E7E0EC] text-[#49454F]/50 cursor-not-allowed'
                }`}
              >
                <Vector3DCheckBadge className="w-5 h-5" />
                Log Verification &amp; Proceed to Financials
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
