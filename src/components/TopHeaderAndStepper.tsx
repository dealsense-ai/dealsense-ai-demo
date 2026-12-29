import React, { useState } from 'react';
import { SlidersHorizontal, Menu, X, Lock, ShieldCheck } from 'lucide-react';
import { DecisionOutcome, SimulatedDealPreset } from '../types';
import { formatSAR } from '../utils/dealEngine';
import {
  Vector3DBrandEmblem,
  Vector3DFolderBrief,
  Vector3DAIScanner,
  Vector3DCalculatorVault,
  Vector3DChartAnalytics,
  Vector3DApprovalSeal,
  Vector3DCheckBadge,
} from './Vector3DIcons';

interface TopHeaderAndStepperProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
  presets: SimulatedDealPreset[];
  activePresetId: string;
  onLoadPreset: (preset: SimulatedDealPreset) => void;
  onCreateNewDeal: () => void;
  isLiveBackendOnline: boolean;
  isOpenAIConfigured: boolean;
  clientName: string;
  dealCode: string;
  sellingPriceSAR: number;
  marginPct: number;
  rulesDecision: DecisionOutcome;
  isExtractionVerified: boolean;
  isSignedOff: boolean;
}

const STEPS = [
  {
    id: 1,
    title: 'Client File & Input',
    subtitle: 'RFP / Notes & SAR Setup',
    VectorIcon: Vector3DFolderBrief,
  },
  {
    id: 2,
    title: 'AI Extraction Review',
    subtitle: 'Human-in-the-Loop Verify',
    VectorIcon: Vector3DAIScanner,
  },
  {
    id: 3,
    title: 'Deal & Financial Details',
    subtitle: 'Cost, Price & Live Margin',
    VectorIcon: Vector3DCalculatorVault,
  },
  {
    id: 4,
    title: 'Analysis & Partner Scenarios',
    subtitle: 'Rules Engine vs AI Insights',
    VectorIcon: Vector3DChartAnalytics,
  },
  {
    id: 5,
    title: 'Final Report & Sign-Off',
    subtitle: 'Executive Approval & Print',
    VectorIcon: Vector3DApprovalSeal,
  },
];

export const TopHeaderAndStepper: React.FC<TopHeaderAndStepperProps> = ({
  currentStep,
  onSelectStep,
  presets,
  activePresetId,
  onLoadPreset,
  onCreateNewDeal,
  isLiveBackendOnline,
  isOpenAIConfigured,
  clientName,
  dealCode,
  sellingPriceSAR,
  marginPct,
  rulesDecision,
  isExtractionVerified,
  isSignedOff,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDecisionAccentColor = (decision: DecisionOutcome) => {
    if (decision === 'Go') return 'text-emerald-700';
    if (decision === 'Conditional') return 'text-amber-700';
    return 'text-rose-700';
  };

  const getDecisionDotColor = (decision: DecisionOutcome) => {
    if (decision === 'Go') return 'bg-emerald-600';
    if (decision === 'Conditional') return 'bg-amber-500';
    return 'bg-rose-600';
  };

  return (
    <header className="no-print relative z-30 bg-[#FFFBFE]/85 backdrop-blur-md border-b border-[#79747E]/20 pt-3 pb-4 px-4 sm:px-6 transition-all duration-300">
      <div className="max-w-7xl mx-auto space-y-3.5">
        {/* Live Production System Status Bar & Case Portfolio Selector */}
        <div className="bg-[#F3EDF7] rounded-3xl sm:rounded-full px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs shadow-sm">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide text-emerald-800">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isLiveBackendOnline ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
              {isLiveBackendOnline && isOpenAIConfigured
                ? 'Live Engine Connected • OpenAI API + Python Rules Engine'
                : isLiveBackendOnline
                ? 'Python Rules Engine Connected'
                : 'Local Deterministic Engine Ready'}
            </span>
            <span className="text-[#49454F] hidden lg:inline">
              • <strong className="font-medium text-[#1C1B1F]">Elm Company (شركة علم)</strong> Commercial Advisory Platform • Currency: SAR
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8DEF8] text-[#1D192B] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide">
              <ShieldCheck className="w-3 h-3 text-[#6750A4]" />
              Simulated-Data MVP
            </span>
          </div>

          {/* Active Case Portfolio Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
            <span className="text-[#49454F] font-medium flex items-center gap-1.5 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6750A4]" />
              Case Portfolio:
            </span>
            <select
              aria-label="Select Commercial Deal Case"
              value={activePresetId}
              onChange={(e) => {
                if (e.target.value === '__new_custom__') {
                  onCreateNewDeal();
                  return;
                }
                const found = presets.find((p) => p.id === e.target.value);
                if (found) onLoadPreset(found);
              }}
              className="bg-[#E8DEF8] hover:bg-[#E8DEF8]/80 text-[#1D192B] rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#6750A4] focus:ring-offset-2 focus:ring-offset-[#FFFBFE] cursor-pointer max-w-[260px] sm:max-w-xs truncate"
            >
              <option value="__new_custom__" className="bg-[#FFFBFE] text-[#6750A4] font-semibold">
                + New Blank Deal Evaluation
              </option>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id} className="bg-[#FFFBFE] text-[#1C1B1F]">
                  {preset.presetBadge}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Brand & Telemetry Row */}
        <div className="bg-[#F3EDF7] rounded-[28px] px-5 py-3.5 shadow-sm flex items-center justify-between gap-4">
          {/* Brand Emblem with 3D Die-Cut Sticker Vector */}
          <div className="group flex items-center gap-3.5">
            <div className="relative w-14 h-14 rounded-[20px] bg-[#E8DEF8] flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Vector3DBrandEmblem className="w-12 h-12" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg sm:text-xl font-medium tracking-tight text-[#1C1B1F]">
                  DealSense AI
                </h1>
                <span className="text-xs font-medium text-[#6750A4]">
                  • Elm Commercial Advisory Platform
                </span>
                <span className="text-xs font-mono text-[#49454F] hidden sm:inline">
                  ({dealCode})
                </span>
              </div>
              <p className="text-xs text-[#49454F] mt-0.5 hidden sm:block">
                AI-Based Decision Support System for Business Deal Evaluation &amp; Financial Feasibility
              </p>
            </div>
          </div>

          {/* Desktop Live Telemetry Tonal Pill */}
          <div className="hidden xl:flex items-center gap-4 bg-[#E7E0EC]/80 rounded-full px-5 py-2 text-xs">
            <div className="pr-2">
              <div className="text-[10px] font-medium uppercase tracking-wider text-[#49454F]">
                Active Client
              </div>
              <div className="font-medium text-[#1C1B1F] truncate max-w-[210px]">
                {clientName || 'Unassigned Client'}
              </div>
            </div>

            <div className="h-6 w-px bg-[#79747E]/30" />

            <div className="pr-2">
              <div className="text-[10px] font-medium uppercase tracking-wider text-[#49454F]">
                Expected Revenue
              </div>
              <div className="font-bold text-[#1C1B1F] font-mono">
                {formatSAR(sellingPriceSAR)}
              </div>
            </div>

            <div className="h-6 w-px bg-[#79747E]/30" />

            <div className="pr-2">
              <div className="text-[10px] font-medium uppercase tracking-wider text-[#49454F]">
                Live Margin
              </div>
              <div className={`font-bold font-mono ${getDecisionAccentColor(rulesDecision)}`}>
                {marginPct.toFixed(1)}%
              </div>
            </div>

            <div className="h-6 w-px bg-[#79747E]/30" />

            <div className="flex items-center gap-2">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-[#49454F]">
                  Rules Verdict
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`w-2 h-2 rounded-full ${getDecisionDotColor(rulesDecision)}`} />
                  <span className={`font-bold text-xs ${getDecisionAccentColor(rulesDecision)}`}>
                    {rulesDecision.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Hamburger Pill Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden h-12 w-12 rounded-full md-btn-tonal flex items-center justify-center shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#1D192B]" />
            ) : (
              <Menu className="w-5 h-5 text-[#1D192B]" />
            )}
          </button>
        </div>

        {/* Desktop 5-Step Material You Progress Stepper with 3D Die-Cut Sticker Vectors */}
        <nav
          aria-label="Deal Evaluation Progress"
          className="hidden md:grid md:grid-cols-5 gap-3"
        >
          {STEPS.map((step) => {
            const VectorIcon = step.VectorIcon;
            const isCurrent = currentStep === step.id;
            const isGateLocked = step.id >= 3 && !isExtractionVerified;
            const isCompleted =
              (!isGateLocked && step.id < currentStep) ||
              (step.id === 2 && isExtractionVerified && currentStep > 2) ||
              (step.id === 5 && isSignedOff && isExtractionVerified);

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                className={`group relative overflow-hidden flex items-center gap-3 p-3 rounded-[24px] text-left transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFBFE] cursor-pointer ${
                  isCurrent
                    ? 'bg-[#6750A4] text-white shadow-md'
                    : isCompleted
                    ? 'bg-[#E8DEF8] hover:bg-[#E8DEF8]/80 text-[#1D192B] shadow-sm hover:shadow-md'
                    : 'bg-[#F3EDF7] hover:bg-[#E8DEF8]/40 text-[#1C1B1F] shadow-sm hover:shadow-md'
                }`}
              >
                {/* Hover Glow Disclosure */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full bg-[#6750A4] blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                />

                {/* 3D Die-Cut Sticker Vector Badge */}
                <div className="relative z-10 w-11 h-11 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                  {isCompleted && !isCurrent ? (
                    <Vector3DCheckBadge className="w-9 h-9" />
                  ) : (
                    <VectorIcon className="w-10 h-10" />
                  )}
                </div>

                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-medium uppercase tracking-wider ${
                        isCurrent
                          ? 'text-[#E8DEF8]'
                          : isCompleted
                          ? 'text-[#6750A4]'
                          : 'text-[#49454F]'
                      }`}
                    >
                      Step 0{step.id}
                    </span>
                    {step.id === 2 && isExtractionVerified && (
                      <span
                        className={`text-[10px] font-medium ${
                          isCurrent ? 'text-[#FFD8E4]' : 'text-[#7D5260]'
                        }`}
                      >
                        • Verified
                      </span>
                    )}
                    {isGateLocked && (
                      <span
                        className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#7D5260]"
                        title="Requires Step 2 Human-in-the-Loop Verification"
                      >
                        • <Lock className="w-2.5 h-2.5 inline" /> Gate
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-xs font-medium truncate ${
                      isCurrent ? 'text-white' : 'text-[#1C1B1F]'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div
                    className={`text-[11px] truncate hidden lg:block ${
                      isCurrent ? 'text-[#E8DEF8]/90' : 'text-[#49454F]'
                    }`}
                  >
                    {step.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Mobile Slide-Down Material You Tonal Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F3EDF7] rounded-[28px] p-4 shadow-lg space-y-2">
            <div className="text-xs font-medium uppercase tracking-wider text-[#49454F] px-3">
              Workflow Steps ({currentStep} of 5)
            </div>
            {STEPS.map((step) => {
              const VectorIcon = step.VectorIcon;
              const isCurrent = currentStep === step.id;
              const isCompleted =
                step.id < currentStep ||
                (step.id === 2 && isExtractionVerified && currentStep > 2) ||
                (step.id === 5 && isSignedOff);

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    onSelectStep(step.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-left min-h-[48px] transition-all active:scale-95 ${
                    isCurrent
                      ? 'bg-[#6750A4] text-white shadow-md'
                      : isCompleted
                      ? 'bg-[#E8DEF8] text-[#1D192B]'
                      : 'bg-[#E7E0EC]/60 text-[#1C1B1F]'
                  }`}
                >
                  <div className="w-10 h-10 flex items-center justify-center shrink-0">
                    {isCompleted && !isCurrent ? (
                      <Vector3DCheckBadge className="w-8 h-8" />
                    ) : (
                      <VectorIcon className="w-9 h-9" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[10px] font-medium uppercase ${
                        isCurrent ? 'text-[#E8DEF8]' : 'text-[#6750A4]'
                      }`}
                    >
                      Step 0{step.id}
                    </div>
                    <div className="text-xs font-medium truncate">
                      {step.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
