"use client";
import { getApiBaseUrl } from "@/lib/utils";

import React, { useState } from "react";
import { Pause, Play, PlusCircle, Scale, ShieldAlert, CheckCircle2, AlertTriangle, Send } from "lucide-react";

interface AdversarialFloorViewerProps {
  investigationId: string;
  isPaused?: boolean;
  onTogglePause?: () => void;
  onInterventionSuccess?: () => void;
  token?: string;
  apiBase?: string;
  claims?: Array<{
    id: string;
    statement: string;
    proposing_agent?: string;
    confidence?: number;
    adversarial_status?: string;
    verdict?: string;
  }>;
}

export default function AdversarialFloorViewer({
  investigationId,
  isPaused = false,
  onTogglePause,
  onInterventionSuccess,
  token,
  apiBase = getApiBaseUrl(),
  claims = []
}: AdversarialFloorViewerProps) {
  const [showInterveneModal, setShowInterveneModal] = useState(false);
  const [selectedClaimId, setSelectedClaimId] = useState<string>(claims[0]?.id || "");
  const [counterEvidenceText, setCounterEvidenceText] = useState("");
  const [analystNote, setAnalystNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [overrideMode, setOverrideMode] = useState(false);
  const [overrideVerdict, setOverrideVerdict] = useState<"supported" | "partially_supported" | "rejected">("rejected");

  const handleIntervene = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaimId || !counterEvidenceText.trim() || submitting) return;

    setSubmitting(true);
    try {
      // 1. Inject counter-evidence
      const res = await fetch(`${apiBase}/investigations/${investigationId}/debate/intervene`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          claim_id: selectedClaimId,
          analyst_note: analystNote || "Human analyst counter-challenge during adversarial floor review",
          counter_evidence: counterEvidenceText
        })
      });

      if (res.ok && overrideMode) {
        // 2. Request judicial re-adjudication override
        await fetch(`${apiBase}/investigations/${investigationId}/debate/adjudicate-override`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            claim_id: selectedClaimId,
            verdict: overrideVerdict,
            rationale: `Re-adjudicated per analyst counter-evidence: ${counterEvidenceText.slice(0, 80)}`
          })
        });
      }

      setShowInterveneModal(false);
      setCounterEvidenceText("");
      setAnalystNote("");
      if (onInterventionSuccess) onInterventionSuccess();
    } catch (err) {
      console.error("Failed to inject counter-evidence:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Pause / Resume Debate Floor */}
      <button
        onClick={onTogglePause}
        aria-label={isPaused ? "Resume automated multi-agent debate" : "Pause debate floor to inspect claims"}
        className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center space-x-1.5 cursor-pointer border transition-colors ${
          isPaused
            ? "bg-[#EEF2FF] text-[#4F46E5] border-[#4F46E5]/40 hover:bg-[#d8e8dc]"
            : "bg-[#F4F1E9] text-[#0F172A] border-[#D6D0C3] hover:bg-[#EAE6DC]"
        }`}
        title={isPaused ? "Resume automated multi-agent debate" : "Pause debate floor to inspect claims"}
      >
        {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        <span>{isPaused ? "Resume Debate" : "Pause Floor"}</span>
      </button>

      {/* Intervene & Inject Counter-Evidence */}
      <button
        onClick={() => setShowInterveneModal(true)}
        aria-label="Open modal to inject counter-evidence into debate floor"
        className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center space-x-1.5 cursor-pointer shadow-sm transition-colors"
      >
        <PlusCircle className="w-3.5 h-3.5" />
        <span>Inject Counter-Evidence</span>
      </button>

      {/* Intervention Modal */}
      {showInterveneModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#D6D0C3] rounded-xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D6D0C3] pb-3">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-[#A47B48]" />
                <h3 className="text-base font-serif font-bold text-[#0F172A]">
                  Adversarial Floor Analyst Intervention
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInterveneModal(false)}
                aria-label="Close intervention modal"
                className="text-[#79756C] hover:text-[#0F172A] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleIntervene} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block font-mono text-[11px] text-[#79756C] mb-1">
                  TARGET CLAIM TO CHALLENGE
                </label>
                <select
                  value={selectedClaimId}
                  onChange={(e) => setSelectedClaimId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#D6D0C3] text-xs text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  {claims.map(c => (
                    <option key={c.id} value={c.id}>
                      [{c.proposing_agent || "Specialist"}] {c.statement.slice(0, 90)}...
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#79756C] mb-1">
                  COUNTER-EVIDENCE PASSAGE / FILING EXCERPT
                </label>
                <textarea
                  rows={4}
                  value={counterEvidenceText}
                  onChange={(e) => setCounterEvidenceText(e.target.value)}
                  placeholder="Paste excerpt from SEC filing, quarterly disclosure, or independent audit that refutes the specialist's claim..."
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#D6D0C3] text-xs text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#79756C] mb-1">
                  ANALYST RATIONALE / CHALLENGE ARGUMENT
                </label>
                <input
                  type="text"
                  value={analystNote}
                  onChange={(e) => setAnalystNote(e.target.value)}
                  placeholder="e.g. Disclosures demonstrate non-linear deferred revenue recognition schedule."
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#D6D0C3] text-xs text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              {/* Judicial Re-adjudication Mandate */}
              <div className="p-3 rounded-lg bg-[#F4F1E9] border border-[#D6D0C3] space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer font-mono text-[11px] text-[#0F172A] font-bold">
                  <input
                    type="checkbox"
                    checked={overrideMode}
                    onChange={(e) => setOverrideMode(e.target.checked)}
                    className="rounded text-[#0F172A]"
                  />
                  <span>Mandate Judicial Re-Adjudication with Override</span>
                </label>

                {overrideMode && (
                  <div className="pt-2 flex items-center space-x-3">
                    <span className="font-mono text-[10px] text-[#79756C]">NEW VERDICT:</span>
                    {(["rejected", "partially_supported", "supported"] as const).map(v => (
                      <label key={v} className="flex items-center space-x-1 cursor-pointer font-mono text-[10px] capitalize">
                        <input
                          type="radio"
                          name="verdict"
                          checked={overrideVerdict === v}
                          onChange={() => setOverrideVerdict(v)}
                        />
                        <span>{v.replace("_", " ")}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInterveneModal(false)}
                  aria-label="Cancel intervention and return to debate floor"
                  className="px-4 py-2 rounded-lg border border-[#D6D0C3] text-[#79756C] hover:bg-[#F4F1E9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !counterEvidenceText.trim()}
                  aria-label="Submit counter-evidence intervention"
                  className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium cursor-pointer disabled:opacity-50 flex items-center space-x-1 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Injecting..." : "Submit Intervention"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
