import React, { useState, useEffect } from 'react';
import { SIMULATED_DEAL_PRESETS } from './data/simulatedDeals';
import {
  AIInsightItem,
  AIMetaTelemetry,
  ClientType,
  DealExtractedData,
  DealType,
  DecisionOutcome,
  ExecutiveSignOffRecord,
  ExtractedField,
  LiveAIExplanationResponse,
  ObjectionResponsePair,
  PartnerOptionId,
  PartnerShareBasis,
  RiskLevel,
  SimulatedDealPreset,
  SuggestedFinancialHints,
  SystemDiagnosticsSummary,
  VerificationSuiteSummary,
} from './types';
import {
  buildLocalSystemDiagnostics,
  buildLocalVerificationSuite,
  calculateMarginPct,
  calculateNetProfitSAR,
  evaluateRulesEngineDecision,
  explainDealViaOpenAI,
  extractDealViaOpenAI,
  fetchSystemDiagnosticsViaBackend,
  fetchVerificationSuiteViaBackend,
  generateDynamicJustificationNote,
  getSynchronizedAiFindings,
  pingPythonEngineEvaluation,
  recordDealSignOffViaBackend,
  verifyExtractionsViaBackend,
} from './utils/dealEngine';
import { TopHeaderAndStepper } from './components/TopHeaderAndStepper';
import { Step1ClientInput } from './components/Step1ClientInput';
import { Step2AIExtractionReview } from './components/Step2AIExtractionReview';
import { Step3DealFinancials } from './components/Step3DealFinancials';
import { Step4AnalysisAndScenarios } from './components/Step4AnalysisAndScenarios';
import { Step5FinalReport } from './components/Step5FinalReport';

export function App() {
  const initialPreset = SIMULATED_DEAL_PRESETS[0];

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [dealCode, setDealCode] = useState<string>(initialPreset.dealCode);

  // Step 1 State
  const [clientName, setClientName] = useState<string>(initialPreset.clientName);
  const [clientType, setClientType] = useState<ClientType>(initialPreset.clientType);
  const [businessCaseSummary, setBusinessCaseSummary] = useState<string>(
    initialPreset.businessCaseSummary
  );
  const [unstructuredNotes, setUnstructuredNotes] = useState<string>(
    initialPreset.unstructuredNotes
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>(
    initialPreset.uploadedFileName
  );
  const [uploadedFileSize, setUploadedFileSize] = useState<string>(
    initialPreset.uploadedFileSize
  );

  // Step 2 State (Live OpenAI Extraction + Human Correction Audit)
  const [extractedData, setExtractedData] = useState<DealExtractedData>(
    structuredClone(initialPreset.extractedData)
  );
  const [extractionMeta, setExtractionMeta] = useState<AIMetaTelemetry | null>(null);
  const [suggestedHints, setSuggestedHints] = useState<SuggestedFinancialHints | null>(null);
  const [humanAuditId, setHumanAuditId] = useState<string | null>(null);
  const [isExtractionVerified, setIsExtractionVerified] = useState<boolean>(false);
  const [blockedTargetStep, setBlockedTargetStep] = useState<number | null>(null);

  // Step 3 State
  const [dealType, setDealType] = useState<DealType>(initialPreset.dealType);
  const [projectDurationMonths, setProjectDurationMonths] = useState<number>(
    initialPreset.projectDurationMonths
  );
  const [estimatedCostSAR, setEstimatedCostSAR] = useState<number>(
    initialPreset.estimatedCostSAR
  );
  const [sellingPriceSAR, setSellingPriceSAR] = useState<number>(
    initialPreset.sellingPriceSAR
  );
  const [riskLevel, setRiskLevel] = useState<RiskLevel>(initialPreset.riskLevel);

  // Step 4 State (Partner Basis + Live OpenAI Explanation + Verification Suite)
  const [distributableRevenueSAR, setDistributableRevenueSAR] = useState<number>(
    initialPreset.sampleDistributableRevenueSAR
  );
  const [partnerShareBasis, setPartnerShareBasis] = useState<PartnerShareBasis>(
    initialPreset.defaultPartnerShareBasis || 'vas_revenue_pool'
  );
  const [selectedPartnerOption, setSelectedPartnerOption] = useState<PartnerOptionId>(
    initialPreset.recommendedPartnerOption
  );
  const [baseAiFindings, setBaseAiFindings] = useState<AIInsightItem[]>(
    initialPreset.aiFindings
  );
  const [aiIdentifiedRisks, setAiIdentifiedRisks] = useState<AIInsightItem[]>(
    initialPreset.aiIdentifiedRisks
  );
  const [aiObjections, setAiObjections] = useState<ObjectionResponsePair[]>(
    initialPreset.aiObjections
  );
  const [liveExplanation, setLiveExplanation] = useState<LiveAIExplanationResponse | null>(
    null
  );

  const [engineSourceMode, setEngineSourceMode] = useState<
    'Python FastAPI Backend' | 'Client Deterministic Engine'
  >('Client Deterministic Engine');
  const [isOpenAIConfigured, setIsOpenAIConfigured] = useState<boolean>(false);
  const [verificationSuite, setVerificationSuite] = useState<VerificationSuiteSummary>(() =>
    buildLocalVerificationSuite()
  );
  const [systemDiagnostics, setSystemDiagnostics] = useState<SystemDiagnosticsSummary>(() =>
    buildLocalSystemDiagnostics()
  );

  // Step 5 State
  const [signOffMode, setSignOffMode] = useState<'approve' | 'override'>(
    initialPreset.defaultSignOffDecision
  );
  const [overrideDecision, setOverrideDecision] = useState<DecisionOutcome>('Conditional');
  const [justificationNote, setJustificationNote] = useState<string>(
    initialPreset.defaultJustificationNote
  );
  const [isSignedOff, setIsSignedOff] = useState<boolean>(false);
  const [signOffRecord, setSignOffRecord] = useState<ExecutiveSignOffRecord | null>(null);

  const liveMarginPct = calculateMarginPct(sellingPriceSAR, estimatedCostSAR);
  const liveNetProfitSAR = calculateNetProfitSAR(sellingPriceSAR, estimatedCostSAR);
  const liveRulesVerdict = evaluateRulesEngineDecision(
    liveMarginPct,
    sellingPriceSAR,
    estimatedCostSAR,
    riskLevel
  );

  useEffect(() => {
    let cancelled = false;
    fetchVerificationSuiteViaBackend().then((suite) => {
      if (!cancelled) {
        setVerificationSuite(suite);
        setEngineSourceMode(suite.sourceMode);
      }
    });
    fetchSystemDiagnosticsViaBackend().then((diag) => {
      if (!cancelled) {
        setSystemDiagnostics(diag);
      }
    });
    fetch('/api/v1/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => {
        if (!cancelled && h?.ai_module?.openai_key_configured) {
          setIsOpenAIConfigured(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (sellingPriceSAR <= 0 || estimatedCostSAR <= 0 || projectDurationMonths <= 0) return;
    let cancelled = false;
    pingPythonEngineEvaluation({
      sellingPriceSAR,
      estimatedCostSAR,
      projectDurationMonths,
      riskLevel,
      dealType,
      distributableRevenueSAR,
      partnerShareBasis,
    }).then((res) => {
      if (!cancelled) {
        setEngineSourceMode(
          res.connected ? 'Python FastAPI Backend' : 'Client Deterministic Engine'
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    sellingPriceSAR,
    estimatedCostSAR,
    projectDurationMonths,
    riskLevel,
    dealType,
    distributableRevenueSAR,
    partnerShareBasis,
  ]);

  useEffect(() => {
    if (overrideDecision === liveRulesVerdict.decision) {
      const nextDistinct: DecisionOutcome =
        liveRulesVerdict.decision === 'Go'
          ? 'Conditional'
          : liveRulesVerdict.decision === 'Conditional'
          ? 'Go'
          : 'Conditional';
      setOverrideDecision(nextDistinct);
    }
  }, [liveRulesVerdict.decision, overrideDecision]);

  useEffect(() => {
    const syncedNote = generateDynamicJustificationNote({
      signOffMode,
      rulesDecision: liveRulesVerdict.decision,
      overrideDecision,
      marginPct: liveMarginPct,
      netProfitSAR: liveNetProfitSAR,
      sellingPriceSAR,
      estimatedCostSAR,
      selectedPartnerOption,
      distributableRevenueSAR,
      partnerShareBasis,
      riskLevel,
    });
    setJustificationNote(syncedNote);
  }, [
    signOffMode,
    liveRulesVerdict.decision,
    overrideDecision,
    liveMarginPct,
    liveNetProfitSAR,
    sellingPriceSAR,
    estimatedCostSAR,
    selectedPartnerOption,
    distributableRevenueSAR,
    partnerShareBasis,
    riskLevel,
  ]);

  const synchronizedAiFindings = getSynchronizedAiFindings({
    baseFindings: liveExplanation ? liveExplanation.aiFindings : baseAiFindings,
    sellingPriceSAR,
    estimatedCostSAR,
    distributableRevenueSAR,
    partnerShareBasis,
    selectedPartnerOption,
    riskLevel,
  });

  const activeAiRisks = liveExplanation ? liveExplanation.aiIdentifiedRisks : aiIdentifiedRisks;
  const activeAiObjections = liveExplanation ? liveExplanation.aiObjections : aiObjections;

  const navigateToStep = (step: number, bypassGate = false) => {
    if (!bypassGate && step >= 3 && !isExtractionVerified) {
      setBlockedTargetStep(step);
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setBlockedTargetStep(null);
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stage 4: Live OpenAI Extraction (`POST /api/v1/ai/extract`)
  const runLiveOpenAIExtraction = async (advanceToStep2: boolean) => {
    const currentPreset =
      SIMULATED_DEAL_PRESETS.find((p) => p.id === activePresetId) || SIMULATED_DEAL_PRESETS[0];

    const res = await extractDealViaOpenAI({
      clientName,
      clientType,
      businessCaseSummary,
      unstructuredNotes,
      uploadedFileName,
      fallbackExtractedData: currentPreset.extractedData,
    });

    setExtractedData(res.extractedData);
    setSuggestedHints(res.suggestedHints);
    setExtractionMeta(res.aiMeta);
    setIsExtractionVerified(false);
    setBlockedTargetStep(null);
    setHumanAuditId(null);
    setLiveExplanation(null);
    setSignOffRecord(null);
    setIsSignedOff(false);

    // If user entered a custom non-preset client with extracted SAR hints, pre-populate Step 3 cleanly
    // DEF-504 Resolved: preserve unique custom deal codes minted via '+ New Blank Deal Evaluation'
    if (clientName !== currentPreset.clientName) {
      if (dealCode === currentPreset.dealCode) {
        setDealCode(`ELM-2026-DS-${Math.floor(1100 + Math.random() * 8800)}`);
      }
      if (res.suggestedHints.suggestedDurationMonths) {
        setProjectDurationMonths(res.suggestedHints.suggestedDurationMonths);
      }
      if (res.suggestedHints.suggestedEstimatedCostSAR) {
        setEstimatedCostSAR(res.suggestedHints.suggestedEstimatedCostSAR);
      }
      if (res.suggestedHints.suggestedSellingPriceSAR) {
        setSellingPriceSAR(res.suggestedHints.suggestedSellingPriceSAR);
      }
      setDealType(res.suggestedHints.suggestedDealType);
      setRiskLevel(res.suggestedHints.suggestedRiskLevel);
    }

    if (advanceToStep2) {
      navigateToStep(2, true);
    }
  };

  // Stage 4/5: Log Step 2 Human Verification & Corrections (`POST /api/v1/ai/verify-extractions`)
  const handleConfirmVerificationAndProceedToStep3 = async () => {
    const rec = await verifyExtractionsViaBackend({
      dealCode,
      clientName,
      extractedData,
    });
    if (rec?.auditId) {
      setHumanAuditId(rec.auditId);
    }
    navigateToStep(3, true);
  };

  const handleQuickVerifyAndUnlockTargetStep = async (targetStep: number) => {
    setIsExtractionVerified(true);
    setBlockedTargetStep(null);
    const rec = await verifyExtractionsViaBackend({
      dealCode,
      clientName,
      extractedData,
    });
    if (rec?.auditId) {
      setHumanAuditId(rec.auditId);
    }
    if (targetStep >= 4 && !liveExplanation) {
      await triggerLiveOpenAIExplanation();
    }
    navigateToStep(targetStep, true);
  };

  const handleRefreshSystemDiagnostics = async () => {
    const diag = await fetchSystemDiagnosticsViaBackend();
    setSystemDiagnostics(diag);
  };

  const handleRecordExecutiveSignOff = async (params: {
    consultantName: string;
    signOffMode: 'approve' | 'override';
    overrideDecision: DecisionOutcome;
    justificationNote: string;
  }): Promise<ExecutiveSignOffRecord> => {
    const rec = await recordDealSignOffViaBackend({
      dealCode,
      clientName,
      sellingPriceSAR,
      estimatedCostSAR,
      projectDurationMonths,
      riskLevel,
      dealType,
      distributableRevenueSAR,
      partnerShareBasis,
      selectedPartnerOption,
      signOffMode: params.signOffMode,
      overrideDecision: params.overrideDecision,
      consultantName: params.consultantName,
      justificationNote: params.justificationNote,
      humanAuditId,
    });
    setSignOffRecord(rec);
    return rec;
  };

  // Stage 4: Live OpenAI Contextual Explanations (`POST /api/v1/ai/explain`)
  const triggerLiveOpenAIExplanation = async () => {
    const exp = await explainDealViaOpenAI({
      dealCode,
      clientName,
      clientType,
      businessCaseSummary,
      extractedData,
      sellingPriceSAR,
      estimatedCostSAR,
      projectDurationMonths,
      riskLevel,
      dealType,
      distributableRevenueSAR,
      partnerShareBasis,
      selectedPartnerOption,
    });
    if (exp) {
      setLiveExplanation(exp);
    }
  };

  const handleRunAnalysisAndProceedToStep4 = async () => {
    await triggerLiveOpenAIExplanation();
    navigateToStep(4);
  };

  const handleCreateNewDeal = () => {
    setActivePresetId('__new_custom__');
    setDealCode(`ELM-2026-DS-${Math.floor(1100 + Math.random() * 8800)}`);
    setClientName('');
    setClientType('Government');
    setBusinessCaseSummary('');
    setUnstructuredNotes('');
    setUploadedFileName('');
    setUploadedFileSize('');
    setExtractionMeta(null);
    setSuggestedHints(null);
    setHumanAuditId(null);
    setIsExtractionVerified(false);
    setBlockedTargetStep(null);
    setLiveExplanation(null);
    setSignOffRecord(null);
    setIsSignedOff(false);
    navigateToStep(1, true);
  };

  const handleLoadPreset = (preset: SimulatedDealPreset) => {
    setActivePresetId(preset.id);
    setDealCode(preset.dealCode);
    setClientName(preset.clientName);
    setClientType(preset.clientType);
    setBusinessCaseSummary(preset.businessCaseSummary);
    setUnstructuredNotes(preset.unstructuredNotes);
    setUploadedFileName(preset.uploadedFileName);
    setUploadedFileSize(preset.uploadedFileSize);

    setExtractedData(structuredClone(preset.extractedData));
    setExtractionMeta(null);
    setSuggestedHints(null);
    setHumanAuditId(null);
    setIsExtractionVerified(false);
    setBlockedTargetStep(null);

    setDealType(preset.dealType);
    setProjectDurationMonths(preset.projectDurationMonths);
    setEstimatedCostSAR(preset.estimatedCostSAR);
    setSellingPriceSAR(preset.sellingPriceSAR);
    setRiskLevel(preset.riskLevel);

    setDistributableRevenueSAR(preset.sampleDistributableRevenueSAR);
    setPartnerShareBasis(preset.defaultPartnerShareBasis || 'vas_revenue_pool');
    setSelectedPartnerOption(preset.recommendedPartnerOption);
    setBaseAiFindings(preset.aiFindings);
    setAiIdentifiedRisks(preset.aiIdentifiedRisks);
    setAiObjections(preset.aiObjections);
    setLiveExplanation(null);

    setSignOffMode(preset.defaultSignOffDecision);
    setOverrideDecision(
      preset.presetOutcomeHint === 'Go' ? 'Conditional' : 'Go'
    );
    setIsSignedOff(false);
    setSignOffRecord(null);
  };

  const handleUpdateExtractedField = (
    key: ExtractedField['key'],
    newValue: string
  ) => {
    setExtractedData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: newValue,
        isEdited: newValue !== prev[key].originalAiValue,
      },
    }));
  };

  const handleResetExtractedField = (key: ExtractedField['key']) => {
    setExtractedData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: prev[key].originalAiValue,
        isEdited: false,
      },
    }));
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFFBFE] text-[#1C1B1F] overflow-x-hidden">
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply" />
        <div className="absolute top-1/4 -right-28 w-[520px] h-[440px] rounded-[100px] rounded-tr-[20px] bg-[#E8DEF8]/60 blur-3xl mix-blend-multiply" />
        <div className="absolute bottom-12 left-1/4 w-[420px] h-[420px] rounded-full bg-[#7D5260]/12 blur-3xl mix-blend-multiply" />
      </div>

      <TopHeaderAndStepper
        currentStep={currentStep}
        onSelectStep={navigateToStep}
        presets={SIMULATED_DEAL_PRESETS}
        activePresetId={activePresetId}
        onLoadPreset={handleLoadPreset}
        onCreateNewDeal={handleCreateNewDeal}
        isLiveBackendOnline={engineSourceMode === 'Python FastAPI Backend'}
        isOpenAIConfigured={isOpenAIConfigured}
        clientName={clientName}
        dealCode={dealCode}
        sellingPriceSAR={sellingPriceSAR}
        marginPct={liveMarginPct}
        rulesDecision={liveRulesVerdict.decision}
        isExtractionVerified={isExtractionVerified}
        isSignedOff={isSignedOff}
      />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {currentStep === 1 && (
          <Step1ClientInput
            clientName={clientName}
            setClientName={setClientName}
            clientType={clientType}
            setClientType={setClientType}
            businessCaseSummary={businessCaseSummary}
            setBusinessCaseSummary={setBusinessCaseSummary}
            unstructuredNotes={unstructuredNotes}
            setUnstructuredNotes={setUnstructuredNotes}
            uploadedFileName={uploadedFileName}
            setUploadedFileName={setUploadedFileName}
            uploadedFileSize={uploadedFileSize}
            setUploadedFileSize={setUploadedFileSize}
            presets={SIMULATED_DEAL_PRESETS}
            activePresetId={activePresetId}
            onLoadPreset={handleLoadPreset}
            lastExtractionMeta={extractionMeta}
            onRunLiveExtractionAndProceed={() => runLiveOpenAIExtraction(true)}
          />
        )}

        {currentStep === 2 && (
          <Step2AIExtractionReview
            clientName={clientName}
            clientType={clientType}
            businessCaseSummary={businessCaseSummary}
            unstructuredNotes={unstructuredNotes}
            uploadedFileName={uploadedFileName}
            extractedData={extractedData}
            extractionMeta={extractionMeta}
            humanAuditId={humanAuditId}
            onReRunLiveExtraction={() => runLiveOpenAIExtraction(false)}
            onUpdateExtractedField={handleUpdateExtractedField}
            onResetExtractedField={handleResetExtractedField}
            isVerified={isExtractionVerified}
            setIsVerified={(val) => {
              setIsExtractionVerified(val);
              if (val) setBlockedTargetStep(null);
            }}
            blockedTargetStep={blockedTargetStep}
            onQuickVerifyAndUnlockTargetStep={handleQuickVerifyAndUnlockTargetStep}
            onBackToStep1={() => navigateToStep(1, true)}
            onConfirmAndProceedToStep3={handleConfirmVerificationAndProceedToStep3}
          />
        )}

        {currentStep === 3 && (
          <Step3DealFinancials
            dealType={dealType}
            setDealType={setDealType}
            projectDurationMonths={projectDurationMonths}
            setProjectDurationMonths={setProjectDurationMonths}
            estimatedCostSAR={estimatedCostSAR}
            setEstimatedCostSAR={setEstimatedCostSAR}
            sellingPriceSAR={sellingPriceSAR}
            setSellingPriceSAR={setSellingPriceSAR}
            riskLevel={riskLevel}
            setRiskLevel={setRiskLevel}
            extractedData={extractedData}
            suggestedHints={suggestedHints}
            engineSourceMode={engineSourceMode}
            onBackToStep2={() => navigateToStep(2)}
            onRunAnalysisAndProceedToStep4={handleRunAnalysisAndProceedToStep4}
          />
        )}

        {currentStep === 4 && (
          <Step4AnalysisAndScenarios
            dealType={dealType}
            projectDurationMonths={projectDurationMonths}
            estimatedCostSAR={estimatedCostSAR}
            sellingPriceSAR={sellingPriceSAR}
            riskLevel={riskLevel}
            extractedData={extractedData}
            distributableRevenueSAR={distributableRevenueSAR}
            setDistributableRevenueSAR={setDistributableRevenueSAR}
            partnerShareBasis={partnerShareBasis}
            setPartnerShareBasis={setPartnerShareBasis}
            selectedPartnerOption={selectedPartnerOption}
            setSelectedPartnerOption={setSelectedPartnerOption}
            aiFindings={synchronizedAiFindings}
            aiIdentifiedRisks={activeAiRisks}
            aiObjections={activeAiObjections}
            executiveRationale={liveExplanation?.executiveRationale || null}
            humanCorrectionImpactNote={liveExplanation?.humanCorrectionImpactNote || null}
            explanationMeta={liveExplanation?.aiMeta || null}
            onRegenerateOpenAIExplanation={triggerLiveOpenAIExplanation}
            engineSourceMode={engineSourceMode}
            verificationSuite={verificationSuite}
            systemDiagnostics={systemDiagnostics}
            onRefreshDiagnostics={handleRefreshSystemDiagnostics}
            onBackToStep3={() => navigateToStep(3)}
            onProceedToStep5={() => navigateToStep(5)}
          />
        )}

        {currentStep === 5 && (
          <Step5FinalReport
            dealCode={dealCode}
            clientName={clientName}
            clientType={clientType}
            businessCaseSummary={businessCaseSummary}
            dealType={dealType}
            projectDurationMonths={projectDurationMonths}
            estimatedCostSAR={estimatedCostSAR}
            sellingPriceSAR={sellingPriceSAR}
            riskLevel={riskLevel}
            extractedData={extractedData}
            distributableRevenueSAR={distributableRevenueSAR}
            partnerShareBasis={partnerShareBasis}
            selectedPartnerOption={selectedPartnerOption}
            aiFindings={synchronizedAiFindings}
            aiIdentifiedRisks={activeAiRisks}
            aiObjections={activeAiObjections}
            executiveRationale={liveExplanation?.executiveRationale || null}
            humanCorrectionImpactNote={liveExplanation?.humanCorrectionImpactNote || null}
            humanAuditId={humanAuditId}
            signOffMode={signOffMode}
            setSignOffMode={setSignOffMode}
            overrideDecision={overrideDecision}
            setOverrideDecision={setOverrideDecision}
            justificationNote={justificationNote}
            setJustificationNote={setJustificationNote}
            isSignedOff={isSignedOff}
            setIsSignedOff={setIsSignedOff}
            signOffRecord={signOffRecord}
            onRecordBackendSignOff={handleRecordExecutiveSignOff}
            onBackToStep4={() => navigateToStep(4)}
          />
        )}
      </main>

      <footer className="relative z-10 no-print py-6 px-4 sm:px-6 text-xs text-[#49454F] mt-10">
        <div className="max-w-7xl mx-auto bg-[#F3EDF7] rounded-[28px] px-6 py-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="font-medium text-[#1C1B1F]">DealSense AI</strong> — AI-Based Decision Support System for Business Deal Evaluation &amp; Financial Feasibility (Elm Company Use Case)
          </div>
          <div className="flex items-center gap-3">
            <span className="font-medium text-[#6750A4]">
              Live Hybrid OpenAI + Deterministic Financial Rules Engine
            </span>
            <span className="font-mono text-[#49454F]">• Currency: SAR • Engine v5.0 • Stage 5 Verified</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
