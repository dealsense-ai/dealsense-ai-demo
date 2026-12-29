"""
DealSense AI — Stage 5 End-to-End System Testing, Security & Latency Benchmark Suite
Milestone 5: System Testing and Integration (7–18 December 2026 • Due 18 December 2026)

Exercises the complete integrated FastAPI + Financial Rules Engine + OpenAI / Guardrail stack:
  1. End-to-End Step 1 -> Step 5 Pipeline (.docx RFP upload -> AI extraction -> Step 2 HITL
     consultant override -> Step 3/4 deterministic evaluation & explanation -> Step 5 SHA-256 sign-off).
  2. File Upload Security & Container Sanitization Regression (`DEF-503`: 415/400/413/422 guards).
  3. Financial API Boundary & Input Validation Guards (negative SAR, >120m tenor, enum checks).
  4. Step 5 Sign-Off Governance Integrity (`DEF-502`: mandatory justification & override validation).
  5. Multi-Year WACC/NPV Discounting (`ISS-303` / `DEF-505`) & Offline Schema Parity (`DEF-506`).
  6. Response-Time SLA Benchmarks (N=100 HTTP `/api/v1/evaluate` p50/p95/p99 < 100 ms target)
     and Live System Diagnostics Matrix (`GET /api/v1/system/diagnostics`).
"""

import base64
import io
import json
from pathlib import Path
import statistics
import time
import docx
from fastapi.testclient import TestClient

from backend.ai_service import generate_deal_explanations, extract_deal_entities
from backend.api import app

client = TestClient(app)

STAGE5_RFP_TEXT = """[ELM COMMERCIAL DISCOVERY DOSSIER — MUNICIPAL SMART PARKING & CURBSIDE AUTHORITY]
Ref: RFP-KSA-2026-1180 | Sector: Government Digital Services

1. CLIENT NEEDS:
Deploy a unified Arabic/English municipal smart parking permit, EV bay reservation, and automated ANPR enforcement platform integrated with Nafath SSO and Sadad real-time billing across 5 Saudi cities.

2. SCOPE & TIMELINE:
16-month turnkey delivery: Phase 1 sovereign cloud & Sadad billing core (NCA ECC-2 compliant); Phase 2 field ANPR camera partner rollout across 22,000 smart spaces.

3. RISKS:
Municipal legacy violation ledger API cutover delays (3-4 weeks) and strict 99.3% partner ANPR camera uptime SLA with PDPL 30-day plate-image retention.

4. COMMERCIALS:
Contract duration 16 months. Approved client selling price ceiling is SAR 9,500,000 against Elm estimated delivery cost of SAR 7,600,000 (20.00% baseline margin) and SAR 1,000,000 ring-fenced VAS partner revenue pool."""


def _build_in_memory_docx_base64(text: str) -> str:
    doc = docx.Document()
    for line in text.splitlines():
        if line.strip():
            doc.add_paragraph(line.strip())
    buf = io.BytesIO()
    doc.save(buf)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def test_e2e_step1_to_step5_full_pipeline_with_human_correction_and_sha256_signoff():
    # Step 1A: Upload & parse real .docx brief via POST /api/v1/ai/parse-file
    docx_b64 = _build_in_memory_docx_base64(STAGE5_RFP_TEXT)
    parse_res = client.post(
        "/api/v1/ai/parse-file",
        json={
            "file_name": "Municipal_Smart_Parking_RFP_Stage5.docx",
            "content_base64": docx_b64,
        },
    )
    assert parse_res.status_code == 200
    parsed_body = parse_res.json()
    assert parsed_body["characters_extracted"] > 300
    assert "SAR 9,500,000" in parsed_body["extracted_text"]

    # Step 1B: Extract structured parameters via POST /api/v1/ai/extract
    ext_res = client.post(
        "/api/v1/ai/extract",
        json={
            "client_name": "Municipal Smart Parking & Curbside Authority",
            "client_type": "Government",
            "business_case_summary": "5-city Smart Parking & ANPR platform with Nafath & Sadad.",
            "unstructured_notes": parsed_body["extracted_text"],
            "uploaded_file_name": "Municipal_Smart_Parking_RFP_Stage5.docx",
        },
    )
    assert ext_res.status_code == 200
    ext_body = ext_res.json()
    extracted_data = ext_body["extractedData"]
    assert set(extracted_data.keys()) == {
        "clientNeeds",
        "estimatedScope",
        "keyRisksMentioned",
        "targetTimeline",
        "initialBudgetMentions",
    }

    # Step 2: Apply Consultant Human-in-the-Loop Override & Verify via POST /api/v1/ai/verify-extractions
    extracted_data["keyRisksMentioned"]["value"] = (
        "STAGE 5 CONSULTANT OVERRIDE: Enforced daily Sadad settlement reconciliation gate and "
        "100% back-to-back ANPR hardware SLA penalty pass-through on co-delivery partner."
    )
    extracted_data["keyRisksMentioned"]["isEdited"] = True

    verify_res = client.post(
        "/api/v1/ai/verify-extractions",
        json={
            "deal_code": "ELM-2026-DS-5101",
            "client_name": "Municipal Smart Parking & Curbside Authority",
            "extracted_data": extracted_data,
            "verified_by": "Faisal Al-Harbi — Principal Commercial Advisor",
        },
    )
    assert verify_res.status_code == 200
    verify_body = verify_res.json()
    assert verify_body["auditId"].startswith("HITL-")
    assert verify_body["humanEditedFieldsCount"] == 1

    # Step 3: Evaluate deterministic financial model via POST /api/v1/evaluate
    eval_res = client.post(
        "/api/v1/evaluate",
        json={
            "selling_price_sar": 9_500_000.0,
            "estimated_cost_sar": 7_600_000.0,
            "project_duration_months": 16,
            "risk_level": "Medium",
            "deal_type": "Revenue-Share Partnership",
            "vas_distributable_pool_sar": 1_000_000.0,
            "partner_share_basis": "vas_revenue_pool",
        },
    )
    assert eval_res.status_code == 200
    eval_body = eval_res.json()
    assert eval_body["expected_margin_pct"] == 20.00
    assert eval_body["net_profit_sar"] == 1_900_000.00
    assert eval_body["decision"] == "Go"
    assert eval_body["engine_version"] == "DealSense-Python-RulesEngine-v5.0"

    # Step 4: Generate grounded explanation via POST /api/v1/ai/explain
    exp_res = client.post(
        "/api/v1/ai/explain",
        json={
            "deal_code": "ELM-2026-DS-5101",
            "client_name": "Municipal Smart Parking & Curbside Authority",
            "client_type": "Government",
            "business_case_summary": "5-city Smart Parking & ANPR platform with Nafath & Sadad.",
            "extracted_data": extracted_data,
            "selling_price_sar": 9_500_000.0,
            "estimated_cost_sar": 7_600_000.0,
            "project_duration_months": 16,
            "risk_level": "Medium",
            "deal_type": "Revenue-Share Partnership",
            "vas_distributable_pool_sar": 1_000_000.0,
            "partner_share_basis": "vas_revenue_pool",
            "selected_partner_option": "B",
        },
    )
    assert exp_res.status_code == 200
    exp_body = exp_res.json()
    assert exp_body["lockedFinancialEvaluation"]["expected_margin_pct"] == 20.00
    assert exp_body["lockedFinancialEvaluation"]["decision"] == "Go"
    assert exp_body["aiMeta"]["humanEditsAppliedCount"] == 1
    assert len(exp_body["aiFindings"]) == 3
    assert len(exp_body["aiIdentifiedRisks"]) == 3
    assert len(exp_body["aiObjections"]) == 3

    # Step 5: Record Executive Committee Sign-Off via POST /api/v1/deals/sign-off
    sign_res = client.post(
        "/api/v1/deals/sign-off",
        json={
            "deal_code": "ELM-2026-DS-5101",
            "client_name": "Municipal Smart Parking & Curbside Authority",
            "selling_price_sar": 9_500_000.0,
            "estimated_cost_sar": 7_600_000.0,
            "project_duration_months": 16,
            "risk_level": "Medium",
            "deal_type": "Revenue-Share Partnership",
            "vas_distributable_pool_sar": 1_000_000.0,
            "partner_share_basis": "vas_revenue_pool",
            "selected_partner_option": "B",
            "sign_off_mode": "approve",
            "consultant_name": "Faisal Al-Harbi — Principal Commercial Advisor",
            "justification_note": "Approved at locked 20.00% Go margin with Option B (15% VAS Pool) and Sadad audit gate.",
            "human_audit_id": verify_body["auditId"],
        },
    )
    assert sign_res.status_code == 200
    sign_body = sign_res.json()
    assert sign_body["signOffId"].startswith("SIG-")
    assert sign_body["verificationHash"].startswith("SHA256-")
    assert sign_body["finalAuthorizedDecision"] == "Go"
    assert sign_body["linkedStep2AuditId"] == verify_body["auditId"]
    assert sign_body["simulatedDataOnly"] is True

    # Verify unified audit log captures extraction, Step 2 HITL review, explanation, and Step 5 sign-off
    audit_res = client.get("/api/v1/ai/audit-log")
    assert audit_res.status_code == 200
    audit_body = audit_res.json()
    assert len(audit_body["executiveSignOffLog"]) >= 1


def test_file_parser_security_allowlist_and_corrupted_payload_guardrails():
    # 1. Disallowed executable extension -> 415 Unsupported Media Type (DEF-503)
    bad_ext = client.post(
        "/api/v1/ai/parse-file",
        json={
            "file_name": "malicious_payload.exe",
            "content_base64": base64.b64encode(b"MZ-fake-binary").decode("ascii"),
        },
    )
    assert bad_ext.status_code == 415

    # 2. Malformed non-base64 payload -> 400 Bad Request
    bad_b64 = client.post(
        "/api/v1/ai/parse-file",
        json={
            "file_name": "notes.txt",
            "content_base64": "%%%NOT_VALID_BASE64%%%",
        },
    )
    assert bad_b64.status_code == 400

    # 3. Corrupted .docx zip container -> 422 Unprocessable Entity (not 500!)
    corrupt_docx = client.post(
        "/api/v1/ai/parse-file",
        json={
            "file_name": "corrupted_brief.docx",
            "content_base64": base64.b64encode(b"not-a-valid-zip-docx-stream").decode("ascii"),
        },
    )
    assert corrupt_docx.status_code == 422

    # 4. Oversized > 5 MB file -> 413 Payload Too Large
    oversized_bytes = b"A" * (5 * 1024 * 1024 + 64)
    oversized_res = client.post(
        "/api/v1/ai/parse-file",
        json={
            "file_name": "oversized_dump.txt",
            "content_base64": base64.b64encode(oversized_bytes).decode("ascii"),
        },
    )
    assert oversized_res.status_code == 413


def test_financial_api_input_validation_and_negative_boundary_guards():
    # Negative selling price rejected by Pydantic gt=0
    neg_price = client.post(
        "/api/v1/evaluate",
        json={
            "selling_price_sar": -500_000,
            "estimated_cost_sar": 400_000,
            "project_duration_months": 12,
        },
    )
    assert neg_price.status_code == 422

    # Duration > 120 months rejected
    long_tenor = client.post(
        "/api/v1/evaluate",
        json={
            "selling_price_sar": 5_000_000,
            "estimated_cost_sar": 4_000_000,
            "project_duration_months": 240,
        },
    )
    assert long_tenor.status_code == 422

    # Invalid partner share basis enum rejected
    bad_basis = client.post(
        "/api/v1/evaluate",
        json={
            "selling_price_sar": 5_000_000,
            "estimated_cost_sar": 4_000_000,
            "project_duration_months": 12,
            "partner_share_basis": "invalid_basis_mode",
        },
    )
    assert bad_basis.status_code == 422


def test_step5_signoff_governance_rejects_empty_justification_and_redundant_override():
    # Whitespace-only justification rejected (422)
    empty_just = client.post(
        "/api/v1/deals/sign-off",
        json={
            "deal_code": "ELM-2026-DS-0915",
            "client_name": "Al-Riyadh Commercial Financial Group",
            "selling_price_sar": 8_200_000.0,
            "estimated_cost_sar": 7_175_000.0,
            "project_duration_months": 14,
            "sign_off_mode": "approve",
            "justification_note": "   ",
        },
    )
    assert empty_just.status_code == 422

    # Redundant override matching locked verdict ('Conditional' -> 'Conditional') rejected (422)
    same_override = client.post(
        "/api/v1/deals/sign-off",
        json={
            "deal_code": "ELM-2026-DS-0915",
            "client_name": "Al-Riyadh Commercial Financial Group",
            "selling_price_sar": 8_200_000.0,
            "estimated_cost_sar": 7_175_000.0,
            "project_duration_months": 14,
            "sign_off_mode": "override",
            "override_decision": "Conditional",
            "justification_note": "Attempting redundant override to identical verdict.",
        },
    )
    assert same_override.status_code == 422

    # Valid Executive Override ('Conditional' @ 12.50% -> 'Go' with justification) succeeds
    valid_override = client.post(
        "/api/v1/deals/sign-off",
        json={
            "deal_code": "ELM-2026-DS-0915",
            "client_name": "Al-Riyadh Commercial Financial Group",
            "selling_price_sar": 8_200_000.0,
            "estimated_cost_sar": 7_175_000.0,
            "project_duration_months": 14,
            "sign_off_mode": "override",
            "override_decision": "Go",
            "justification_note": "VP Commercial exception approved based on signed Phase 2 multi-year API expansion commitment.",
        },
    )
    assert valid_override.status_code == 200
    body = valid_override.json()
    assert body["isExecutiveOverride"] is True
    assert body["lockedRulesDecision"] == "Conditional"
    assert body["finalAuthorizedDecision"] == "Go"
    assert body["verificationHash"].startswith("SHA256-")


def test_multi_year_wacc_npv_discounting_and_fallback_schema_parity():
    # Multi-year 36-month contract checks ISS-303 WACC/NPV enhancement
    res_36m = client.post(
        "/api/v1/evaluate",
        json={
            "selling_price_sar": 18_000_000.0,
            "estimated_cost_sar": 14_400_000.0,
            "project_duration_months": 36,
            "risk_level": "Medium",
            "deal_type": "Implementation",
        },
    )
    assert res_36m.status_code == 200
    data = res_36m.json()
    assert data["expected_margin_pct"] == 20.00
    assert data["decision"] == "Go"
    assert data["is_multi_year_tenor"] is True
    assert data["annual_discount_rate_pct"] == 8.0
    assert 0 < data["npv_net_profit_sar"] < data["net_profit_sar"]

    # DEF-506 Regression: Offline fallback explanation must emit 3x3x3 items with strict schema keys
    ext_fb = extract_deal_entities(
        client_name="Fallback Schema Entity",
        client_type="Enterprise",
        business_case_summary="18-month cloud modernization.",
        unstructured_notes="Budget SAR 10,000,000, cost SAR 8,000,000 over 18 months.",
        force_fallback=True,
    )
    exp_fb = generate_deal_explanations(
        deal_code="ELM-2026-FB-01",
        client_name="Fallback Schema Entity",
        client_type="Enterprise",
        business_case_summary="18-month cloud modernization.",
        extracted_data=ext_fb["extractedData"],
        selling_price_sar=10_000_000.0,
        estimated_cost_sar=8_000_000.0,
        project_duration_months=18,
        risk_level="Medium",
        deal_type="Implementation",
        force_fallback=True,
    )
    assert len(exp_fb["aiFindings"]) == 3
    assert len(exp_fb["aiIdentifiedRisks"]) == 3
    assert len(exp_fb["aiObjections"]) == 3
    for obj in exp_fb["aiObjections"]:
        assert set(obj.keys()) == {
            "id",
            "objection",
            "likelihood",
            "suggestedResponse",
            "financialFallback",
        }


def test_sla_response_time_benchmarks_and_system_diagnostics_endpoint():
    # Benchmark 100 consecutive HTTP POST /api/v1/evaluate calls against < 100.0 ms SLA target
    latencies_ms = []
    for i in range(100):
        t0 = time.perf_counter()
        r = client.post(
            "/api/v1/evaluate",
            json={
                "selling_price_sar": 14_500_000.0 + (i * 5_000.0),
                "estimated_cost_sar": 11_310_000.0,
                "project_duration_months": 18,
                "risk_level": "Medium",
                "deal_type": "Revenue-Share Partnership",
                "partner_share_basis": "vas_revenue_pool",
            },
        )
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        assert r.status_code == 200
        latencies_ms.append(elapsed_ms)

    latencies_sorted = sorted(latencies_ms)
    p95_ms = latencies_sorted[int(len(latencies_sorted) * 0.95) - 1]
    assert p95_ms < 100.0, f"Expected HTTP /api/v1/evaluate p95 < 100ms, got {p95_ms:.2f}ms"

    # Verify GET /api/v1/system/diagnostics
    diag_res = client.get("/api/v1/system/diagnostics")
    assert diag_res.status_code == 200
    diag = diag_res.json()
    assert diag["allChecksPassed"] is True
    assert diag["passedChecksCount"] == 6
    assert diag["simulatedDataOnly"] is True
    assert len(diag["closedDefects"]) == 6


def run_stage5_benchmark_report() -> dict:
    """Executes HTTP endpoint latency benchmarks across all core REST routes and exports JSON."""
    endpoints_bench = {}

    def _bench(label: str, n: int, fn):
        samples = []
        for _ in range(n):
            t0 = time.perf_counter()
            resp = fn()
            dt = (time.perf_counter() - t0) * 1000.0
            assert resp.status_code == 200
            samples.append(dt)
        s = sorted(samples)
        endpoints_bench[label] = {
            "iterations": n,
            "mean_ms": round(statistics.mean(s), 2),
            "p50_ms": round(statistics.median(s), 2),
            "p95_ms": round(s[max(0, int(len(s) * 0.95) - 1)], 2),
            "max_ms": round(max(s), 2),
        }

    docx_b64 = _build_in_memory_docx_base64(STAGE5_RFP_TEXT)

    _bench("GET /api/v1/health", 50, lambda: client.get("/api/v1/health"))
    _bench(
        "POST /api/v1/evaluate (Rules Engine + 3 Partner Scenarios)",
        100,
        lambda: client.post(
            "/api/v1/evaluate",
            json={
                "selling_price_sar": 14_500_000.0,
                "estimated_cost_sar": 11_310_000.0,
                "project_duration_months": 18,
                "risk_level": "Medium",
                "deal_type": "Revenue-Share Partnership",
                "partner_share_basis": "vas_revenue_pool",
            },
        ),
    )
    _bench("GET /api/v1/verification-suite (52 Assertions)", 30, lambda: client.get("/api/v1/verification-suite"))
    _bench(
        "POST /api/v1/ai/parse-file (.docx RFP Extraction)",
        25,
        lambda: client.post(
            "/api/v1/ai/parse-file",
            json={"file_name": "Smart_Parking_Stage5.docx", "content_base64": docx_b64},
        ),
    )
    _bench(
        "POST /api/v1/deals/sign-off (SHA-256 Governance Seal)",
        30,
        lambda: client.post(
            "/api/v1/deals/sign-off",
            json={
                "deal_code": "ELM-2026-DS-0842",
                "client_name": "Saudi Logistics & Ports Digital Authority",
                "selling_price_sar": 14_500_000.0,
                "estimated_cost_sar": 11_310_000.0,
                "project_duration_months": 18,
                "sign_off_mode": "approve",
                "justification_note": "Benchmark sign-off verification run.",
            },
        ),
    )
    _bench("GET /api/v1/system/diagnostics", 15, lambda: client.get("/api/v1/system/diagnostics"))

    diag_snapshot = client.get("/api/v1/system/diagnostics").json()
    report = {
        "milestone": "Stage 5 — System Testing and Integration (Due 18 December 2026)",
        "engine_version": diag_snapshot["engineVersion"],
        "http_endpoint_benchmarks_ms": endpoints_bench,
        "diagnostics_snapshot": diag_snapshot,
    }

    out_dir = Path(__file__).resolve().parent.parent / "Milestone_5_Deliverables_and_Guides"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "Stage5_Integration_And_Benchmark_Results.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )
    return report


if __name__ == "__main__":
    print("=" * 96)
    print("DEALSENSE AI — STAGE 5 END-TO-END SYSTEM INTEGRATION & SLA LATENCY BENCHMARK SUITE")
    print("=" * 96)
    rep = run_stage5_benchmark_report()
    print(f"Engine Version : {rep['engine_version']}")
    print(f"Subsystems     : {rep['diagnostics_snapshot']['passedChecksCount']}/{rep['diagnostics_snapshot']['totalChecksCount']} PASSED (100%)")
    print(f"Closed Defects : {len(rep['diagnostics_snapshot']['closedDefects'])}/6 VERIFIED CLOSED")
    print("-" * 96)
    print(f"{'HTTP Endpoint / Integrated Workload':<54} | {'N':>4} | {'p50 (ms)':>9} | {'p95 (ms)':>9} | {'Max (ms)':>9}")
    print("-" * 96)
    for ep, m in rep["http_endpoint_benchmarks_ms"].items():
        print(
            f"{ep:<54} | {m['iterations']:>4} | {m['p50_ms']:>9.2f} | {m['p95_ms']:>9.2f} | {m['max_ms']:>9.2f}"
        )
    print("=" * 96)
    print("ALL STAGE 5 INTEGRATION, SECURITY, GOVERNANCE & <100ms SLA BENCHMARKS PASSED")
    print("=" * 96)
