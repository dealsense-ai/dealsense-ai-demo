import React, { useState, useEffect } from 'react';
import {
  Save,
  Play,
  ArrowLeft,
} from 'lucide-react';
import {
  DealExtractedData,
  DealType,
  RiskLevel,
  SuggestedFinancialHints,
} from '../types';
import {
  calculateCostRatioPct,
  calculateMarginPct,
  calculateNetProfitSAR,
  calculateRoiMarkupPct,
  calculateThresholdTargetPrices,
  computeCostBreakdown,
  evaluateRulesEngineDecision,
  formatSAR,
} from '../utils/dealEngine';
import {
  Vector3DCalculatorVault,
  Vector3DTrendUp,
  Vector3DClockTimeline,
  Vector3DBanknoteSAR,
  Vector3DAISparkleOrb,
  Vector3DCheckBadge,
  Vector3DWarningAlert,
} from './Vector3DIcons';

interface Step3DealFinancialsProps {
  dealType: DealType;
  setDealType: (val: DealType) => void;
  projectDurationMonths: number;
  setProjectDurationMonths: (val: number) => void;
  estimatedCostSAR: number;
  setEstimatedCostSAR: (val: number) => void;
  sellingPriceSAR: number;
  setSellingPriceSAR: (val: number) => void;
  riskLevel: RiskLevel;
  setRiskLevel: (val: RiskLevel) => void;
  extractedData: DealExtractedData;
  suggestedHints: SuggestedFinancialHints | null;
  engineSourceMode: 'Python FastAPI Backend' | 'Client Deterministic Engine';
  onBackToStep2: () => void;
  onRunAnalysisAndProceedToStep4: () => Promise<void>;
}

export const Step3DealFinancials: React.FC<Step3DealFinancialsProps> = ({
  dealType,
  setDealType,
  projectDurationMonths,
  setProjectDurationMonths,
  estimatedCostSAR,
  setEstimatedCostSAR,
  sellingPriceSAR,
  setSellingPriceSAR,
  riskLevel,
  setRiskLevel,
  extractedData,
  suggestedHints,
  engineSourceMode,
  onBackToStep2,
  onRunAnalysisAndProceedToStep4,
}) => {
  const [durationInput, setDurationInput] = useState<string>(String(projectDurationMonths));
  const [costInput, setCostInput] = useState<string>(String(estimatedCostSAR));
  const [priceInput, setPriceInput] = useState<string>(String(sellingPriceSAR));

  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [isRunningEngine, setIsRunningEngine] = useState(false);

  useEffect(() => {
    setDurationInput(String(projectDurationMonths));
  }, [projectDurationMonths]);

  useEffect(() => {
    setCostInput(String(estimatedCostSAR));
  }, [estimatedCostSAR]);

  useEffect(() => {
    setPriceInput(String(sellingPriceSAR));
  }, [sellingPriceSAR]);

  const parsedDuration = Number(durationInput);
  const parsedCost = Number(costInput);
  const parsedPrice = Number(sellingPriceSAR);
  const rawParsedPrice = Number(priceInput);

  const durationError =
    durationInput.trim() === ''
      ? 'Project Duration is required.'
      : !Number.isFinite(parsedDuration) || parsedDuration <= 0
      ? 'Project Duration must be a positive number greater than 0 months.'
      : parsedDuration > 120
      ? 'Project Duration cannot exceed 120 months.'
      : '';

  const costError =
    costInput.trim() === ''
      ? 'Estimated Cost (SAR) is required.'
      : !Number.isFinite(parsedCost) || parsedCost <= 0
      ? 'Estimated Cost must be a positive number greater than SAR 0.'
      : '';

  const priceError =
    priceInput.trim() === ''
      ? 'Selling Price / Expected Revenue (SAR) is required.'
      : !Number.isFinite(rawParsedPrice) || rawParsedPrice <= 0
      ? 'Selling Price / Expected Revenue must be a positive number greater than SAR 0.'
      : '';

  const isFormValid = !durationError && !costError && !priceError;

  const activeCost = !costError ? parsedCost : 0;
  const activePrice = !priceError ? rawParsedPrice : parsedPrice;
  const liveMarginPct =
    !priceError && !costError ? calculateMarginPct(activePrice, activeCost) : 0;
  const liveNetProfitSAR =
    !priceError && !costError ? calculateNetProfitSAR(activePrice, activeCost) : 0;
  const liveCostRatioPct =
    !priceError && !costError ? calculateCostRatioPct(activePrice, activeCost) : 0;
  const liveRoiMarkupPct =
    !priceError && !costError ? calculateRoiMarkupPct(activePrice, activeCost) : 0;
  const costBreakdown = computeCostBreakdown(activeCost);
  const thresholdPrices = calculateThresholdTargetPrices(activeCost);

  const liveRulesPreview = evaluateRulesEngineDecision(
    liveMarginPct,
    activePrice,
    activeCost,
    riskLevel
  );

  const handleDurationChange = (val: string) => {
    setDurationInput(val);
    const num = Number(val);
    if (val.trim() !== '' && Number.isFinite(num) && num > 0) {
      setProjectDurationMonths(num);
    }
  };

  const handleCostChange = (val: string) => {
    setCostInput(val);
    const num = Number(val);
    if (val.trim() !== '' && Number.isFinite(num) && num > 0) {
      setEstimatedCostSAR(num);
    }
  };

  const handlePriceChange = (val: string) => {
    setPriceInput(val);
    const num = Number(val);
    if (val.trim() !== '' && Number.isFinite(num) && num > 0) {
      setSellingPriceSAR(num);
    }
  };

  const handleSaveDraft = () => {
    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setDraftSavedAt(now);
  };

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsRunningEngine(true);
    try {
      await onRunAnalysisAndProceedToStep4();
    } finally {
      setIsRunningEngine(false);
    }
  };

  const getMarginAccent = () => {
    if (!isFormValid) {
      return {
        text: 'text-[#49454F]',
        dot: 'bg-[#49454F]',
        pill: 'bg-[#E7E0EC] text-[#49454F]',
      };
    }
    if (liveMarginPct >= 15) {
      return {
        text: 'text-emerald-700',
        dot: 'bg-emerald-600',
        pill: 'bg-emerald-100 text-emerald-900',
      };
    }
    if (liveMarginPct >= 10) {
      return {
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        pill: 'bg-amber-100 text-amber-950',
      };
    }
    return {
      text: 'text-rose-700',
      dot: 'bg-rose-600',
      pill: 'bg-rose-100 text-rose-950',
    };
  };

  const marginAccent = getMarginAccent();

  return (
    <div className="space-y-8">
      {/* Hero Section Banner with 3D Calculator & Coin Stack Vector */}
      <div className="md-hero-card relative overflow-hidden p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-60 h-60 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />

        <div className="relative z-10 flex items-center gap-4">
          <Vector3DCalculatorVault className="w-16 h-16 hidden sm:block shrink-0" />
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4] mb-1">
              Step 3 of 5 • Structured Financial Modeling &amp; Cost Specification
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1B1F]">
              Deal Information, Cost Structure &amp; Financial Formulas
            </h2>
            <p className="text-sm text-[#49454F] mt-1 max-w-2xl">
              Configure commercial structure, delivery duration, itemized delivery cost, and selling price in SAR. Expected Margin (%), ROI Markup (%), and Break-Even Hurdle Prices compute in real time.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <div className="text-xs text-[#49454F] flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
            <span>
              Engine: <strong className="text-[#1C1B1F]">{engineSourceMode}</strong>
            </span>
          </div>
          {draftSavedAt && (
            <div className="bg-[#E8DEF8] text-[#1D192B] rounded-full px-4 py-2 inline-flex items-center gap-2 text-xs font-medium shadow-sm">
              <Vector3DCheckBadge className="w-4 h-4" />
              Saved {draftSavedAt}
            </div>
          )}
        </div>
      </div>

      {/* Verified AI Context Strip from Step 2 with 3D Vectors */}
      <div className="md-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="bg-[#E7E0EC]/70 rounded-[20px] p-4 flex items-start gap-3.5">
          <Vector3DClockTimeline className="w-11 h-11" />
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6750A4]">
              Verified AI Target Timeline (Step 2 Reference)
            </div>
            <p className="text-[#1C1B1F] mt-1 leading-relaxed">
              {extractedData.targetTimeline.value}
            </p>
          </div>
        </div>

        <div className="bg-[#E7E0EC]/70 rounded-[20px] p-4 flex items-start gap-3.5">
          <Vector3DBanknoteSAR className="w-11 h-11" />
          <div className="flex-1">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#7D5260]">
              Verified AI Initial Budget Mentions (Step 2 Reference)
            </div>
            <p className="text-[#1C1B1F] mt-1 leading-relaxed">
              {extractedData.initialBudgetMentions.value}
            </p>
            {suggestedHints &&
              (suggestedHints.suggestedSellingPriceSAR !== null ||
                suggestedHints.suggestedEstimatedCostSAR !== null) && (
                <div className="mt-2.5 pt-2 border-t border-[#79747E]/20 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#6750A4]">
                    OpenAI Hints:{' '}
                    {suggestedHints.suggestedSellingPriceSAR
                      ? `Rev ${formatSAR(suggestedHints.suggestedSellingPriceSAR)}`
                      : ''}{' '}
                    {suggestedHints.suggestedEstimatedCostSAR
                      ? `• Cost ${formatSAR(suggestedHints.suggestedEstimatedCostSAR)}`
                      : ''}{' '}
                    {suggestedHints.suggestedDurationMonths
                      ? `• ${suggestedHints.suggestedDurationMonths}m`
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (suggestedHints.suggestedSellingPriceSAR) {
                        handlePriceChange(String(suggestedHints.suggestedSellingPriceSAR));
                      }
                      if (suggestedHints.suggestedEstimatedCostSAR) {
                        handleCostChange(String(suggestedHints.suggestedEstimatedCostSAR));
                      }
                      if (suggestedHints.suggestedDurationMonths) {
                        handleDurationChange(String(suggestedHints.suggestedDurationMonths));
                      }
                      setDealType(suggestedHints.suggestedDealType);
                      setRiskLevel(suggestedHints.suggestedRiskLevel);
                    }}
                    className="md-btn-tonal px-3 py-1 text-[11px] font-medium cursor-pointer"
                  >
                    Apply OpenAI SAR Hints
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <form onSubmit={handleRunAnalysis} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Columns: Structured Financial Input Form */}
        <div className="lg:col-span-7 md-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#79747E]/20">
            <div className="flex items-center gap-3">
              <Vector3DCalculatorVault className="w-10 h-10" />
              <div>
                <h3 className="text-base font-medium text-[#1C1B1F]">
                  Commercial &amp; Financial Parameters (SAR)
                </h3>
                <p className="text-xs text-[#49454F]">
                  Test profitable, conditional, below-floor, or loss-making cases instantaneously.
                </p>
              </div>
            </div>

            {/* Quick Interactive Margin Test Pill Chips (4 Cases) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#49454F] font-medium mr-1">Quick Test:</span>
              <button
                type="button"
                onClick={() => {
                  handleCostChange('11310000');
                  handlePriceChange('14500000');
                }}
                className="md-btn-tonal px-3 py-1.5 text-[11px] text-emerald-800 cursor-pointer"
              >
                22% Go
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCostChange('7175000');
                  handlePriceChange('8200000');
                }}
                className="md-btn-tonal px-3 py-1.5 text-[11px] text-amber-900 cursor-pointer"
              >
                12.5% Cond
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCostChange('3348000');
                  handlePriceChange('3600000');
                }}
                className="md-btn-tonal px-3 py-1.5 text-[11px] text-rose-800 cursor-pointer"
              >
                7% Floor
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCostChange('2700000');
                  handlePriceChange('2500000');
                }}
                className="md-btn-tonal px-3 py-1.5 text-[11px] text-rose-950 font-semibold cursor-pointer"
              >
                -8% Loss
              </button>
            </div>
          </div>

          {/* Row 1: Deal Type & Project Duration (Months) — Material 3 Filled Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="dealType"
                className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-1.5"
              >
                Deal Type <span className="text-rose-700">*</span>
              </label>
              <select
                id="dealType"
                value={dealType}
                onChange={(e) => setDealType(e.target.value as DealType)}
                className="md-input h-14 w-full px-4 text-sm font-medium text-[#1C1B1F] cursor-pointer"
              >
                <option value="Consulting">Consulting</option>
                <option value="Implementation">Implementation</option>
                <option value="Revenue-Share Partnership">Revenue-Share Partnership</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="projectDuration"
                className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-1.5"
              >
                Project Duration (Months) <span className="text-rose-700">*</span>
              </label>
              <div className="relative">
                <input
                  id="projectDuration"
                  type="number"
                  min={1}
                  max={120}
                  step={1}
                  value={durationInput}
                  onChange={(e) => handleDurationChange(e.target.value)}
                  placeholder="e.g., 18"
                  className={`md-input h-14 w-full px-4 pr-16 text-sm font-mono font-bold ${
                    durationError ? 'border-b-rose-600 bg-rose-50/50' : ''
                  }`}
                />
                <span className="absolute right-4 top-5 text-xs font-medium text-[#49454F]">
                  Months
                </span>
              </div>
              {durationError && (
                <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <Vector3DWarningAlert className="w-5 h-5" />
                  {durationError}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Estimated Cost (SAR) & Selling Price / Expected Revenue (SAR) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Estimated Cost (SAR) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="estimatedCostSAR"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider"
                >
                  Estimated Cost (SAR) <span className="text-rose-700">*</span>
                </label>
                {!costError && (
                  <span className="text-[11px] font-mono text-[#49454F]">
                    {formatSAR(parsedCost)}
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-4 top-5 text-xs font-bold text-[#49454F]">
                  SAR
                </span>
                <input
                  id="estimatedCostSAR"
                  type="number"
                  min={1}
                  step={50000}
                  value={costInput}
                  onChange={(e) => handleCostChange(e.target.value)}
                  placeholder="e.g., 11310000"
                  className={`md-input h-14 w-full pl-14 pr-4 text-sm font-mono font-bold ${
                    costError ? 'border-b-rose-600 bg-rose-50/50' : ''
                  }`}
                />
              </div>
              {costError && (
                <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <Vector3DWarningAlert className="w-5 h-5" />
                  {costError}
                </p>
              )}
            </div>

            {/* Selling Price / Expected Revenue (SAR) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="sellingPriceSAR"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider"
                >
                  Selling Price / Revenue (SAR) <span className="text-rose-700">*</span>
                </label>
                {!priceError && (
                  <span className="text-[11px] font-mono text-[#49454F]">
                    {formatSAR(rawParsedPrice)}
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-4 top-5 text-xs font-bold text-[#49454F]">
                  SAR
                </span>
                <input
                  id="sellingPriceSAR"
                  type="number"
                  min={1}
                  step={50000}
                  value={priceInput}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  placeholder="e.g., 14500000"
                  className={`md-input h-14 w-full pl-14 pr-4 text-sm font-mono font-bold ${
                    priceError ? 'border-b-rose-600 bg-rose-50/50' : ''
                  }`}
                />
              </div>
              {priceError && (
                <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <Vector3DWarningAlert className="w-5 h-5" />
                  {priceError}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Delivery Cost Structure Breakdown (Stage 3 Cost Specification) */}
          {isFormValid && (
            <div className="bg-[#E7E0EC]/70 rounded-[20px] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium uppercase tracking-wider text-[#6750A4]">
                  Itemized Delivery Cost Structure (C = C_labor + C_infra + C_overhead)
                </span>
                <span className="font-mono text-[#49454F]">
                  Cost Ratio: <strong className="text-[#1C1B1F]">{liveCostRatioPct.toFixed(2)}%</strong> of Rev
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#F3EDF7] rounded-2xl p-3">
                  <div className="text-[11px] text-[#49454F]">Direct Labor (62%)</div>
                  <div className="font-mono font-bold text-[#1C1B1F] mt-0.5">
                    {formatSAR(costBreakdown.directLaborSAR)}
                  </div>
                </div>
                <div className="bg-[#F3EDF7] rounded-2xl p-3">
                  <div className="text-[11px] text-[#49454F]">Cloud &amp; Security (23%)</div>
                  <div className="font-mono font-bold text-[#1C1B1F] mt-0.5">
                    {formatSAR(costBreakdown.cloudLicensingSecuritySAR)}
                  </div>
                </div>
                <div className="bg-[#F3EDF7] rounded-2xl p-3">
                  <div className="text-[11px] text-[#49454F]">PMO &amp; Hypercare (15%)</div>
                  <div className="font-mono font-bold text-[#1C1B1F] mt-0.5">
                    {formatSAR(costBreakdown.pmoHypercareOverheadSAR)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Warning if Selling Price < Estimated Cost */}
          {isFormValid && activePrice < activeCost && (
            <div className="bg-rose-100/80 rounded-2xl p-4 text-rose-900 text-xs flex items-center gap-3 font-medium">
              <Vector3DWarningAlert className="w-6 h-6 shrink-0" />
              <span>
                <strong>Unprofitable Deal / Net Loss Alert:</strong> Selling Price ({formatSAR(activePrice)}) is lower than Estimated Cost ({formatSAR(activeCost)}), generating a direct net loss of {formatSAR(liveNetProfitSAR)} ({liveMarginPct.toFixed(2)}% margin) and automatic <strong>No-Go</strong> rejection.
              </span>
            </div>
          )}

          {/* Row 3: Risk Assessment Level (Low / Medium / High) */}
          <div>
            <label className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-3">
              Risk Assessment Level <span className="text-rose-700">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  {
                    level: 'Low' as RiskLevel,
                    desc: 'Standard proven scope & ready APIs',
                    accent: 'text-emerald-700',
                    dot: 'bg-emerald-600',
                  },
                  {
                    level: 'Medium' as RiskLevel,
                    desc: 'Moderate legacy integration & SLA gates',
                    accent: 'text-amber-700',
                    dot: 'bg-amber-500',
                  },
                  {
                    level: 'High' as RiskLevel,
                    desc: 'Complex custom build / punitive LDs',
                    accent: 'text-rose-700',
                    dot: 'bg-rose-600',
                  },
                ]
              ).map((item) => {
                const isSelected = riskLevel === item.level;
                return (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setRiskLevel(item.level)}
                    className={`p-4 rounded-[20px] text-left transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${
                      isSelected
                        ? 'bg-[#E8DEF8] text-[#1D192B] ring-2 ring-[#6750A4] shadow-sm'
                        : 'bg-[#E7E0EC]/70 hover:bg-[#E8DEF8]/50 text-[#1C1B1F]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#1C1B1F] flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                        {item.level} Risk
                      </span>
                      {isSelected && (
                        <span className={`text-[10px] font-bold uppercase ${item.accent}`}>
                          • Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#49454F] mt-1.5 leading-snug">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Footer: Save Draft & Run Rules Engine & AI Analysis */}
          <div className="pt-4 border-t border-[#79747E]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToStep2}
                className="md-btn-outlined h-12 px-5 inline-flex items-center gap-1.5 text-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="md-btn-tonal h-12 px-6 inline-flex items-center gap-2 text-xs cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#6750A4]" />
                Save Draft
              </button>
            </div>

            <button
              type="submit"
              disabled={!isFormValid || isRunningEngine}
              className={`h-12 px-8 rounded-full inline-flex items-center justify-center gap-2.5 text-sm font-medium transition-all duration-300 ${
                isFormValid
                  ? 'md-btn-filled cursor-pointer'
                  : 'bg-[#E7E0EC] text-[#49454F]/50 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              {isRunningEngine ? 'Evaluating Financial Rules Engine...' : 'Run Rules Engine & AI Analysis'}
            </button>
          </div>
        </div>

        {/* Right 5 Columns: Auto-Calculated Expected Margin (%) Live Preview Card */}
        <div className="lg:col-span-5 space-y-8">
          <div className="md-card relative overflow-hidden p-6 sm:p-8 space-y-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Vector3DTrendUp className="w-10 h-10" />
                <span className="text-xs font-medium uppercase tracking-wider text-[#1C1B1F]">
                  Auto-Calculated Margin (%)
                </span>
              </div>
              <span className={`text-xs font-semibold flex items-center gap-1.5 ${marginAccent.text}`}>
                <span className={`w-2 h-2 rounded-full ${marginAccent.dot}`} />
                <span>
                  {isFormValid ? `Verdict: ${liveRulesPreview.decision.toUpperCase()}` : 'Incomplete'}
                </span>
              </span>
            </div>

            {/* Shadow-Inner Visualization Chamber */}
            <div className="relative z-10 bg-[#E7E0EC] shadow-inner rounded-[24px] p-5 flex items-baseline justify-between gap-4">
              <div className={`text-4xl font-bold font-mono tracking-tight ${marginAccent.text}`}>
                {isFormValid ? `${liveMarginPct.toFixed(2)}%` : '— %'}
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase font-medium text-[#49454F]">
                  {liveNetProfitSAR < 0 ? 'Expected Net Loss' : 'Expected Net Profit'}
                </div>
                <div className={`text-base font-bold font-mono mt-0.5 ${liveNetProfitSAR < 0 ? 'text-rose-700' : 'text-[#1C1B1F]'}`}>
                  {isFormValid ? formatSAR(liveNetProfitSAR) : 'SAR —'}
                </div>
              </div>
            </div>

            {/* Live Formula Display */}
            <div className="relative z-10 bg-[#E7E0EC]/70 rounded-2xl p-4 text-xs font-mono text-[#1C1B1F]">
              <div className="text-[10px] font-sans font-medium uppercase tracking-wider text-[#49454F] mb-1">
                Live Margin Formula: ((Revenue − Cost) ÷ Revenue) × 100
              </div>
              {isFormValid ? liveRulesPreview.formulaText : 'Enter positive SAR values for Cost and Selling Price'}
            </div>

            {/* Visual Threshold Gauge Bar */}
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className="text-rose-700">&lt; 10% (No-Go)</span>
                <span className="text-amber-700">10%–14.99% (Conditional)</span>
                <span className="text-emerald-700">&gt;= 15% (Go)</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-[#E7E0EC] shadow-inner p-0.5 flex gap-1">
                <div
                  className={`h-full rounded-l-full transition-all duration-300 ${
                    isFormValid && liveMarginPct < 10 ? 'bg-rose-600' : 'bg-rose-400/25'
                  }`}
                  style={{ width: '33.3%' }}
                />
                <div
                  className={`h-full transition-all duration-300 ${
                    isFormValid && liveMarginPct >= 10 && liveMarginPct < 15
                      ? 'bg-amber-500'
                      : 'bg-amber-400/25'
                  }`}
                  style={{ width: '33.3%' }}
                />
                <div
                  className={`h-full rounded-r-full transition-all duration-300 ${
                    isFormValid && liveMarginPct >= 15 ? 'bg-emerald-600' : 'bg-emerald-400/25'
                  }`}
                  style={{ width: '33.4%' }}
                />
              </div>
            </div>

            <p className="relative z-10 text-xs text-[#49454F] leading-relaxed">
              {isFormValid ? liveRulesPreview.formulaReason : 'Fix validation errors on the left to compute live margin.'}
            </p>
          </div>

          {/* Monthly Burn, ROI Markup & Target Threshold Prices Card */}
          <div className="md-card p-6 sm:p-8 space-y-4">
            <h4 className="text-xs font-medium uppercase tracking-wider text-[#49454F] flex items-center gap-2">
              <Vector3DBanknoteSAR className="w-7 h-7" />
              Unit Economics, ROI &amp; Threshold Price Targets
            </h4>

            <div className="grid grid-cols-2 gap-3.5 text-xs">
              <div className="bg-[#E7E0EC]/80 rounded-[20px] p-3.5">
                <div className="text-[#49454F]">Avg. Monthly Revenue</div>
                <div className="text-sm font-bold font-mono text-[#1C1B1F] mt-1">
                  {isFormValid && parsedDuration > 0
                    ? formatSAR(Math.round(activePrice / parsedDuration))
                    : '—'}
                  <span className="text-[10px] font-normal text-[#49454F]"> /mo</span>
                </div>
              </div>

              <div className="bg-[#E7E0EC]/80 rounded-[20px] p-3.5">
                <div className="text-[#49454F]">Avg. Monthly Cost Burn</div>
                <div className="text-sm font-bold font-mono text-[#1C1B1F] mt-1">
                  {isFormValid && parsedDuration > 0
                    ? formatSAR(Math.round(activeCost / parsedDuration))
                    : '—'}
                  <span className="text-[10px] font-normal text-[#49454F]"> /mo</span>
                </div>
              </div>

              <div className="bg-[#E7E0EC]/80 rounded-[20px] p-3.5">
                <div className="text-[#49454F]">Return on Cost (ROI %)</div>
                <div className={`text-sm font-bold font-mono mt-1 ${liveRoiMarkupPct < 0 ? 'text-rose-700' : 'text-[#6750A4]'}`}>
                  {isFormValid ? `${liveRoiMarkupPct.toFixed(2)}%` : '—'}
                </div>
              </div>

              <div className="bg-[#E7E0EC]/80 rounded-[20px] p-3.5">
                <div className="text-[#49454F]">15% Go Target Price</div>
                <div className="text-sm font-bold font-mono text-emerald-800 mt-1">
                  {isFormValid ? formatSAR(thresholdPrices.target15PctGoPriceSAR) : '—'}
                </div>
              </div>
            </div>

            {isFormValid && (
              <div className="text-[11px] font-mono text-[#49454F] bg-[#E7E0EC]/50 rounded-xl px-3.5 py-2 flex items-center justify-between">
                <span>10% Conditional Floor Price (C ÷ 0.90):</span>
                <strong className="text-[#1C1B1F]">{formatSAR(thresholdPrices.breakeven10PctFloorSAR)}</strong>
              </div>
            )}

            <div className="bg-[#E8DEF8]/60 rounded-2xl p-4 text-xs text-[#1D192B] flex items-start gap-3">
              <Vector3DAISparkleOrb className="w-7 h-7 shrink-0" />
              <div>
                <strong>Next Step Preview:</strong> Clicking <em>&ldquo;Run Rules Engine &amp; AI Analysis&rdquo;</em> evaluates threshold rules, compares Partner Share Options A (10%), B (15%), and C (20%) across Revenue vs. Profit bases, and displays Manual vs. System test verification.
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
