"use client";

import React, { useState } from "react";
import { 
  X, 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  Scale, 
  Building2, 
  Check, 
  Layers, 
  AlertTriangle,
  ArrowUpRight
} from "lucide-react";

interface PeerCompany {
  ticker: string;
  name: string;
  sector: string;
  marketCap: string;
  revGrowthYoY: string;
  grossMargin: string;
  fcfMargin: string;
  evToSales: string;
  peRatio: string;
  dcfFairValue: string;
  moatScore: number;
  radarScores: {
    switchingCosts: number;
    patentMoat: number;
    pricingPower: number;
    customerConcentration: number;
    supplyResilience: number;
  };
  anomalies: string[];
}

const COMPARISON_PEERS: Record<string, PeerCompany> = {
  NVDA: {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors & AI Compute",
    marketCap: "$3.42T",
    revGrowthYoY: "+114%",
    grossMargin: "75.1%",
    fcfMargin: "52.8%",
    evToSales: "26.4x",
    peRatio: "44.2x",
    dcfFairValue: "$148.00 (Base)",
    moatScore: 94,
    radarScores: {
      switchingCosts: 96,
      patentMoat: 92,
      pricingPower: 95,
      customerConcentration: 68,
      supplyResilience: 78
    },
    anomalies: ["TSMC CoWoS-L packaging concentration (Single-source dependency)"]
  },
  AMD: {
    ticker: "AMD",
    name: "Advanced Micro Devices",
    sector: "Accelerated & Client Compute",
    marketCap: "$224B",
    revGrowthYoY: "+18%",
    grossMargin: "51.4%",
    fcfMargin: "16.2%",
    evToSales: "8.2x",
    peRatio: "32.1x",
    dcfFairValue: "$152.00",
    moatScore: 78,
    radarScores: {
      switchingCosts: 74,
      patentMoat: 82,
      pricingPower: 72,
      customerConcentration: 84,
      supplyResilience: 76
    },
    anomalies: ["ROCm open-source software parity lag vs CUDA ecosystem"]
  },
  AVGO: {
    ticker: "AVGO",
    name: "Broadcom Inc.",
    sector: "Custom Silicon & Infrastructure Software",
    marketCap: "$810B",
    revGrowthYoY: "+42%",
    grossMargin: "62.8%",
    fcfMargin: "44.6%",
    evToSales: "14.8x",
    peRatio: "28.5x",
    dcfFairValue: "$184.00",
    moatScore: 89,
    radarScores: {
      switchingCosts: 91,
      patentMoat: 94,
      pricingPower: 88,
      customerConcentration: 75,
      supplyResilience: 84
    },
    anomalies: ["Hyperscaler customer concentration for custom TPU/ASIC co-design"]
  }
};

interface MultiCompanyComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  baseTicker?: string;
}

export default function MultiCompanyComparisonModal({
  isOpen,
  onClose,
  baseTicker = "NVDA"
}: MultiCompanyComparisonModalProps) {
  const [selectedTickers, setSelectedTickers] = useState<string[]>(["NVDA", "AMD", "AVGO"]);
  const [activeTab, setActiveTab] = useState<"financials" | "valuation" | "radar" | "forensic">("financials");

  if (!isOpen) return null;

  const toggleTicker = (t: string) => {
    if (selectedTickers.includes(t)) {
      if (selectedTickers.length > 2) {
        setSelectedTickers(prev => prev.filter(item => item !== t));
      }
    } else {
      if (selectedTickers.length < 3) {
        setSelectedTickers(prev => [...prev, t]);
      }
    }
  };

  const peers = selectedTickers.map(t => COMPARISON_PEERS[t]).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 transition-opacity">
      <div 
        className="w-full max-w-5xl bg-white rounded-xl shadow-2xl flex flex-col max-h-[92vh] border border-[#D6D0C3] overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-label="Multi-Company Comparative Studio"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#D6D0C3] bg-[#172B27] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#A47B48] flex items-center justify-center text-white font-bold shadow-inner">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-serif font-bold text-base text-white">Comparative Intelligence Studio</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  PEER BENCHMARK
                </span>
              </div>
              <p className="text-xs text-white/70">
                Cross-company financial durability, valuation multiples, and forensic risk matrices
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Company Selector Pill Bar */}
        <div className="p-3 bg-[#FAF8F5] border-b border-[#D6D0C3] flex items-center justify-between flex-wrap gap-2 text-xs font-mono shrink-0">
          <div className="flex items-center space-x-2">
            <span className="text-[#79756C] uppercase font-semibold text-[10px]">Active Comparison Basket:</span>
            {["NVDA", "AMD", "AVGO"].map(t => {
              const isSelected = selectedTickers.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggleTicker(t)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-[#172B27] text-white border-[#172B27] shadow-xs"
                      : "bg-white text-[#79756C] border-[#D6D0C3] hover:border-[#172B27]"
                  }`}
                >
                  <span>{t}</span>
                  {isSelected && <Check className="w-3 h-3 text-[#A47B48]" />}
                </button>
              );
            })}
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center space-x-1 bg-white p-0.5 rounded border border-[#D6D0C3] text-[11px]">
            <button
              onClick={() => setActiveTab("financials")}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeTab === "financials" ? "bg-[#172B27] text-white font-medium" : "text-[#79756C]"
              }`}
            >
              Growth & Margins
            </button>
            <button
              onClick={() => setActiveTab("valuation")}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeTab === "valuation" ? "bg-[#172B27] text-white font-medium" : "text-[#79756C]"
              }`}
            >
              Multiples & DCF
            </button>
            <button
              onClick={() => setActiveTab("radar")}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeTab === "radar" ? "bg-[#172B27] text-white font-medium" : "text-[#79756C]"
              }`}
            >
              Moat Radar (5-Axis)
            </button>
            <button
              onClick={() => setActiveTab("forensic")}
              className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                activeTab === "forensic" ? "bg-[#172B27] text-white font-medium" : "text-[#79756C]"
              }`}
            >
              Forensic Anomalies
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 text-xs text-[#303633]">
          {activeTab === "financials" && (
            <div className="space-y-4">
              <div className="border border-[#D6D0C3] rounded-lg overflow-hidden shadow-xs">
                <table className="w-full text-xs font-mono text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#D6D0C3] text-[#79756C] uppercase text-[10px]">
                      <th className="py-2.5 px-4 font-semibold text-[#172B27]">Metric / Ratio</th>
                      {peers.map(p => (
                        <th key={p.ticker} className="py-2.5 px-4 font-bold text-[#172B27] text-right">
                          {p.name} ({p.ticker})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6D0C3]/60">
                    <tr>
                      <td className="py-2.5 px-4 font-serif font-medium">Market Capitalization</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right font-semibold">{p.marketCap}</td>)}
                    </tr>
                    <tr className="bg-[#FAF8F5]/40">
                      <td className="py-2.5 px-4 font-serif font-medium">YoY Revenue Growth Rate</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right text-emerald-800 font-bold">{p.revGrowthYoY}</td>)}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-serif font-medium">Gross Margin %</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right font-bold text-[#172B27]">{p.grossMargin}</td>)}
                    </tr>
                    <tr className="bg-[#FAF8F5]/40">
                      <td className="py-2.5 px-4 font-serif font-medium">Free Cash Flow Margin %</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right font-semibold text-[#264D3B]">{p.fcfMargin}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "valuation" && (
            <div className="space-y-4 font-mono">
              <div className="border border-[#D6D0C3] rounded-lg overflow-hidden shadow-xs">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#D6D0C3] text-[#79756C] uppercase text-[10px]">
                      <th className="py-2.5 px-4 font-semibold text-[#172B27]">Valuation Multiple</th>
                      {peers.map(p => (
                        <th key={p.ticker} className="py-2.5 px-4 font-bold text-[#172B27] text-right">
                          {p.ticker}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6D0C3]/60">
                    <tr>
                      <td className="py-2.5 px-4 font-serif font-medium">EV / Trailing Sales</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right">{p.evToSales}</td>)}
                    </tr>
                    <tr className="bg-[#FAF8F5]/40">
                      <td className="py-2.5 px-4 font-serif font-medium">P / E Ratio (GAAP)</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right">{p.peRatio}</td>)}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-serif font-medium">DCF Implied Fair Value</td>
                      {peers.map(p => <td key={p.ticker} className="py-2.5 px-4 text-right font-bold text-[#A47B48]">{p.dcfFairValue}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "radar" && (
            <div className="space-y-3 font-mono">
              <div className="text-[10.5px] uppercase font-bold text-[#172B27] mb-2">
                5-Axis Competitive Moat & Resilience Scores (Scale: 0-100)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {peers.map(p => (
                  <div key={p.ticker} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#D6D0C3] space-y-2">
                    <div className="flex items-center justify-between border-b border-[#D6D0C3] pb-1.5">
                      <span className="font-bold text-[#172B27]">{p.name}</span>
                      <span className="text-[10px] font-bold text-[#A47B48]">{p.moatScore}/100</span>
                    </div>
                    <div className="space-y-1.5 text-[10.5px]">
                      <div className="flex justify-between"><span>Switching Costs:</span><span className="font-bold">{p.radarScores.switchingCosts}</span></div>
                      <div className="flex justify-between"><span>Patent Moat:</span><span className="font-bold">{p.radarScores.patentMoat}</span></div>
                      <div className="flex justify-between"><span>Pricing Power:</span><span className="font-bold">{p.radarScores.pricingPower}</span></div>
                      <div className="flex justify-between"><span>Customer Diversity:</span><span className="font-bold">{p.radarScores.customerConcentration}</span></div>
                      <div className="flex justify-between"><span>Supply Chain Resilience:</span><span className="font-bold">{p.radarScores.supplyResilience}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "forensic" && (
            <div className="space-y-3">
              <div className="text-[10.5px] font-mono uppercase font-bold text-[#94671A] mb-2 flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Forensic Anomaly Scorecard & Single-Source Risks</span>
              </div>
              <div className="space-y-2">
                {peers.map(p => (
                  <div key={p.ticker} className="p-3 rounded-lg bg-white border border-[#D6D0C3] space-y-1">
                    <div className="font-serif font-bold text-[#172B27] text-xs">{p.name} ({p.ticker})</div>
                    <ul className="list-disc list-inside text-[11px] text-[#555046] font-serif">
                      {p.anomalies.map((a, aIdx) => <li key={aIdx}>{a}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
