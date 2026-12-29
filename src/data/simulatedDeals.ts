import { SimulatedDealPreset } from '../types';

export const SIMULATED_DEAL_PRESETS: SimulatedDealPreset[] = [
  {
    id: 'elm-gov-smart-border',
    dealCode: 'ELM-2026-DS-0842',
    presetBadge: 'Sample 1: National Logistics & Customs AI Portal (Go — 22.0% Margin)',
    presetOutcomeHint: 'Go',
    clientName: 'Saudi Logistics & Ports Digital Authority (Government Entity)',
    clientType: 'Government',
    businessCaseSummary:
      'Design, build, and operate an AI-assisted Single-Window Cargo Clearance & Predictive Customs Risk Scoring platform across 6 Kingdom entry ports, structured as a multi-year digital transformation & transaction revenue-share engagement.',
    uploadedFileName: 'RFP_Smart_Customs_Clearance_Brief_v4.2.pdf',
    uploadedFileSize: '2.8 MB',
    unstructuredNotes: `[MEETING TRANSCRIPT & RFP DISCOVERY BRIEF — RIYADH HQ]
Date: 18 Nov 2026 | Attendees: Elm Digital Advisory Team, Undersecretary for Digital Logistics, Port Operations PMO

1. CLIENT CONTEXT & NEEDS:
The Authority wants to modernize cargo manifest inspection and broker verification across air, land, and sea ports. Current manual clearance takes 38 hours on average; mandate is to reduce dwell time to under 6 hours using automated document verification, Nafath identity integration, and AI anomaly scoring. They require full Arabic/English bilingual portals and real-time integration with ZATCA, Fasah, and Absher Business APIs.

2. SCOPE & DELIVERABLES DISCUSSED:
- Phase 1 (Months 1-6): Core API gateway, sovereign cloud hosting on Elm-approved KSA infrastructure (NCA ECC-2 compliant), and automated customs declaration triage engine.
- Phase 2 (Months 7-12): Predictive risk scoring ML module + mobile field inspector application for 1,400 customs officers.
- Phase 3 (Months 13-18): Managed operations, 24/7 L2/L3 NOC/SOC support, and commercialization of value-added B2B analytics tier for freight forwarders.
- A specialized maritime IoT / OCR vendor partner will be needed for container seal recognition (estimated 10% to 20% partner revenue share on the distributable VAS pool).

3. KEY RISKS & CONSTRAINTS MENTIONED BY CLIENT:
- Legacy mainframe connectors at two regional land border crossings lack modern REST APIs and may delay Phase 1 cutover by 4-6 weeks.
- Strict NCA cybersecurity and PDPL sovereign data residency compliance audits must be passed before go-live.
- Client procurement insists on capping upfront fixed milestone payments and tying a portion of upside to B2B portal transaction fees.

4. TARGET TIMELINE:
18-month total delivery & transition roadmap. Executive steering committee expects MVP pilot at King Abdulaziz Port within 6 months of contract signature.

5. INITIAL BUDGET & COMMERCIAL MENTIONS:
Client indicated an approved ceiling of SAR 14.0M – SAR 15.0M (target contract value ~SAR 14,500,000) against Elm's internal delivery cost estimate of ~SAR 11,310,000. First-year B2B Value-Added Service (VAS) distributable revenue pool benchmarked at SAR 1,000,000 for partner co-delivery modeling.`,
    extractedData: {
      clientNeeds: {
        key: 'clientNeeds',
        label: 'Client Needs',
        value:
          'Reduce cargo clearance dwell time from 38h to <6h via an AI-powered Single-Window Customs & Cargo Risk Scoring platform with Nafath, ZATCA, and Absher Business integration.',
        originalAiValue:
          'Reduce cargo clearance dwell time from 38h to <6h via an AI-powered Single-Window Customs & Cargo Risk Scoring platform with Nafath, ZATCA, and Absher Business integration.',
        confidence: 96,
        sourceExcerpt: '"mandate is to reduce dwell time to under 6 hours using automated document verification, Nafath identity integration, and AI anomaly scoring"',
        isEdited: false,
      },
      estimatedScope: {
        key: 'estimatedScope',
        label: 'Estimated Scope',
        value:
          '3-Phase Delivery: (1) Sovereign cloud API gateway & triage engine (NCA ECC-2 compliant), (2) Predictive ML risk module + inspector app for 1,400 officers, (3) 24/7 managed SOC/NOC & B2B analytics portal with OCR partner co-delivery.',
        originalAiValue:
          '3-Phase Delivery: (1) Sovereign cloud API gateway & triage engine (NCA ECC-2 compliant), (2) Predictive ML risk module + inspector app for 1,400 officers, (3) 24/7 managed SOC/NOC & B2B analytics portal with OCR partner co-delivery.',
        confidence: 93,
        sourceExcerpt: '"Phase 1: Core API gateway... Phase 2: Predictive risk scoring ML module... Phase 3: Managed operations & B2B analytics tier"',
        isEdited: false,
      },
      keyRisksMentioned: {
        key: 'keyRisksMentioned',
        label: 'Key Risks Mentioned',
        value:
          '1) Legacy mainframe integration bottleneck at 2 land border crossings (4-6 week delay risk); 2) Strict NCA ECC-2 & PDPL sovereign data audit gates; 3) Procurement pressure to shift fixed fees toward variable B2B transaction upside.',
        originalAiValue:
          '1) Legacy mainframe integration bottleneck at 2 land border crossings (4-6 week delay risk); 2) Strict NCA ECC-2 & PDPL sovereign data audit gates; 3) Procurement pressure to shift fixed fees toward variable B2B transaction upside.',
        confidence: 91,
        sourceExcerpt: '"Legacy mainframe connectors at two regional land border crossings lack modern REST APIs... Strict NCA cybersecurity and PDPL compliance"',
        isEdited: false,
      },
      targetTimeline: {
        key: 'targetTimeline',
        label: 'Target Timeline',
        value: '18 Months total program duration (6-month MVP pilot milestone at King Abdulaziz Port; 12-month full rollout; 6-month managed transition).',
        originalAiValue: '18 Months total program duration (6-month MVP pilot milestone at King Abdulaziz Port; 12-month full rollout; 6-month managed transition).',
        confidence: 95,
        sourceExcerpt: '"18-month total delivery & transition roadmap. Executive steering committee expects MVP pilot... within 6 months"',
        isEdited: false,
      },
      initialBudgetMentions: {
        key: 'initialBudgetMentions',
        label: 'Initial Budget Mentions',
        value:
          'Approved client budget ceiling of SAR 14,500,000 (range SAR 14.0M–15.0M) with internal delivery cost estimated at SAR 11,310,000 (~22.0% gross margin) plus SAR 1,000,000 benchmark distributable VAS partner pool.',
        originalAiValue:
          'Approved client budget ceiling of SAR 14,500,000 (range SAR 14.0M–15.0M) with internal delivery cost estimated at SAR 11,310,000 (~22.0% gross margin) plus SAR 1,000,000 benchmark distributable VAS partner pool.',
        confidence: 89,
        sourceExcerpt: '"approved ceiling of SAR 14.0M – SAR 15.0M (target contract value ~SAR 14,500,000) against Elm\'s internal delivery cost estimate of ~SAR 11,310,000"',
        isEdited: false,
      },
    },
    dealType: 'Revenue-Share Partnership',
    projectDurationMonths: 18,
    estimatedCostSAR: 11310000,
    sellingPriceSAR: 14500000,
    riskLevel: 'Medium',
    sampleDistributableRevenueSAR: 1000000,
    recommendedPartnerOption: 'B',
    aiFindings: [
      {
        id: 'f1',
        title: 'Strong Core Margin Buffer Above Elm 15% Hurdle Rate',
        detail:
          'At SAR 14,500,000 expected revenue and SAR 11,310,000 delivery cost, the baseline 22.0% margin (+7.0% above Elm’s 15.0% Go threshold) absorbs potential 4–6 week legacy integration slippage without breaching the Conditional zone.',
        impactTag: '+7.0% Above Threshold',
      },
      {
        id: 'f2',
        title: 'High Strategic Reusability Across Elm Gov-Tech Ecosystem',
        detail:
          'Nafath & Absher Business connectors represent 32% of Phase 1 architecture and can reuse existing Elm pre-certified microservices, creating potential SAR 650,000 cost savings during execution.',
        impactTag: 'SAR 650K Cost Upside',
      },
      {
        id: 'f3',
        title: 'Optimal Partner Share Equilibrium at Option B (15% / SAR 150,000)',
        detail:
          'Allocating 15% (SAR 150,000 per SAR 1,000,000 distributable pool) to the OCR/IoT vendor secures contractual SLA back-to-back indemnification while preserving SAR 850,000 net distributable capture for Elm.',
        impactTag: 'Option B Recommended',
      },
    ],
    aiIdentifiedRisks: [
      {
        id: 'r1',
        title: 'Legacy Land-Border Mainframe Middleware Delay',
        detail:
          'Two regional land ports lack modern REST APIs. Unmitigated custom adapter engineering could consume SAR 420,000 in unbilled squad hours if not ring-fenced as a Client Dependency.',
        impactTag: 'Schedule & Cost Risk',
      },
      {
        id: 'r2',
        title: 'NCA ECC-2 & PDPL Sovereign Cloud Accreditation Latency',
        detail:
          'Security certification sign-off cycles typically require 45–60 days. Delay in Authority CISO sign-off could defer the Month-6 invoice milestone.',
        impactTag: 'Cashflow Timing Risk',
      },
      {
        id: 'r3',
        title: 'Third-Party OCR Vendor Hardware Supply Chain Exposure',
        detail:
          'If the maritime OCR partner underperforms on container seal recognition (<98.5% accuracy SLA), Elm faces reputational exposure unless penalty pass-through clauses are locked.',
        impactTag: 'Partner Delivery Risk',
      },
    ],
    aiObjections: [
      {
        id: 'obj1',
        objection:
          '"Your proposed SAR 14.5M price is at the top of our budget ceiling; we want a 10% discount (down to SAR 13.05M) for the 18-month term."',
        likelihood: 'High',
        suggestedResponse:
          'Hold headline capability value by shifting SAR 750,000 from fixed Phase 3 fees into guaranteed volume tiers on the B2B VAS portal, or de-scope 2 secondary land ports to Phase 4 change requests.',
        financialFallback: 'Walk-away fixed floor: SAR 13,320,000 (preserves mandatory 15.09% "Go" margin hurdle).',
      },
      {
        id: 'obj2',
        objection:
          '"The OCR technology partner is demanding a 20% revenue share (Option C: SAR 200,000 per SAR 1M pool) with no cap on upside."',
        likelihood: 'Medium',
        suggestedResponse:
          'Counter with Option B (15% base share = SAR 150,000) paired with a performance kicker to 18% only if distributable VAS revenue exceeds SAR 2.5M and OCR uptime exceeds 99.7%.',
        financialFallback: 'Hard cap at 15% (SAR 150,000 per SAR 1M) unless partner co-funds SAR 300,000 of Phase 1 hardware integration.',
      },
      {
        id: 'obj3',
        objection:
          '"We expect Elm to absorb any schedule overrun caused by legacy mainframe data migration at the border ports."',
        likelihood: 'High',
        suggestedResponse:
          'Include a formal "Mock API & Sandbox Cutover Protocol" in the SOW: Elm delivers against documented interface specs at Month 4; legacy host readiness beyond 15 business days triggers an automated excusable delay & T&M rate card.',
        financialFallback: 'Ring-fence legacy mainframe adapters under a capped 250-hour allowance (SAR 225,000 ceiling).',
      },
    ],
    defaultSignOffDecision: 'approve',
    defaultJustificationNote:
      'Approved as GO. Deal achieves a 22.0% gross margin (SAR 3,190,000 net contribution), comfortably exceeding Elm’s 15.0% commercial governance threshold. Selected Partner Scenario Option B (15% share / SAR 150,000 per SAR 1M pool) ensures back-to-back OCR SLA risk transfer while preserving strong unit economics.',
  },
  {
    id: 'elm-ent-kyc-hub',
    dealCode: 'ELM-2026-DS-0915',
    presetBadge: 'Sample 2: Financial KYC & Open Banking Hub (Conditional — 12.5% Margin)',
    presetOutcomeHint: 'Conditional',
    clientName: 'Al-Riyadh Commercial Financial Group (Enterprise Tier-1)',
    clientType: 'Enterprise',
    businessCaseSummary:
      'Implementation and co-monetization of an automated Corporate KYC, Yaqeen Identity Verification, and Open Banking Consent Management Hub for onboarding SME & institutional banking customers.',
    uploadedFileName: 'AlRiyadh_Bank_KYC_Discovery_Notes_Nov2026.docx',
    uploadedFileSize: '1.9 MB',
    unstructuredNotes: `[CLIENT DISCOVERY NOTES — ENTERPRISE FINANCIAL SERVICES SECTOR]
Date: 19 Nov 2026 | Client: Al-Riyadh Commercial Financial Group | Lead: Elm FinTech Solutions Practice

1. BUSINESS OBJECTIVES & CLIENT NEEDS:
The bank needs to cut corporate account onboarding time from 14 days to under 25 minutes to comply with SAMA Open Banking frameworks. They want deep integration with Elm Yaqeen, Wathq commercial registry verification, and automated AML/sanctions screening.

2. ESTIMATED SCOPE:
- Custom integration with bank's core Temenos banking platform and corporate mobile app.
- Automated KYB (Know Your Business) document extraction engine for CRs, articles of association, and signatory powers.
- 14-month implementation and stabilization program with a boutique FinTech compliance partner handling AML rule calibration.

3. KEY RISKS MENTIONED:
- Intense competitive bidding from two global system integrators pushing price compression on Phase 1 build fees.
- SAMA regulatory audit schedule requires strict penetration testing and zero-downtime deployment windows.

4. TARGET TIMELINE:
14 Months total duration (8 months build & SAMA sandbox certification, 6 months hypercare and commercial ramp-up).

5. BUDGET & FINANCIAL INDICATIONS:
Client procurement target is tightly capped at SAR 8,200,000 due to Q4 capex limits. Elm engineering and licensing delivery cost is estimated at SAR 7,175,000 (yielding a compressed 12.5% margin). Distributable revenue-share pool for partner comparison modeled on standard SAR 1,000,000 tranche.`,
    extractedData: {
      clientNeeds: {
        key: 'clientNeeds',
        label: 'Client Needs',
        value:
          'Accelerate corporate & SME onboarding from 14 days to <25 minutes via an integrated Yaqeen, Wathq, and SAMA-compliant Open Banking Consent & KYB Verification Hub.',
        originalAiValue:
          'Accelerate corporate & SME onboarding from 14 days to <25 minutes via an integrated Yaqeen, Wathq, and SAMA-compliant Open Banking Consent & KYB Verification Hub.',
        confidence: 95,
        sourceExcerpt: '"cut corporate account onboarding time from 14 days to under 25 minutes to comply with SAMA Open Banking frameworks"',
        isEdited: false,
      },
      estimatedScope: {
        key: 'estimatedScope',
        label: 'Estimated Scope',
        value:
          'Core banking (Temenos) integration, automated Arabic KYB legal document parser (CRs & signatory matrices), and 14-month delivery with AML partner calibration.',
        originalAiValue:
          'Core banking (Temenos) integration, automated Arabic KYB legal document parser (CRs & signatory matrices), and 14-month delivery with AML partner calibration.',
        confidence: 90,
        sourceExcerpt: '"Custom integration with bank\'s core Temenos banking platform... Automated KYB document extraction engine"',
        isEdited: false,
      },
      keyRisksMentioned: {
        key: 'keyRisksMentioned',
        label: 'Key Risks Mentioned',
        value:
          'Aggressive competitor price discounting compressing build margins; strict SAMA Open Banking regulatory certification and penetration testing milestones.',
        originalAiValue:
          'Aggressive competitor price discounting compressing build margins; strict SAMA Open Banking regulatory certification and penetration testing milestones.',
        confidence: 88,
        sourceExcerpt: '"Intense competitive bidding from two global system integrators pushing price compression... SAMA regulatory audit schedule"',
        isEdited: false,
      },
      targetTimeline: {
        key: 'targetTimeline',
        label: 'Target Timeline',
        value: '14 Months (8 months core build & SAMA sandbox certification + 6 months production hypercare).',
        originalAiValue: '14 Months (8 months core build & SAMA sandbox certification + 6 months production hypercare).',
        confidence: 94,
        sourceExcerpt: '"14 Months total duration (8 months build & SAMA sandbox certification, 6 months hypercare)"',
        isEdited: false,
      },
      initialBudgetMentions: {
        key: 'initialBudgetMentions',
        label: 'Initial Budget Mentions',
        value:
          'Capped commercial offer at SAR 8,200,000 against estimated delivery cost of SAR 7,175,000 (12.5% expected margin — below 15% target hurdle) plus SAR 1,000,000 partner revenue pool.',
        originalAiValue:
          'Capped commercial offer at SAR 8,200,000 against estimated delivery cost of SAR 7,175,000 (12.5% expected margin — below 15% target hurdle) plus SAR 1,000,000 partner revenue pool.',
        confidence: 92,
        sourceExcerpt: '"Client procurement target is tightly capped at SAR 8,200,000... cost is estimated at SAR 7,175,000 (yielding a compressed 12.5% margin)"',
        isEdited: false,
      },
    },
    dealType: 'Consulting',
    projectDurationMonths: 14,
    estimatedCostSAR: 7175000,
    sellingPriceSAR: 8200000,
    riskLevel: 'Medium',
    sampleDistributableRevenueSAR: 1000000,
    recommendedPartnerOption: 'A',
    aiFindings: [
      {
        id: 'f1-c',
        title: 'Margin (12.5%) Falls in Conditional Band (10.0% – 14.9%)',
        detail:
          'Net contribution of SAR 1,025,000 yields a 12.5% margin, which is 2.5 percentage points below Elm’s standard 15.0% automatic Go threshold and requires VP Commercial approval.',
        impactTag: 'Conditional Zone (12.5%)',
      },
      {
        id: 'f2-c',
        title: 'Yaqeen API Pull-Through Can Recover +3.2% Margin',
        detail:
          'Bundling a committed 3-year Yaqeen & Wathq API volume bundle adds high-margin recurring platform revenue, lifting blended deal margin from 12.5% to 15.7%.',
        impactTag: 'Upsell Path to >15%',
      },
      {
        id: 'f3-c',
        title: 'Strict Partner Cap Required (Option A — 10% / SAR 100,000)',
        detail:
          'Because core project margin is already tight at 12.5%, partner revenue share must be restricted to Option A (10% = SAR 100,000 per SAR 1M) to prevent margin erosion below 10%.',
        impactTag: 'Select Option A (10%)',
      },
    ],
    aiIdentifiedRisks: [
      {
        id: 'r1-c',
        title: 'Thin Margin Buffer Against Core Banking Customization Creep',
        detail:
          'With only SAR 1,025,000 gross buffer, a 15% cost overrun in Temenos adapter development would collapse deal margin to 0%.',
        impactTag: 'High Margin Sensitivity',
      },
      {
        id: 'r2-c',
        title: 'SAMA Sandbox Certification Dependencies',
        detail:
          'External regulatory testing queues can introduce 3–5 weeks of idle team burn if staffing is not structured on a flexible core/flex model.',
        impactTag: 'Utilization Burn Risk',
      },
    ],
    aiObjections: [
      {
        id: 'obj1-c',
        objection: '"We cannot increase the SAR 8.2M implementation cap this fiscal year."',
        likelihood: 'High',
        suggestedResponse:
          'Accept the SAR 8.2M Year-1 cap ONLY in exchange for a mandatory 36-month Yaqeen & Wathq API consumption commitment (minimum SAR 1.8M/year OPEX budget) and narrowing custom KYB templates to top 5 corporate legal forms.',
        financialFallback: 'Reduce delivery cost by SAR 245,000 (to SAR 6,930,000) via off-the-shelf KYB connector reuse to hit 15.5% margin.',
      },
      {
        id: 'obj2-c',
        objection: '"Our compliance partner wants 15% or 20% of the transaction pool."',
        likelihood: 'Medium',
        suggestedResponse:
          'Hold firm on Option A (10% share = SAR 100,000 per SAR 1M pool) as Elm provides the sovereign data infrastructure and regulatory license.',
        financialFallback: 'Maximum 10% base share; any incremental share tied strictly to net-new enterprise referrals brought by partner.',
      },
    ],
    defaultSignOffDecision: 'approve',
    defaultJustificationNote:
      'Approved as CONDITIONAL (12.5% Margin). Deal proceeds subject to two mandatory conditions: (1) Locking Partner Share at Option A (10% / SAR 100,000) to protect net return, and (2) Attaching a minimum 24-month Yaqeen/Wathq API consumption schedule to lift blended account margin above 15%.',
  },
  {
    id: 'elm-sme-fleet-iot',
    dealCode: 'ELM-2026-DS-0989',
    presetBadge: 'Sample 3: Municipal Fleet Telemetry Cutover (No-Go — 7.0% Margin)',
    presetOutcomeHint: 'No-Go',
    clientName: 'Gulf Regional Transport & Fleet Consortium (SME Tier)',
    clientType: 'SME',
    businessCaseSummary:
      'Custom hardware-software fleet telemetry replacement and legacy ERP synchronization for 4,200 commercial delivery vehicles under a fixed-price turnkey implementation contract.',
    uploadedFileName: 'Fleet_Telemetry_RFQ_Notes_Summary.txt',
    uploadedFileSize: '840 KB',
    unstructuredNotes: `[INITIAL RFQ & DEAL QUALIFICATION NOTES — SME LOGISTICS VERTICAL]
Date: 20 Nov 2026 | Prospect: Gulf Regional Transport & Fleet Consortium

1. CLIENT NEEDS:
Client wants a bespoke replacement of their aging GPS/OBD-II vehicle telemetry units across 4,200 trucks, plus custom real-time driver fatigue video analytics and bespoke integration into an unsupported 2014 on-premise ERP system.

2. ESTIMATED SCOPE:
- Field installation coordination across 9 regional depots, custom edge firmware patching, and full rewrite of their dispatch dashboard.
- 12-month turnkey fixed-price commitment with heavy liquidated damages requested by the client.

3. KEY RISKS MENTIONED:
- High hardware procurement cost and third-party field technician dependency consume over 68% of total budget.
- Client has a history of scope disputes and refuses standard change-request billing for legacy ERP schema changes.

4. TARGET TIMELINE:
12 Months aggressive fixed deadline across all 9 regional depots.

5. BUDGET MENTIONS:
Client refuses to pay more than SAR 3,600,000 all-in fixed price, while Elm's bottom-up delivery and hardware sub-contracting cost is SAR 3,348,000 (leaving only SAR 252,000 or 7.0% gross margin, well below Elm's 10% minimum floor).`,
    extractedData: {
      clientNeeds: {
        key: 'clientNeeds',
        label: 'Client Needs',
        value:
          'Turnkey replacement of fleet telemetry & driver fatigue video analytics for 4,200 vehicles with custom integration into a legacy 2014 on-premise ERP.',
        originalAiValue:
          'Turnkey replacement of fleet telemetry & driver fatigue video analytics for 4,200 vehicles with custom integration into a legacy 2014 on-premise ERP.',
        confidence: 92,
        sourceExcerpt: '"bespoke replacement of their aging GPS/OBD-II vehicle telemetry units across 4,200 trucks... into an unsupported 2014 on-premise ERP"',
        isEdited: false,
      },
      estimatedScope: {
        key: 'estimatedScope',
        label: 'Estimated Scope',
        value:
          'Field depot installation coordination (9 sites), edge firmware customization, full bespoke dispatch UI rewrite, and legacy ERP database synchronization.',
        originalAiValue:
          'Field depot installation coordination (9 sites), edge firmware customization, full bespoke dispatch UI rewrite, and legacy ERP database synchronization.',
        confidence: 87,
        sourceExcerpt: '"Field installation coordination across 9 regional depots, custom edge firmware patching, and full rewrite of their dispatch dashboard"',
        isEdited: false,
      },
      keyRisksMentioned: {
        key: 'keyRisksMentioned',
        label: 'Key Risks Mentioned',
        value:
          '68% low-margin pass-through hardware/field cost; punitive liquidated damages on fixed-price legacy ERP integration; high client dispute risk.',
        originalAiValue:
          '68% low-margin pass-through hardware/field cost; punitive liquidated damages on fixed-price legacy ERP integration; high client dispute risk.',
        confidence: 94,
        sourceExcerpt: '"High hardware procurement cost... heavy liquidated damages... refuses standard change-request billing for legacy ERP"',
        isEdited: false,
      },
      targetTimeline: {
        key: 'targetTimeline',
        label: 'Target Timeline',
        value: '12 Months fixed-deadline turnkey cutover across 9 regional depots.',
        originalAiValue: '12 Months fixed-deadline turnkey cutover across 9 regional depots.',
        confidence: 91,
        sourceExcerpt: '"12 Months aggressive fixed deadline across all 9 regional depots"',
        isEdited: false,
      },
      initialBudgetMentions: {
        key: 'initialBudgetMentions',
        label: 'Initial Budget Mentions',
        value:
          'Hard client price ceiling of SAR 3,600,000 vs. estimated cost of SAR 3,348,000 (7.0% margin — breaches Elm 10.0% minimum floor -> No-Go).',
        originalAiValue:
          'Hard client price ceiling of SAR 3,600,000 vs. estimated cost of SAR 3,348,000 (7.0% margin — breaches Elm 10.0% minimum floor -> No-Go).',
        confidence: 96,
        sourceExcerpt: '"Client refuses to pay more than SAR 3,600,000 all-in fixed price, while Elm\'s bottom-up delivery... cost is SAR 3,348,000 (7.0% gross margin)"',
        isEdited: false,
      },
    },
    dealType: 'Implementation',
    projectDurationMonths: 12,
    estimatedCostSAR: 3348000,
    sellingPriceSAR: 3600000,
    riskLevel: 'High',
    sampleDistributableRevenueSAR: 1000000,
    recommendedPartnerOption: 'A',
    aiFindings: [
      {
        id: 'f1-n',
        title: 'Automatic No-Go Trigger: Margin (7.0%) Below 10.0% Floor',
        detail:
          'At SAR 3,600,000 revenue and SAR 3,348,000 cost, the 7.0% gross margin (SAR 252,000 net profit) fails Elm’s minimum commercial floor (<10.0% = No-Go).',
        impactTag: 'Breaches <10% Floor',
      },
      {
        id: 'f2-n',
        title: 'Asymmetric Downside From Fixed-Price Legacy ERP Scope',
        detail:
          'High risk score (82%) combined with a 7.0% margin means even a 3-week field delay wipes out 100% of deal profitability.',
        impactTag: 'Negative Risk-Adjusted Return',
      },
    ],
    aiIdentifiedRisks: [
      {
        id: 'r1-n',
        title: 'Margin Destruction via Hardware Pass-Through & Liquidated Damages',
        detail:
          'Carrying hardware procurement on Elm’s paper dilutes overall margin while exposing Elm to full turnkey SLA penalties.',
        impactTag: 'Critical Financial Risk',
      },
      {
        id: 'r2-n',
        title: 'Unsupported 2014 On-Premise ERP Integration',
        detail:
          'No documented APIs exist for the client’s 2014 ERP; custom database triggers violate Elm standard supportability guidelines.',
        impactTag: 'Technical Debt Hazard',
      },
    ],
    aiObjections: [
      {
        id: 'obj1-n',
        objection: '"We need Elm as prime contractor at SAR 3.6M including all hardware and custom ERP work."',
        likelihood: 'High',
        suggestedResponse:
          'Decline bespoke turnkey build at SAR 3.6M. Pivot the offer to Elm’s standard SaaS Fleet Management subscription (zero custom ERP rewrite) while having the client contract hardware directly with the OEM.',
        financialFallback: 'Walk away unless price is raised to >= SAR 3,940,000 (15.0% Go margin) or hardware (SAR 1.9M) is removed from Elm scope.',
      },
    ],
    defaultSignOffDecision: 'approve',
    defaultJustificationNote:
      'Confirmed NO-GO decision per Rules Engine & AI analysis. The 7.0% expected margin (SAR 252,000 net margin on SAR 3.6M revenue) is below Elm’s 10.0% minimum threshold and carries high technical delivery risk. Sales team instructed to counter-propose standard Multi-Tenant SaaS subscription only.',
  },
  {
    id: 'elm-gov-archive-loss',
    dealCode: 'ELM-2026-DS-1044',
    presetBadge: 'Sample 4: Municipal Paper Archive Digitization (Unprofitable — -8.0% Margin)',
    presetOutcomeHint: 'No-Go',
    clientName: 'National Municipal Paper Archive Digitization Bid (Fixed-Price)',
    clientType: 'Government',
    businessCaseSummary:
      'Fixed-price physical scanning, OCR indexing, microfilm restoration, and archival storage migration of 18 million legacy municipal land-registry deeds across 14 regional offices under a rigid capped tender.',
    uploadedFileName: 'Municipal_Archive_Backlog_Tender_RFP_2026.pdf',
    uploadedFileSize: '3.1 MB',
    unstructuredNotes: `[TENDER QUALIFICATION & COSTING REVIEW — DOCUMENT ARCHIVAL PRACTICE]
Date: 28 Nov 2026 | Opportunity: National Municipal Paper Archive Digitization Bid (Fixed-Price)

1. CLIENT NEEDS:
The municipality procurement office issued a rigid capped-budget tender to digitize, physically restore, and OCR-index 18 million historical paper and microfilm property deeds across 14 regional archive basements, with mandatory bilingual human QA verification.

2. ESTIMATED SCOPE:
- On-site high-speed flatbed & rotary scanning stations across 14 regional offices, physical de-acidification of brittle records, dual-key manual Arabic OCR verification, and migration to sovereign archival storage.
- 15-month fixed-price execution schedule with zero change-order allowance for damaged physical deeds.

3. KEY RISKS MENTIONED:
- Labor-intensive manual QA staffing and specialized industrial scanner leasing push direct execution cost above the client's capped tender ceiling.
- High physical handling liability and strict 99.95% character-accuracy SLA penalties.

4. TARGET TIMELINE:
15 Months total fixed-price program duration across 14 sites.

5. BUDGET & FINANCIAL REALITY:
Procurement tender ceiling is strictly fixed at SAR 2,500,000, whereas bottom-up delivery cost is SAR 2,700,000 (Direct Labor SAR 1,674,000 + Scanner/Cloud Infra SAR 621,000 + PMO/QA Overhead SAR 405,000). This produces an immediate net loss of -SAR 200,000 (-8.00% negative gross margin), making the deal strictly unprofitable.`,
    extractedData: {
      clientNeeds: {
        key: 'clientNeeds',
        label: 'Client Needs',
        value:
          'Digitize, physically restore, and dual-key OCR-index 18M legacy municipal property deeds across 14 regional archive offices with 99.95% accuracy.',
        originalAiValue:
          'Digitize, physically restore, and dual-key OCR-index 18M legacy municipal property deeds across 14 regional archive offices with 99.95% accuracy.',
        confidence: 95,
        sourceExcerpt: '"digitize, physically restore, and OCR-index 18 million historical paper and microfilm property deeds across 14 regional archive basements"',
        isEdited: false,
      },
      estimatedScope: {
        key: 'estimatedScope',
        label: 'Estimated Scope',
        value:
          '14-site industrial scanning deployment, brittle paper restoration, manual bilingual QA verification, and sovereign archival upload over 15 months.',
        originalAiValue:
          '14-site industrial scanning deployment, brittle paper restoration, manual bilingual QA verification, and sovereign archival upload over 15 months.',
        confidence: 93,
        sourceExcerpt: '"On-site high-speed flatbed & rotary scanning stations across 14 regional offices... dual-key manual Arabic OCR verification"',
        isEdited: false,
      },
      keyRisksMentioned: {
        key: 'keyRisksMentioned',
        label: 'Key Risks Mentioned',
        value:
          'Guaranteed negative cashflow (-SAR 200,000 loss at bid signature); uncapped labor rework for damaged deeds; punitive 99.95% manual OCR accuracy penalties.',
        originalAiValue:
          'Guaranteed negative cashflow (-SAR 200,000 loss at bid signature); uncapped labor rework for damaged deeds; punitive 99.95% manual OCR accuracy penalties.',
        confidence: 96,
        sourceExcerpt: '"Labor-intensive manual QA staffing... push direct execution cost above the client\'s capped tender ceiling... zero change-order allowance"',
        isEdited: false,
      },
      targetTimeline: {
        key: 'targetTimeline',
        label: 'Target Timeline',
        value: '15 Months rigid fixed-price delivery across 14 municipal archive sites.',
        originalAiValue: '15 Months rigid fixed-price delivery across 14 municipal archive sites.',
        confidence: 94,
        sourceExcerpt: '"15 Months total fixed-price program duration across 14 sites"',
        isEdited: false,
      },
      initialBudgetMentions: {
        key: 'initialBudgetMentions',
        label: 'Initial Budget Mentions',
        value:
          'Fixed tender price ceiling of SAR 2,500,000 vs. bottom-up delivery cost of SAR 2,700,000 (-SAR 200,000 net loss / -8.00% margin -> Strictly Unprofitable No-Go).',
        originalAiValue:
          'Fixed tender price ceiling of SAR 2,500,000 vs. bottom-up delivery cost of SAR 2,700,000 (-SAR 200,000 net loss / -8.00% margin -> Strictly Unprofitable No-Go).',
        confidence: 97,
        sourceExcerpt: '"tender ceiling is strictly fixed at SAR 2,500,000, whereas bottom-up delivery cost is SAR 2,700,000... immediate net loss of -SAR 200,000 (-8.00%)"',
        isEdited: false,
      },
    },
    dealType: 'Implementation',
    projectDurationMonths: 15,
    estimatedCostSAR: 2700000,
    sellingPriceSAR: 2500000,
    riskLevel: 'High',
    sampleDistributableRevenueSAR: 1000000,
    defaultPartnerShareBasis: 'net_profit',
    recommendedPartnerOption: 'A',
    aiFindings: [
      {
        id: 'f1-loss',
        title: 'Strictly Unprofitable Deal: -SAR 200,000 Net Loss (-8.00% Margin)',
        detail:
          'Estimated delivery cost (SAR 2,700,000) exceeds selling price (SAR 2,500,000) by SAR 200,000 (108.0% cost-to-revenue ratio), triggering an immediate Rules Engine No-Go rejection.',
        impactTag: 'Net Loss (-8.0%)',
      },
      {
        id: 'f2-loss',
        title: 'Profit-Basis Partner Rule Protects Against Further Cash Bleed',
        detail:
          'Under Profit-Basis sharing (max(0, Net Profit)), partner payout automatically drops to SAR 0 when Net Profit <= 0, whereas Revenue-Basis sharing would deepen Elm’s loss by an extra SAR 100K–500K.',
        impactTag: 'Profit-Basis = SAR 0 Payout',
      },
    ],
    aiIdentifiedRisks: [
      {
        id: 'r1-loss',
        title: 'Structural Under-Pricing Relative to Manual Archival Labor',
        detail:
          'Direct labor alone (62% = SAR 1,674,000) plus scanner/cloud infrastructure (SAR 621,000) leaves insufficient budget for PMO and QA hypercare under the SAR 2.5M cap.',
        impactTag: '108% Cost-to-Revenue',
      },
      {
        id: 'r2-loss',
        title: 'Zero Change-Order Protection on Physical Deed Condition',
        detail:
          'Brittle microfilm and torn deeds historically increase manual handling hours by 18%–25%, threatening to widen the net loss beyond -SAR 550,000.',
        impactTag: 'Uncapped Loss Exposure',
      },
    ],
    aiObjections: [
      {
        id: 'obj1-loss',
        objection: '"Procurement regulations prohibit raising the SAR 2,500,000 tender cap in this cycle."',
        likelihood: 'High',
        suggestedResponse:
          'Submit a formal No-Bid on the full 18M-deed manual scope, or propose an AI-automated batch indexing pilot covering the top 9M priority deeds within the SAR 2,500,000 ceiling (cutting delivery cost to SAR 2,050,000 for an 18.0% Go margin).',
        financialFallback: 'Mandatory repricing to >= SAR 3,176,471 (15.0% Go hurdle on SAR 2.7M cost) or 45% volume de-scoping; otherwise walk away.',
      },
    ],
    defaultSignOffDecision: 'approve',
    defaultJustificationNote:
      'Confirmed NO-GO rejection. At SAR 2,500,000 revenue against SAR 2,700,000 estimated delivery cost, the bid incurs a direct net loss of -SAR 200,000 (-8.00% margin), violating Elm’s 10.0% commercial floor by 18.0 percentage points. Bid team instructed to issue a No-Bid unless scope is reduced by 45% or contract value is repriced to SAR 3,176,471.',
  },
];
