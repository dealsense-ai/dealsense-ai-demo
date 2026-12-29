"""
DealSense AI — Deterministic Financial Rules Engine & Partner-Share Modeler
Target Use Case: Elm Company (Simulated-Data MVP)
Milestone 3: Rules Engine and Financial Logic (Due 4 December 2026)

This module implements the deterministic mathematical formulas, cost structure
calculations, Go / Conditional / No-Go threshold evaluations, and partner
revenue-sharing vs. profit-sharing scenario comparisons in Saudi Riyals (SAR).
All financial decisions are computed strictly via explicit formulas, cleanly
separated from the AI advisory layer.
"""

from dataclasses import dataclass, asdict
from typing import Dict, List, Literal, Optional

DealType = Literal["Consulting", "Implementation", "Revenue-Share Partnership"]
RiskLevel = Literal["Low", "Medium", "High"]
DecisionOutcome = Literal["Go", "Conditional", "No-Go"]
PartnerOptionId = Literal["A", "B", "C"]
PartnerShareBasis = Literal["vas_revenue_pool", "gross_revenue", "net_profit"]

# Working Assumption Threshold Constants (Pending Final ELM Mentor Validation)
GO_MARGIN_THRESHOLD_PCT: float = 15.0
CONDITIONAL_FLOOR_PCT: float = 10.0
ANNUAL_DISCOUNT_RATE_PCT: float = 8.0
ENGINE_VERSION: str = "DealSense-Python-RulesEngine-v5.0"

DEFAULT_COST_WEIGHTS = {
    "direct_labor_pct": 62.0,
    "cloud_licensing_security_pct": 23.0,
    "pmo_hypercare_overhead_pct": 15.0,
}


def format_sar(amount: float, show_decimals: bool = False) -> str:
    if show_decimals:
        return f"SAR {amount:,.2f}"
    return f"SAR {round(amount):,}"


@dataclass
class CostBreakdownSAR:
    direct_labor_sar: float
    cloud_licensing_security_sar: float
    pmo_hypercare_overhead_sar: float
    total_estimated_cost_sar: float


@dataclass
class PartnerScenarioOutput:
    id: PartnerOptionId
    name: str
    partner_share_pct: float
    elm_share_pct: float
    basis_mode: PartnerShareBasis
    basis_label: str
    basis_pool_sar: float
    basis_formula_text: str
    partner_amount_sar: float
    elm_retained_pool_sar: float
    elm_net_profit_after_partner_sar: float
    effective_margin_impact_pct: float
    adjusted_deal_margin_pct: float
    post_partner_decision: DecisionOutcome
    dilution_warning: Optional[str]
    risk_transfer_rating: str
    resultant_risk_level: RiskLevel
    negotiation_boundaries: Dict[str, object]
    strategic_fit_summary: str


@dataclass
class FinancialEvaluationOutput:
    selling_price_sar: float
    estimated_cost_sar: float
    cost_breakdown: CostBreakdownSAR
    net_profit_sar: float
    is_profitable: bool
    expected_margin_pct: float
    cost_to_revenue_ratio_pct: float
    return_on_cost_roi_pct: float
    monthly_revenue_run_rate_sar: float
    monthly_cost_burn_sar: float
    breakeven_10pct_floor_price_sar: float
    target_15pct_go_price_sar: float
    composite_risk_score_pct: int
    decision: DecisionOutcome
    rule_band_label: str
    formula_text: str
    formula_reason: str
    governance_note: str
    partner_share_basis: PartnerShareBasis
    partner_share_basis_explanation: str
    partner_scenarios: List[PartnerScenarioOutput]
    is_multi_year_tenor: bool = False
    annual_discount_rate_pct: float = ANNUAL_DISCOUNT_RATE_PCT
    npv_revenue_sar: float = 0.0
    npv_cost_sar: float = 0.0
    npv_net_profit_sar: float = 0.0
    engine_version: str = ENGINE_VERSION


def compute_cost_breakdown(
    estimated_cost_sar: float,
    labor_sar: Optional[float] = None,
    infra_sar: Optional[float] = None,
    overhead_sar: Optional[float] = None,
) -> CostBreakdownSAR:
    """
    Computes itemized project cost breakdown in SAR:
      C_total = C_labor + C_infra + C_overhead
    If explicit sub-costs are not supplied, allocates using standard Elm
    consulting benchmark weights (62% Direct Labor, 23% Cloud/Security, 15% PMO/Overhead).
    """
    if labor_sar is not None and infra_sar is not None and overhead_sar is not None:
        total = round(labor_sar + infra_sar + overhead_sar, 2)
        return CostBreakdownSAR(
            direct_labor_sar=round(labor_sar, 2),
            cloud_licensing_security_sar=round(infra_sar, 2),
            pmo_hypercare_overhead_sar=round(overhead_sar, 2),
            total_estimated_cost_sar=total,
        )

    c_labor = round(estimated_cost_sar * (DEFAULT_COST_WEIGHTS["direct_labor_pct"] / 100.0), 2)
    c_infra = round(estimated_cost_sar * (DEFAULT_COST_WEIGHTS["cloud_licensing_security_pct"] / 100.0), 2)
    c_overhead = round(estimated_cost_sar - c_labor - c_infra, 2)
    return CostBreakdownSAR(
        direct_labor_sar=c_labor,
        cloud_licensing_security_sar=c_infra,
        pmo_hypercare_overhead_sar=c_overhead,
        total_estimated_cost_sar=round(estimated_cost_sar, 2),
    )


def calculate_net_profit_sar(selling_price_sar: float, estimated_cost_sar: float) -> float:
    """Net Profit (SAR) = Selling Price (R) - Estimated Cost (C)"""
    return round(selling_price_sar - estimated_cost_sar, 2)


def calculate_margin_pct(selling_price_sar: float, estimated_cost_sar: float) -> float:
    """Gross Margin (%) = ((R - C) / R) * 100"""
    if selling_price_sar <= 0:
        return 0.0
    margin = ((selling_price_sar - estimated_cost_sar) / selling_price_sar) * 100.0
    return round(margin, 2)


def calculate_cost_ratio_pct(selling_price_sar: float, estimated_cost_sar: float) -> float:
    """Cost-to-Revenue Ratio (%) = (C / R) * 100"""
    if selling_price_sar <= 0:
        return 0.0
    return round((estimated_cost_sar / selling_price_sar) * 100.0, 2)


def calculate_roi_markup_pct(selling_price_sar: float, estimated_cost_sar: float) -> float:
    """Return on Cost / Markup (%) = ((R - C) / C) * 100"""
    if estimated_cost_sar <= 0:
        return 0.0
    return round(((selling_price_sar - estimated_cost_sar) / estimated_cost_sar) * 100.0, 2)


def calculate_npv_uniform_cashflow(
    nominal_total_sar: float,
    duration_months: int,
    annual_discount_rate_pct: float = ANNUAL_DISCOUNT_RATE_PCT,
) -> float:
    """
    Stage 5 Multi-Year Cashflow Enhancement (Closes ISS-303):
    Computes Present Value (NPV) of uniform monthly SAR cashflows over `duration_months`
    at an annual WACC/discount rate (default 8.0% working assumption).
    """
    n = max(1, int(duration_months))
    if annual_discount_rate_pct <= 0:
        return round(nominal_total_sar, 2)
    monthly_rate = (annual_discount_rate_pct / 100.0) / 12.0
    monthly_cf = nominal_total_sar / n
    pv_factor = (1.0 - ((1.0 + monthly_rate) ** (-n))) / monthly_rate
    return round(monthly_cf * pv_factor, 2)


def classify_margin_threshold(margin_pct: float) -> DecisionOutcome:
    """
    Deterministic Threshold Classification:
      - Margin >= 15.0%         -> 'Go'
      - 10.0% <= Margin < 15.0% -> 'Conditional'
      - Margin < 10.0%          -> 'No-Go'
    """
    if margin_pct >= GO_MARGIN_THRESHOLD_PCT:
        return "Go"
    if margin_pct >= CONDITIONAL_FLOOR_PCT:
        return "Conditional"
    return "No-Go"


def calculate_risk_score_pct(
    risk_level: RiskLevel,
    duration_months: int,
    margin_pct: float,
    deal_type: DealType,
) -> int:
    """
    Deterministic Composite Risk Score (%) bounded to [10, 96]:
      Base: Low = 24, Medium = 48, High = 74
      Duration adjustment: >18m (+8), 13-18m (+4)
      Margin buffer adjustment: <10% (+10), 10-14.99% (+5), >=22% (-4)
      Deal Type complexity: Implementation (+3), Revenue-Share Partnership (+2)
    """
    base = 24 if risk_level == "Low" else (48 if risk_level == "Medium" else 74)

    if duration_months > 18:
        base += 8
    elif duration_months > 12:
        base += 4

    if margin_pct < 10.0:
        base += 10
    elif margin_pct < 15.0:
        base += 5
    elif margin_pct >= 22.0:
        base -= 4

    if deal_type == "Implementation":
        base += 3
    elif deal_type == "Revenue-Share Partnership":
        base += 2

    return max(10, min(96, int(round(base))))


def evaluate_rules_decision(
    margin_pct: float,
    selling_price_sar: float,
    estimated_cost_sar: float,
    risk_level: RiskLevel,
) -> Dict[str, str]:
    net_profit = calculate_net_profit_sar(selling_price_sar, estimated_cost_sar)
    rev_str = format_sar(selling_price_sar)
    cost_str = format_sar(estimated_cost_sar)
    profit_str = format_sar(net_profit)

    formula_text = f"(({rev_str} − {cost_str}) ÷ {rev_str}) × 100 = {margin_pct:.2f}%"
    decision = classify_margin_threshold(margin_pct)

    if decision == "Go":
        return {
            "decision": "Go",
            "rule_band_label": "Margin >= 15.0% -> GO",
            "formula_text": formula_text,
            "formula_reason": (
                f"Expected Margin of {margin_pct:.2f}% ({profit_str} net profit) meets or exceeds "
                f"the 15.0% 'Go' threshold (Rule: Margin >= 15.0% = Go)."
            ),
            "governance_note": (
                "Financial margin satisfies the >= 15.0% Go threshold; however, High Risk classification requires a documented Risk Mitigation Plan prior to contract signature."
                if risk_level == "High"
                else "Meets Elm standard commercial profitability and risk governance thresholds for approval."
            ),
        }

    if decision == "Conditional":
        shortfall = round(GO_MARGIN_THRESHOLD_PCT - margin_pct, 2)
        return {
            "decision": "Conditional",
            "rule_band_label": "10.0% <= Margin <= 14.99% -> CONDITIONAL",
            "formula_text": formula_text,
            "formula_reason": (
                f"Expected Margin of {margin_pct:.2f}% ({profit_str} net profit) falls within the "
                f"10.0%–14.99% Conditional band ({shortfall:.2f}% below the 15.0% Go hurdle)."
            ),
            "governance_note": (
                "Requires commercial restructuring (scope rationalization, partner share cap at Option A 10%, "
                "or multi-year API commit) and VP Commercial escalation sign-off."
            ),
        }

    floor_gap = round(CONDITIONAL_FLOOR_PCT - margin_pct, 2)
    loss_Descriptor = "net loss" if net_profit < 0 else "net profit"
    return {
        "decision": "No-Go",
        "rule_band_label": "Margin < 10.0% -> NO-GO",
        "formula_text": formula_text,
        "formula_reason": (
            f"Expected Margin of {margin_pct:.2f}% ({profit_str} {loss_Descriptor}) falls below "
            f"the 10.0% minimum commercial floor ({floor_gap:.2f}% below floor)."
        ),
        "governance_note": (
            "Automatic Rules Engine rejection (< 10.0% Margin). Deal cannot proceed without repricing "
            "to >= 15.0% target or removing low-margin/loss-making pass-through scope."
        ),
    }


def get_partner_basis_explanation(basis: PartnerShareBasis, vas_pool_sar: float) -> str:
    if basis == "vas_revenue_pool":
        return (
            f"REVENUE-BASIS (Ring-Fenced VAS Distributable Revenue Pool = {format_sar(vas_pool_sar)}): "
            "Partner percentage (10%, 15%, 20%) applies strictly to the dedicated Value-Added Service (VAS) "
            "distributable revenue tranche, protecting core implementation revenue from direct percentage dilution."
        )
    if basis == "gross_revenue":
        return (
            "REVENUE-BASIS (Full Contract Gross Revenue): Partner percentage (10%, 15%, 20%) applies directly "
            "to Total Selling Price / Gross Revenue (R). Every 1% of gross revenue shared reduces overall deal "
            "net margin percentage point-for-point by 1.0%."
        )
    return (
        "PROFIT-BASIS (Net Profit Sharing): Partner percentage (10%, 15%, 20%) applies strictly to positive "
        "Net Profit max(0, R − C) after direct delivery costs are recovered. If the deal is unprofitable (Net Profit <= 0), "
        "partner profit-share payout is SAR 0."
    )


def build_partner_scenarios(
    selling_price_sar: float,
    estimated_cost_sar: float,
    vas_distributable_pool_sar: float,
    base_risk_level: RiskLevel,
    basis: PartnerShareBasis = "vas_revenue_pool",
) -> List[PartnerScenarioOutput]:
    base_margin_pct = calculate_margin_pct(selling_price_sar, estimated_cost_sar)
    base_net_profit = calculate_net_profit_sar(selling_price_sar, estimated_cost_sar)
    base_decision = classify_margin_threshold(base_margin_pct)

    if basis == "vas_revenue_pool":
        basis_pool = vas_distributable_pool_sar
        basis_label = f"VAS Revenue Pool ({format_sar(vas_distributable_pool_sar)})"
    elif basis == "gross_revenue":
        basis_pool = selling_price_sar
        basis_label = f"Gross Contract Revenue ({format_sar(selling_price_sar)})"
    else:
        basis_pool = max(0.0, base_net_profit)
        basis_label = f"Positive Net Profit ({format_sar(basis_pool)})"

    configs = [
        {
            "id": "A",
            "name": "Option A — Conservative Partner Share (10%)",
            "share_pct": 10.0,
            "risk_transfer_rating": "Low Transfer (Elm Retains Delivery Risk)",
            "resultant_risk_level": base_risk_level,
            "max_cap_pct": 12.0,
            "sla_penalty": "10% pro-rata SLA penalty pass-through; Elm carries primary L2/L3 delivery liability.",
            "gov_trigger": "Standard Practice Lead sign-off; mandatory cap when core deal margin is tight (10%–14.9%).",
            "fit_summary": "Maximizes Elm net retained value (90% of basis pool). Best for narrow sub-contractor scope where Elm owns core IP.",
        },
        {
            "id": "B",
            "name": "Option B — Balanced Co-Delivery Share (15%)",
            "share_pct": 15.0,
            "risk_transfer_rating": "Balanced Co-Delivery Risk Share",
            "resultant_risk_level": "Medium" if base_risk_level == "High" else "Low",
            "max_cap_pct": 16.5,
            "sla_penalty": "Back-to-back 100% SLA penalty indemnification on partner sub-systems & 99.5% uptime guarantee.",
            "gov_trigger": "Recommended Elm Commercial Committee baseline for specialized tech/IoT co-delivery partners.",
            "fit_summary": "Optimal equilibrium: retains 85% of basis pool for Elm while contractually transferring specialist technical & SLA execution risk.",
        },
        {
            "id": "C",
            "name": "Option C — Strategic Risk-Offload Share (20%)",
            "share_pct": 20.0,
            "risk_transfer_rating": "High Risk Offload to Strategic Partner",
            "resultant_risk_level": "Low",
            "max_cap_pct": 20.0,
            "sla_penalty": "Full turnkey partner performance bond (10% bank guarantee) + joint capex co-investment mandate.",
            "gov_trigger": "Requires VP Commercial & CFO exception sign-off; barred if adjusted deal margin drops below 15.0%.",
            "fit_summary": "Highest partner allocation (20% of basis pool, Elm retains 80%). Only justified if partner co-funds capex or assumes heavy field risk.",
        },
    ]

    results: List[PartnerScenarioOutput] = []
    for cfg in configs:
        s = cfg["share_pct"]
        partner_payout = round((basis_pool * s) / 100.0, 2)
        elm_retained_pool = round(basis_pool - partner_payout, 2)
        elm_net_after_partner = round(base_net_profit - partner_payout, 2)

        adj_margin_pct = (
            round((elm_net_after_partner / selling_price_sar) * 100.0, 2)
            if selling_price_sar > 0
            else 0.0
        )
        margin_impact_pct = round(adj_margin_pct - base_margin_pct, 2)
        post_decision = classify_margin_threshold(adj_margin_pct)

        if basis == "net_profit":
            formula_str = f"max(0, {format_sar(base_net_profit)}) × {s:.0f}% = {format_sar(partner_payout)}"
        elif basis == "gross_revenue":
            formula_str = f"{format_sar(selling_price_sar)} (Gross Rev) × {s:.0f}% = {format_sar(partner_payout)}"
        else:
            formula_str = f"{format_sar(vas_distributable_pool_sar)} (VAS Rev Pool) × {s:.0f}% = {format_sar(partner_payout)}"

        dilution_warning: Optional[str] = None
        if base_decision == "Go" and post_decision != "Go":
            dilution_warning = (
                f"Margin Dilution Alert: {s:.0f}% share on {basis_label} reduces deal margin from "
                f"{base_margin_pct:.2f}% (Go) down to {adj_margin_pct:.2f}% ({post_decision})."
            )
        elif base_decision == "Conditional" and post_decision == "No-Go":
            dilution_warning = (
                f"Floor Breach Alert: {s:.0f}% share on {basis_label} pushes deal margin below the 10.0% floor "
                f"to {adj_margin_pct:.2f}% (No-Go)."
            )

        results.append(
            PartnerScenarioOutput(
                id=cfg["id"],  # type: ignore
                name=cfg["name"],
                partner_share_pct=s,
                elm_share_pct=round(100.0 - s, 2),
                basis_mode=basis,
                basis_label=basis_label,
                basis_pool_sar=round(basis_pool, 2),
                basis_formula_text=formula_str,
                partner_amount_sar=partner_payout,
                elm_retained_pool_sar=elm_retained_pool,
                elm_net_profit_after_partner_sar=elm_net_after_partner,
                effective_margin_impact_pct=margin_impact_pct,
                adjusted_deal_margin_pct=adj_margin_pct,
                post_partner_decision=post_decision,
                dilution_warning=dilution_warning,
                risk_transfer_rating=cfg["risk_transfer_rating"],
                resultant_risk_level=cfg["resultant_risk_level"],  # type: ignore
                negotiation_boundaries={
                    "targetFloorSAR": elm_retained_pool,
                    "maxCapPct": cfg["max_cap_pct"],
                    "slaPenaltyPassThrough": cfg["sla_penalty"],
                    "governanceTrigger": cfg["gov_trigger"],
                },
                strategic_fit_summary=cfg["fit_summary"],
            )
        )

    return results


def evaluate_full_deal(
    selling_price_sar: float,
    estimated_cost_sar: float,
    project_duration_months: int,
    risk_level: RiskLevel,
    deal_type: DealType,
    vas_distributable_pool_sar: float = 1_000_000.0,
    partner_share_basis: PartnerShareBasis = "vas_revenue_pool",
    labor_sar: Optional[float] = None,
    infra_sar: Optional[float] = None,
    overhead_sar: Optional[float] = None,
) -> Dict[str, object]:
    """
    Executes the complete deterministic Milestone 3 Financial Rules Engine evaluation
    and returns a JSON-serializable dictionary for the React dashboard and test suite.
    """
    cost_breakdown = compute_cost_breakdown(
        estimated_cost_sar=estimated_cost_sar,
        labor_sar=labor_sar,
        infra_sar=infra_sar,
        overhead_sar=overhead_sar,
    )
    total_cost = cost_breakdown.total_estimated_cost_sar
    net_profit = calculate_net_profit_sar(selling_price_sar, total_cost)
    margin_pct = calculate_margin_pct(selling_price_sar, total_cost)
    cost_ratio_pct = calculate_cost_ratio_pct(selling_price_sar, total_cost)
    roi_pct = calculate_roi_markup_pct(selling_price_sar, total_cost)

    safe_months = max(1, project_duration_months)
    monthly_rev = round(selling_price_sar / safe_months, 2)
    monthly_cost = round(total_cost / safe_months, 2)

    is_multi_year = project_duration_months > 24
    npv_rev = calculate_npv_uniform_cashflow(selling_price_sar, safe_months)
    npv_cost = calculate_npv_uniform_cashflow(total_cost, safe_months)
    npv_profit = round(npv_rev - npv_cost, 2)

    # Break-even / Target Threshold Selling Prices: R_target = C / (1 - target_margin)
    breakeven_10pct_price = round(total_cost / (1.0 - (CONDITIONAL_FLOOR_PCT / 100.0)), 2)
    target_15pct_price = round(total_cost / (1.0 - (GO_MARGIN_THRESHOLD_PCT / 100.0)), 2)

    risk_score = calculate_risk_score_pct(
        risk_level=risk_level,
        duration_months=project_duration_months,
        margin_pct=margin_pct,
        deal_type=deal_type,
    )
    rules_eval = evaluate_rules_decision(
        margin_pct=margin_pct,
        selling_price_sar=selling_price_sar,
        estimated_cost_sar=total_cost,
        risk_level=risk_level,
    )
    scenarios = build_partner_scenarios(
        selling_price_sar=selling_price_sar,
        estimated_cost_sar=total_cost,
        vas_distributable_pool_sar=vas_distributable_pool_sar,
        base_risk_level=risk_level,
        basis=partner_share_basis,
    )

    output = FinancialEvaluationOutput(
        selling_price_sar=round(selling_price_sar, 2),
        estimated_cost_sar=total_cost,
        cost_breakdown=cost_breakdown,
        net_profit_sar=net_profit,
        is_profitable=net_profit > 0,
        expected_margin_pct=margin_pct,
        cost_to_revenue_ratio_pct=cost_ratio_pct,
        return_on_cost_roi_pct=roi_pct,
        monthly_revenue_run_rate_sar=monthly_rev,
        monthly_cost_burn_sar=monthly_cost,
        breakeven_10pct_floor_price_sar=breakeven_10pct_price,
        target_15pct_go_price_sar=target_15pct_price,
        composite_risk_score_pct=risk_score,
        decision=rules_eval["decision"],  # type: ignore
        rule_band_label=rules_eval["rule_band_label"],
        formula_text=rules_eval["formula_text"],
        formula_reason=rules_eval["formula_reason"],
        governance_note=rules_eval["governance_note"],
        partner_share_basis=partner_share_basis,
        partner_share_basis_explanation=get_partner_basis_explanation(
            partner_share_basis, vas_distributable_pool_sar
        ),
        partner_scenarios=scenarios,
        is_multi_year_tenor=is_multi_year,
        annual_discount_rate_pct=ANNUAL_DISCOUNT_RATE_PCT,
        npv_revenue_sar=npv_rev,
        npv_cost_sar=npv_cost,
        npv_net_profit_sar=npv_profit,
        engine_version=ENGINE_VERSION,
    )
    return asdict(output)
