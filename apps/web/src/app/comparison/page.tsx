"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, TrendingUp, ShieldAlert, Award, Layers, CheckCircle2, ChevronRight, Download } from "lucide-react";

export default function ComparisonStudioPage() {
  const [tickers, setTickers] = useState<string>("NVDA, AMD, INTC");
  const [loading, setLoading] = useState<boolean>(false);
  const [comparisonData, setComparisonData] = useState<any>(null);

  const handleRunComparison = () => {
    setLoading(true);
    setTimeout(() => {
      setComparisonData({
        comparison_id: "cmp_inst_84920",
        compared_companies_count: 3,
        benchmarks: {
          margin_leader: "NVIDIA Corporation",
          highest_conviction: "NVIDIA Corporation",
          average_gross_margin: 0.62,
          average_ev_sales: 18.4
        },
        companies: [
          {
            company_name: "NVIDIA Corporation",
            ticker: "NVDA",
            sector: "Accelerated Computing & AI",
            financial_performance: {
              revenue_growth_cagr: 0.65,
              gross_margin: 0.75,
              operating_margin: 0.54,
              fcf_margin: 0.48,
              cash_conversion_days: 38
            },
            valuation_benchmarks: {
              ev_sales: 28.5,
              ev_ebitda: 34.0,
              pe_multiple: 42.0
            },
            competitive_moat: {
              moat_score: 0.95,
              switching_costs: "Critical (CUDA + Megatron-LM Runtime Lock-in)",
              supplier_concentration: "Sole-Source TSMC CoWoS Dependency"
            },
            investment_thesis: {
              title: "Generative AI Accelerated Computing Infrastructure Standard",
              conviction: "high_conviction",
              invalidation_score: 0.12,
              key_triggers: ["Gross margin drops below 68%", "Custom hyperscaler ASIC share > 30%"]
            }
          },
          {
            company_name: "Advanced Micro Devices",
            ticker: "AMD",
            sector: "Semiconductors & X86/GPU",
            financial_performance: {
              revenue_growth_cagr: 0.24,
              gross_margin: 0.52,
              operating_margin: 0.22,
              fcf_margin: 0.18,
              cash_conversion_days: 58
            },
            valuation_benchmarks: {
              ev_sales: 9.8,
              ev_ebitda: 22.4,
              pe_multiple: 31.5
            },
            competitive_moat: {
              moat_score: 0.78,
              switching_costs: "Moderate (ROCm open ecosystem maturing)",
              supplier_concentration: "TSMC Foundry Reliance"
            },
            investment_thesis: {
              title: "Primary Secondary Sourcing Alternative for Hyperscalers",
              conviction: "neutral",
              invalidation_score: 0.35,
              key_triggers: ["MI300 GPU revenue misses $4.5B run rate", "Gross margin drops below 50%"]
            }
          },
          {
            company_name: "Intel Corporation",
            ticker: "INTC",
            sector: "Semiconductor Manufacturing & Foundry",
            financial_performance: {
              revenue_growth_cagr: -0.04,
              gross_margin: 0.41,
              operating_margin: 0.05,
              fcf_margin: -0.12,
              cash_conversion_days: 82
            },
            valuation_benchmarks: {
              ev_sales: 2.2,
              ev_ebitda: 14.5,
              pe_multiple: 24.0
            },
            competitive_moat: {
              moat_score: 0.62,
              switching_costs: "Low to Moderate (X86 server erosion from ARM)",
              supplier_concentration: "Internal IFS Foundry Transition"
            },
            investment_thesis: {
              title: "IFS 18A Sovereign Foundry Turnaround Mandate",
              conviction: "weakened",
              invalidation_score: 0.68,
              key_triggers: ["18A external customer commitment cancellation", "Negative FCF extends past FY2026"]
            }
          }
        ]
      });
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/app" className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition">
            <ArrowLeft className="w-4 h-4" />
            <span>Workspace</span>
          </Link>
          <span className="text-zinc-600">/</span>
          <h1 className="text-sm font-semibold text-white tracking-tight">Multi-Company Comparison Studio</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-emerald-400 bg-emerald-950/70 border border-emerald-800/60 px-2.5 py-0.5 rounded-full font-medium">
            Active Multi-Entity Grid
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* Input Bar */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-auto flex-1">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
              Compared Entity Tickers or Identifiers (2 to 5 entities)
            </label>
            <input
              type="text"
              value={tickers}
              onChange={(e) => setTickers(e.target.value)}
              placeholder="e.g. NVDA, AMD, INTC"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
          <button
            onClick={handleRunComparison}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition self-end"
          >
            {loading ? "Synthesizing Matrices..." : "Run Side-by-Side Audit"}
          </button>
        </div>

        {/* Benchmarks Summary Bar */}
        {comparisonData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">Gross Margin Leader</span>
              <span className="text-sm font-semibold text-emerald-400">{comparisonData.benchmarks.margin_leader}</span>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">Highest Conviction Thesis</span>
              <span className="text-sm font-semibold text-indigo-400">{comparisonData.benchmarks.highest_conviction}</span>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">Peer Group Avg Margin</span>
              <span className="text-sm font-semibold text-white">{(comparisonData.benchmarks.average_gross_margin * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
              <span className="text-xs text-zinc-400 block mb-1">Peer Group Avg EV/Sales</span>
              <span className="text-sm font-semibold text-white">{comparisonData.benchmarks.average_ev_sales}x</span>
            </div>
          </div>
        )}

        {/* Side-by-Side Comparison Cards */}
        {comparisonData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {comparisonData.companies.map((comp: any) => (
              <div key={comp.ticker} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-5 shadow-xl">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-white">{comp.company_name}</h2>
                    <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 font-mono text-xs rounded">
                      {comp.ticker}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">{comp.sector}</p>
                </div>

                {/* Financial Health */}
                <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Financial Performance
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-zinc-500 block">Gross Margin</span>
                      <span className="font-semibold text-zinc-100">{(comp.financial_performance.gross_margin * 100).toFixed(1)}%</span>
                    </div>
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-zinc-500 block">Operating Margin</span>
                      <span className="font-semibold text-zinc-100">{(comp.financial_performance.operating_margin * 100).toFixed(1)}%</span>
                    </div>
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-zinc-500 block">FCF Margin</span>
                      <span className="font-semibold text-zinc-100">{(comp.financial_performance.fcf_margin * 100).toFixed(1)}%</span>
                    </div>
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-zinc-500 block">Cash Conv. Days</span>
                      <span className="font-semibold text-zinc-100">{comp.financial_performance.cash_conversion_days}d</span>
                    </div>
                  </div>
                </div>

                {/* Valuation */}
                <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Valuation Multiples
                  </div>
                  <div className="flex items-center justify-between text-xs bg-zinc-900/60 p-2.5 rounded">
                    <div><span className="text-zinc-500">EV/Sales:</span> <span className="font-semibold text-white">{comp.valuation_benchmarks.ev_sales}x</span></div>
                    <div><span className="text-zinc-500">EV/EBITDA:</span> <span className="font-semibold text-white">{comp.valuation_benchmarks.ev_ebitda}x</span></div>
                    <div><span className="text-zinc-500">P/E:</span> <span className="font-semibold text-white">{comp.valuation_benchmarks.pe_multiple}x</span></div>
                  </div>
                </div>

                {/* Thesis & Triggers */}
                <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold flex items-center justify-between">
                    <span>Investment Thesis</span>
                    <span className={`text-[10px] px-2 py-0.2 rounded font-medium uppercase ${
                      comp.investment_thesis.conviction === "high_conviction"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800/50"
                        : "bg-amber-950 text-amber-400 border border-amber-800/50"
                    }`}>
                      {comp.investment_thesis.conviction}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                    {comp.investment_thesis.title}
                  </p>
                  <div className="text-[11px] text-zinc-400 space-y-1">
                    <span className="text-zinc-500 block">Key Invalidation Triggers:</span>
                    {comp.investment_thesis.key_triggers.map((t: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-1 text-zinc-400">
                        <span className="text-rose-400">•</span>
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
