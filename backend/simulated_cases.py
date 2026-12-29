"""
DealSense AI — Simulated Benchmark Cases & Manual vs. System Verification Suite
Milestone 3: Rules Engine and Financial Logic (Due 4 December 2026)

Defines four simulated Elm Company deals in SAR covering:
  - Case 1 (ELM-2026-DS-0842): Profitable Outcome -> GO (22.00% Margin, +SAR 3,190,000 Profit)
  - Case 2 (ELM-2026-DS-0915): Conditional Outcome -> CONDITIONAL (12.50% Margin, +SAR 1,025,000 Profit)
  - Case 3 (ELM-2026-DS-0989): Below-Floor Commercial Outcome -> NO-GO (7.00% Margin, +SAR 252,000 Profit)
  - Case 4 (ELM-2026-DS-1044): Strictly Unprofitable / Loss-Making Outcome -> NO-GO (-8.00% Margin, -SAR 200,000 Loss)

Each case includes hand-calculated expected figures and compares them against
live outputs from `financial_engine.evaluate_full_deal`.
"""

from typing import Dict, List
from .financial_engine import ENGINE_VERSION, evaluate_full_deal


SIMULATED_BENCHMARK_CASES: List[Dict[str, object]] = [
    {
        "case_number": 1,
        "deal_code": "ELM-2026-DS-0842",
        "case_category": "Profitable (Above 15% Hurdle)",
        "client_name": "Saudi Logistics & Ports Digital Authority (Government Entity)",
        "client_type": "Government",
        "deal_type": "Revenue-Share Partnership",
        "project_duration_months": 18,
        "selling_price_sar": 14_500_000.00,
        "estimated_cost_sar": 11_310_000.00,
        "risk_level": "Medium",
        "vas_distributable_pool_sar": 1_000_000.00,
        # Manually Calculated Expected Results:
        # Net Profit = 14,500,000 - 11,310,000 = +3,190,000.00
        # Margin % = (3,190,000 / 14,500,000) * 100 = 22.00%
        # Cost Ratio % = (11,310,000 / 14,500,000) * 100 = 78.00%
        # ROI Markup % = (3,190,000 / 11,310,000) * 100 = 28.21%
        # Risk Score = 48 (Medium) + 4 (18m > 12m) - 4 (margin >= 22%) + 2 (Rev-Share) = 50%
        # Target 15% Go Price = 11,310,000 / 0.85 = 13,305,882.35
        "manual_expected": {
            "net_profit_sar": 3_190_000.00,
            "expected_margin_pct": 22.00,
            "cost_to_revenue_ratio_pct": 78.00,
            "return_on_cost_roi_pct": 28.21,
            "composite_risk_score_pct": 50,
            "target_15pct_go_price_sar": 13_305_882.35,
            "decision": "Go",
            # Partner Option B (15%) across the 3 bases:
            "vas_pool_15pct_payout_sar": 150_000.00,
            "vas_pool_15pct_adj_margin_pct": 20.97,  # (3,190,000 - 150,000) / 14,500,000 = 20.9655 -> 20.97%
            "gross_rev_15pct_payout_sar": 2_175_000.00,
            "gross_rev_15pct_adj_margin_pct": 7.00,  # 22.00% - 15.00% = 7.00% (No-Go Dilution!)
            "net_profit_15pct_payout_sar": 478_500.00,
            "net_profit_15pct_adj_margin_pct": 18.70,  # 22.00% * 0.85 = 18.70% (Stays Go!)
        },
    },
    {
        "case_number": 2,
        "deal_code": "ELM-2026-DS-0915",
        "case_category": "Conditional (10.0%–14.9% Escalation Band)",
        "client_name": "Al-Riyadh Commercial Financial Group (Enterprise Tier-1)",
        "client_type": "Enterprise",
        "deal_type": "Consulting",
        "project_duration_months": 14,
        "selling_price_sar": 8_200_000.00,
        "estimated_cost_sar": 7_175_000.00,
        "risk_level": "Medium",
        "vas_distributable_pool_sar": 1_000_000.00,
        # Manually Calculated Expected Results:
        # Net Profit = 8,200,000 - 7,175,000 = +1,025,000.00
        # Margin % = (1,025,000 / 8,200,000) * 100 = 12.50%
        # Cost Ratio % = (7,175,000 / 8,200,000) * 100 = 87.50%
        # ROI Markup % = (1,025,000 / 7,175,000) * 100 = 14.29%
        # Risk Score = 48 (Medium) + 4 (14m > 12m) + 5 (10<=margin<15) + 0 (Consulting) = 57%
        # Target 15% Go Price = 7,175,000 / 0.85 = 8,441,176.47
        "manual_expected": {
            "net_profit_sar": 1_025_000.00,
            "expected_margin_pct": 12.50,
            "cost_to_revenue_ratio_pct": 87.50,
            "return_on_cost_roi_pct": 14.29,
            "composite_risk_score_pct": 57,
            "target_15pct_go_price_sar": 8_441_176.47,
            "decision": "Conditional",
            "vas_pool_15pct_payout_sar": 150_000.00,
            "vas_pool_15pct_adj_margin_pct": 10.67,  # (1,025,000 - 150,000) / 8,200,000 = 10.6707 -> 10.67%
            "gross_rev_15pct_payout_sar": 1_230_000.00,
            "gross_rev_15pct_adj_margin_pct": -2.50,  # 12.50% - 15.00% = -2.50%
            "net_profit_15pct_payout_sar": 153_750.00,
            "net_profit_15pct_adj_margin_pct": 10.62,  # (1,025,000 - 153,750) / 8,200,000 = 871,250 / 8,200,000 = 10.625 -> 10.62%
        },
    },
    {
        "case_number": 3,
        "deal_code": "ELM-2026-DS-0989",
        "case_category": "Below-Floor Low Margin (<10.0% No-Go)",
        "client_name": "Gulf Regional Transport & Fleet Consortium (SME Tier)",
        "client_type": "SME",
        "deal_type": "Implementation",
        "project_duration_months": 12,
        "selling_price_sar": 3_600_000.00,
        "estimated_cost_sar": 3_348_000.00,
        "risk_level": "High",
        "vas_distributable_pool_sar": 1_000_000.00,
        # Manually Calculated Expected Results:
        # Net Profit = 3,600,000 - 3,348,000 = +252,000.00
        # Margin % = (252,000 / 3,600,000) * 100 = 7.00%
        # Cost Ratio % = (3,348,000 / 3,600,000) * 100 = 93.00%
        # ROI Markup % = (252,000 / 3,348,000) * 100 = 7.53%
        # Risk Score = 74 (High) + 0 (12m) + 10 (margin < 10%) + 3 (Implementation) = 87%
        # Target 15% Go Price = 3,348,000 / 0.85 = 3,938,823.53
        "manual_expected": {
            "net_profit_sar": 252_000.00,
            "expected_margin_pct": 7.00,
            "cost_to_revenue_ratio_pct": 93.00,
            "return_on_cost_roi_pct": 7.53,
            "composite_risk_score_pct": 87,
            "target_15pct_go_price_sar": 3_938_823.53,
            "decision": "No-Go",
            "vas_pool_15pct_payout_sar": 150_000.00,
            "vas_pool_15pct_adj_margin_pct": 2.83,  # (252,000 - 150,000) / 3,600,000 = 102,000 / 3,600,000 = 2.8333 -> 2.83%
            "gross_rev_15pct_payout_sar": 540_000.00,
            "gross_rev_15pct_adj_margin_pct": -8.00,  # 7.00% - 15.00% = -8.00%
            "net_profit_15pct_payout_sar": 37_800.00,
            "net_profit_15pct_adj_margin_pct": 5.95,  # 7.00% * 0.85 = 5.95%
        },
    },
    {
        "case_number": 4,
        "deal_code": "ELM-2026-DS-1044",
        "case_category": "Unprofitable / Loss-Making (Cost > Price -> No-Go)",
        "client_name": "National Municipal Paper Archive Digitization Bid (Fixed-Price)",
        "client_type": "Government",
        "deal_type": "Implementation",
        "project_duration_months": 15,
        "selling_price_sar": 2_500_000.00,
        "estimated_cost_sar": 2_700_000.00,
        "risk_level": "High",
        "vas_distributable_pool_sar": 1_000_000.00,
        # Manually Calculated Expected Results:
        # Net Profit = 2,500,000 - 2,700,000 = -200,000.00 (Unprofitable Net Loss)
        # Margin % = (-200,000 / 2,500,000) * 100 = -8.00%
        # Cost Ratio % = (2,700,000 / 2,500,000) * 100 = 108.00%
        # ROI Markup % = (-200,000 / 2,700,000) * 100 = -7.41%
        # Risk Score = 74 (High) + 4 (15m > 12m) + 10 (margin < 10%) + 3 (Implementation) = 91%
        # Target 15% Go Price = 2,700,000 / 0.85 = 3,176,470.59
        "manual_expected": {
            "net_profit_sar": -200_000.00,
            "expected_margin_pct": -8.00,
            "cost_to_revenue_ratio_pct": 108.00,
            "return_on_cost_roi_pct": -7.41,
            "composite_risk_score_pct": 91,
            "target_15pct_go_price_sar": 3_176_470.59,
            "decision": "No-Go",
            "vas_pool_15pct_payout_sar": 150_000.00,
            "vas_pool_15pct_adj_margin_pct": -14.00,  # (-200,000 - 150,000) / 2,500,000 = -14.00%
            "gross_rev_15pct_payout_sar": 375_000.00,
            "gross_rev_15pct_adj_margin_pct": -23.00,  # -8.00% - 15.00% = -23.00%
            "net_profit_15pct_payout_sar": 0.00,  # Profit <= 0 -> Partner gets SAR 0 under Profit-Share!
            "net_profit_15pct_adj_margin_pct": -8.00,
        },
    },
]


def run_verification_suite() -> Dict[str, object]:
    """
    Runs all 4 simulated benchmark cases across all 3 partner-share bases
    and verifies 0.00 variance between manually calculated expected outputs
    and Python Rules Engine outputs.
    """
    case_reports = []
    total_checks = 0
    passed_checks = 0

    for case in SIMULATED_BENCHMARK_CASES:
        exp = case["manual_expected"]  # type: ignore

        eval_vas = evaluate_full_deal(
            selling_price_sar=case["selling_price_sar"],  # type: ignore
            estimated_cost_sar=case["estimated_cost_sar"],  # type: ignore
            project_duration_months=case["project_duration_months"],  # type: ignore
            risk_level=case["risk_level"],  # type: ignore
            deal_type=case["deal_type"],  # type: ignore
            vas_distributable_pool_sar=case["vas_distributable_pool_sar"],  # type: ignore
            partner_share_basis="vas_revenue_pool",
        )
        eval_gross = evaluate_full_deal(
            selling_price_sar=case["selling_price_sar"],  # type: ignore
            estimated_cost_sar=case["estimated_cost_sar"],  # type: ignore
            project_duration_months=case["project_duration_months"],  # type: ignore
            risk_level=case["risk_level"],  # type: ignore
            deal_type=case["deal_type"],  # type: ignore
            vas_distributable_pool_sar=case["vas_distributable_pool_sar"],  # type: ignore
            partner_share_basis="gross_revenue",
        )
        eval_profit = evaluate_full_deal(
            selling_price_sar=case["selling_price_sar"],  # type: ignore
            estimated_cost_sar=case["estimated_cost_sar"],  # type: ignore
            project_duration_months=case["project_duration_months"],  # type: ignore
            risk_level=case["risk_level"],  # type: ignore
            deal_type=case["deal_type"],  # type: ignore
            vas_distributable_pool_sar=case["vas_distributable_pool_sar"],  # type: ignore
            partner_share_basis="net_profit",
        )

        opt_b_vas = eval_vas["partner_scenarios"][1]  # type: ignore
        opt_b_gross = eval_gross["partner_scenarios"][1]  # type: ignore
        opt_b_profit = eval_profit["partner_scenarios"][1]  # type: ignore

        checks = [
            {
                "metric": "Net Profit / Loss (SAR)",
                "manual_expected": exp["net_profit_sar"],
                "system_actual": eval_vas["net_profit_sar"],
                "variance": round(float(eval_vas["net_profit_sar"]) - float(exp["net_profit_sar"]), 2),
            },
            {
                "metric": "Expected Gross Margin (%)",
                "manual_expected": exp["expected_margin_pct"],
                "system_actual": eval_vas["expected_margin_pct"],
                "variance": round(float(eval_vas["expected_margin_pct"]) - float(exp["expected_margin_pct"]), 2),
            },
            {
                "metric": "Cost-to-Revenue Ratio (%)",
                "manual_expected": exp["cost_to_revenue_ratio_pct"],
                "system_actual": eval_vas["cost_to_revenue_ratio_pct"],
                "variance": round(float(eval_vas["cost_to_revenue_ratio_pct"]) - float(exp["cost_to_revenue_ratio_pct"]), 2),
            },
            {
                "metric": "Return on Cost / Markup (%)",
                "manual_expected": exp["return_on_cost_roi_pct"],
                "system_actual": eval_vas["return_on_cost_roi_pct"],
                "variance": round(float(eval_vas["return_on_cost_roi_pct"]) - float(exp["return_on_cost_roi_pct"]), 2),
            },
            {
                "metric": "Composite Risk Score (%)",
                "manual_expected": exp["composite_risk_score_pct"],
                "system_actual": eval_vas["composite_risk_score_pct"],
                "variance": int(eval_vas["composite_risk_score_pct"]) - int(exp["composite_risk_score_pct"]),
            },
            {
                "metric": "15% Go-Hurdle Target Price (SAR)",
                "manual_expected": exp["target_15pct_go_price_sar"],
                "system_actual": eval_vas["target_15pct_go_price_sar"],
                "variance": round(float(eval_vas["target_15pct_go_price_sar"]) - float(exp["target_15pct_go_price_sar"]), 2),
            },
            {
                "metric": "Rules Engine Threshold Decision",
                "manual_expected": exp["decision"],
                "system_actual": eval_vas["decision"],
                "variance": 0 if eval_vas["decision"] == exp["decision"] else 1,
            },
            {
                "metric": "Option B (15%) Payout — VAS Pool Basis (SAR)",
                "manual_expected": exp["vas_pool_15pct_payout_sar"],
                "system_actual": opt_b_vas["partner_amount_sar"],
                "variance": round(float(opt_b_vas["partner_amount_sar"]) - float(exp["vas_pool_15pct_payout_sar"]), 2),
            },
            {
                "metric": "Option B (15%) Adj. Margin — VAS Pool Basis (%)",
                "manual_expected": exp["vas_pool_15pct_adj_margin_pct"],
                "system_actual": opt_b_vas["adjusted_deal_margin_pct"],
                "variance": round(float(opt_b_vas["adjusted_deal_margin_pct"]) - float(exp["vas_pool_15pct_adj_margin_pct"]), 2),
            },
            {
                "metric": "Option B (15%) Payout — Gross Revenue Basis (SAR)",
                "manual_expected": exp["gross_rev_15pct_payout_sar"],
                "system_actual": opt_b_gross["partner_amount_sar"],
                "variance": round(float(opt_b_gross["partner_amount_sar"]) - float(exp["gross_rev_15pct_payout_sar"]), 2),
            },
            {
                "metric": "Option B (15%) Adj. Margin — Gross Revenue Basis (%)",
                "manual_expected": exp["gross_rev_15pct_adj_margin_pct"],
                "system_actual": opt_b_gross["adjusted_deal_margin_pct"],
                "variance": round(float(opt_b_gross["adjusted_deal_margin_pct"]) - float(exp["gross_rev_15pct_adj_margin_pct"]), 2),
            },
            {
                "metric": "Option B (15%) Payout — Net Profit Basis (SAR)",
                "manual_expected": exp["net_profit_15pct_payout_sar"],
                "system_actual": opt_b_profit["partner_amount_sar"],
                "variance": round(float(opt_b_profit["partner_amount_sar"]) - float(exp["net_profit_15pct_payout_sar"]), 2),
            },
            {
                "metric": "Option B (15%) Adj. Margin — Net Profit Basis (%)",
                "manual_expected": exp["net_profit_15pct_adj_margin_pct"],
                "system_actual": opt_b_profit["adjusted_deal_margin_pct"],
                "variance": round(float(opt_b_profit["adjusted_deal_margin_pct"]) - float(exp["net_profit_15pct_adj_margin_pct"]), 2),
            },
        ]

        for chk in checks:
            passed = abs(float(chk["variance"])) <= 0.01
            chk["passed"] = passed
            total_checks += 1
            if passed:
                passed_checks += 1

        case_reports.append(
            {
                "case_number": case["case_number"],
                "deal_code": case["deal_code"],
                "case_category": case["case_category"],
                "client_name": case["client_name"],
                "selling_price_sar": case["selling_price_sar"],
                "estimated_cost_sar": case["estimated_cost_sar"],
                "project_duration_months": case["project_duration_months"],
                "risk_level": case["risk_level"],
                "deal_type": case["deal_type"],
                "all_passed": all(c["passed"] for c in checks),
                "checks": checks,
            }
        )

    return {
        "engine_version": ENGINE_VERSION,
        "total_cases": len(case_reports),
        "total_assertions": total_checks,
        "passed_assertions": passed_checks,
        "pass_rate_pct": round((passed_checks / max(1, total_checks)) * 100.0, 2),
        "cases": case_reports,
    }
