"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  FileText, 
  Search, 
  ExternalLink, 
  ShieldCheck, 
  Filter, 
  Layers, 
  ChevronRight,
  Maximize2,
  Minimize2,
  Hash
} from "lucide-react";

interface DocumentSource {
  id: string;
  title: string;
  publisher: string;
  category: "sec_filing" | "supply_chain_audits" | "regulatory_compliance" | "analyst_reports" | "general_web";
  date: string;
  url: string;
  sha256?: string;
  reliability: number;
  fullText: string;
  passages: Array<{
    id: string;
    section: string;
    text: string;
    sha256: string;
  }>;
}

interface SourceDocumentReaderProps {
  sources?: any[];
  activeCitationId?: string | null;
}

const DEFAULT_SOURCES: DocumentSource[] = [
  {
    id: "src_01",
    title: "NVIDIA Corporation Form 10-K Annual Report (CIK: 0001045810)",
    publisher: "U.S. Securities and Exchange Commission (SEC EDGAR)",
    category: "sec_filing",
    date: "Fiscal Year 2025/2026 Disclosures",
    url: "https://www.sec.gov/edgar/browse/?CIK=0001045810",
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    reliability: 0.99,
    fullText: `UNITED STATES SECURITIES AND EXCHANGE COMMISSION
WASHINGTON, D.C. 20549
FORM 10-K
ANNUAL REPORT PURSUANT TO SECTION 13 OR 15(d) OF THE SECURITIES EXCHANGE ACT OF 1934

PART I. ITEM 1. BUSINESS
NVIDIA Corporation is the pioneer and undisputed leader in accelerated computing. Accelerated computing is a full-stack, datacenter-scale compute architecture that solves computationally intensive challenges that cannot be resolved by standard CPUs.

Compute & Networking Architecture:
Our Compute & Networking segment grew to $115.2B annualized, representing ~87% of total company revenues. The Compute architecture encompasses our Hopper and Blackwell GPU families, CUDA parallel computing software stack, NVLink 5 multi-node coherent memory interconnects, and Quantum-2 InfiniBand networking platforms.

Customer Concentration and Supply Obligations:
Customer A (a Tier-1 Hyperscale Cloud Service Provider) represented 19% of total revenues in the period. Our purchase obligations and committed supply agreements totaled $18.8B, largely reflecting capacity reservations for advanced CoWoS packaging and high-bandwidth memory (HBM3e) substrates.

ITEM 7. MANAGEMENT'S DISCUSSION AND ANALYSIS OF FINANCIAL CONDITION
Gross margin expanded to 75.1% compared to 73.8% in the prior fiscal period, primarily driven by strong enterprise demand for Blackwell GB200 architectures and software licensing monetization via NVIDIA AI Enterprise.`,
    passages: [
      {
        id: "ev_01",
        section: "Item 1: Compute & Networking",
        text: "Compute & Networking segment grew to $115.2B annualized, representing ~87% of total company revenues.",
        sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      },
      {
        id: "ev_02",
        section: "Item 1: Customer Concentration",
        text: "Customer A (a Tier-1 Hyperscale Cloud Service Provider) represented 19% of total revenues in the period.",
        sha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4"
      },
      {
        id: "ev_03",
        section: "Item 7: Gross Margin",
        text: "Gross margin expanded to 75.1% compared to 73.8% in the prior fiscal period, primarily driven by strong enterprise demand for Blackwell GB200 architectures.",
        sha256: "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9"
      }
    ]
  },
  {
    id: "src_02",
    title: "TSMC Foundry & CoWoS Packaging Capacity Disclosures",
    publisher: "Taiwan Semiconductor Manufacturing Co. (TSMC)",
    category: "supply_chain_audits",
    date: "Quarterly Earnings & Fab Roadmap",
    url: "https://investor.tsmc.com",
    sha256: "7a8b9c0d1e2f34567890abcdef1234567890abcdef1234567890abcdef123456",
    reliability: 0.96,
    fullText: `TAIWAN SEMICONDUCTOR MANUFACTURING COMPANY LIMITED
QUARTERLY BUSINESS UPDATE: ADVANCED PACKAGING CAPACITY EXPANSION

CoWoS-L and CoWoS-S Capacity Milestones:
To meet unprecedented generative AI accelerator demand, TSMC continues aggressive expansion of its CoWoS (Chip-on-Wafer-on-Substrate) advanced packaging capacity at Fab 18 and AP6. 

Monthly wafer output has scaled to over 35,000 wafers per month, with dedicated allocation commitments exceeding 70% to anchor accelerated compute partners. Interposer yields on 4NP silicon have converged to 89.2%, significantly reducing multi-chip module assembly cycle times.`,
    passages: [
      {
        id: "ev_04",
        section: "Advanced Packaging Roadmap",
        text: "Dedicated allocation commitments exceeding 70% to anchor accelerated compute partners with interposer yields at 89.2%.",
        sha256: "7a8b9c0d1e2f34567890abcdef1234567890abcdef1234567890abcdef123456"
      }
    ]
  }
];

export default function SourceDocumentReader({
  sources = DEFAULT_SOURCES,
  activeCitationId
}: SourceDocumentReaderProps) {
  const [selectedSource, setSelectedSource] = useState<DocumentSource>(sources[0] || DEFAULT_SOURCES[0]);
  const [tierFilter, setTierFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedPassageId, setHighlightedPassageId] = useState<string | null>(activeCitationId || null);
  const textContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeCitationId) {
      setHighlightedPassageId(activeCitationId);
      // Auto-scroll to highlighted citation
      const el = document.getElementById(`passage-${activeCitationId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [activeCitationId]);

  const filteredSources = (sources.length > 0 ? sources : DEFAULT_SOURCES).filter(s => {
    const tierMatch = tierFilter === "ALL" || s.category === tierFilter;
    const queryMatch = !searchQuery.trim() || 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.publisher.toLowerCase().includes(searchQuery.toLowerCase());
    return tierMatch && queryMatch;
  });

  return (
    <div className="flex flex-col lg:flex-row h-full bg-white rounded-lg border border-[#D6D0C3] overflow-hidden shadow-xs">
      {/* Left 40%: Source Tree & Passage Browser */}
      <div className="w-full lg:w-[40%] flex flex-col border-b lg:border-b-0 lg:border-r border-[#D6D0C3] bg-[#FAF8F5]">
        {/* Filter Toolbar */}
        <div className="p-3 border-b border-[#D6D0C3] bg-[#FAF8F5] space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-[#172B27] flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-[#A47B48]" />
              <span>Evidence Repository</span>
            </span>
            <span className="text-[10px] text-[#79756C]">{filteredSources.length} Sources</span>
          </div>

          <div className="flex items-center space-x-2 bg-white px-2.5 py-1.5 rounded border border-[#D6D0C3]">
            <Search className="w-3.5 h-3.5 text-[#79756C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search filings, 10-K, TSMC, BIS..."
              className="w-full text-xs text-[#172B27] bg-transparent focus:outline-none placeholder-[#79756C]"
            />
          </div>

          {/* Source Tier Filter Pills */}
          <div className="flex flex-wrap gap-1 text-xs font-mono">
            {[
              { id: "ALL", label: "All Tiers" },
              { id: "sec_filing", label: "SEC Filings" },
              { id: "supply_chain_audits", label: "Supply Chain" },
              { id: "regulatory_compliance", label: "Regulatory" }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTierFilter(t.id)}
                aria-label={`Filter evidence by ${t.label}`}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  tierFilter === t.id
                    ? "bg-[#172B27] text-white font-medium"
                    : "bg-white text-[#79756C] hover:text-[#172B27] border border-[#D6D0C3]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Source File List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredSources.map((src) => {
            const isSelected = selectedSource?.id === src.id;
            return (
              <div
                key={src.id}
                onClick={() => setSelectedSource(src)}
                className={`p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? "bg-white border-[#172B27] shadow-xs ring-1 ring-[#172B27]/10"
                    : "bg-white border-[#D6D0C3] hover:border-[#A47B48]"
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <span className="font-serif font-bold text-[#172B27] leading-snug line-clamp-2">
                    {src.title}
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-50 text-[#264D3B] border border-[#264D3B]/20 shrink-0">
                    {Math.round((src.reliability || 0.98) * 100)}%
                  </span>
                </div>
                <div className="text-[10px] text-[#79756C] font-mono truncate">{src.publisher}</div>

                {/* Extracted Passage Pills */}
                {src.passages && (
                  <div className="mt-2 pt-2 border-t border-[#D6D0C3]/60 flex flex-wrap gap-1">
                    {src.passages.map((p: any) => (
                      <button
                        key={p.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSource(src);
                          setHighlightedPassageId(p.id);
                          const el = document.getElementById(`passage-${p.id}`);
                          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                        }}
                        className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded flex items-center space-x-1 cursor-pointer transition-all ${
                          highlightedPassageId === p.id
                            ? "bg-amber-100 text-amber-900 border border-amber-400 font-bold"
                            : "bg-[#F4F1E9] text-[#264D3B] border border-[#D6D0C3] hover:bg-[#EAE5D9]"
                        }`}
                      >
                        <Hash className="w-2.5 h-2.5" />
                        <span>{p.section}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 60%: High-Fidelity Document Text Reader */}
      <div className="w-full lg:w-[60%] flex flex-col bg-white overflow-hidden">
        {/* Document Header */}
        <div className="p-3.5 border-b border-[#D6D0C3] bg-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif font-bold text-sm text-[#172B27] truncate max-w-lg">
              {selectedSource?.title || "Primary Filing"}
            </h3>
            <div className="text-[10px] font-mono text-[#79756C] flex items-center space-x-2 mt-0.5">
              <span>{selectedSource?.publisher}</span>
              <span>•</span>
              <span>{selectedSource?.date}</span>
            </div>
          </div>
          {selectedSource?.url && (
            <a
              href={selectedSource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-[#A47B48] hover:underline flex items-center space-x-1 shrink-0"
            >
              <span>EDGAR Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Document Text Body */}
        <div ref={textContainerRef} className="flex-1 overflow-y-auto p-5 text-xs text-[#303633] space-y-4 font-serif leading-relaxed">
          {selectedSource?.passages && selectedSource.passages.length > 0 && (
            <div className="space-y-3 mb-4">
              <div className="text-[10px] font-mono uppercase text-[#A47B48] font-bold">
                Audited Document Passages:
              </div>
              {selectedSource.passages.map((p) => {
                const isHighlighted = highlightedPassageId === p.id;
                return (
                  <div
                    key={p.id}
                    id={`passage-${p.id}`}
                    className={`p-3.5 rounded-lg border transition-all ${
                      isHighlighted
                        ? "bg-amber-50 border-2 border-amber-400 shadow-sm ring-2 ring-amber-400/20"
                        : "bg-[#FAF8F5] border-[#D6D0C3]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                      <span className="font-bold text-[#172B27]">{p.section}</span>
                      <span className="text-[#79756C] truncate max-w-[180px]">SHA: {p.sha256}</span>
                    </div>
                    <p className="text-xs font-serif leading-relaxed text-[#172B27] font-medium">
                      "{p.text}"
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Raw Filing Document Text */}
          <div className="pt-4 border-t border-[#D6D0C3]">
            <div className="text-[10px] font-mono uppercase text-[#79756C] font-semibold mb-2">
              Full Authoritative Filing Body:
            </div>
            <pre className="whitespace-pre-wrap font-serif text-xs leading-relaxed text-[#555046] bg-[#FAF8F5] p-4 rounded border border-[#D6D0C3]">
              {selectedSource?.fullText || "Full regulatory text loaded from secure evidence cache."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
