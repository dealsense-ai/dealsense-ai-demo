import React, { useState, useRef } from 'react';
import {
  Building,
  Briefcase,
  Loader2,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { AIMetaTelemetry, ClientType, SimulatedDealPreset } from '../types';
import { formatSAR, calculateMarginPct } from '../utils/dealEngine';
import {
  Vector3DFolderBrief,
  Vector3DCloudUpload,
  Vector3DDatabasePresets,
  Vector3DAISparkleOrb,
  Vector3DCheckBadge,
  Vector3DWarningAlert,
  Vector3DHeroIllustration,
} from './Vector3DIcons';

interface Step1ClientInputProps {
  clientName: string;
  setClientName: (val: string) => void;
  clientType: ClientType;
  setClientType: (val: ClientType) => void;
  businessCaseSummary: string;
  setBusinessCaseSummary: (val: string) => void;
  unstructuredNotes: string;
  setUnstructuredNotes: (val: string) => void;
  uploadedFileName: string;
  setUploadedFileName: (val: string) => void;
  uploadedFileSize: string;
  setUploadedFileSize: (val: string) => void;
  presets: SimulatedDealPreset[];
  activePresetId: string;
  onLoadPreset: (preset: SimulatedDealPreset) => void;
  lastExtractionMeta: AIMetaTelemetry | null;
  onRunLiveExtractionAndProceed: () => Promise<void>;
}

const UNSEEN_CUSTOM_BRIEF = {
  clientName: 'National Smart Parking & Curbside Digital Authority',
  clientType: 'Government' as ClientType,
  fileName: 'Smart_Parking_Curbside_RFP_Dec2026.txt',
  fileSize: '420 KB',
  businessCaseSummary:
    'Design, integrate, and operate a 5-city AI Smart Parking Permit, EV Bay Reservation, and Automated License-Plate Enforcement platform integrated with Nafath and Sadad.',
  unstructuredNotes: `[LIVE DISCOVERY TRANSCRIPT — MUNICIPAL SMART MOBILITY INITIATIVE]
Date: 06 Dec 2026 | Client: National Smart Parking & Curbside Digital Authority | Location: Riyadh

1. CLIENT OBJECTIVES & NEEDS:
The Authority wants a unified bilingual (Arabic/English) smart parking and curbside permit platform across 5 major Saudi cities covering 22,000 paid spaces and 650 EV charging bays, with Nafath single sign-on, Absher vehicle ownership lookup, and Sadad instant fine/permit settlement.

2. SCOPE & CO-DELIVERY MODEL:
- Phase 1 (Months 1–7): Sovereign cloud backend (NCA ECC-2 & PDPL compliant), mobile citizen app, and Sadad/Nafath API integration.
- Phase 2 (Months 8–16): Edge ANPR camera vendor integration across 22,000 bays + 24/7 NOC/SOC managed operations and B2B fleet parking analytics portal.
- Co-delivery ANPR vision partner requires 15% share on the SAR 1,000,000 Value-Added Service (VAS) fleet analytics revenue pool.

3. KEY RISKS MENTIONED IN WORKSHOP:
- Legacy municipal violation ledger cutover in two cities may slip by 3–4 weeks without sandbox mock APIs.
- Strict 99.3% ANPR camera uptime SLA and PDPL license-plate image retention rules (auto-purge within 30 days).

4. TIMELINE & COMMERCIAL INDICATIONS:
16-month total contract duration. Client procurement indicated an approved contract budget of SAR 9,500,000 against Elm's internal delivery cost estimate of SAR 7,600,000 (targeting a 20.0% baseline margin).`,
};

export const Step1ClientInput: React.FC<Step1ClientInputProps> = ({
  clientName,
  setClientName,
  clientType,
  setClientType,
  businessCaseSummary,
  setBusinessCaseSummary,
  unstructuredNotes,
  setUnstructuredNotes,
  uploadedFileName,
  setUploadedFileName,
  uploadedFileSize,
  setUploadedFileSize,
  presets,
  activePresetId,
  onLoadPreset,
  lastExtractionMeta,
  onRunLiveExtractionAndProceed,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStageText, setExtractionStageText] = useState('');
  const [touched, setTouched] = useState<{
    clientName?: boolean;
    businessCaseSummary?: boolean;
    unstructuredNotes?: boolean;
  }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const clientNameError =
    touched.clientName && !clientName.trim() ? 'Client Name is required for deal registration.' : '';
  const businessCaseError =
    touched.businessCaseSummary && !businessCaseSummary.trim()
      ? 'Business Case Summary is required to anchor financial feasibility.'
      : '';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  const handleLoadUnseenLiveBrief = () => {
    setClientName(UNSEEN_CUSTOM_BRIEF.clientName);
    setClientType(UNSEEN_CUSTOM_BRIEF.clientType);
    setBusinessCaseSummary(UNSEEN_CUSTOM_BRIEF.businessCaseSummary);
    setUnstructuredNotes(UNSEEN_CUSTOM_BRIEF.unstructuredNotes);
    setUploadedFileName(UNSEEN_CUSTOM_BRIEF.fileName);
    setUploadedFileSize(UNSEEN_CUSTOM_BRIEF.fileSize);
    setTouched({});
    showToast('Loaded unseen Smart Parking RFP transcript — click "Extract Data with OpenAI" to run live LLM parsing!');
  };

  const ingestBrowserFile = async (f: File) => {
    const sizeKB = Math.max(4, Math.round(f.size / 1024));
    setUploadedFileName(f.name);
    setUploadedFileSize(sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`);

    const lower = f.name.toLowerCase();
    if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.csv') || lower.endsWith('.json')) {
      const textContent = (await f.text()).trim();
      if (textContent) {
        setUnstructuredNotes(textContent);
        showToast(`Parsed ${textContent.length.toLocaleString()} characters from "${f.name}" — ready for OpenAI extraction.`);
      }
      return;
    }

    // Real backend parsing for .docx and .pdf documents via POST /api/v1/ai/parse-file
    try {
      const buffer = await f.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Str = btoa(binary);
      const res = await fetch('/api/v1/ai/parse-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_name: f.name, content_base64: base64Str }),
      });
      if (res.ok) {
        const parsed = await res.json();
        if (parsed.extracted_text) {
          setUnstructuredNotes(parsed.extracted_text);
          showToast(
            `Parsed ${parsed.characters_extracted.toLocaleString()} characters from "${f.name}" via backend parser — click "Extract Data with OpenAI"!`
          );
          return;
        }
      }
    } catch {
      // Fallback toast if backend parser is unreachable
    }
    showToast(`Attached "${f.name}" to workspace — ready for OpenAI extraction.`);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      ingestBrowserFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      ingestBrowserFile(files[0]);
    }
  };

  const handleSimulateInstantBriefUpload = () => {
    const currentPreset = presets.find((p) => p.id === activePresetId) || presets[0];
    onLoadPreset(currentPreset);
    setTouched({});
    showToast(`Simulated RFP brief "${currentPreset.uploadedFileName}" loaded.`);
  };

  const handleExtractWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      clientName: true,
      businessCaseSummary: true,
      unstructuredNotes: true,
    });

    if (!clientName.trim() || !businessCaseSummary.trim()) {
      return;
    }

    setIsExtracting(true);
    setExtractionStageText(
      'Calling Live OpenAI Structured Outputs API (extracting scope, risks, timeline & SAR hints)...'
    );

    try {
      await onRunLiveExtractionAndProceed();
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Material You Tonal Snackbar / Toast Notification */}
      {toastMessage && (
        <div className="bg-[#1D192B] text-[#E8DEF8] rounded-full px-6 py-3.5 shadow-lg flex items-center justify-between text-xs transition-all duration-300">
          <div className="flex items-center gap-3">
            <Vector3DCheckBadge className="w-6 h-6" />
            <span className="font-medium">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-[#E8DEF8]/80 hover:text-white ml-4 font-medium rounded-full px-3 py-1 hover:bg-white/10 active:scale-95 transition-all"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Section Card with 3D Die-Cut Sticker Showcase Illustration */}
      <div className="md-hero-card relative overflow-hidden p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#6750A4]/15 blur-3xl mix-blend-multiply"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 w-72 h-56 rounded-[100px] bg-[#7D5260]/12 blur-3xl mix-blend-multiply"
        />

        <div className="relative z-10 flex items-center gap-5">
          <Vector3DHeroIllustration className="w-24 h-24 hidden sm:block shrink-0" />
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4] mb-1">
              Step 1 of 5 • Deal Intake &amp; Live OpenAI Document Extraction
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1B1F]">
              Client File &amp; Unstructured Data Input
            </h2>
            <p className="text-sm text-[#49454F] mt-1 max-w-2xl">
              Upload a client RFP brief (.DOCX, .PDF, .TXT) or paste raw discovery notes in Saudi Riyals (SAR) and run live OpenAI Structured Output extraction for Human-in-the-Loop review.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleLoadUnseenLiveBrief}
            className="md-btn-filled h-12 px-5 inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer"
          >
            <Vector3DAISparkleOrb className="w-5 h-5" />
            Load Smart Parking RFP Case
          </button>

          <button
            type="button"
            onClick={() => {
              setClientName('');
              setBusinessCaseSummary('');
              setUnstructuredNotes('');
              setUploadedFileName('');
              setUploadedFileSize('');
              setTouched({});
            }}
            className="md-btn-outlined h-12 px-5 inline-flex items-center gap-2 text-xs cursor-pointer"
            title="Start a brand-new client deal evaluation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Blank Deal
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (5 cols): Drag & Drop Upload Zone + Elm Reference Cases */}
        <div className="lg:col-span-5 space-y-8">
          <div className="md-card p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Vector3DFolderBrief className="w-10 h-10" />
                <h3 className="text-base font-medium text-[#1C1B1F]">
                  Client Brief / RFP Upload
                </h3>
              </div>
              <span className="text-[11px] font-mono text-emerald-800 font-medium">
                Live Document Parser
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`group relative overflow-hidden rounded-[28px] p-7 text-center transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer ${
                isDragging
                  ? 'bg-[#E8DEF8] ring-2 ring-[#6750A4]'
                  : 'bg-[#E7E0EC] hover:bg-[#E8DEF8]/60 shadow-inner'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md,.csv"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div className="flex justify-center mb-3 transition-transform duration-300 group-hover:scale-110">
                <Vector3DCloudUpload className="w-24 h-24" />
              </div>

              <p className="text-sm font-medium text-[#1C1B1F]">
                Drag &amp; drop client brief here, or{' '}
                <span className="text-[#6750A4] underline font-medium">browse file</span>
              </p>
              <p className="text-xs text-[#49454F] mt-1.5">
                Live text extraction for .DOCX, .PDF, .TXT, and .MD client briefs directly into OpenAI
              </p>

              <div className="mt-5 pt-3 flex flex-wrap items-center justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSimulateInstantBriefUpload();
                  }}
                  className="md-btn-tonal h-11 px-5 inline-flex items-center gap-2 text-xs cursor-pointer"
                >
                  <Vector3DDatabasePresets className="w-5 h-5" />
                  Reload Active Case Brief
                </button>
              </div>
            </div>

            {uploadedFileName && (
              <div className="mt-5 px-4 py-3 rounded-full bg-[#E8DEF8]/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Vector3DFolderBrief className="w-9 h-9" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#1D192B] truncate">
                      {uploadedFileName}
                    </div>
                    <div className="text-[11px] text-[#49454F]">
                      {uploadedFileSize || '2.4 MB'} • Ready for OpenAI Structured Extraction
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-800 pr-2 shrink-0">
                  <Vector3DCheckBadge className="w-5 h-5" />
                  Loaded
                </span>
              </div>
            )}
          </div>

          {/* Reference Commercial Deal Cases */}
          <div className="md-card p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Vector3DDatabasePresets className="w-10 h-10" />
                <h3 className="text-base font-medium text-[#1C1B1F]">
                  Reference Commercial Deal Portfolio
                </h3>
              </div>
              <span className="text-[11px] text-[#49454F]">
                4 Benchmark Cases
              </span>
            </div>
            <p className="text-xs text-[#49454F] mb-4">
              Select a reference engagement below or enter any brand-new client brief on the right for live OpenAI analysis:
            </p>

            <div className="space-y-3">
              {presets.map((preset) => {
                const isSelected = preset.id === activePresetId && clientName === preset.clientName;
                const presetMargin = calculateMarginPct(
                  preset.sellingPriceSAR,
                  preset.estimatedCostSAR
                );
                const statusColor =
                  preset.presetOutcomeHint === 'Go'
                    ? 'text-emerald-700'
                    : preset.presetOutcomeHint === 'Conditional'
                    ? 'text-amber-700'
                    : 'text-rose-700';

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onLoadPreset(preset);
                      setTouched({});
                      showToast(`Loaded "${preset.clientName}" (${preset.presetOutcomeHint} scenario)`);
                    }}
                    className={`group w-full text-left p-4 rounded-[20px] transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 flex items-start justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6750A4] ${
                      isSelected
                        ? 'bg-[#E8DEF8] text-[#1D192B] ring-2 ring-[#6750A4] shadow-sm'
                        : 'bg-[#E7E0EC]/70 hover:bg-[#E8DEF8]/50 text-[#1C1B1F]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-medium text-[#6750A4]">
                          {preset.dealCode}
                        </span>
                        <span className="text-[11px] text-[#49454F]">
                          • {preset.clientType}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[#1C1B1F] mt-1 truncate group-hover:translate-x-0.5 transition-transform">
                        {preset.clientName}
                      </div>
                      <div className="text-[11px] text-[#49454F] mt-1 flex items-center gap-2 font-mono">
                        <span>Rev: {formatSAR(preset.sellingPriceSAR)}</span>
                        <span>•</span>
                        <span>Cost: {formatSAR(preset.estimatedCostSAR)}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-xs font-bold ${statusColor}`}>
                        {preset.presetOutcomeHint.toUpperCase()} ({presetMargin.toFixed(1)}%)
                      </span>
                      <div className="text-[10px] text-[#49454F] mt-1">
                        {isSelected ? '• Active Preset' : 'Click to Load'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Manual Entry Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleExtractWithAI}
            noValidate
            className="md-card p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#79747E]/20">
              <div>
                <h3 className="text-lg font-medium text-[#1C1B1F]">
                  Client Engagement &amp; Raw Notes Intake Form
                </h3>
                <p className="text-xs text-[#49454F] mt-0.5">
                  Fields marked with <span className="text-rose-700 font-bold">*</span> are mandatory before triggering OpenAI extraction.
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#49454F]">
                {lastExtractionMeta
                  ? `Last Run: ${lastExtractionMeta.sourceMode} (${lastExtractionMeta.latencyMs}ms)`
                  : 'OpenAI Structured JSON Schema Ready'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
              <div className="sm:col-span-8">
                <label
                  htmlFor="clientName"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-1.5"
                >
                  Client Name <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-[#49454F] absolute left-4 top-5" />
                  <input
                    id="clientName"
                    type="text"
                    required
                    value={clientName}
                    onBlur={() => setTouched((prev) => ({ ...prev, clientName: true }))}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g., Saudi Logistics & Ports Digital Authority"
                    className={`md-input h-14 w-full pl-11 pr-4 text-sm font-medium ${
                      clientNameError ? 'border-b-rose-600 bg-rose-50/50' : ''
                    }`}
                  />
                </div>
                {clientNameError && (
                  <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                    <Vector3DWarningAlert className="w-5 h-5" />
                    {clientNameError}
                  </p>
                )}
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="clientType"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider mb-1.5"
                >
                  Client Type <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-[#49454F] absolute left-4 top-5 pointer-events-none" />
                  <select
                    id="clientType"
                    value={clientType}
                    onChange={(e) => setClientType(e.target.value as ClientType)}
                    className="md-input h-14 w-full pl-11 pr-8 text-sm font-medium text-[#1C1B1F] cursor-pointer"
                  >
                    <option value="Government">Government</option>
                    <option value="Enterprise">Enterprise</option>
                    <option value="SME">SME</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="businessCaseSummary"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider"
                >
                  Business Case Summary <span className="text-rose-700">*</span>
                </label>
                <span className="text-[11px] text-[#49454F]">
                  Executive 1–2 sentence objective
                </span>
              </div>
              <textarea
                id="businessCaseSummary"
                rows={2}
                required
                value={businessCaseSummary}
                onBlur={() => setTouched((prev) => ({ ...prev, businessCaseSummary: true }))}
                onChange={(e) => setBusinessCaseSummary(e.target.value)}
                placeholder="Summarize the strategic objective, delivery model, and commercial structure..."
                className={`md-input w-full p-4 text-sm leading-relaxed ${
                  businessCaseError ? 'border-b-rose-600 bg-rose-50/50' : ''
                }`}
              />
              {businessCaseError && (
                <p className="mt-2 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <Vector3DWarningAlert className="w-5 h-5" />
                  {businessCaseError}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="unstructuredNotes"
                  className="block text-xs font-medium text-[#49454F] uppercase tracking-wider"
                >
                  Unstructured Client Notes / RFP Transcript
                </label>
                <span className="text-[11px] font-mono text-[#49454F]">
                  {unstructuredNotes.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="unstructuredNotes"
                rows={10}
                value={unstructuredNotes}
                onChange={(e) => setUnstructuredNotes(e.target.value)}
                placeholder="Paste raw meeting notes, RFP scope bullets, client budget mentions in SAR, timeline expectations, and technical risk constraints..."
                className="md-input w-full p-4 font-mono text-xs leading-relaxed text-[#1C1B1F]"
              />
              <p className="text-[11px] text-[#49454F] mt-2">
                OpenAI Structured Outputs parses these unstructured notes into 5 verified commercial entities with verbatim source quotes and calibrated confidence scores in Step 2.
              </p>
            </div>

            {isExtracting ? (
              <div className="p-5 rounded-[24px] bg-[#E8DEF8] flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-[#6750A4] text-white flex items-center justify-center shrink-0">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium uppercase tracking-wider text-[#6750A4]">
                    OpenAI Live Extraction Running (POST /api/v1/ai/extract)...
                  </div>
                  <div className="text-sm font-medium text-[#1D192B] mt-0.5 truncate">
                    {extractionStageText}
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-xs text-[#49454F]">
                  Next: <strong className="font-medium text-[#1C1B1F]">Step 2 — Human Correction &amp; Verification Gate</strong>
                </div>

                <button
                  type="submit"
                  className="md-btn-filled h-12 px-8 inline-flex items-center justify-center gap-2.5 text-sm cursor-pointer"
                >
                  <Vector3DAISparkleOrb className="w-6 h-6" />
                  Extract Data with OpenAI
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
