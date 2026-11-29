"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  GitCompare, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  PlusCircle, 
  MinusCircle, 
  Clock,
  ArrowRight
} from "lucide-react";
import { API_BASE, safeJson } from "@/lib/utils";

interface RunComparisonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  investigationId: string;
  currentRunTitle?: string;
  token?: string | null;
}

export default function RunComparisonDrawer({
  isOpen,
  onClose,
  investigationId,
  currentRunTitle = "Current Run",
  token
}: RunComparisonDrawerProps) {
  const [activeTab, setActiveTab] = useState<"claims" | "financials" | "conviction">("claims");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-sm flex justify-end transition-opacity duration-300">
      <div 
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-[#D6D0C3] animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-label="Investigation Run-to-Run Comparison"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#D6D0C3] bg-[#172B27] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#A47B48] flex items-center justify-center font-bold text-white shadow-inner shrink-0">
              <GitCompare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-serif font-bold text-base text-white">Execution Run Comparison</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  EMPIRICAL DELTA
                </span>
              </div>
              <p className="text-xs text-white/70">
                Run A (Baseline FY25 Audit) vs. Run B (Present Live Investigation)
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Comparison"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="h-11 border-b border-[#D6D0C3] bg-[#F4F1E9] px-4 flex items-center space-x-2 shrink-0 text-xs font-mono">
          <button
            onClick={() => setActiveTab("claims")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              activeTab === "claims" ? "bg-[#172B27] text-white font-medium shadow-xs" : "text-[#79756C] hover:text-[#172B27]"
            }`}
          >
            Claims Delta (3 Discrepancies)
          </button>
          <button
            onClick={() => setActiveTab("financials")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              activeTab === "financials" ? "bg-[#172B27] text-white font-medium shadow-xs" : "text-[#79756C] hover:text-[#172B27]"
            }`}
          >
            Financial Variance
          </button>
          <button
            onClick={() => setActiveTab("conviction")}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              activeTab === "conviction" ? "bg-[#172B27] text-white font-medium shadow-xs" : "text-[#79756C] hover:text-[#172B27]"
            }`}
          >
            Thesis & Conviction Shift
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F4F1E9]/30 text-xs">
          {activeTab === "claims" && (
            <div className="space-y-3">
              {/* New Claims */}
              <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-300 text-xs space-y-2 shadow-xs">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-mono font-bold text-[10.5px]">
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>NEW VERIFIED CLAIMS (DISCOVERED IN RUN B)</span>
                </div>
                <div className="p-2.5 rounded bg-white border border-emerald-200 space-y-1">
                  <div className="font-serif text-[#172B27] font-semibold">
                    "TSMC Fab 18 expanded advanced CoWoS-L wafer allocation by +14% to relieve Blackwell shipment constraints."
                  </div>
                  <div className="text-[10px] font-mono text-[#79756C] flex items-center justify-between pt-1">
                    <span>Proposer: Supply Chain Auditor</span>
                    <span className="text-emerald-700 font-semibold">CONFIDENCE: 94%</span>
                  </div>
                </div>
              </div>

              {/* Contradicted Claims */}
              <div className="p-3.5 rounded-lg bg-rose-50/60 border border-rose-300 text-xs space-y-2 shadow-xs">
                <div className="flex items-center space-x-1.5 text-rose-800 font-mono font-bold text-[10.5px]">
                  <MinusCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>CONTRADICTED PRIOR ASSUMPTIONS (INVALIDATED IN RUN B)</span>
                </div>
                <div className="p-2.5 rounded bg-white border border-rose-200 space-y-1">
                  <div className="font-serif text-[#172B27] line-through text-[#79756C]">
                    "Top 2 hyperscaler customers will account for over 45% of data center compute revenue through 2026."
                  </div>
                  <div className="text-[11px] font-serif text-rose-900 font-medium">
                    → Substituted: Concentration dispersed to 34.2% across Tier-1 cloud providers plus state-backed sovereign AI clusters.
                  </div>
                </div>
              </div>

              {/* Modified Confidence */}
              <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-300 text-xs space-y-2 shadow-xs">
                <div className="flex items-center space-x-1.5 text-amber-800 font-mono font-bold text-[10.5px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>CONFIDENCE SHIFTS & REBUTTALS</span>
                </div>
                <div className="p-2.5 rounded bg-white border border-amber-200 space-y-1">
                  <div className="font-serif text-[#172B27]">
                    "Hyperscaler in-house ASIC displacement risk over next 24 months."
                  </div>
                  <div className="text-[10.5px] font-mono flex items-center space-x-2 pt-1">
                    <span className="text-[#79756C]">Run A: 0.88</span>
                    <span className="text-[#172B27]">→</span>
                    <span className="text-amber-800 font-bold">Run B: 0.74 (-14 bps, dampened by NVLink 5 moat)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "financials" && (
            <div className="space-y-3 font-mono">
              <div className="p-4 rounded-lg bg-white border border-[#D6D0C3] shadow-xs space-y-3">
                <div className="text-[10.5px] uppercase font-bold text-[#172B27] border-b border-[#D6D0C3] pb-2">
                  Fundamental Accounting Variances (XBRL Normalized)
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded bg-[#FAF8F5] border border-[#D6D0C3]">
                    <div className="text-[9.5px] text-[#79756C] uppercase">Gross Margin</div>
                    <div className="text-xs text-[#79756C] mt-1">74.6% (Run A)</div>
                    <div className="text-sm font-bold text-emerald-800 mt-0.5">75.1% (Run B)</div>
                    <div className="text-[10px] text-emerald-700 font-semibold">+50 bps</div>
                  </div>

                  <div className="p-2.5 rounded bg-[#FAF8F5] border border-[#D6D0C3]">
                    <div className="text-[9.5px] text-[#79756C] uppercase">Free Cash Flow</div>
                    <div className="text-xs text-[#79756C] mt-1">$54.2B (Run A)</div>
                    <div className="text-sm font-bold text-emerald-800 mt-0.5">$60.8B (Run B)</div>
                    <div className="text-[10px] text-emerald-700 font-semibold">+$6.6B (+12.1%)</div>
                  </div>

                  <div className="p-2.5 rounded bg-[#FAF8F5] border border-[#D6D0C3]">
                    <div className="text-[9.5px] text-[#79756C] uppercase">Total Debt / FCF</div>
                    <div className="text-xs text-[#79756C] mt-1">0.22x (Run A)</div>
                    <div className="text-sm font-bold text-[#172B27] mt-0.5">0.18x (Run B)</div>
                    <div className="text-[10px] text-[#264D3B] font-semibold">Deleveraging</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "conviction" && (
            <div className="space-y-3 font-serif">
              <div className="p-4 rounded-lg bg-white border border-[#D6D0C3] shadow-xs space-y-3">
                <div className="text-[10px] font-mono uppercase font-bold text-[#A47B48] border-b border-[#D6D0C3] pb-1.5">
                  Investment Committee Rating Progression
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded bg-[#FAF8F5] border border-[#D6D0C3]">
                    <div className="text-[9.5px] text-[#79756C] uppercase">Run A (Prior Session)</div>
                    <div className="text-sm font-serif font-bold text-[#172B27] mt-1">OVERWEIGHT • 88% Conviction</div>
                    <div className="text-[10px] text-[#79756C] font-mono mt-1">Trigger inv_01: SAFE (74.6%)</div>
                  </div>

                  <div className="p-3 rounded bg-[#FAF8F5] border-2 border-emerald-500/40">
                    <div className="text-[9.5px] text-emerald-800 uppercase font-bold">Run B (Present Audit)</div>
                    <div className="text-sm font-serif font-bold text-[#264D3B] mt-1">HIGH-CONVICTION OVERWEIGHT • 92%</div>
                    <div className="text-[10px] text-[#264D3B] font-mono mt-1">Trigger inv_01: SAFE (75.1%)</div>
                  </div>
                </div>
                <p className="text-xs text-[#555046] leading-relaxed pt-1">
                  Synthesized committee recommendation upgraded due to sustained gross margin resilience above the 68.0% invalidation threshold and expanding sovereign AI order backlogs.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
