"""
Automated Pytest & CLI Calculation Verification Suite for Milestone 3
Checks Python Financial Rules Engine outputs against manually calculated
expected results across all 4 simulated Elm Company SAR cases and boundary conditions.
"""

from backend.financial_engine import (
    classify_margin_threshold,
    evaluate_full_deal,
)
from backend.simulated_cases import run_verification_suite


def test_all_simulated_cases_match_manual_calculations():
    suite = run_verification_suite()
    assert suite["total_cases"] == 4
    assert suite["passed_assertions"] == suite["total_assertions"]
    assert suite["pass_rate_pct"] == 100.0


def test_exact_threshold_boundaries():
    # Boundary 1: Exactly 15.00% -> Go
    assert classify_margin_threshold(15.00) == "Go"
    # Boundary 2: 14.99% -> Conditional
    assert classify_margin_threshold(14.99) == "Conditional"
    # Boundary 3: Exactly 10.00% -> Conditional
    assert classify_margin_threshold(10.00) == "Conditional"
    # Boundary 4: 9.99% -> No-Go
    assert classify_margin_threshold(9.99) == "No-Go"
    # Boundary 5: Negative margin (-8.00%) -> No-Go
    assert classify_margin_threshold(-8.00) == "No-Go"


def test_partner_basis_revenue_vs_profit_distinction():
    # Case 1: SAR 14,500,000 Revenue, SAR 11,310,000 Cost -> SAR 3,190,000 Profit (22.00% Margin)
    res_rev = evaluate_full_deal(
        selling_price_sar=14_500_000,
        estimated_cost_sar=11_310_000,
        project_duration_months=18,
        risk_level="Medium",
        deal_type="Revenue-Share Partnership",
        partner_share_basis="gross_revenue",
    )
    res_prof = evaluate_full_deal(
        selling_price_sar=14_500_000,
        estimated_cost_sar=11_310_000,
        project_duration_months=18,
        risk_level="Medium",
        deal_type="Revenue-Share Partnership",
        partner_share_basis="net_profit",
    )
    # Under Gross Revenue Basis, 20% share = SAR 2,900,000 -> Adjusted Margin = 2.00% (No-Go)
    opt_c_rev = res_rev["partner_scenarios"][2]
    assert opt_c_rev["partner_amount_sar"] == 2_900_000.00
    assert opt_c_rev["adjusted_deal_margin_pct"] == 2.00
    assert opt_c_rev["post_partner_decision"] == "No-Go"

    # Under Net Profit Basis, 20% share = 20% of 3,190,000 = SAR 638,000 -> Adjusted Margin = 17.60% (Go)
    opt_c_prof = res_prof["partner_scenarios"][2]
    assert opt_c_prof["partner_amount_sar"] == 638_000.00
    assert opt_c_prof["adjusted_deal_margin_pct"] == 17.60
    assert opt_c_prof["post_partner_decision"] == "Go"


def test_unprofitable_deal_zero_payout_under_profit_basis():
    # Case 4: SAR 2,500,000 Revenue, SAR 2,700,000 Cost -> -SAR 200,000 Loss (-8.00% Margin)
    res_loss = evaluate_full_deal(
        selling_price_sar=2_500_000,
        estimated_cost_sar=2_700_000,
        project_duration_months=15,
        risk_level="High",
        deal_type="Implementation",
        partner_share_basis="net_profit",
    )
    assert res_loss["is_profitable"] is False
    assert res_loss["net_profit_sar"] == -200_000.00
    assert res_loss["decision"] == "No-Go"
    for sc in res_loss["partner_scenarios"]:
        assert sc["partner_amount_sar"] == 0.00


if __name__ == "__main__":
    suite = run_verification_suite()
    print("=" * 92)
    print(f"DEALSENSE AI — MILESTONE 3 CALCULATION VERIFICATION SUITE ({suite['engine_version']})")
    print("=" * 92)
    for case in suite["cases"]:
        status_str = "PASS (100% MATCH)" if case["all_passed"] else "FAIL"
        print(f"\nCase {case['case_number']}: {case['deal_code']} | {case['case_category']} -> [{status_str}]")
        print(f"Client: {case['client_name']}")
        print(f"{'Metric':<48} | {'Manual Expected':>16} | {'System Output':>16} | {'Var':>6}")
        print("-" * 92)
        for chk in case["checks"]:
            print(
                f"{chk['metric']:<48} | {str(chk['manual_expected']):>16} | "
                f"{str(chk['system_actual']):>16} | {str(chk['variance']):>6}"
            )
    print("\n" + "=" * 92)
    print(
        f"SUMMARY: {suite['passed_assertions']}/{suite['total_assertions']} Assertions Verified "
        f"({suite['pass_rate_pct']}% Pass Rate — 0.00 Variance)"
    )
    print("=" * 92)
