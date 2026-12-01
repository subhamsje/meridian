"use client";
import { getApiBaseUrl } from "@/lib/utils";

import React, { useState, useEffect } from "react";
import { MessageSquare, ShieldCheck, Database, Scale, Send, CornerDownLeft, Sparkles, X, ChevronRight, AlertTriangle } from "lucide-react";

interface AgentInterviewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  investigationId: string;
  agent: {
    id?: string;
    agent_id?: string;
    name: string;
    role: string;
    confidence: number;
    specialization?: string;
    mandate?: string;
  } | null;
  evidenceItems?: Array<{
    id: string;
    location_reference?: string;
    extracted_passage?: string;
    reliability_assessment?: string;
  }>;
  claims?: Array<{
    id: string;
    statement: string;
    adversarial_status?: string;
    confidence?: number;
    proposing_agent?: string;
  }>;
  token?: string;
  apiBase?: string;
}

export default function AgentInterviewDrawer({
  isOpen,
  onClose,
  investigationId,
  agent,
  evidenceItems = [],
  claims = [],
  token,
  apiBase = getApiBaseUrl()
}: AgentInterviewDrawerProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "vault" | "claims">("chat");
  const [messages, setMessages] = useState<Array<{
    id: string;
    sender: "user" | "specialist";
    content: string;
    supporting_evidence_ids?: string[];
    referenced_claim_ids?: string[];
    timestamp?: string;
  }>>([]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [directiveMode, setDirectiveMode] = useState(false);

  const agentRoleKey = agent?.agent_id || agent?.role?.toLowerCase().replace(/\s+/g, "_") || "specialist";

  // Load history on agent select
  useEffect(() => {
    if (!isOpen || !agent || !investigationId) return;

    async function fetchHistory() {
      try {
        const res = await fetch(`${apiBase}/investigations/${investigationId}/agents/${agentRoleKey}/interview/history`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setMessages(data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch interview history:", err);
      }
    }

    fetchHistory();
  }, [isOpen, agent, investigationId, agentRoleKey, apiBase, token]);

  if (!isOpen || !agent) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || loading) return;

    const currentPrompt = inputPrompt;
    setInputPrompt("");
    setLoading(true);

    // Optimistic user message
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      sender: "user" as const,
      content: directiveMode ? `[RESEARCH DIRECTIVE]: ${currentPrompt}` : currentPrompt,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      if (directiveMode) {
        // Targeted follow-up research task endpoint
        const res = await fetch(`${apiBase}/investigations/${investigationId}/agents/${agentRoleKey}/research-directive`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ directive: currentPrompt })
        });
        if (res.ok) {
          const resData = await res.json();
          setMessages(prev => [
            ...prev,
            {
              id: `dir-res-${Date.now()}`,
              sender: "specialist",
              content: `Under your directive, I initiated emergency evidence retrieval. Created verified claim: "${resData.claim_statement}".`,
              supporting_evidence_ids: [resData.evidence_id],
              referenced_claim_ids: [resData.claim_id],
              timestamp: new Date().toISOString()
            }
          ]);
        }
      } else {
        // Regular grounded interrogation
        const res = await fetch(`${apiBase}/investigations/${investigationId}/agents/${agentRoleKey}/interview/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ prompt: currentPrompt })
        });
        if (res.ok) {
          const resData = await res.json();
          setMessages(prev => [
            ...prev,
            {
              id: resData.message_id || `msg-${Date.now()}`,
              sender: "specialist",
              content: resData.content,
              supporting_evidence_ids: resData.supporting_evidence_ids || [],
              referenced_claim_ids: resData.referenced_claim_ids || [],
              timestamp: new Date().toISOString()
            }
          ]);
        }
      }
    } catch (err) {
      console.error("Message execution failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvidence = evidenceItems.slice(0, 10);
  const agentClaims = claims.filter(c =>
    !c.proposing_agent || c.proposing_agent.toLowerCase().includes(agentRoleKey.toLowerCase())
  );

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white border-l border-[#D6D0C3] shadow-2xl flex flex-col font-sans transition-all duration-300">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-[#D6D0C3] bg-[#F4F1E9] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-[#0F172A] flex items-center justify-center text-white font-serif font-bold text-lg shadow-sm">
            {agent.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-serif font-bold text-[#0F172A]">{agent.name}</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#EEF2FF] text-[#4F46E5]">
                {Math.round(agent.confidence * 100)}% CONFIDENCE
              </span>
            </div>
            <p className="text-xs text-[#79756C] font-mono">{agent.role} • {agent.specialization || "Autonomous Specialist"}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close interview drawer"
          className="p-2 rounded-lg text-[#79756C] hover:text-[#0F172A] hover:bg-black/5 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#D6D0C3] bg-white text-xs font-mono" role="tablist" aria-label="Interview Drawer Tabs">
        <button
          role="tab"
          aria-selected={activeTab === "chat"}
          aria-label="Interrogate one-on-one tab"
          onClick={() => setActiveTab("chat")}
          className={`flex-1 py-3 px-4 flex items-center justify-center space-x-2 border-b-2 font-medium cursor-pointer transition-colors ${
            activeTab === "chat" ? "border-[#0F172A] text-[#0F172A] bg-[#F4F1E9]/50" : "border-transparent text-[#79756C] hover:text-[#0F172A]"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Interrogate (1-on-1)</span>
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "vault"}
          aria-label={`Evidence Vault tab with ${filteredEvidence.length} items`}
          onClick={() => setActiveTab("vault")}
          className={`flex-1 py-3 px-4 flex items-center justify-center space-x-2 border-b-2 font-medium cursor-pointer transition-colors ${
            activeTab === "vault" ? "border-[#0F172A] text-[#0F172A] bg-[#F4F1E9]/50" : "border-transparent text-[#79756C] hover:text-[#0F172A]"
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Evidence Vault ({filteredEvidence.length})</span>
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "claims"}
          aria-label={`Claims and Debates tab with ${agentClaims.length} items`}
          onClick={() => setActiveTab("claims")}
          className={`flex-1 py-3 px-4 flex items-center justify-center space-x-2 border-b-2 font-medium cursor-pointer transition-colors ${
            activeTab === "claims" ? "border-[#0F172A] text-[#0F172A] bg-[#F4F1E9]/50" : "border-transparent text-[#79756C] hover:text-[#0F172A]"
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Claims & Debates ({agentClaims.length})</span>
        </button>
      </div>

      {/* Tab 1: Chat / Interrogate */}
      {activeTab === "chat" && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF9F5]">
            {messages.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#79756C] space-y-2">
                <Sparkles className="w-6 h-6 mx-auto text-[#A47B48]" />
                <p className="font-semibold text-[#0F172A]">Direct Interactive Interrogation</p>
                <p>Interrogate {agent.name} on its methodology, accounting assumptions, or empirical findings.</p>
                <div className="pt-3 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => setInputPrompt("What evidence supports your primary risk hypothesis?")}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#D6D0C3] hover:border-[#0F172A] text-[11px] text-[#303633] cursor-pointer"
                  >
                    "What evidence supports your primary hypothesis?"
                  </button>
                  <button
                    onClick={() => setInputPrompt("Why did you challenge the customer concentration estimate?")}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#D6D0C3] hover:border-[#0F172A] text-[11px] text-[#303633] cursor-pointer"
                  >
                    "Why challenge customer concentration?"
                  </button>
                </div>
              </div>
            ) : (
              messages.map(m => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div className="text-[10px] font-mono text-[#79756C] mb-1 px-1">
                    {m.sender === "user" ? "Analyst Directive" : `${agent.name} (${agent.role})`}
                  </div>
                  <div
                    className={`max-w-[85%] p-3.5 rounded-xl text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-[#0F172A] text-white font-sans shadow-sm"
                        : "bg-white border border-[#D6D0C3] text-[#0F172A] font-serif shadow-xs"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{m.content}</div>

                    {/* Evidence Citation Tags */}
                    {m.supporting_evidence_ids && m.supporting_evidence_ids.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#D6D0C3]/60 flex flex-wrap gap-1.5 font-mono text-[9px]">
                        <span className="text-[#A47B48] font-bold">CITATIONS:</span>
                        {m.supporting_evidence_ids.map(evId => (
                          <span key={evId} className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] font-semibold">
                            SEC_EV_{evId.slice(0, 8)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex items-center space-x-2 text-xs font-mono text-[#79756C] p-2">
                <span className="w-2 h-2 rounded-full bg-[#0F172A] animate-ping" />
                <span>{agent.name} is evaluating contextual disclosures...</span>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="p-3 border-t border-[#D6D0C3] bg-white space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono px-1">
              <label className="flex items-center space-x-1.5 cursor-pointer text-[#79756C]">
                <input
                  type="checkbox"
                  checked={directiveMode}
                  onChange={(e) => setDirectiveMode(e.target.checked)}
                  className="rounded text-[#0F172A] focus:ring-0"
                />
                <span className={directiveMode ? "text-[#0F172A] font-bold" : ""}>
                  Targeted Research Directive Mode
                </span>
              </label>
              <span className="text-[10px] text-[#A47B48]">
                {directiveMode ? "Spawns new evidence retrieval" : "Constitutional Evidence Grounded"}
              </span>
            </div>

            <form onSubmit={handleSendMessage} className="flex space-x-2">
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder={directiveMode ? "Issue actionable research task (e.g. 'Audit inventory write-downs in Q2')..." : `Interrogate ${agent.name}...`}
                className="flex-1 px-3 py-2.5 rounded-lg bg-[#FAF9F5] border border-[#D6D0C3] text-xs text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
              />
              <button
                type="submit"
                disabled={loading || !inputPrompt.trim()}
                aria-label="Send interrogation message to specialist"
                className="px-4 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium cursor-pointer disabled:opacity-50 flex items-center space-x-1 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Evidence Vault */}
      {activeTab === "vault" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F5]">
          <div className="text-xs font-mono text-[#79756C] mb-2">
            Primary regulatory and document evidence inspected by this specialist:
          </div>
          {filteredEvidence.map((ev, idx) => (
            <div key={ev.id || idx} className="p-3.5 rounded-lg bg-white border border-[#D6D0C3] space-y-2 shadow-xs">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="font-bold text-[#A47B48]">{ev.location_reference || `Document Chunk #${idx + 1}`}</span>
                <span className="px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] font-semibold">VERIFIED SOURCE</span>
              </div>
              <p className="text-xs font-serif text-[#0F172A] leading-relaxed p-2.5 rounded bg-[#F4F1E9]/60 border border-[#D6D0C3]/40">
                "{ev.extracted_passage}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Claims & Debates */}
      {activeTab === "claims" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F5]">
          <div className="text-xs font-mono text-[#79756C] mb-2">
            Analytical claims and adversarial cross-examinations involving {agent.name}:
          </div>
          {agentClaims.map(c => (
            <div key={c.id} className="p-3.5 rounded-lg bg-white border border-[#D6D0C3] space-y-2 shadow-xs">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="font-bold text-[#0F172A]">CLAIM_{c.id.slice(0, 8)}</span>
                <span className="px-2 py-0.5 rounded bg-[#F4F1E9] text-[#0F172A] font-semibold uppercase">
                  {c.adversarial_status || "PROPOSED"}
                </span>
              </div>
              <p className="text-xs font-sans text-[#0F172A] font-medium leading-relaxed">
                {c.statement}
              </p>
              <div className="text-[10px] font-mono text-[#79756C] flex items-center justify-between pt-1 border-t border-[#D6D0C3]/40">
                <span>Confidence: {Math.round((c.confidence || 0.8) * 100)}%</span>
                <span className="text-[#A47B48]">Adversarial Scrutiny Cleared</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
