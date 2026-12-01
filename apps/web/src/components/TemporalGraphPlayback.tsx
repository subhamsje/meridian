"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Clock, ShieldCheck, ArrowRight, TrendingUp, Layers } from "lucide-react";

interface Relationship {
  id: string;
  target_entity_name: string;
  target_entity_ticker?: string;
  target_entity_category: string;
  relationship_type: string;
  description: string;
  materiality: string;
  valid_from?: string;
  valid_until?: string;
  historical_status: string;
}

interface TemporalGraphPlaybackProps {
  companyId: string;
  companyName: string;
  availableYears?: number[];
  initialYear?: number;
  apiBaseUrl?: string;
}

export default function TemporalGraphPlayback({
  companyId,
  companyName,
  availableYears = [2021, 2022, 2023, 2024, 2025, 2026],
  initialYear = 2026,
  apiBaseUrl = "http://127.0.0.1:8000"
}: TemporalGraphPlaybackProps) {
  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setSelectedYear((prev) => {
          const currentIndex = availableYears.indexOf(prev);
          if (currentIndex >= availableYears.length - 1) {
            setIsPlaying(false);
            return availableYears[0];
          }
          return availableYears[currentIndex + 1];
        });
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, availableYears]);

  useEffect(() => {
    fetchTemporalGraph(selectedYear);
  }, [companyId, selectedYear]);

  const fetchTemporalGraph = async (year: number) => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/companies/${companyId}/temporal-graph?year=${year}`);
      if (res.ok) {
        const data = await res.json();
        setRelationships(data.relationships || []);
      } else {
        // Fallback simulated seed relationships for demo
        simulateRelationships(year);
      }
    } catch {
      simulateRelationships(year);
    } finally {
      setLoading(false);
    }
  };

  const simulateRelationships = (year: number) => {
    const base: Relationship[] = [
      {
        id: "rel-tsmc",
        target_entity_name: "Taiwan Semiconductor (TSMC)",
        target_entity_ticker: "TSM",
        target_entity_category: "supplier",
        relationship_type: "sole_source_foundry",
        description: "Primary advanced node wafer fabrication and CoWoS packaging partner.",
        materiality: "critical",
        valid_from: "2021",
        valid_until: undefined,
        historical_status: "active"
      },
      {
        id: "rel-msft",
        target_entity_name: "Microsoft Cloud & AI",
        target_entity_ticker: "MSFT",
        target_entity_category: "customer",
        relationship_type: "hyperscaler_customer",
        description: "Represents 19% of high-performance compute hardware deployments.",
        materiality: "critical",
        valid_from: "2022",
        valid_until: undefined,
        historical_status: "active"
      }
    ];

    if (year >= 2024) {
      base.push({
        id: "rel-oracle",
        target_entity_name: "Oracle Cloud Infrastructure",
        target_entity_ticker: "ORCL",
        target_entity_category: "customer",
        relationship_type: "hyperscaler_customer",
        description: "Enterprise GPU cluster deployments for sovereign AI workloads.",
        materiality: "high",
        valid_from: "2024",
        valid_until: undefined,
        historical_status: "active"
      });
    }

    if (year <= 2023) {
      base.push({
        id: "rel-legacy",
        target_entity_name: "Legacy Telecom OEM",
        target_entity_category: "partner",
        relationship_type: "distribution_alliance",
        description: "Legacy distribution channel agreement terminated in 2023.",
        materiality: "medium",
        valid_from: "2021",
        valid_until: "2023",
        historical_status: "terminated"
      });
    }

    setRelationships(base);
  };

  const filteredRelationships = relationships.filter((r) =>
    categoryFilter === "all" ? true : r.target_entity_category === categoryFilter
  );

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 text-zinc-100 shadow-2xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-semibold tracking-tight text-white">Temporal Knowledge Graph & Timeline Playback</h3>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Historical relationship dynamics, contract entrances, and terminations for <span className="text-zinc-200 font-medium">{companyName}</span>.
          </p>
        </div>

        {/* Playback Button Group */}
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700/60 p-1.5 rounded-lg">
          <button aria-label="Action button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-medium transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Play Timeline"}
          </button>
          <button aria-label="Action button"
            onClick={() => {
              setIsPlaying(false);
              setSelectedYear(availableYears[0]);
            }}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded text-xs transition"
            title="Reset to Earliest Year"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Year Scrubber */}
      <div className="space-y-3 bg-zinc-900/50 border border-zinc-800/60 p-4 rounded-xl">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-zinc-400 uppercase tracking-wider">Historical Snapshot Year</span>
          <span className="text-indigo-400 font-mono text-base px-2.5 py-0.5 bg-indigo-950/70 border border-indigo-700/50 rounded-md">
            FY {selectedYear}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {availableYears.map((yr) => (
            <button aria-label="Action button"
              key={yr}
              onClick={() => {
                setIsPlaying(false);
                setSelectedYear(yr);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-medium transition border ${
                selectedYear === yr
                  ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-900/30"
                  : "bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-transparent hover:text-zinc-200"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Tabs & Active Counter */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
          {["all", "supplier", "customer", "partner"].map((cat) => (
            <button aria-label="Action button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded text-xs capitalize transition ${
                categoryFilter === cat ? "bg-zinc-800 text-zinc-100 font-medium" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-zinc-400">
          <Layers className="w-3.5 h-3.5 text-zinc-500" />
          <span>Active Connections in {selectedYear}:</span>
          <span className="font-semibold text-zinc-100">{filteredRelationships.length}</span>
        </div>
      </div>

      {/* Relationships Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {loading ? (
          <div className="col-span-2 py-8 text-center text-xs text-zinc-500 animate-pulse">
            Retrieving temporal relationships for {selectedYear}...
          </div>
        ) : filteredRelationships.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-xs text-zinc-500">
            No active corporate relationships recorded for category '{categoryFilter}' in {selectedYear}.
          </div>
        ) : (
          filteredRelationships.map((rel) => (
            <div
              key={rel.id}
              className="bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700/80 rounded-lg p-3.5 space-y-2 transition shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-sm text-zinc-100 flex items-center gap-1.5">
                    {rel.target_entity_name}
                    {rel.target_entity_ticker && (
                      <span className="text-xs bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                        {rel.target_entity_ticker}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-indigo-400 capitalize flex items-center gap-1 mt-0.5">
                    <span>{rel.target_entity_category}</span>
                    <span className="text-zinc-600">•</span>
                    <span>{rel.relationship_type.replace(/_/g, " ")}</span>
                  </div>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded font-medium uppercase border ${
                    rel.materiality === "critical"
                      ? "bg-rose-950/60 text-rose-400 border-rose-800/40"
                      : "bg-amber-950/60 text-amber-400 border-amber-800/40"
                  }`}
                >
                  {rel.materiality}
                </span>
              </div>

              <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                {rel.description}
              </p>

              <div className="flex items-center justify-between text-xs text-zinc-500 pt-1 border-t border-zinc-800/60">
                <div className="flex items-center gap-1">
                  <span>Tenure:</span>
                  <span className="text-zinc-400">
                    {rel.valid_from || "Undisclosed"} → {rel.valid_until || "Present"}
                  </span>
                </div>
                <span
                  className={`px-1.5 py-0.2 rounded text-xs ${
                    rel.historical_status === "active" ? "text-sage-light" : "text-zinc-500 line-through"
                  }`}
                >
                  {rel.historical_status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
