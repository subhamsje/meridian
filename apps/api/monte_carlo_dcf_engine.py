"""
Monte Carlo Probabilistic DCF Simulation (10,000 iterations)
(apps/api/monte_carlo_dcf_engine.py)

Runs vectorized stochastic discounted cash flow simulation across 10,000 paths:
- Stochastic Revenue Growth (Gaussian centered on base with historical vol)
- Stochastic Operating Margin expansion/compression (±350 bps)
- Random interest rate spreads (WACC 8.0% - 11.5%)
- Terminal multiple distribution (18x - 38x exit multiple)
- Computes Value at Risk percentiles (P10 Downside floor, P50 Median Fair Value, P90 Bull)
- Calculates empirical Probability of Capital Loss P(Market Price > Intrinsic Value)
"""

import time
import numpy as np
from typing import Dict, Any, Optional, List


class MonteCarloDCFEngine:
    """
    Vectorized 10,000-iteration stochastic valuation engine.
    Runs in <300ms using NumPy array broadcasting.
    """

    @classmethod
    def run_simulation(
        cls,
        base_revenue: float = 60922.0,      # In $M
        current_market_price: float = 135.0, # Share price in $
        shares_outstanding: float = 2460.0, # In Millions
        base_growth_rate: float = 0.22,     # 22% base growth
        growth_std_dev: float = 0.06,       # 6% vol
        base_operating_margin: float = 0.54,# 54% op margin
        margin_std_dev: float = 0.035,      # ±350 bps margin vol
        tax_rate: float = 0.16,             # 16% effective tax
        capex_pct_revenue: float = 0.07,    # 7% capex
        projection_years: int = 5,
        iterations: int = 10000,
        random_seed: Optional[int] = 42
    ) -> Dict[str, Any]:
        """
        Executes 10,000 independent stochastic DCF valuations.
        """
        start_time = time.perf_counter()

        if random_seed is not None:
            np.random.seed(random_seed)

        N = iterations
        T = projection_years

        # 1. Stochastic Parameter Generation (N samples)
        # Revenue Growth Rates across T years: shape (N, T)
        # Bounded reasonably between -10% and +80%
        annual_growth = np.random.normal(loc=base_growth_rate, scale=growth_std_dev, size=(N, T))
        annual_growth = np.clip(annual_growth, -0.10, 0.85)

        # Operating Margins across T years: shape (N, T)
        annual_margins = np.random.normal(loc=base_operating_margin, scale=margin_std_dev, size=(N, T))
        annual_margins = np.clip(annual_margins, 0.20, 0.72)

        # Discount Rates (WACC): Uniform distribution between 8.0% and 11.5%
        wacc = np.random.uniform(0.080, 0.115, size=N)

        # Terminal Multiples: Triangular or Beta distribution centered at 26x, min 16x, max 40x
        terminal_multiples = np.random.triangular(left=16.0, mode=26.0, right=40.0, size=N)

        # 2. Vectorized Revenue & Free Cash Flow Trajectories
        # Compute cumulative revenues
        revenues = np.zeros((N, T))
        current_rev = np.full(N, base_revenue)

        for t in range(T):
            current_rev = current_rev * (1.0 + annual_growth[:, t])
            revenues[:, t] = current_rev

        # Operating Income = Revenue * Margin
        operating_incomes = revenues * annual_margins
        # NOPAT = Operating Income * (1 - Tax Rate)
        nopat = operating_incomes * (1.0 - tax_rate)
        # Free Cash Flow to Firm (FCFF) ≈ NOPAT - (Capex - D&A)
        # Assuming D&A offsets a portion of capex, net reinvestment is ~5% of revenue
        fcf = nopat - (revenues * (capex_pct_revenue * 0.70))

        # 3. Present Value of Discrete Cash Flows
        discount_factors = np.zeros((N, T))
        for t in range(T):
            discount_factors[:, t] = (1.0 + wacc) ** (-(t + 1))

        pv_fcf = np.sum(fcf * discount_factors, axis=1) # Shape: (N,)

        # 4. Terminal Value
        terminal_year_nopat = nopat[:, -1]
        terminal_value = terminal_year_nopat * terminal_multiples
        pv_terminal_value = terminal_value * ((1.0 + wacc) ** (-T))

        # 5. Enterprise Value & Per Share Equity Value
        enterprise_value = pv_fcf + pv_terminal_value
        # Assuming minimal net debt for high-cash fabless leader
        equity_value_per_share = enterprise_value / shares_outstanding

        # 6. Statistical Distributions & Percentiles
        p10 = float(np.percentile(equity_value_per_share, 10))
        p25 = float(np.percentile(equity_value_per_share, 25))
        p50 = float(np.percentile(equity_value_per_share, 50))
        p75 = float(np.percentile(equity_value_per_share, 75))
        p90 = float(np.percentile(equity_value_per_share, 90))
        mean_val = float(np.mean(equity_value_per_share))
        std_val = float(np.std(equity_value_per_share))

        # Probability of capital loss: percentage of iterations where intrinsic value < current market price
        capital_loss_prob = float(np.mean(equity_value_per_share < current_market_price) * 100.0)

        # Margin of safety at current market price
        margin_of_safety_pct = round(((p50 - current_market_price) / p50) * 100.0, 2)

        # Histogram density (15 bins for frontend charts)
        hist_counts, bin_edges = np.histogram(equity_value_per_share, bins=15)
        distribution_bins = []
        for i in range(len(hist_counts)):
            distribution_bins.append({
                "range_min": round(float(bin_edges[i]), 1),
                "range_max": round(float(bin_edges[i+1]), 1),
                "count": int(hist_counts[i]),
                "density_pct": round(float(hist_counts[i] / N) * 100.0, 2)
            })

        duration_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

        return {
            "iterations_executed": N,
            "computation_time_ms": duration_ms,
            "current_market_price": current_market_price,
            "percentiles": {
                "p10_downside_floor": round(p10, 2),
                "p25": round(p25, 2),
                "p50_median_fair_value": round(p50, 2),
                "p75": round(p75, 2),
                "p90_bull_target": round(p90, 2),
                "mean": round(mean_val, 2),
                "std_deviation": round(std_val, 2)
            },
            "probability_of_capital_loss_pct": round(capital_loss_prob, 1),
            "margin_of_safety_pct": margin_of_safety_pct,
            "regime_verdict": (
                "Deep Value Margin of Safety" if margin_of_safety_pct > 25.0 else (
                    "Fairly Valued Growth" if margin_of_safety_pct >= -10.0 else "Vulnerable to Multiple Contraction"
                )
            ),
            "distribution_bins": distribution_bins
        }
