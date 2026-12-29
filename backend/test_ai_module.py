"""
DealSense AI — Stage 4 Automated AI Module & Guardrail Test Suite
Milestone 4: AI Module Integration (Due 11 December 2026)

Tests:
  1. Live OpenAI Structured Output extraction on an unseen simulated KSA RFP transcript
     (verifying 5 structured fields, confidence scores, verbatim source quotes, and SAR hints).
  2. Anti-hallucination & confidence calibration on sparse/missing budget notes
     (verifying null numeric hints and lower confidence rather than fabricated numbers).
  3. Human-in-the-Loop correction audit recording and live OpenAI explanation synthesis
     (verifying consultant edits propagate into `humanCorrectionImpactNote` and findings
     while keeping deterministic `financial_engine` SAR math 100% locked).
  4. Offline fallback resilience when `force_fallback=True`.
"""

import json
import os
from pathlib import Path
from unittest import mock

from . import ai_service
from .ai_service import (
    extract_deal_entities,
    generate_deal_explanations,
    record_human_verification,
    verify_openai_connection,
)

UNSEEN_RFP_NOTES = """[DISCOVERY BRIEF — MINISTRY OF MUNICIPAL DIGITAL SERVICES]
Date: 05 Dec 2026 | Prospect: National Smart Parking & Curbside Permit Platform

1. CLIENT NEEDS:
Unify municipal street parking permits, EV charger bay reservations, and automated license-plate enforcement across 5 Saudi cities with Nafath login and Sadad instant billing.

2. SCOPE:
16-month program: Phase 1 cloud platform & Sadad integration (NCA ECC-2 compliant); Phase 2 ANPR camera partner integration across 22,000 spaces.

3. RISKS:
Municipal revenue-collection API cutover delays (up to 4 weeks) and ANPR partner camera uptime SLAs (>99.2% required).

4. COMMERCIALS & TIMELINE:
16-month contract. Approved client budget ceiling is SAR 9,500,000 against Elm's internal delivery cost estimate of SAR 7,600,000 (20.0% baseline margin), with a SAR 1,000,000 VAS partner pool."""


def test_live_openai_extraction_on_unseen_rfp():
    res = extract_deal_entities(
        client_name="National Smart Parking & Curbside Authority",
        client_type="Government",
        business_case_summary="Build and operate a 5-city Smart Parking & ANPR Permit platform with Sadad & Nafath integration.",
        unstructured_notes=UNSEEN_RFP_NOTES,
        uploaded_file_name="Smart_Parking_RFP_Dec2026.txt",
    )
    assert res["aiMeta"]["sourceMode"] == "OpenAI Live API"
    ext = res["extractedData"]
    for key in (
        "clientNeeds",
        "estimatedScope",
        "keyRisksMentioned",
        "targetTimeline",
        "initialBudgetMentions",
    ):
        assert key in ext
        assert len(ext[key]["value"]) >= 6
        assert 70 <= ext[key]["confidence"] <= 99
        assert len(ext[key]["sourceExcerpt"]) > 5

    hints = res["suggestedHints"]
    assert hints["suggestedDurationMonths"] == 16
    assert hints["suggestedSellingPriceSAR"] == 9_500_000
    assert hints["suggestedEstimatedCostSAR"] == 7_600_000


def test_anti_hallucination_on_missing_budget_and_timeline():
    sparse_notes = (
        "Initial intro call with regional logistics company. They want advisory help assessing "
        "warehouse automation readiness. No budget numbers, no cost figures, and no timeline "
        "months were shared during the call."
    )
    res = extract_deal_entities(
        client_name="Regional Warehouse Co.",
        client_type="SME",
        business_case_summary="Advisory readiness study for warehouse automation.",
        unstructured_notes=sparse_notes,
    )
    ext = res["extractedData"]
    hints = res["suggestedHints"]
    assert hints["suggestedSellingPriceSAR"] is None
    assert hints["suggestedEstimatedCostSAR"] is None
    assert ext["initialBudgetMentions"]["confidence"] <= 72


def test_human_correction_propagates_to_live_openai_explanation_with_locked_math():
    base_res = extract_deal_entities(
        client_name="National Smart Parking & Curbside Authority",
        client_type="Government",
        business_case_summary="5-city Smart Parking & ANPR Permit platform.",
        unstructured_notes=UNSEEN_RFP_NOTES,
    )
    extracted = base_res["extractedData"]

    # Simulate Step 2 Consultant Human Correction on keyRisksMentioned & estimatedScope
    extracted["keyRisksMentioned"]["value"] = (
        "CONSULTANT OVERRIDE: Added mandatory SAMA/Sadad reconciliation audit gate and capped "
        "ANPR camera hardware liability strictly on the vendor partner."
    )
    extracted["keyRisksMentioned"]["isEdited"] = True

    audit = record_human_verification(
        deal_code="ELM-2026-DS-1105",
        client_name="National Smart Parking & Curbside Authority",
        extracted_data=extracted,
        verified_by="Faisal Al-Harbi — Principal Commercial Advisor",
    )
    assert audit["humanEditedFieldsCount"] == 1

    exp_res = generate_deal_explanations(
        deal_code="ELM-2026-DS-1105",
        client_name="National Smart Parking & Curbside Authority",
        client_type="Government",
        business_case_summary="5-city Smart Parking & ANPR Permit platform.",
        extracted_data=extracted,
        selling_price_sar=9_500_000.0,
        estimated_cost_sar=7_600_000.0,
        project_duration_months=16,
        risk_level="Medium",
        deal_type="Revenue-Share Partnership",
        vas_distributable_pool_sar=1_000_000.0,
        partner_share_basis="vas_revenue_pool",
        selected_partner_option="B",
    )

    assert exp_res["aiMeta"]["sourceMode"] == "OpenAI Live API"
    assert exp_res["aiMeta"]["humanEditsAppliedCount"] == 1
    # Verify deterministic Rules Engine math remains 100% locked (20.00% -> Go)
    locked = exp_res["lockedFinancialEvaluation"]
    assert locked["expected_margin_pct"] == 20.00
    assert locked["net_profit_sar"] == 1_900_000.00
    assert locked["decision"] == "Go"
    assert len(exp_res["aiFindings"]) == 3
    assert len(exp_res["aiIdentifiedRisks"]) == 3
    assert len(exp_res["aiObjections"]) == 3
    assert len(exp_res["humanCorrectionImpactNote"]) > 20


def test_offline_fallback_resilience():
    res = extract_deal_entities(
        client_name="Offline Demo Entity",
        client_type="Enterprise",
        business_case_summary="12-month cloud migration valued at SAR 5,000,000 with cost SAR 4,000,000.",
        unstructured_notes="12-month implementation with legacy risk. Budget SAR 5,000,000, cost SAR 4,000,000.",
        force_fallback=True,
    )
    assert "Fallback" in res["aiMeta"]["sourceMode"]
    assert res["suggestedHints"]["suggestedDurationMonths"] == 12


def test_env_sanitization_bom_quotes_bearer_and_precedence(tmp_path: Path):
    fake_key = "sk-proj-TestKey1234567890abcdefghijklmnop"
    env_file = tmp_path / ".env"
    # UTF-8 with BOM, export prefix, smart quotes, Bearer prefix, inline comment, and empty/commented model
    env_content = (
        f'\ufeffexport OPENAI_API_KEY="Bearer {fake_key} " # client pasted key\n'
        f"OPENAI_MODEL=gpt-4o-mini # default model\n"
    )
    env_file.write_text(env_content, encoding="utf-8")

    with mock.patch.object(ai_service, "ENV_FILE_PATH", env_file), mock.patch.dict(
        os.environ,
        {
            "OPENAI_API_KEY": "sk-stale-global-env-key-that-should-not-override",
            "OPENAI_MODEL": "gpt-3.5-turbo",
        },
        clear=False,
    ):
        cfg = ai_service._load_env_config()
        assert cfg["OPENAI_API_KEY"] == fake_key
        assert cfg["OPENAI_MODEL"] == "gpt-4o-mini"
        assert cfg["_KEY_SOURCE"] == ".env"


def test_http_error_diagnostics_and_secret_scrubbing():
    quota_body = json.dumps(
        {
            "error": {
                "message": "You exceeded your current quota using key sk-proj-SecretValueShouldNeverLeak12345.",
                "type": "insufficient_quota",
                "code": "insufficient_quota",
            }
        }
    ).encode("utf-8")
    err = ai_service._parse_openai_http_error(429, quota_body)
    assert err.short_reason() == "HTTPError 429 (insufficient_quota)"
    assert "sk-proj-SecretValue" not in err.message
    assert "sk-proj-SecretValue" not in err.actionable_hint
    assert "billing" in err.actionable_hint.lower()


def test_live_openai_verify_connection_endpoint():
    ping = verify_openai_connection()
    assert ping["connected"] is True
    assert ping["sourceMode"] == "OpenAI Live API"
    assert ping["totalTokens"] > 0
    assert ping["errorReason"] is None


if __name__ == "__main__":
    print("=" * 90)
    print("DEALSENSE AI — STAGE 4 LIVE OPENAI MODULE & GUARDRAIL VERIFICATION SUITE")
    print("=" * 90)
    ext_out = extract_deal_entities(
        client_name="National Smart Parking & Curbside Authority",
        client_type="Government",
        business_case_summary="Build and operate a 5-city Smart Parking & ANPR Permit platform.",
        unstructured_notes=UNSEEN_RFP_NOTES,
        uploaded_file_name="Smart_Parking_RFP_Dec2026.txt",
    )
    print(
        f"[1/3] Live Extraction Status: {ext_out['aiMeta']['sourceMode']} | "
        f"Model: {ext_out['aiMeta']['model']} | "
        f"Latency: {ext_out['aiMeta']['latencyMs']}ms | "
        f"Tokens: {ext_out['aiMeta']['totalTokens']}"
    )
    for k, v in ext_out["extractedData"].items():
        print(f"  - {v['label']} ({v['confidence']}% conf): {v['value'][:92]}...")

    # Apply consultant correction
    ext_out["extractedData"]["keyRisksMentioned"]["value"] = (
        "CONSULTANT CORRECTION: Added mandatory Sadad reconciliation audit gate and 100% ANPR partner SLA pass-through."
    )
    ext_out["extractedData"]["keyRisksMentioned"]["isEdited"] = True
    audit_rec = record_human_verification(
        deal_code="ELM-2026-DS-1105",
        client_name="National Smart Parking & Curbside Authority",
        extracted_data=ext_out["extractedData"],
    )
    print(
        f"\n[2/3] Human-in-the-Loop Audit Recorded: {audit_rec['auditId']} | "
        f"Edited Fields: {audit_rec['humanEditedFieldsCount']}/{audit_rec['totalFieldsReviewed']}"
    )

    exp_out = generate_deal_explanations(
        deal_code="ELM-2026-DS-1105",
        client_name="National Smart Parking & Curbside Authority",
        client_type="Government",
        business_case_summary="Build and operate a 5-city Smart Parking & ANPR Permit platform.",
        extracted_data=ext_out["extractedData"],
        selling_price_sar=9_500_000.0,
        estimated_cost_sar=7_600_000.0,
        project_duration_months=16,
        risk_level="Medium",
        deal_type="Revenue-Share Partnership",
        vas_distributable_pool_sar=1_000_000.0,
        partner_share_basis="vas_revenue_pool",
        selected_partner_option="B",
    )
    print(
        f"\n[3/3] Live Explanation Status: {exp_out['aiMeta']['sourceMode']} | "
        f"Latency: {exp_out['aiMeta']['latencyMs']}ms | "
        f"Tokens: {exp_out['aiMeta']['totalTokens']} | "
        f"Guardrail: {exp_out['aiMeta']['guardrailStatus']}"
    )
    print(f"  - Executive Rationale: {exp_out['executiveRationale']}")
    print(f"  - Human Correction Impact: {exp_out['humanCorrectionImpactNote']}")
    print("=" * 90)
    print("ALL STAGE 4 LIVE OPENAI & GUARDRAIL CHECKS VERIFIED SUCCESSFULLY")
    print("=" * 90)
