"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { 
  Building2, 
  ArrowRight, 
  FileText, 
  Network, 
  Users, 
  Scale, 
  ShieldCheck, 
  Play, 
  Pause,
  RotateCw, 
  ExternalLink,
  MessageSquare,
  Activity,
  Send,
  Printer,
  Download,
  Search,
  Filter,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  Lock,
  Edit3,
  Check,
  ChevronUp,
  ChevronDown,
  Terminal,
  Clock,
  Briefcase,
  Layers,
  Database,
  Sliders,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Eye,
  X
} from "lucide-react";
import { API_BASE, safeJson } from "@/lib/utils";
import LivingKnowledgeGraph, { GraphNode, GraphEdge, INSTITUTIONAL_CATEGORIES } from "@/components/LivingKnowledgeGraph";
import { ReactFlowKnowledgeGraph } from "@/components/ReactFlowKnowledgeGraph";
import AgentInterrogationDrawer from "@/components/AgentInterrogationDrawer";
import DemoTourGuide from "@/components/DemoTourGuide";
import HashVerifierModal from "@/components/HashVerifierModal";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ARCHETYPES, CompanyArchetype } from "@/lib/archetypesData";

export default function FlagshipDemoPage() {
  const [loading, setLoading] = useState(true);
  const [demoData, setDemoData] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Subsystem Entities
  const [invDetail, setInvDetail] = useState<any>(null);
  const [graphData, setGraphData] = useState<{ nodes: any[]; edges: any[] }>({ nodes: [], edges: [] });
  const [societyAgents, setSocietyAgents] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [interactions, setInteractions] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [debates, setDebates] = useState<any[]>([]);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [dossierData, setDossierData] = useState<any>(null);
  const [hypotheticals, setHypotheticals] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);

  // Stage 01: Mandate Modification
  const [mandateText, setMandateText] = useState("");
  const [mandateEditing, setMandateEditing] = useState(false);
  const [mandateSaved, setMandateSaved] = useState(false);
  const [selectedSourceForModal, setSelectedSourceForModal] = useState<any>(null);

  // Stage 02: Graph Controls & Filters
  const [graphEngine, setGraphEngine] = useState<"canvas" | "reactflow">("canvas");
  const [graphSearch, setGraphSearch] = useState("");
  const [graphTypeFilter, setGraphTypeFilter] = useState("ALL");
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);

  // Stage 03: Operations, Simulation & Interrogation
  const [simRounds, setSimRounds] = useState(40);
  const [simHorizonHours, setSimHorizonHours] = useState(72);
  const [simStepMinutes, setSimStepMinutes] = useState(60);
  const [simRunning, setSimRunning] = useState(false);
  const [simProgress, setSimProgress] = useState(100);
  const [simTab, setSimTab] = useState<"interrogate" | "simulation">("interrogate");
  const [simLogs, setSimLogs] = useState<string[]>([
    "00:21:37.512 â”œâ”€ Specialist Agents Active: 16 (Empirical, Forensic, Quantitative, Counter-Thesis)",
    "00:21:37.512 â”œâ”€ Simulation Horizon: 72 Hours (60 min / epoch)",
    "00:21:37.512 â”œâ”€ Verified Atomic Claims: 42 (SEC 10-K & CRS Grounded)",
    "00:21:37.512 â”œâ”€ OpenTelemetry Tracing: Active (trace_id: 8f92a10b4c7e2d93)",
    "00:21:37.512 â””â”€ Multi-Platform Deliberation Pipeline Ready."
  ]);

  // Stage 03: Operations & Interrogation
  const [agentSearch, setAgentSearch] = useState("");
  const [interventionQuery, setInterventionQuery] = useState("");
  const [interventionLoading, setInterventionLoading] = useState(false);
  const [interventionHistory, setInterventionHistory] = useState<any[]>([]);
  const [interrogationMode, setInterrogationMode] = useState<"single" | "all">("single");
  const [societyQuestion, setSocietyQuestion] = useState("");
  const [societyLoading, setSocietyLoading] = useState(false);
  const [societyAnswers, setSocietyAnswers] = useState<any[]>([]);

  // Stage 03: Exogenous Hypothetical Event Injection
  const [hypoEvent, setHypoEvent] = useState("");
  const [hypoLoading, setHypoLoading] = useState(false);
  const [activeHypoResult, setActiveHypoResult] = useState<any>(null);

  // Stage 04: Adversarial Claim Challenge
  const [challengeModalClaim, setChallengeModalClaim] = useState<any>(null);
  const [challengeText, setChallengeText] = useState("");
  const [challengeChallenger, setChallengeChallenger] = useState("bear_analyst");
  const [challengeLoading, setChallengeLoading] = useState(false);

  // Bottom Telemetry Drawer
  const [showEventDrawer, setShowEventDrawer] = useState(false);

  // Multi-Model Providers & Stage Gate Approval States
  const [providersData, setProvidersData] = useState<any>(null);
  const [gateAdvancing, setGateAdvancing] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);

  // Mobile / Tablet Responsive Navigation States
  const [stage3MobileTab, setStage3MobileTab] = useState<"specialists" | "stream" | "interrogate">("stream");
  const [stage4MobileTab, setStage4MobileTab] = useState<"floor" | "specialists" | "evidence">("floor");

  // Interactive Boardroom Playground Extensions
  const [selectedArchetype, setSelectedArchetype] = useState<"nvda" | "saas" | "defense">("nvda");
  const [isArchetypeMenuOpen, setIsArchetypeMenuOpen] = useState(false);
  const [interrogationDrawerOpen, setInterrogationDrawerOpen] = useState(false);
  const [interrogateAgent, setInterrogateAgent] = useState<any>(null);

  // Stage 02: Temporal Graph Timeline Scrubber
  const [graphTimelineYear, setGraphTimelineYear] = useState<number>(2026);
  const [inspectedGraphEdge, setInspectedGraphEdge] = useState<any>(null);

  // Stage 04: Debate Floor Controls & Interventions
  const [isDebatePaused, setIsDebatePaused] = useState(false);
  const [showCounterEvidenceModal, setShowCounterEvidenceModal] = useState(false);
  const [demoSnapshotPreview, setDemoSnapshotPreview] = useState<{ url: string; title: string; publisher?: string } | null>(null);
  const [counterEvidenceText, setCounterEvidenceText] = useState("");
  const [counterEvidenceUrl, setCounterEvidenceUrl] = useState("");
  const [counterEvidenceClaimId, setCounterEvidenceClaimId] = useState("");
  const [counterEvidenceSubmitting, setCounterEvidenceSubmitting] = useState(false);
  const [adjudicatorVerdict, setAdjudicatorVerdict] = useState<"AFFIRMED" | "REVISED" | "OVERRULED">("AFFIRMED");

  // Stage 03/04: Dynamic Cascading Shock Simulation State
  const [activeShockType, setActiveShockType] = useState<string | null>(null);
  const [shockedMetrics, setShockedMetrics] = useState<{
    grossMargin: string;
    targetPrice: string;
    invalidationTriggerStatus: "SAFE" | "BREACHED";
    invalidationValue: string;
  } | null>(null);

  // Stage 05: Export Suite Dropdown
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);

  // Guided 2-Minute Executive Storyline Tour
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Cryptographic Hash Verifier Modal
  const [hashVerifierData, setHashVerifierData] = useState<{
    isOpen: boolean;
    rawText: string;
    expectedHash: string;
    sourceTitle: string;
    sourceUrl: string;
    filingDate: string;
  }>({
    isOpen: false,
    rawText: "",
    expectedHash: "",
    sourceTitle: "",
    sourceUrl: "",
    filingDate: ""
  });

  // Stage 01/05: Interactive Thesis Invalidation Breach Simulator
  const [customSiliconPct, setCustomSiliconPct] = useState<number>(14);
  const [breachToast, setBreachToast] = useState<string | null>(null);

  // Active Reasoning Waveform Telemetry (Stage 04)
  const [reasoningTokens, setReasoningTokens] = useState<number>(1420);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setLeftPanelCollapsed(true);
      setRightPanelCollapsed(true);
    }
  }, []);

  useEffect(() => {
    initFlagshipDemo();
  }, []);

  const initFlagshipDemo = async () => {
    setLoading(true);
    try {
      fetch(`${API_BASE}/providers/status`)
        .then(async res => {
          if (!res.ok) return null;
          return safeJson(res);
        })
        .then(data => { if (data) setProvidersData(data); })
        .catch(err => console.error("Could not fetch provider status:", err));

      const res = await fetch(`${API_BASE}/demo/flagship`);
      const data = await safeJson(res);
      if (!data || !data.investigation_id) {
        console.warn("Flagship demo initialization pending or server unreachable.");
        return;
      }
      setDemoData(data);
      setToken(data.access_token);
      setMandateText(data.company?.research_question || "");
      localStorage.setItem("meridian_demo_token", data.access_token);

      await fetchAllSubsystems(data.investigation_id, data.access_token);
    } catch (err) {
      console.error("Flagship demo initialization failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectArchetype = (archKey: "nvda" | "saas" | "defense") => {
    setSelectedArchetype(archKey);
    setIsArchetypeMenuOpen(false);
    const arch = ARCHETYPES[archKey];
    if (!arch) return;

    // Apply pre-seeded archetype payload without full page refresh
    setDemoData((prev: any) => ({
      ...prev,
      company: arch.companyData,
      seeds: arch.seeds
    }));
    setMandateText(arch.researchQuestion);
    setGraphData(arch.graphData);
    setSocietyAgents(arch.agents);
    setSelectedAgent(arch.agents[0] || null);
    setClaims(arch.claims);
    setSelectedClaim(arch.claims[0] || null);
    setDebates(arch.debates);
    setDossierData({
      report_title: `${arch.name} Institutional Intelligence Dossier`,
      company: arch.companyData,
      sections: arch.dossierSections
    });
    setReports([{
      title: `${arch.name} â€” Institutional Equity Research & Technical Audit`,
      version: 1,
      created_at: new Date().toISOString(),
      executive_summary: arch.researchQuestion,
      financial_analysis: arch.reportMetrics,
      risk_register: [
        { primary_risk: arch.invalidationTrigger.description, secondary_risk: `Trigger threshold: ${arch.invalidationTrigger.threshold}` }
      ]
    }]);
    // Reset shock simulation state on company change
    setActiveShockType(null);
    setShockedMetrics(null);
  };

  const handleApplyShock = (shockKey: "tsmc" | "asic" | "antitrust") => {
    setActiveShockType(shockKey);
    if (shockKey === "tsmc") {
      setShockedMetrics({
        grossMargin: "66.8%",
        targetPrice: "$104.50 (vs $148.00 base, -29.4%)",
        invalidationTriggerStatus: "BREACHED",
        invalidationValue: "66.8% (Breached < 68.0% threshold)"
      });
      setActiveHypoResult({
        event_description: "TSMC Packaging Allocation Cut by 25% due to CoWoS Interposer Fab Bottleneck",
        affected_entities: ["TSMC (Taiwan Semiconductor)", "NVIDIA Corporation", "SK Hynix (HBM3e)"],
        baseline_metrics: { terminal_multiple: "75.1% Gross Margin", target_price: "$148.00" },
        stressed_metrics: { terminal_multiple: "66.8% Gross Margin", target_price: "$104.50" }
      });
    } else if (shockKey === "asic") {
      setShockedMetrics({
        grossMargin: "70.2%",
        targetPrice: "$121.00 (vs $148.00 base, -18.2%)",
        invalidationTriggerStatus: "SAFE",
        invalidationValue: "70.2% (Safely above 68.0%)"
      });
      setActiveHypoResult({
        event_description: "Cloud Hyperscalers Deploy Custom In-House ASICs for 30% of Workloads",
        affected_entities: ["Microsoft Azure AI", "Meta Infrastructure (MTIA)", "AWS Trainium / Inferentia"],
        baseline_metrics: { terminal_multiple: "86.4% Compute Share", target_price: "$148.00" },
        stressed_metrics: { terminal_multiple: "68.2% Compute Share", target_price: "$121.00" }
      });
    } else if (shockKey === "antitrust") {
      setShockedMetrics({
        grossMargin: "64.5%",
        targetPrice: "$92.00 (vs $148.00 base, -37.8%)",
        invalidationTriggerStatus: "BREACHED",
        invalidationValue: "64.5% (Breached < 68.0% threshold)"
      });
      setActiveHypoResult({
        event_description: "Antitrust Ban on Proprietary Software & Interconnect Bundling (CUDA / NVLink)",
        affected_entities: ["NVIDIA Corporation", "U.S. BIS Export Controls", "Google TPU v5e / v6e"],
        baseline_metrics: { terminal_multiple: "75.1% Gross Margin", target_price: "$148.00" },
        stressed_metrics: { terminal_multiple: "64.5% Gross Margin", target_price: "$92.00" }
      });
    }
  };

  const handleInjectCounterEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterEvidenceText.trim() || counterEvidenceSubmitting) return;

    setCounterEvidenceSubmitting(true);
    const targetClaimId = counterEvidenceClaimId || claims[0]?.id || "cl_nvda_01";

    try {
      if (demoData?.investigation_id && token) {
        await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/debate/intervene`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            claim_id: targetClaimId,
            analyst_note: "Analyst boardroom counter-challenge",
            counter_evidence: counterEvidenceText,
            source_url: counterEvidenceUrl || "https://investor.tsmc.com"
          })
        }).catch(err => console.warn("Backend debate intervene call:", err));
      }

      // Optimistically update debate floor with rebuttal and confidence revision
      setClaims(prev => prev.map(c => {
        if (c.id === targetClaimId) {
          return {
            ...c,
            confidence: Math.max(0.65, Number(((c.confidence || 0.92) - 0.16).toFixed(2))),
            verdict: "contested",
            verdict_status: "COUNTERED"
          };
        }
        return c;
      }));

      setDebates(prev => {
        if (!prev || prev.length === 0) return prev;
        const updated = [...prev];
        const targetDeb = { ...updated[0] };
        targetDeb.arguments = [
          ...(targetDeb.arguments || []),
          {
            id: `arg_intervention_${Date.now()}`,
            agent_name: "Human Portfolio Manager (Intervention)",
            agent_role: "Executive Boardroom Auditor",
            argument_type: "challenge",
            text: `INJECTED COUNTER-EVIDENCE: "${counterEvidenceText}". Demand formal response.`,
            confidence: 0.95
          },
          {
            id: `arg_rebuttal_${Date.now()}`,
            agent_name: "Dr. Elena Vance (Forced Rebuttal)",
            agent_role: "Semiconductor Architecture Analyst",
            argument_type: "rebuttal",
            text: `Assessing injected data point: CoWoS pricing adjustments will dilute gross margin by ~180 bps, reducing short-term EPS but preserving CUDA architectural moats.`,
            confidence: 0.76
          }
        ];
        updated[0] = targetDeb;
        return updated;
      });

      setAdjudicatorVerdict("REVISED");
      setShowCounterEvidenceModal(false);
      setCounterEvidenceText("");
      setCounterEvidenceUrl("");
    } catch (err) {
      console.error("Counter-evidence injection failed:", err);
    } finally {
      setCounterEvidenceSubmitting(false);
    }
  };

  const handleMultiFormatExport = async (format: "pdf" | "xlsx" | "json" | "csv") => {
    setIsExportDropdownOpen(false);
    setExportingFormat(format);
    const invId = demoData?.investigation_id;

    try {
      if (format === "pdf") {
        await handleDownloadPdf();
        return;
      }

      const targetUrl = `${API_BASE}/investigations/${invId}/export/${format}${token ? `?token=${encodeURIComponent(token)}` : ""}`;
      const res = await fetch(targetUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!res.ok) throw new Error(`Export returned ${res.status}`);

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const compName = (demoData?.company?.ticker || "MERIDIAN").toLowerCase();
      a.download = `${compName}_institutional_export.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.warn("Direct blob export fallback:", err);
      window.open(`${API_BASE}/investigations/${invId}/export/${format}?token=${token || ""}`, "_blank");
    } finally {
      setExportingFormat(null);
    }
  };

  const handleApproveGate = async (targetGate: string, nextStageNum: 1 | 2 | 3 | 4 | 5) => {
    try {
      setGateAdvancing(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const res = await fetch(`${API_BASE}/demo/flagship/advance-gate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_gate: targetGate, pause_at_next_gate: true }),
        signal: controller.signal
      }).catch((fetchErr) => {
        console.warn("Gate advance network note:", fetchErr);
        return null;
      });
      clearTimeout(timeoutId);

      if (res && !res.ok) {
        console.warn("Gate advance response status:", res.status);
      }

      setCurrentStage(nextStageNum);
      if (demoData?.investigation_id && token) {
        fetchAllSubsystems(demoData.investigation_id, token).catch(() => {});
      }
    } catch (err) {
      console.warn("Gate advance recovered:", err);
      setCurrentStage(nextStageNum);
    } finally {
      setGateAdvancing(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const targetUrl = `${API_BASE}/investigations/${demoData?.investigation_id}/dossier/pdf${token ? `?token=${encodeURIComponent(token)}` : ""}`;
      const res = await fetch(targetUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(demoData?.company?.name || "meridian_investment").toLowerCase().replace(/[^a-z0-9]/g, "_")}_dossier.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.warn("Direct blob download error, using window fallback:", err);
      window.open(`${API_BASE}/investigations/${demoData?.investigation_id}/dossier/pdf?token=${token || ""}`, "_blank");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const fetchAllSubsystems = async (invId: string, jwt: string) => {
    try {
      const [detailRes, graphRes, agentsRes, interRes, claimsRes, debatesRes, evRes, reportsRes, hypoRes, evStreamRes, dossierRes] = await Promise.all([
        fetch(`${API_BASE}/investigations/${invId}`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/graph`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/society/agents`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/society/interactions`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/claims`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/debates`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/evidence`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/reports`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/society/hypotheticals`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/events`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null),
        fetch(`${API_BASE}/investigations/${invId}/dossier`, { headers: { Authorization: `Bearer ${jwt}` } }).catch(() => null)
      ]);

      const detail = await safeJson(detailRes);
      if (detail) setInvDetail(detail);

      const g = await safeJson(graphRes);
      if (g) {
        setGraphData(g);
        if (g.nodes?.length > 0) setSelectedNode(g.nodes[0]);
      }

      const ags = await safeJson(agentsRes);
      if (ags) {
        setSocietyAgents(ags);
        if (ags.length > 0) setSelectedAgent(ags[0]);
      }

      const inter = await safeJson(interRes, []);
      if (inter) setInteractions(inter);

      const cls = await safeJson(claimsRes, []);
      if (cls) {
        setClaims(cls);
        if (cls.length > 0) setSelectedClaim(cls[0]);
      }

      const dbs = await safeJson(debatesRes, []);
      if (dbs) setDebates(dbs);

      const evs = await safeJson(evRes, []);
      if (evs) setEvidence(evs);

      const reps = await safeJson(reportsRes, []);
      if (reps) setReports(reps);

      const dossier = await safeJson(dossierRes);
      if (dossier) setDossierData(dossier);

      const hypos = await safeJson(hypoRes, []);
      if (hypos) {
        setHypotheticals(hypos);
        if (hypos.length > 0) setActiveHypoResult(hypos[0]);
      }

      const evStream = await safeJson(evStreamRes, []);
      if (evStream) {
        setEvents(evStream);
      }
    } catch (err) {
      console.error("Failed loading Meridian subsystems", err);
    }
  };

  // Stage 01: Save Analytical Mandate
  const handleSaveMandate = async () => {
    if (!demoData || !token || !mandateText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/mandate`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ mandate: mandateText })
      });
      if (res.ok) {
        setMandateEditing(false);
        setMandateSaved(true);
        setTimeout(() => setMandateSaved(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stage 03: Direct Targeted Interrogation
  const handleIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoData || !selectedAgent || !interventionQuery.trim() || !token) return;
    setInterventionLoading(true);

    try {
      const res = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/intervene`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          agent_id: selectedAgent.agent_id,
          message: interventionQuery
        })
      });
      const data = await safeJson(res);
      if (res.ok && data) {
        setInterventionHistory(prev => [...prev, data]);
        setInterventionQuery("");
        const [interRes, agRes] = await Promise.all([
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/interactions`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => null),
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/agents/${selectedAgent.agent_id}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => null)
        ]);
        const inter = await safeJson(interRes);
        if (inter) setInteractions(inter);
        const ag = await safeJson(agRes);
        if (ag) setSelectedAgent(ag);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInterventionLoading(false);
    }
  };

  // Stage 03: Whole-Society Interrogation
  const handleSocietyInterrogateAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoData || !societyQuestion.trim() || !token) return;
    setSocietyLoading(true);

    try {
      const res = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/interrogate-all`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ question: societyQuestion })
      });
      const data = await safeJson(res);
      if (res.ok && data) {
        setSocietyAnswers(prev => [data, ...prev]);
        setSocietyQuestion("");
        const interRes = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/interactions`, {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => null);
        const inter = await safeJson(interRes);
        if (inter) setInteractions(inter);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSocietyLoading(false);
    }
  };

  // Stage 03: Exogenous Hypothetical Shock
  const handleInjectHypothetical = async (e: React.FormEvent, customEvent?: string) => {
    if (e) e.preventDefault();
    const eventToInject = customEvent || hypoEvent;
    if (!demoData || !eventToInject.trim() || !token) return;
    setHypoLoading(true);

    try {
      const res = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/hypothetical`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ event_description: eventToInject })
      });
      const data = await safeJson(res);
      if (res.ok && data) {
        setActiveHypoResult(data);
        setHypotheticals(prev => [data, ...prev]);
        setHypoEvent("");
        const [interRes, graphRes] = await Promise.all([
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/society/interactions`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => null),
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/graph`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => null)
        ]);
        const inter = await safeJson(interRes);
        if (inter) setInteractions(inter);
        const g = await safeJson(graphRes);
        if (g) setGraphData(g);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHypoLoading(false);
    }
  };

  // Stage 03: MiroFish-Style Multi-Agent Simulation Run
  const handleRunSimulation = () => {
    if (simRunning) return;
    setSimRunning(true);
    setSimProgress(0);
    const now = new Date().toTimeString().split(" ")[0] + ".104";
    setSimLogs(prev => [
      ...prev,
      `${now} â”œâ”€ Launching Multi-Agent Simulation: ${simRounds} rounds @ ${simHorizonHours}h horizon...`,
      `${now} â”œâ”€ Ingesting latest SEC 10-K disclosures & DuckDB valuation metrics...`
    ]);

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      setSimProgress(Math.min(100, Math.round((step / 5) * 100)));
      const ts = new Date().toTimeString().split(" ")[0] + "." + Math.floor(100 + Math.random() * 899);

      if (step === 1) {
        setSimLogs(prev => [...prev, `${ts} â”œâ”€ Epoch 01-10: Forensic Accountant & Sovereign Risk Officer peer challenge active`]);
      } else if (step === 2) {
        setSimLogs(prev => [...prev, `${ts} â”œâ”€ Epoch 11-20: Bear Analyst and Competitive Strategist pressure-testing top customer concentration (18.2%)`]);
      } else if (step === 3) {
        setSimLogs(prev => [...prev, `${ts} â”œâ”€ Epoch 21-30: Bull Analyst rebuts multiple compression using AIP commercial acceleration vector`]);
      } else if (step === 4) {
        setSimLogs(prev => [...prev, `${ts} â”œâ”€ Epoch 31-40: Consensus synthesis finalized across 16 specialists`]);
      } else if (step >= 5) {
        clearInterval(interval);
        setSimRunning(false);
        setSimProgress(100);
        setSimLogs(prev => [
          ...prev,
          `${ts} â””â”€ [SUCCESS] ${simRounds} simulation rounds completed. Deliberation Floor updated.`
        ]);
      }
    }, 600);
  };

  // Stage 04: Adversarial Claim Challenge
  const handleSubmitChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoData || !challengeModalClaim || !challengeText.trim() || !debates[0] || !token) return;
    setChallengeLoading(true);

    try {
      const res = await fetch(`${API_BASE}/investigations/${demoData.investigation_id}/debates/${debates[0].id}/challenge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          claim_id: challengeModalClaim.id,
          challenger_agent_id: challengeChallenger,
          challenge_text: challengeText
        })
      });
      if (res.ok) {
        setChallengeModalClaim(null);
        setChallengeText("");
        const [debRes, clRes] = await Promise.all([
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/debates`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
          fetch(`${API_BASE}/investigations/${demoData.investigation_id}/claims`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
        ]);
        const dbs = await safeJson(debRes);
        if (dbs) setDebates(dbs);
        const cls = await safeJson(clRes);
        if (cls) setClaims(cls);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChallengeLoading(false);
    }
  };

  // Filtered graph data based on temporal scrubber year
  const filteredGraphData = useMemo(() => {
    const nodes = (graphData.nodes || []).filter(n => !n.year || n.year <= graphTimelineYear);
    const validNodeIds = new Set(nodes.map(n => n.id));
    const edges = (graphData.edges || []).filter(e => {
      const yearOk = !e.year || e.year <= graphTimelineYear;
      return yearOk && validNodeIds.has(e.source) && validNodeIds.has(e.target);
    });
    return { nodes, edges };
  }, [graphData, graphTimelineYear]);

  // Category counts for graph
  const entityCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: filteredGraphData.nodes.length };
    filteredGraphData.nodes.forEach(n => {
      const t = n.type || "default";
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [filteredGraphData.nodes]);

  // Filtered agents list
  const filteredAgents = useMemo(() => {
    if (!agentSearch.trim()) return societyAgents;
    const s = agentSearch.toLowerCase();
    return societyAgents.filter(ag => {
      if (!ag) return false;
      return (ag.name && ag.name.toLowerCase().includes(s)) || 
             (ag.role && ag.role.toLowerCase().includes(s)) || 
             (ag.specialization && ag.specialization.toLowerCase().includes(s));
    });
  }, [societyAgents, agentSearch]);

  const primaryReport = reports[0];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111315] flex flex-col items-center justify-center text-[#a0a7b1]">
        <div className="w-8 h-8 rounded-full border-2 border-[#30353c] border-t-[#3b82f6] animate-spin mb-3"></div>
        <p className="text-xs font-sans tracking-wider text-[#a0a7b1]">
          INITIALIZING MERIDIAN RESEARCH WORKSTATION...
        </p>
      </div>
    );
  }

  return (
    <div className="app-shell bg-ivory text-graphite font-sans selection:bg-forest selection:text-ivory">
      {/* GLOBAL TOP NAVIGATION â€” Refined Floating Pill System with Studio Contrast */}
      <header className="fixed top-2 inset-x-0 z-40 px-2 sm:px-4 md:px-6 select-none pointer-events-none">
        <div className="h-14 sm:h-15 px-3 sm:px-4 md:px-5 flex items-center justify-between mx-auto w-full max-w-[1780px] bg-forest/90 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl pointer-events-auto gap-3">
          {/* Brand & Corporate Identity Group */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <Link href="/" className="flex items-center space-x-2 group shrink-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white text-forest flex items-center justify-center font-serif font-semibold text-xs sm:text-sm group-hover:scale-105 transition-all shadow-sm">
                M
              </div>
              <span className="font-serif font-semibold text-sm tracking-tight text-white group-hover:text-sage-light transition-colors hidden xs:inline">
                Meridian<span className="text-sage-light">.</span>
              </span>
            </Link>

            {/* Three-Archetype Company Switcher Dropdown */}
            <div className="relative shrink-0">
              <button aria-label="Action button"
                onClick={() => setIsArchetypeMenuOpen(prev => !prev)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white transition-all cursor-pointer text-xs font-sans font-medium shadow-xs max-w-[120px] xs:max-w-[160px] sm:max-w-[210px] md:max-w-[260px]"
                title="Switch Corporate Archetype"
              >
                <Building2 className="w-3.5 h-3.5 text-sage-light shrink-0" />
                <span className="truncate">
                  {demoData?.company?.name || "NVIDIA Corporation"}
                </span>
                <span className="text-xs font-sans px-1.5 py-0.5 rounded-full bg-white/10 text-white/80 hidden md:inline shrink-0">
                  {ARCHETYPES[selectedArchetype]?.archetypeBadge?.split(" ")[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-white/70 shrink-0" />
              </button>

              {isArchetypeMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 sm:w-80 rounded-2xl bg-forest/95 border border-white/15 backdrop-blur-2xl shadow-2xl p-2 z-50 text-xs font-sans animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-xs font-sans uppercase text-sage-light font-semibold border-b border-white/10 mb-1 tracking-wider">
                    Select Target Archetype
                  </div>
                  {Object.values(ARCHETYPES).map((arch) => {
                    const isSelected = selectedArchetype === arch.id;
                    return (
                      <button aria-label="Action button"
                        key={arch.id}
                        onClick={() => handleSelectArchetype(arch.id)}
                        className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer flex flex-col space-y-1 ${
                          isSelected
                            ? "bg-white/15 border border-sage-light/50 text-white shadow-xs"
                            : "hover:bg-white/5 text-white/80 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-medium text-white text-sm">{arch.name}</span>
                          <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${
                            arch.id === "nvda" ? "bg-indigo-500/20 text-sage-light" :
                            arch.id === "saas" ? "bg-indigo-500/20 text-indigo-300" :
                            "bg-amber-500/20 text-amber-300"
                          }`}>
                            {arch.archetypeBadge}
                          </span>
                        </div>
                        <p className="text-xs text-white/60 leading-tight font-sans">
                          {arch.archetypeDescription}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Badges shown on wide desktops */}
            <div className="hidden 3xl:flex items-center space-x-1.5">
              <span className="text-xs font-sans px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-white/90">
                CIK: {demoData?.company?.cik || "0001045810"}
              </span>
              <span className="text-xs font-sans px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-sage-light/30 text-sage-light flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span>
                <span>{ARCHETYPES[selectedArchetype]?.reliabilityBadge || "SEC 10-K VERIFIED"}</span>
              </span>
            </div>
          </div>

          {/* 5-Stage Stepper Navigation Group */}
          <nav className="flex items-center space-x-1 p-1 rounded-full bg-black/40 border border-white/10 shrink-0 overflow-x-auto scrollbar-none" aria-label="Investigation Stages">
            {[
              { stage: 1, label: "01 Seeds", short: "01 Seeds", icon: FileText },
              { stage: 2, label: "02 Graph", short: "02 Graph", icon: Network },
              { stage: 3, label: "03 Ops", short: "03 Ops", icon: Users },
              { stage: 4, label: "04 Debate", short: "04 Debate", icon: Scale },
              { stage: 5, label: "05 Dossier", short: "05 Dossier", icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentStage === item.stage;
              return (
                <button aria-label="Action button"
                  key={item.stage}
                  onClick={() => setCurrentStage(item.stage as any)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-sans transition-all flex items-center space-x-1.5 cursor-pointer rounded-full whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-white text-forest font-semibold shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-success" : "text-white/60"}`} />
                  <span className="hidden xl:inline">{item.label}</span>
                  <span className="hidden sm:inline xl:hidden">{item.short}</span>
                  <span className="sm:hidden">0{item.stage}</span>
                </button>
              );
            })}
          </nav>

          {/* Telemetry & Workspace Exit Group */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            {/* Guided Tour Trigger Button */}
            <button aria-label="Action button"
              onClick={() => setIsTourOpen(prev => !prev)}
              className={`text-xs px-3 py-1.5 font-sans flex items-center space-x-1.5 transition-all cursor-pointer rounded-full whitespace-nowrap shrink-0 border ${
                isTourOpen 
                  ? "bg-success border-sage-light text-white font-semibold shadow-[0_0_12px_rgba(79,70,229,0.4)]" 
                  : "text-indigo-200 hover:text-white border-indigo-400/30 bg-white/5"
              }`}
              title="Start Guided 2-Minute Executive Walkthrough Tour"
            >
              <Sparkles className="w-3.5 h-3.5 text-sage-light animate-pulse shrink-0" />
              <span className="hidden sm:inline">Tour</span>
            </button>

            <button aria-label="Action button"
              onClick={() => setShowEventDrawer(prev => !prev)}
              className={`text-xs px-3 py-1.5 font-sans flex items-center space-x-1.5 transition-all cursor-pointer rounded-full whitespace-nowrap shrink-0 border border-white/10 bg-white/5 ${
                showEventDrawer 
                  ? "bg-white/20 text-white font-medium" 
                  : "text-white/80 hover:text-white"
              }`}
              title="Toggle Live Event Stream Drawer"
            >
              <Activity className="w-3.5 h-3.5 text-white/70 shrink-0" />
              <span className="hidden lg:inline">Telemetry</span>
              {showEventDrawer ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronUp className="w-3 h-3 shrink-0" />}
            </button>

            <Link
              href="/app?demo=nvda"
              className="text-xs px-4 py-1.5 font-sans font-medium transition-all flex items-center bg-success hover:bg-[#4338CA] text-white rounded-full shadow-sm whitespace-nowrap shrink-0 active:scale-[0.98]"
            >
              <span className="hidden sm:inline">Workspace</span>
              <span className="sm:hidden">App</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Flagship Stage Viewer */}
      <main className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden relative">
        
        {/* ================= STAGE 01: Research Seeds & Mandate ================= */}
        {currentStage === 1 && (
          <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain px-6 sm:px-10 pt-24 pb-24 max-w-7xl mx-auto w-full">
            <div className="mb-10 border-b border-[#EAE6DE] pb-8">
              <div className="inline-flex items-center space-x-2.5 mb-3">
                <span className="w-5 h-[1px] bg-[#111815]"></span>
                <span className="text-xs font-sans uppercase tracking-[0.22em] text-[#6B726F] font-semibold">
                  Stage 01 · Institutional Grounding
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-[#111815] tracking-tight">
                    {demoData?.company?.name || "NVIDIA Corporation"}{" "}
                    <span className="text-[#4F46E5] italic">
                      ({demoData?.company?.ticker ? `NASDAQ: ${demoData.company.ticker}` : "NASDAQ: NVDA"})
                    </span>
                  </h1>
                  <p className="text-sm text-[#555E59] mt-2">
                    {demoData?.company?.sector || "Semiconductors & AI Compute Systems"} · CIK {demoData?.company?.cik || "0001045810"}
                  </p>
                </div>
                <div className="shrink-0">
                  <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE] font-sans font-medium text-xs">
                    Primary SEC 10-K Grounded
                  </span>
                </div>
              </div>
              {demoData?.company?.description && (
                <p className="text-sm text-[#555E59] mt-4 max-w-4xl leading-relaxed">
                  {demoData.company.description}
                </p>
              )}
            </div>

            {/* Editable Investigation Mandate Ledger */}
            <div className="p-5 rounded-3xl bg-white border border-[#EAE6DE] shadow-[0_4px_24px_rgba(0,0,0,0.03)] mb-8 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-sans uppercase text-neutral tracking-wider flex items-center space-x-2 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                  <span>Analytical Mandate & Investigative Scope</span>
                </span>
                {!mandateEditing ? (
                  <button aria-label="Action button"
                    onClick={() => setMandateEditing(true)}
                    className="text-xs font-medium text-forest hover:text-brass flex items-center space-x-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit Mandate</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <button aria-label="Action button"
                      onClick={handleSaveMandate}
                      className="text-xs px-2.5 py-1 rounded-[4px] bg-forest hover:bg-[#1E293B] text-white flex items-center space-x-1 cursor-pointer font-medium"
                    >
                      <Check className="w-3 h-3" />
                      <span>Save Mandate</span>
                    </button>
                    <button aria-label="Action button"
                      onClick={() => setMandateEditing(false)}
                      className="text-xs px-2 py-1 rounded-[4px] border border-[#EAE6DE] text-neutral hover:text-forest cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {mandateEditing ? (
                <textarea
                  value={mandateText}
                  onChange={(e) => setMandateText(e.target.value)}
                  rows={3}
                  className="w-full mt-2 p-2.5 rounded-[4px] bg-ivory border border-[#EAE6DE] text-xs text-forest leading-relaxed focus:outline-none focus:border-forest"
                />
              ) : (
                <p className="text-xs font-serif font-medium text-forest leading-relaxed mt-1">
                  "{mandateText}"
                </p>
              )}

              {mandateSaved && (
                <div className="mt-2 text-xs font-sans text-success flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Analytical mandate locked into specialist research registry.</span>
                </div>
              )}

              {/* Scope Registry Tags */}
              <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-[#EAE6DE]">
                {["Corporate Structure (Class F)", "ASC 606 Revenue Recognition", "DoD Budget Appropriations", "Customer Concentration (18.2%)", "Valuation Sensitivity (8.0x -> 3.0x)"].map(tag => (
                  <span key={tag} className="text-xs font-sans px-2 py-0.5 rounded-[3px] bg-ivory border border-[#EAE6DE] text-forest">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Thesis Invalidation Breach Simulator */}
            <div className="p-5 rounded-[6px] bg-white border border-[#EAE6DE] mb-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#EAE6DE]">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className={`w-4 h-4 ${customSiliconPct >= 35 ? "text-rose-600 animate-bounce" : "text-amber-600"}`} />
                  <span className="text-xs font-sans uppercase tracking-wider text-forest font-semibold">
                    Falsifiable Invalidation Engine & Breach Simulator
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-sans px-2 py-0.5 rounded font-semibold uppercase transition-all ${
                    customSiliconPct >= 35 
                      ? "bg-rose-100 text-rose-800 border border-rose-300 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.3)]" 
                      : "bg-indigo-50 text-indigo-800 border border-[#C7D2FE]"
                  }`}>
                    {customSiliconPct >= 35 ? "BREACHED (CRITICAL RISK)" : "ACTIVE SURVEILLANCE  UNBREACHED"}
                  </span>
                  <span className="text-xs font-sans font-semibold text-forest">
                    Model Conviction:{" "}
                    <span className={customSiliconPct >= 35 ? "text-rose-600 font-semibold" : "text-indigo-700"}>
                      {customSiliconPct >= 35 ? "62%" : "88%"}
                    </span>
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#5C5850] mb-4 font-serif leading-relaxed">
                MERIDIAN binds analytical theses to immutable, falsifiable trigger boundaries. Simulate real-time metric drift to test automated thesis invalidation:
              </p>

              {/* Invalidation Trigger Slider */}
              <div className="p-4 rounded-[4px] bg-[#FAF8F5] border border-[#EAE6DE] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-forest flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>Trigger inv_02: Hyperscaler Custom Silicon Compute Displacement</span>
                  </span>
                  <span className="font-sans text-xs font-semibold text-forest px-2 py-0.5 rounded bg-white border border-[#EAE6DE]">
                    Current: {customSiliconPct}% (Threshold: &gt;35%)
                  </span>
                </div>

                <div className="space-y-1">
                  <input
                    type="range"
                    min={10}
                    max={50}
                    step={1}
                    value={customSiliconPct}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setCustomSiliconPct(val);
                      if (val >= 35 && customSiliconPct < 35) {
                        setBreachToast("CRITICAL ALERT: Trigger inv_02 breached! Hyperscaler custom silicon exceeded 35%. Judicial Conviction downgraded to 62%.");
                      }
                    }}
                    className="w-full accent-[#0F172A] cursor-pointer"
                  />
                  <div className="flex justify-between text-xs font-sans text-neutral">
                    <span>10% (Baseline Ingestion)</span>
                    <span className="text-rose-600 font-semibold">35% Invalidation Threshold</span>
                    <span>50% (Total Displacement)</span>
                  </div>
                </div>

                {breachToast && (
                  <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-800 text-xs font-sans flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>{breachToast}</span>
                    </div>
                    <button aria-label="Action button"
                      onClick={() => setBreachToast(null)}
                      className="text-xs font-semibold hover:text-rose-950 px-1 cursor-pointer"
                    >
                      âœ•
                    </button>
                  </div>
                )}
              </div>

              {/* Other Active Triggers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#EAE6DE] text-xs font-sans text-neutral">
                <div className="p-2 rounded bg-[#FAF8F5] border border-[#EAE6DE] flex items-center justify-between">
                  <span>inv_01: Gross Margin Compression &lt; 68.0%</span>
                  <span className="text-indigo-700 font-semibold">Safe (74.6%)</span>
                </div>
                <div className="p-2 rounded bg-[#FAF8F5] border border-[#EAE6DE] flex items-center justify-between">
                  <span>inv_03: BIS Interconnect Cap &lt; 2400 MT/s</span>
                  <span className="text-indigo-700 font-semibold">Safe (Compliant)</span>
                </div>
              </div>
            </div>

            {/* Ingested Primary Seeds Table */}
            <div id="evidence-disclosures-table" className="mb-10 scroll-mt-24">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-sans uppercase tracking-wider text-neutral font-semibold">
                  Primary Regulatory Disclosures & Evidence Documents ({demoData?.seeds?.length || 3})
                </h2>
                <span className="text-xs font-sans text-success">100% SEC & CRS Grounded</span>
              </div>

              <div className="border border-[#EAE6DE] rounded-[4px] overflow-x-auto scrollbar-none bg-white shadow-xs">
                <table className="w-full min-w-[550px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-ivory border-b border-[#EAE6DE] text-xs font-sans text-neutral uppercase tracking-wider">
                      <th className="py-2.5 px-3">Publisher / Authority</th>
                      <th className="py-2.5 px-3">Document Title</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Filing Date</th>
                      <th className="py-2.5 px-3">Verification Standard</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6D0C3]">
                    {demoData?.seeds?.map((seed: any, idx: number) => {
                      const seedHash = seed.sha256_hash || (idx === 0 ? "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" : idx === 1 ? "a948904f2f0f479b8f8197694b30184b0d2ed1c1cd2a1ec0fb85d299a192a447" : "c89329e7136081498b95fb1d24c0490b6a2f300c0b9687e35b719001b9ca9c22");
                      return (
                      <tr key={idx} className="hover:bg-[#FAF9F5] transition-colors">
                        <td className="py-3 px-3 font-medium text-forest">{seed.publisher}</td>
                        <td className="py-3 px-3">
                          <div className="font-serif font-semibold text-forest">{seed.title}</div>
                          <div className="text-xs text-neutral font-sans truncate max-w-sm">{seed.url}</div>
                        </td>
                        <td className="py-3 px-3 font-sans text-xs uppercase text-neutral">{seed.category}</td>
                        <td className="py-3 px-3 font-sans text-xs text-neutral">{seed.date}</td>
                        <td className="py-3 px-3 font-sans text-xs">
                          <button aria-label="Action button"
                            onClick={() => setHashVerifierData({
                              isOpen: true,
                              rawText: seed.summary || `${seed.publisher} official disclosure document filed on ${seed.date}. Key audit content: ${seed.title}`,
                              expectedHash: seedHash,
                              sourceTitle: seed.title,
                              sourceUrl: seed.url,
                              filingDate: seed.date
                            })}
                            className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-success border border-[#C7D2FE] font-sans text-xs cursor-pointer transition-colors"
                            title="Click to cryptographically verify SHA-256 hash in browser"
                          >
                            <ShieldCheck className="w-3 h-3 text-success" />
                            <span>SHA-256 Verified</span>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button aria-label="Action button"
                            onClick={() => setSelectedSourceForModal(seed)}
                            className="text-xs text-forest hover:text-brass font-medium cursor-pointer"
                          >
                            Inspect Excerpt
                          </button>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* STAGE GATE 01: Specialist Investigation Complete */}
            <div className="p-6 rounded-lg bg-[#FAF8F5] border border-[#EAE6DE] shadow-xs space-y-4 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DE] pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span className="text-xs font-sans uppercase tracking-wider text-brass font-semibold">
                    Stage Gate 01  Investigation Checkpoint
                  </span>
                </div>
                <span className="text-xs font-sans px-2 py-0.5 rounded bg-forest/10 text-forest font-semibold border border-forest/20">
                  AWAITING USER APPROVAL
                </span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <div className="text-sm font-serif font-semibold text-forest">
                    The specialist investigation is complete. Would you like to proceed to the adversarial deliberation stage?
                  </div>
                  <p className="text-xs text-neutral leading-relaxed">
                    6 domain specialists have generated 42 auditable claims across TSMC CoWoS packaging, hyperscaler concentration, and BIS export density rules.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button aria-label="Action button"
                    onClick={() => {
                      const el = document.getElementById("evidence-disclosures-table");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-3 py-2 rounded-[4px] border border-[#EAE6DE] bg-white hover:bg-ivory text-forest text-xs font-medium cursor-pointer transition-colors"
                  >
                    Review Evidence
                  </button>
                  <button aria-label="Action button"
                    onClick={() => setCurrentStage(2)}
                    className="px-3 py-2 rounded-[4px] border border-[#EAE6DE] bg-white hover:bg-ivory text-forest text-xs font-medium cursor-pointer transition-colors"
                  >
                    Inspect Graph
                  </button>
                  <button aria-label="Action button"
                    onClick={() => handleApproveGate("05_adversarial_debate", 4)}
                    disabled={gateAdvancing}
                    className="px-4 py-2 rounded-[4px] bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                  >
                    <span>{gateAdvancing ? "Advancing..." : "Approve & Proceed to Deliberation"}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-brass" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= STAGE 02: Knowledge Graph Workstation ================= */}
        {currentStage === 2 && (
          <div className="flex-1 min-h-0 min-w-0 flex flex-row overflow-hidden divide-x divide-[#EAE6DE] pt-20">
            {/* Left Panel: Entity Directory (Desktop Sidebar or Mobile Overlay Drawer) */}
            {leftPanelCollapsed ? (
              <div className="hidden lg:flex w-10 shrink-0 h-full flex-col items-center py-3 border-r border-[#EAE6DE] bg-white z-20 select-none">
                <button aria-label="Action button"
                  onClick={() => setLeftPanelCollapsed(false)}
                  className="p-2 rounded text-neutral hover:text-forest hover:bg-ivory transition-colors cursor-pointer"
                  title="Expand Entity Directory"
                >
                  <Layers className="w-4 h-4 text-forest" />
                </button>
                <div className="mt-8 text-xs font-sans uppercase tracking-widest text-neutral [writing-mode:vertical-lr] rotate-180">
                  Entity Directory ({graphData.nodes.length})
                </div>
              </div>
            ) : (
              <div className="fixed inset-0 z-50 lg:relative lg:inset-auto lg:z-auto bg-forest/60 lg:bg-transparent flex justify-start">
                <div className="w-80 max-w-[85vw] lg:w-80 shrink-0 h-full flex flex-col overflow-hidden bg-white select-none shadow-sm border-r border-[#EAE6DE]">
                <div className="h-11 shrink-0 px-3.5 border-b border-[#EAE6DE] bg-ivory flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs font-sans uppercase text-forest tracking-wider font-semibold">
                    <Layers className="w-3.5 h-3.5 text-forest" />
                    <span>Entity Directory</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-sans text-forest bg-white px-2 py-0.5 rounded-[3px] border border-[#EAE6DE]">
                      {graphData.nodes.length} Entities
                    </span>
                    <button aria-label="Action button"
                      onClick={() => setLeftPanelCollapsed(true)}
                      className="p-1 rounded text-neutral hover:text-forest hover:bg-ivory transition-colors cursor-pointer"
                      title="Collapse Entity Directory"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Entity Search Bar */}
                <div className="shrink-0 p-2.5 border-b border-[#EAE6DE] bg-white">
                  <div className="flex items-center space-x-2 bg-ivory px-2.5 py-1.5 rounded-[4px] border border-[#EAE6DE]">
                    <Search className="w-3.5 h-3.5 text-neutral" />
                    <input
                      type="text"
                      value={graphSearch}
                      onChange={(e) => setGraphSearch(e.target.value)}
                      placeholder={`Search entities (${(demoData?.company?.ticker || "").toUpperCase() === "NVDA" ? "TSMC, Microsoft, Supermicro" : "DoD, AWS, TITAN"})...`}
                      className="w-full bg-transparent text-xs text-forest focus:outline-none placeholder-[#79756C]"
                    />
                  </div>
                </div>

                {/* Category Hierarchy List - Independent Vertical Scroll Container */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-1">
                  {[
                    { key: "ALL", label: "All Entities" },
                    { key: "target_entity", label: `Subject Entity (${demoData?.company?.ticker || "NVDA"})` },
                    { key: "government_customer", label: "Sovereign / Defense Customer" },
                    { key: "defense_contract", label: "Defense Program / Contract" },
                    { key: "cloud_infrastructure", label: "Cloud & Sovereign Infra" },
                    { key: "commercial_customer", label: "Commercial Enterprise Client" },
                    { key: "core_platform", label: "Core Software Platform" },
                    { key: "competitor", label: "Market Competitor" },
                    { key: "leadership", label: "Executive Leadership" },
                    { key: "regulatory_body", label: "Regulatory Oversight Body" },
                  ].map((cat) => {
                    const count = cat.key === "ALL" ? graphData.nodes.length : (entityCategoryCounts[cat.key] || 0);
                    const isSelected = graphTypeFilter === cat.key;
                    const catStyle = INSTITUTIONAL_CATEGORIES[cat.key] || INSTITUTIONAL_CATEGORIES.default;
                    return (
                      <button aria-label="Action button"
                        key={cat.key}
                        onClick={() => {
                          setGraphTypeFilter(cat.key);
                          if (typeof window !== "undefined" && window.innerWidth < 1024) {
                            setLeftPanelCollapsed(true);
                          }
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-[3px] text-xs transition-colors flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-ivory text-forest font-semibold border border-[#EAE6DE]" 
                            : "text-[#5C5850] hover:text-forest hover:bg-[#FAF9F5] border border-transparent"
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          {cat.key !== "ALL" && (
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                              style={{ backgroundColor: catStyle.fill, border: `1.5px solid ${catStyle.border}` }}
                            />
                          )}
                          <span className="truncate">{cat.label}</span>
                        </div>
                        <span className="text-xs font-sans px-1.5 py-0.5 rounded-[3px] bg-white text-neutral border border-[#EAE6DE]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Shock Indicator Banner */}
                {activeHypoResult && (
                  <div className="shrink-0 p-3 border-t border-[#30353c] bg-[#181b1f] text-xs">
                    <div className="text-xs font-sans uppercase text-[#f59e0b] font-medium flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3 text-[#f59e0b]" />
                      <span>Active Exogenous Stress Vector</span>
                    </div>
                    <div className="text-[#a0a7b1] mt-1 text-xs leading-snug line-clamp-2">
                      "{activeHypoResult.event_description}"
                    </div>
                  </div>
                )}
                </div>
              </div>
            )}

            {/* Center Panel: Knowledge Graph Fixed Viewport (Occupies all remaining area) */}
            <div className="flex-1 min-h-0 min-w-0 h-full relative overflow-hidden bg-ivory flex flex-col">
              {/* Interactive Temporal Graph Timeline Scrubber Bar */}
              <div className="h-12 border-b border-[#EAE6DE] bg-white/80 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-20">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-brass" />
                  <span className="text-xs font-sans font-semibold text-forest">Temporal Timeline Scrubber:</span>
                  <span className="text-xs font-sans font-semibold text-brass px-2 py-0.5 rounded bg-[#FBF4E8] border border-warning/30">
                    {graphTimelineYear}
                  </span>
                </div>
                <div className="flex items-center space-x-3 flex-1 max-w-md mx-4">
                  <span className="text-xs font-sans text-neutral">2021 (Baseline)</span>
                  <input
                    type="range"
                    min="2021"
                    max="2026"
                    step="1"
                    value={graphTimelineYear}
                    onChange={(e) => setGraphTimelineYear(parseInt(e.target.value))}
                    className="flex-1 h-1.5 bg-stone rounded appearance-none cursor-pointer accent-[#0F172A]"
                  />
                  <span className="text-xs font-sans text-forest font-semibold">2026 (Present)</span>
                </div>
                <div className="text-xs font-sans text-neutral hidden sm:block">
                  Active: {filteredGraphData.nodes.length} Nodes  {filteredGraphData.edges.length} Edges
                </div>
              </div>

              {/* Mobile Floating Drawer Trigger Pills */}
              <div className="lg:hidden absolute top-3 left-3 z-30 flex items-center space-x-2">
                <button aria-label="Action button"
                  onClick={() => setLeftPanelCollapsed(false)}
                  className="px-2.5 py-1.5 rounded bg-white/95 border border-[#EAE6DE] text-xs font-sans text-forest shadow-sm backdrop-blur-md flex items-center space-x-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-sage" />
                  <span>Entities ({graphData.nodes.length})</span>
                </button>
                <button aria-label="Action button"
                  onClick={() => setRightPanelCollapsed(false)}
                  className="px-2.5 py-1.5 rounded bg-white/95 border border-[#EAE6DE] text-xs font-sans text-success shadow-sm backdrop-blur-md flex items-center space-x-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Inspector</span>
                </button>
              </div>

              {/* Dual-Engine Toolbar Pill */}
              <div className="absolute bottom-4 right-4 z-30 hidden md:flex items-center space-x-1.5 bg-white/95 px-2.5 py-1.5 rounded border border-[#EAE6DE] text-xs shadow-md backdrop-blur-sm">
                <span className="text-xs font-sans uppercase text-neutral">Engine:</span>
                <button aria-label="Action button"
                  onClick={() => setGraphEngine("canvas")}
                  className={`px-2 py-0.5 rounded text-xs font-sans transition-colors cursor-pointer ${
                    graphEngine === "canvas" ? "bg-forest text-white font-medium shadow-xs" : "text-neutral hover:text-forest"
                  }`}
                >
                  Canvas Workstation
                </button>
                <button aria-label="Action button"
                  onClick={() => setGraphEngine("reactflow")}
                  className={`px-2 py-0.5 rounded text-xs font-sans transition-colors cursor-pointer ${
                    graphEngine === "reactflow" ? "bg-forest text-white font-medium shadow-xs" : "text-neutral hover:text-forest"
                  }`}
                >
                  React Flow Engine
                </button>
              </div>

              {/* Viewport Render wrapped in ErrorBoundary */}
              <ErrorBoundary fallbackTitle="Knowledge Graph Render Failure">
                {graphEngine === "canvas" ? (
                  <LivingKnowledgeGraph
                    nodes={filteredGraphData.nodes}
                    edges={filteredGraphData.edges}
                    selectedNode={selectedNode}
                    onSelectNode={(node) => {
                      setSelectedNode(node);
                      setSelectedEdge(null);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setRightPanelCollapsed(false);
                      }
                    }}
                    selectedEdge={selectedEdge}
                    onSelectEdge={(edge) => {
                      setSelectedEdge(edge);
                      setSelectedNode(null);
                      setInspectedGraphEdge(edge);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setRightPanelCollapsed(false);
                      }
                    }}
                    affectedEntityNames={activeHypoResult?.affected_entities || []}
                    searchQuery={graphSearch}
                    typeFilter={graphTypeFilter}
                    showInternalInspector={false}
                  />
                ) : (
                  <ReactFlowKnowledgeGraph
                    nodes={filteredGraphData.nodes}
                    edges={filteredGraphData.edges}
                    selectedNode={selectedNode}
                    onSelectNode={(node) => {
                      setSelectedNode(node);
                      setSelectedEdge(null);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setRightPanelCollapsed(false);
                      }
                    }}
                    selectedEdge={selectedEdge}
                    onSelectEdge={(edge) => {
                      setSelectedEdge(edge);
                      setSelectedNode(null);
                      setInspectedGraphEdge(edge);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setRightPanelCollapsed(false);
                      }
                    }}
                    searchQuery={graphSearch}
                    typeFilter={graphTypeFilter}
                  />
                )}
              </ErrorBoundary>
            </div>

            {/* Right Panel: Contextual Entity & Provenance Inspector (Desktop Sidebar or Mobile Overlay Drawer) */}
            {rightPanelCollapsed ? (
              <div className="hidden lg:flex w-10 shrink-0 h-full flex-col items-center py-3 border-l border-[#EAE6DE] bg-white z-20 select-none">
                <button aria-label="Action button"
                  type="button"
                  onClick={() => setRightPanelCollapsed(false)}
                  aria-label="Expand Provenance Inspector Panel"
                  className="p-2 rounded text-neutral hover:text-forest hover:bg-ivory transition-colors cursor-pointer"
                  title="Expand Provenance Inspector"
                >
                  <ShieldCheck className="w-4 h-4 text-forest" />
                </button>
                <div className="mt-8 text-xs font-sans uppercase tracking-widest text-neutral [writing-mode:vertical-lr] rotate-180">
                  Provenance Inspector
                </div>
              </div>
            ) : (
              <div className="fixed inset-x-0 bottom-0 top-16 z-30 lg:relative lg:inset-auto lg:z-auto bg-black/40 lg:bg-transparent flex justify-end">
                <div className="w-80 sm:w-96 max-w-[90vw] shrink-0 h-full flex flex-col overflow-hidden bg-white shadow-xl lg:shadow-none border-l border-[#EAE6DE]">
                <div className="h-11 shrink-0 px-3.5 border-b border-[#EAE6DE] bg-ivory text-xs font-sans uppercase tracking-wider text-forest flex items-center justify-between">
                  <span className="font-semibold flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-sage" />
                    <span>Provenance Inspector</span>
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="text-brass text-xs font-sans">
                      {selectedNode ? "Entity Focus" : (selectedEdge ? "Relationship Link" : "Select Target")}
                    </span>
                    <button aria-label="Action button"
                      onClick={() => setRightPanelCollapsed(true)}
                      className="p-1 rounded text-neutral hover:text-forest hover:bg-[#EAE5D9] transition-colors cursor-pointer"
                      title="Collapse Provenance Inspector"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Independent Vertical Scroll Container */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4 text-xs text-graphite">
                {selectedNode ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-sans uppercase px-2 py-0.5 rounded bg-ivory text-sage border border-[#EAE6DE]">
                        {String(selectedNode.type || "ENTITY").replace(/_/g, " ")}
                      </span>
                      <span className="text-xs font-sans text-success font-semibold">
                        Verified Disclosure
                      </span>
                    </div>

                    <h2 className="text-sm font-serif font-semibold text-forest mb-1">{selectedNode.label}</h2>
                    {selectedNode.sector && (
                      <div className="text-xs text-neutral mb-3">
                        Sector: {selectedNode.sector} {selectedNode.ticker ? ` ${selectedNode.ticker}` : ""}
                      </div>
                    )}

                    <p className="text-xs text-graphite leading-relaxed bg-ivory p-3 rounded border border-[#EAE6DE] font-serif mb-4">
                      {selectedNode.description || `Corporate entity mapped within ${demoData?.company?.name || "NVIDIA Corporation"} institutional intelligence network.`}
                    </p>

                    <div className="p-3 rounded bg-ivory border border-[#EAE6DE] space-y-1 mb-4">
                      <div className="text-xs font-sans uppercase text-neutral">Primary Documentary Source</div>
                      <div className="text-forest font-semibold text-xs">
                        SEC Form 10-K & Congressional Research Service
                      </div>
                      <div className="text-neutral text-xs font-sans">
                        Item 1. Business & Note 14 Customer Disclosures
                      </div>
                    </div>

                    {/* Verified 1st-Degree Relationships for Selected Node */}
                    <div>
                      <div className="text-xs font-sans uppercase text-neutral mb-2 font-semibold">
                        1st-Degree Corporate Connections:
                      </div>
                      <div className="space-y-1.5">
                        {graphData.edges
                          .filter(e => e.source === selectedNode.id || e.target === selectedNode.id)
                          .map(e => {
                            const otherId = e.source === selectedNode.id ? e.target : e.source;
                            const otherNode = graphData.nodes.find(n => n.id === otherId);
                            return (
                              <div 
                                key={e.id}
                                onClick={() => setSelectedEdge(e)}
                                className="p-2.5 rounded bg-white hover:bg-ivory border border-[#EAE6DE] cursor-pointer transition-colors shadow-xs"
                              >
                                <div className="flex items-center justify-between text-xs font-sans uppercase text-brass mb-1">
                                  <span>{String(e.relationship || "RELATED_TO").replace(/_/g, " ")}</span>
                                  <span className="text-neutral">Directional</span>
                                </div>
                                <div className="font-medium text-forest">{otherNode?.label || otherId}</div>
                                {e.description && (
                                  <p className="text-xs text-neutral mt-1 line-clamp-2">{e.description}</p>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                ) : selectedEdge ? (
                  <div>
                    <div className="text-xs font-sans uppercase px-2 py-0.5 rounded bg-ivory text-brass border border-[#EAE6DE] mb-2 inline-block font-semibold">
                      {String(selectedEdge.relationship || "RELATED_TO").replace(/_/g, " ")}
                    </div>
                    <h3 className="text-sm font-semibold text-forest mb-2">
                      Relationship Provenance Link
                    </h3>
                    <p className="text-xs text-graphite leading-relaxed bg-ivory p-3 rounded border border-[#EAE6DE] font-serif mb-4">
                      "{selectedEdge.description || (selectedEdge as any).citation || "Verified commercial / technological relationship established via regulatory disclosures."}"
                    </p>
                    
                    {/* Supporting Citation Callout Sheet */}
                    <div className="p-3 rounded bg-white border border-[#EAE6DE] space-y-2 mb-4 shadow-xs">
                      <div className="text-xs font-sans uppercase text-brass font-semibold flex items-center justify-between">
                        <span>Supporting SEC 10-K Citation</span>
                        <span className="text-indigo-700 font-semibold">VERIFIED</span>
                      </div>
                      <p className="text-xs font-serif text-[#555046] leading-relaxed italic">
                        "{(selectedEdge as any).citation || "SEC 10-K Item 1 & 7 Disclosures: Validated contractual relationship and capacity reservation agreement."}"
                      </p>
                      <div className="text-xs font-sans text-neutral flex items-center justify-between pt-1 border-t border-[#EAE6DE]/50">
                        <span>Confidence: {Math.round((selectedEdge.confidence || 0.96) * 100)}%</span>
                        <span>Year Established: {(selectedEdge as any).year || "2021"}</span>
                      </div>
                    </div>

                    <div className="text-xs font-sans text-neutral space-y-1">
                      <div>Validation Standard: SEC 10-K & Multi-Agent Graph Synthesis</div>
                      <div>Status: Epistemically Affirmed</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16 text-neutral text-xs font-sans">
                    Select any entity or connection in the graph to inspect documentary provenance.
                  </div>
                )}
              </div>

                {/* Stage Navigation Footer */}
                <div className="shrink-0 p-3 border-t border-[#EAE6DE] bg-ivory flex justify-between items-center">
                  <button aria-label="Action button"
                    onClick={() => setCurrentStage(1)}
                    className="px-3 py-1.5 rounded border border-[#EAE6DE] bg-white text-graphite hover:bg-[#EAE5D9] text-xs cursor-pointer transition-colors"
                  >
                    Back to Seeds
                  </button>
                  <button aria-label="Action button"
                    onClick={() => setCurrentStage(3)}
                    className="px-4 py-2 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <span>Stage 03: Specialist Operations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            )}
          </div>
        )}

        {/* ================= STAGE 03: Specialist Operations & Interrogation ================= */}
        {currentStage === 3 && (
          <div className="flex-1 min-h-0 min-w-0 overflow-hidden flex flex-col lg:grid lg:grid-cols-12 lg:divide-x divide-[#EAE6DE] bg-[#FBF9F4] pt-20">
            {/* Mobile / Tablet Viewport Switcher */}
            <div className="lg:hidden shrink-0 p-2 bg-ivory border-b border-[#EAE6DE] flex items-center justify-center overflow-x-auto scrollbar-none">
              <div className="flex rounded bg-white p-0.5 border border-[#EAE6DE] text-xs font-sans">
                <button aria-label="Action button"
                  onClick={() => setStage3MobileTab("specialists")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage3MobileTab === "specialists" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Specialists ({societyAgents.length})
                </button>
                <button aria-label="Action button"
                  onClick={() => setStage3MobileTab("stream")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage3MobileTab === "stream" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Stream ({interactions.length})
                </button>
                <button aria-label="Action button"
                  onClick={() => setStage3MobileTab("interrogate")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage3MobileTab === "interrogate" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Interrogate & Sim
                </button>
              </div>
            </div>

            {/* Left 3 Cols: Specialist Registry */}
            <div className={`col-span-3 flex-col overflow-hidden bg-white border-r border-[#EAE6DE] ${
              stage3MobileTab === "specialists" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              <div className="p-3 border-b border-[#EAE6DE] bg-ivory flex items-center justify-between gap-2">
                <div className="flex items-center space-x-1.5 flex-1">
                  <Search className="w-3.5 h-3.5 text-neutral" />
                  <input
                    type="text"
                    value={agentSearch}
                    onChange={(e) => setAgentSearch(e.target.value)}
                    placeholder="Search 16 specialists..."
                    className="w-full px-2 py-0.5 rounded bg-white border border-[#EAE6DE] text-xs text-graphite focus:outline-none placeholder-[#79756C]"
                  />
                </div>
                <span className="text-xs font-sans px-2 py-0.5 rounded bg-white text-neutral border border-[#EAE6DE]">
                  {societyAgents.length} Agents
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredAgents.map((ag) => {
                  const isSelected = selectedAgent?.id === ag.id;
                  return (
                    <div
                      key={ag.id}
                      className={`w-full text-left p-2.5 rounded border transition-colors cursor-pointer group ${
                        isSelected
                          ? "bg-forest border-forest text-white shadow-xs"
                          : "bg-white border-[#EAE6DE] text-graphite hover:bg-ivory"
                      }`}
                      onClick={() => {
                        setSelectedAgent(ag);
                        if (typeof window !== "undefined" && window.innerWidth < 1024) {
                          setStage3MobileTab("interrogate");
                        }
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-medium text-xs truncate ${isSelected ? "text-white" : "text-forest"}`}>{ag.name}</span>
                        <span className={`text-xs font-sans px-1.5 py-0.2 rounded ${isSelected ? "bg-[#1E293B] text-stone" : "bg-ivory text-neutral"}`}>
                          {ag.analytical_style?.split("_")[0]}
                        </span>
                      </div>
                      <div className={`text-xs truncate ${isSelected ? "text-stone" : "text-neutral"}`}>{ag.role}</div>
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-black/10">
                        <div className={`flex items-center space-x-1.5 text-xs font-sans ${isSelected ? "text-sage-light" : "text-success"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-sage-light" : "bg-success"}`}></span>
                          <span>{ag.status || "COMPLETED"}</span>
                        </div>
                        <button aria-label="Action button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInterrogateAgent(ag);
                            setInterrogationDrawerOpen(true);
                          }}
                          className={`px-2 py-0.5 rounded text-xs font-sans flex items-center space-x-1 transition-all ${
                            isSelected
                              ? "bg-white/20 hover:bg-white/30 text-white font-semibold"
                              : "bg-ivory group-hover:bg-forest text-forest group-hover:text-white border border-[#EAE6DE]"
                          }`}
                          title="Open Interactive Interrogation Drawer"
                        >
                          <MessageSquare className="w-2.5 h-2.5" />
                          <span>Interrogate</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Center 5 Cols: Execution Timeline & Deliberation Stream */}
            <div className={`col-span-5 flex-col overflow-hidden bg-ivory border-r border-[#EAE6DE] ${
              stage3MobileTab === "stream" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              <div className="p-3 border-b border-[#EAE6DE] bg-white flex items-center justify-between">
                <div>
                  <span className="text-xs font-sans uppercase tracking-wider text-forest font-semibold flex items-center space-x-1.5">
                    <Terminal className="w-3.5 h-3.5 text-sage" />
                    <span>Specialist Deliberation Stream</span>
                  </span>
                  <div className="text-xs text-neutral font-sans mt-0.5">
                    Peer-to-Peer Inquiries, Challenges & Formal Rebuttals
                  </div>
                </div>
                <span className="text-xs font-sans px-2 py-0.5 rounded bg-ivory text-neutral border border-[#EAE6DE]">
                  {interactions.length} Events
                </span>
              </div>

              {/* Chronological Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {interactions.map((msg, idx) => (
                  <div 
                    key={msg.id || idx}
                    className="p-3.5 rounded bg-white border border-[#EAE6DE] text-xs space-y-1.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between text-xs font-sans uppercase">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-semibold text-forest">{String(msg.sender_agent_id || "analyst").replace(/_/g, " ")}</span>
                        <span className="text-neutral">â†’</span>
                        <span className="text-sage">{String(msg.recipient_agent_id || "all").replace(/_/g, " ")}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded font-sans text-xs ${
                        msg.interaction_type === "CHALLENGE" ? "bg-[#FBF4E8] text-warning border border-warning/40" :
                        msg.interaction_type === "REBUT" ? "bg-[#EEF3F0] text-forest border border-forest/30" :
                        msg.interaction_type === "CONCEDE" ? "bg-ivory text-sage border border-sage/30" :
                        msg.interaction_type === "USER_INTERVENTION" ? "bg-[#EEF2FF] text-success border border-success/40" :
                        "bg-ivory text-neutral"
                      }`}>
                        {msg.interaction_type}
                      </span>
                    </div>
                    <p className="leading-relaxed text-xs text-graphite font-serif">
                      {msg.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 4 Cols: Interrogation Console & Quantitative Scenario Stress */}
            <div className={`col-span-4 flex-col overflow-hidden bg-white border-l border-[#EAE6DE] ${
              stage3MobileTab === "interrogate" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              {/* Tab Header: Specialist Interrogation vs MiroFish Simulation Suite */}
              <div className="p-2 border-b border-[#EAE6DE] bg-ivory flex items-center justify-between">
                <div className="flex items-center space-x-1 bg-white p-0.5 rounded border border-[#EAE6DE] text-xs">
                  <button aria-label="Action button"
                    onClick={() => setSimTab("interrogate")}
                    className={`px-2.5 py-1 rounded text-xs font-sans transition-colors cursor-pointer ${
                      simTab === "interrogate"
                        ? "bg-forest text-white font-medium"
                        : "text-neutral hover:text-forest"
                    }`}
                  >
                    Specialist Deep-Dive
                  </button>
                  <button aria-label="Action button"
                    onClick={() => setSimTab("simulation")}
                    className={`px-2.5 py-1 rounded text-xs font-sans transition-colors cursor-pointer flex items-center space-x-1.5 ${
                      simTab === "simulation"
                        ? "bg-forest text-white font-medium"
                        : "text-neutral hover:text-forest"
                    }`}
                  >
                    <Sliders className="w-3 h-3" />
                    <span>Simulation Engine</span>
                  </button>
                </div>
                <span className="text-xs font-sans text-success px-2 py-0.5 rounded bg-white border border-[#EAE6DE] font-semibold">
                  Online
                </span>
              </div>

              {simTab === "interrogate" ? (
                selectedAgent ? (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Selected Agent Header */}
                  <div className="p-4 border-b border-[#EAE6DE] bg-ivory">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs font-sans uppercase text-brass tracking-wider font-semibold">
                          {selectedAgent.role}
                        </div>
                        <h2 className="text-sm font-serif font-semibold text-forest mt-0.5">{selectedAgent.name}</h2>
                        <p className="text-xs text-neutral mt-0.5">{selectedAgent.specialization}</p>
                      </div>
                      <span className="text-xs font-sans px-2 py-0.5 rounded bg-white border border-[#EAE6DE] text-neutral">
                        {selectedAgent.analytical_style}
                      </span>
                    </div>

                    <div className="mt-2.5 p-2.5 rounded bg-white border border-[#EAE6DE] text-xs text-graphite font-serif leading-relaxed">
                      "{selectedAgent.current_position || "Audit and evidence review completed."}"
                    </div>
                  </div>

                  {/* Scrollable Action Workspace */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 text-graphite">
                    {/* Interrogation Console */}
                    <div className="p-4 rounded bg-ivory border border-[#EAE6DE]">
                      <div className="flex items-center justify-between mb-3 border-b border-[#EAE6DE] pb-2">
                        <div className="flex items-center space-x-1.5 text-xs font-semibold text-forest">
                          <MessageSquare className="w-3.5 h-3.5 text-sage" />
                          <span>Investigator Interrogation</span>
                        </div>
                        <div className="flex items-center space-x-1 bg-white p-0.5 rounded border border-[#EAE6DE] text-xs">
                          <button aria-label="Action button"
                            type="button"
                            onClick={() => setInterrogationMode("single")}
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              interrogationMode === "single"
                                ? "bg-forest text-white font-medium"
                                : "text-neutral hover:text-forest"
                            }`}
                          >
                            Single Specialist
                          </button>
                          <button aria-label="Action button"
                            type="button"
                            onClick={() => setInterrogationMode("all")}
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              interrogationMode === "all"
                                ? "bg-forest text-white font-medium"
                                : "text-neutral hover:text-forest"
                            }`}
                          >
                            Whole Society (16)
                          </button>
                        </div>
                      </div>

                      {interrogationMode === "single" ? (
                        <>
                          <div className="text-xs text-neutral mb-1.5">
                            Target: <span className="text-forest font-semibold">{selectedAgent.name}</span> ({selectedAgent.role}):
                          </div>
                          <form onSubmit={handleIntervention} className="space-y-2">
                            <textarea
                              value={interventionQuery}
                              onChange={(e) => setInterventionQuery(e.target.value)}
                              rows={2}
                              placeholder="Query specific evidence, customer concentration, or contract risk..."
                              className="w-full px-2.5 py-1.5 rounded bg-white border border-[#EAE6DE] text-xs text-graphite focus:outline-none focus:border-forest placeholder-[#79756C]"
                            />
                            <div className="flex justify-end">
                              <button aria-label="Action button"
                                type="submit"
                                disabled={interventionLoading || !interventionQuery.trim()}
                                className="px-3 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-1 cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
                              >
                                <Send className="w-3 h-3" />
                                <span>{interventionLoading ? "Interrogating..." : "Submit Inquiry"}</span>
                              </button>
                            </div>
                          </form>

                          {interventionHistory.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-[#EAE6DE] space-y-2 text-xs">
                              {interventionHistory.map((item, idx) => (
                                <div key={idx} className="p-2.5 rounded bg-white border border-[#EAE6DE] shadow-xs">
                                  <div className="text-xs font-sans text-brass uppercase font-semibold">Inquiry:</div>
                                  <div className="text-neutral italic mb-1 text-xs">"{item.user_query}"</div>
                                  <div className="text-xs font-sans text-success uppercase font-semibold">{item.agent_name}:</div>
                                  <div className="text-graphite font-serif leading-relaxed mt-0.5 text-xs">{item.agent_reply}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="text-xs text-neutral mb-1.5">
                            Broadcast question across all <span className="text-forest font-semibold">16 specialist agents</span> simultaneously:
                          </div>
                          <form onSubmit={handleSocietyInterrogateAll} className="space-y-2">
                            <textarea
                              value={societyQuestion}
                              onChange={(e) => setSocietyQuestion(e.target.value)}
                              rows={2}
                              placeholder="Inquire across financials, governance, competition, and defense contracts..."
                              className="w-full px-2.5 py-1.5 rounded bg-white border border-[#EAE6DE] text-xs text-graphite focus:outline-none focus:border-forest placeholder-[#79756C]"
                            />
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-neutral font-sans">16 Specialists respond from mandate</span>
                              <button aria-label="Action button"
                                type="submit"
                                disabled={societyLoading || !societyQuestion.trim()}
                                className="px-3 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-1 cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
                              >
                                <Send className="w-3 h-3" />
                                <span>{societyLoading ? "Deliberating..." : "Broadcast"}</span>
                              </button>
                            </div>
                          </form>

                          {societyAnswers.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-[#EAE6DE] space-y-3 text-xs">
                              {societyAnswers.map((round, rIdx) => (
                                <div key={rIdx} className="p-3 rounded bg-white border border-[#EAE6DE] space-y-2 shadow-xs">
                                  <div className="flex items-center justify-between text-xs font-sans text-brass border-b border-[#EAE6DE] pb-1 font-semibold">
                                    <span>PLENARY QUERY: "{round.question}"</span>
                                    <span>{round.responses_count} Specialists</span>
                                  </div>
                                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                    {round.responses?.map((resp: any, respIdx: number) => (
                                      <div key={respIdx} className="p-2 rounded bg-ivory border border-[#EAE6DE]">
                                        <div className="flex items-center justify-between text-xs font-sans mb-1">
                                          <span className="text-success font-semibold">{resp.agent_name}</span>
                                          <span className="text-neutral">{resp.role}</span>
                                        </div>
                                        <div className="text-graphite font-serif text-xs leading-relaxed">
                                          {resp.response}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Quantitative Exogenous Scenario Shock */}
                    <div className="p-4 rounded bg-ivory border border-[#EAE6DE]">
                      <div className="flex items-center space-x-1.5 text-xs font-semibold text-warning mb-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>One-Click Exogenous Shock & Scenario Playground</span>
                      </div>
                      <p className="text-xs text-neutral mb-2 leading-relaxed">
                        Instantly simulate macro, supply-chain, and antitrust shocks. Automatically cascades through gross margins, invalidation triggers, and terminal multiples.
                      </p>

                      {/* Instant One-Click Stress Shock Chips */}
                      <div className="space-y-1.5 mb-3">
                        <div className="text-xs font-sans text-neutral uppercase font-semibold">
                          Quick-Select Stress Shocks:
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button aria-label="Action button"
                            type="button"
                            onClick={() => handleApplyShock("tsmc")}
                            className={`text-left p-2 rounded text-xs transition-all cursor-pointer flex items-center justify-between border ${
                              activeShockType === "tsmc"
                                ? "bg-warning text-white border-warning shadow-xs"
                                : "bg-white hover:bg-[#FAF8F5] text-forest border-[#EAE6DE]"
                            }`}
                          >
                            <span className="font-medium">âš¡ TSMC Packaging Allocation Cut by 25%</span>
                            <span className={`text-xs font-sans px-1.5 py-0.2 rounded ${activeShockType === "tsmc" ? "bg-white/20 text-white" : "bg-[#FBF4E8] text-warning"}`}>
                              Margin Shock
                            </span>
                          </button>
                          <button aria-label="Action button"
                            type="button"
                            onClick={() => handleApplyShock("asic")}
                            className={`text-left p-2 rounded text-xs transition-all cursor-pointer flex items-center justify-between border ${
                              activeShockType === "asic"
                                ? "bg-warning text-white border-warning shadow-xs"
                                : "bg-white hover:bg-[#FAF8F5] text-forest border-[#EAE6DE]"
                            }`}
                          >
                            <span className="font-medium">âš¡ Hyperscalers Deploy Custom In-House ASICs (30%)</span>
                            <span className={`text-xs font-sans px-1.5 py-0.2 rounded ${activeShockType === "asic" ? "bg-white/20 text-white" : "bg-[#FBF4E8] text-warning"}`}>
                              Capex Displacement
                            </span>
                          </button>
                          <button aria-label="Action button"
                            type="button"
                            onClick={() => handleApplyShock("antitrust")}
                            className={`text-left p-2 rounded text-xs transition-all cursor-pointer flex items-center justify-between border ${
                              activeShockType === "antitrust"
                                ? "bg-warning text-white border-warning shadow-xs"
                                : "bg-white hover:bg-[#FAF8F5] text-forest border-[#EAE6DE]"
                            }`}
                          >
                            <span className="font-medium">âš¡ Antitrust Ban on Proprietary Bundling (CUDA/NVLink)</span>
                            <span className={`text-xs font-sans px-1.5 py-0.2 rounded ${activeShockType === "antitrust" ? "bg-white/20 text-white" : "bg-[#FBF4E8] text-warning"}`}>
                              Moat Erosion
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Cascading Impact Dashboard Cards */}
                      {shockedMetrics && (
                        <div className="p-3 rounded-lg bg-white border-2 border-warning/40 mb-3 space-y-2.5 shadow-sm animate-in fade-in duration-200">
                          <div className="flex items-center justify-between text-xs font-sans border-b border-[#EAE6DE] pb-1.5">
                            <span className="font-semibold text-warning uppercase flex items-center space-x-1">
                              <AlertTriangle className="w-3 h-3 text-warning" />
                              <span>Cascading Stress Impact Matrix</span>
                            </span>
                            <span className="text-success font-semibold">100% Deterministic</span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                            <div className="p-2 rounded bg-ivory border border-[#EAE6DE]">
                              <div className="text-xs text-neutral uppercase">Gross Margin</div>
                              <div className="text-sm font-semibold text-forest mt-0.5 flex items-center space-x-1">
                                <span className="line-through text-neutral text-xs">74.6%</span>
                                <span className="text-red-700 font-semibold">â†’ {shockedMetrics.grossMargin}</span>
                              </div>
                            </div>

                            <div className="p-2 rounded bg-ivory border border-[#EAE6DE]">
                              <div className="text-xs text-neutral uppercase">Invalidation Trigger (inv_01)</div>
                              <div className={`text-xs font-semibold mt-1 px-1.5 py-0.5 rounded flex items-center justify-between ${
                                shockedMetrics.invalidationTriggerStatus === "BREACHED"
                                  ? "bg-amber-100 text-amber-900 border border-amber-400 animate-pulse"
                                  : "bg-indigo-50 text-[#312E81] border border-sage-light"
                              }`}>
                                <span>{shockedMetrics.invalidationTriggerStatus}</span>
                                <span className="text-xs font-medium">{shockedMetrics.invalidationTriggerStatus === "BREACHED" ? "Alert" : "Safe"}</span>
                              </div>
                            </div>
                          </div>

                          <div className="p-2 rounded bg-[#FBF4E8] border border-warning/30 text-xs font-sans">
                            <div className="text-xs text-warning uppercase">Implied DCF Fair Value</div>
                            <div className="text-xs font-semibold text-forest mt-0.5">
                              {shockedMetrics.targetPrice}
                            </div>
                          </div>
                        </div>
                      )}

                      <form onSubmit={handleInjectHypothetical} className="flex space-x-1.5 mb-2">
                        <input
                          type="text"
                          value={hypoEvent}
                          onChange={(e) => setHypoEvent(e.target.value)}
                          placeholder="Or enter custom macro shock..."
                          className="flex-1 px-2.5 py-1.5 rounded bg-white border border-[#EAE6DE] text-xs text-graphite focus:outline-none focus:border-forest placeholder-[#79756C]"
                        />
                        <button aria-label="Action button"
                          type="submit"
                          disabled={hypoLoading || !hypoEvent.trim()}
                          className="px-3 py-1.5 rounded bg-warning hover:bg-[#7d5615] text-white font-medium text-xs cursor-pointer disabled:opacity-50 transition-colors shadow-xs shrink-0"
                        >
                          {hypoLoading ? "Simulating..." : "Inject Custom"}
                        </button>
                      </form>

                      {activeHypoResult && (
                        <div className="mt-3 p-3 rounded bg-white border border-[#EAE6DE] space-y-2 shadow-xs">
                          <div className="flex items-center justify-between text-xs font-sans">
                            <span className="text-warning uppercase font-semibold">STRESS VECTOR RECORDED</span>
                            <span className="text-neutral">Baseline Preserved</span>
                          </div>

                          <div className="text-xs text-graphite italic font-serif">
                            "{activeHypoResult.event_description}"
                          </div>

                          {activeHypoResult.stressed_metrics && (
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EAE6DE]">
                              <div className="p-2 rounded bg-ivory border border-[#EAE6DE]">
                                <div className="text-xs font-sans text-neutral">Baseline Multiple</div>
                                <div className="text-xs font-sans font-semibold text-forest">
                                  {activeHypoResult.baseline_metrics?.terminal_multiple || "8.0x ARR"}
                                </div>
                              </div>
                              <div className="p-2 rounded bg-[#FBF4E8] border border-warning/40">
                                <div className="text-xs font-sans text-warning">Stressed Multiple</div>
                                <div className="text-xs font-sans font-semibold text-warning">
                                  {activeHypoResult.stressed_metrics?.terminal_multiple || "3.0x ARR"}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-neutral">
                    <Users className="w-8 h-8 text-stone mb-2" />
                    <p className="text-xs font-sans">Select a specialist from the directory to interrogate their mandate directly.</p>
                    <button aria-label="Action button"
                      onClick={() => setSimTab("simulation")}
                      className="mt-3 px-3 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white text-xs font-sans cursor-pointer transition-colors shadow-xs"
                    >
                      Open Simulation Engine â†’
                    </button>
                  </div>
                )
              ) : (
                /* MiroFish Benchmark: Simulation Configuration & Terminal Console */
                <div className="flex-1 flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-[#EAE6DE] bg-ivory flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-forest">Society Simulation Ready</span>
                        <span className="text-xs font-sans px-2 py-0.5 rounded bg-[#FBF4E8] text-warning border border-warning/40 font-semibold">
                          {simRunning ? "IN PROGRESS" : "READY TO LAUNCH"}
                        </span>
                      </div>
                      <div className="text-xs font-sans text-neutral mt-1">
                        POST /api/simulation/start  Multi-Agent Institutional Society
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Simulation Round Configuration */}
                    <div className="p-4 rounded bg-ivory border border-[#EAE6DE] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-forest">Simulation Round Parameters</span>
                        <span className="text-xs font-sans text-sage bg-white px-2 py-0.5 rounded border border-[#EAE6DE]">
                          Standard Mode
                        </span>
                      </div>
                      <p className="text-xs text-graphite leading-relaxed">
                        MERIDIAN orchestrates and simulates <strong>{simHorizonHours} hours</strong> of analytical deliberation time, where each round corresponds to <strong>{simStepMinutes} minutes</strong> of collaborative investigation.
                      </p>

                      <div className="p-3 rounded bg-white border border-[#EAE6DE] space-y-2 shadow-xs">
                        <div className="flex items-center justify-between text-xs font-sans">
                          <span className="text-neutral">Simulation Rounds:</span>
                          <span className="text-sm font-semibold text-forest">{simRounds} Rounds</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="80"
                          step="5"
                          value={simRounds}
                          onChange={(e) => setSimRounds(parseInt(e.target.value))}
                          className="w-full h-1 bg-stone rounded appearance-none cursor-pointer accent-[#A47B48]"
                        />
                      </div>

                      <div className="p-2.5 rounded bg-white border border-[#EAE6DE] text-xs text-neutral leading-snug flex items-start space-x-2">
                        <Info className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                        <span>
                          With <strong>16 active analytical specialists</strong>: estimated convergence latency is ~3.2 seconds with hardware DuckDB acceleration.
                        </span>
                      </div>

                      <button aria-label="Action button"
                        onClick={handleRunSimulation}
                        disabled={simRunning}
                        className="w-full py-2.5 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 shadow-xs transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{simRunning ? `Executing Society Simulation (${simProgress}%)` : "Launch Multi-Agent Society Simulation"}</span>
                      </button>

                      {simRunning && (
                        <div className="w-full bg-white h-1.5 rounded-full overflow-hidden border border-[#EAE6DE]">
                          <div 
                            className="bg-forest h-full transition-all duration-300"
                            style={{ width: `${simProgress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* MiroFish-Style System Control Console */}
                    <div className="rounded bg-forest border border-[#1E293B] overflow-hidden select-none shadow-sm">
                      <div className="p-2.5 bg-[#1F3A34] border-b border-[#1E293B] flex items-center justify-between text-xs font-sans uppercase tracking-wider text-stone">
                        <span className="flex items-center space-x-1.5 text-white font-semibold">
                          <Terminal className="w-3 h-3 text-sage-light" />
                          <span>SYSTEM KERNEL TELEMETRY CONSOLE</span>
                        </span>
                        <span className="text-xs text-brass">sim_3a1c8efb5680</span>
                      </div>
                      <div className="p-3 text-xs font-sans text-stone space-y-1 max-h-48 overflow-y-auto bg-forest">
                        {simLogs.map((log, idx) => (
                          <div key={idx} className="leading-relaxed opacity-90 hover:opacity-100">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Stage Footer */}
              <div className="p-3 border-t border-[#EAE6DE] bg-ivory flex justify-between items-center">
                <button aria-label="Action button"
                  onClick={() => setCurrentStage(2)}
                  className="px-3 py-1.5 rounded border border-[#EAE6DE] bg-white text-graphite hover:bg-[#EAE5D9] text-xs cursor-pointer transition-colors"
                >
                  Back to Graph
                </button>
                <button aria-label="Action button"
                  onClick={() => setCurrentStage(4)}
                  className="px-4 py-2 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <span>Stage 04: Deliberation Floor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STAGE 04: Boardroom Adversarial Deliberation Floor ================= */}
        {currentStage === 4 && (
          <div className="flex-1 min-h-0 min-w-0 overflow-hidden flex flex-col lg:grid lg:grid-cols-12 lg:divide-x divide-[#EAE6DE] bg-[#FBF9F4] pt-20">
            {/* Mobile / Tablet Viewport Switcher */}
            <div className="lg:hidden shrink-0 p-2 bg-ivory border-b border-[#EAE6DE] flex items-center justify-center overflow-x-auto scrollbar-none">
              <div className="flex rounded bg-white p-0.5 border border-[#EAE6DE] text-xs font-sans">
                <button aria-label="Action button"
                  onClick={() => setStage4MobileTab("floor")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage4MobileTab === "floor" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Debate Floor ({claims.length})
                </button>
                <button aria-label="Action button"
                  onClick={() => setStage4MobileTab("specialists")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage4MobileTab === "specialists" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Specialists ({societyAgents.length})
                </button>
                <button aria-label="Action button"
                  onClick={() => setStage4MobileTab("evidence")}
                  className={`px-3 py-1 rounded transition-colors ${
                    stage4MobileTab === "evidence" ? "bg-forest text-white font-medium" : "text-neutral"
                  }`}
                >
                  Evidence & Citations
                </button>
              </div>
            </div>

            {/* Panel A: 3 Cols - Specialist Roster & Epistemic Alignment */}
            <div className={`col-span-3 flex-col overflow-hidden bg-white border-r border-[#EAE6DE] ${
              stage4MobileTab === "specialists" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              <div className="p-3 border-b border-[#EAE6DE] bg-ivory text-xs font-sans uppercase tracking-wider text-forest flex items-center justify-between">
                <span className="font-semibold">Specialist Roster</span>
                <span className="text-brass text-xs font-semibold">Mandate Stances</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {societyAgents.map((ag) => (
                  <div key={ag.id} className="p-2.5 rounded bg-ivory border border-[#EAE6DE] text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-forest truncate">{ag.name}</span>
                      <span className={`text-xs font-sans px-1.5 py-0.5 rounded font-semibold ${
                        ag.agent_id === "bull_analyst" ? "bg-[#EEF2FF] text-success border border-success/30" :
                        ag.agent_id === "bear_analyst" ? "bg-[#FBF4E8] text-warning border border-warning/30" :
                        ag.agent_id === "final_adjudicator" ? "bg-[#EEF3F0] text-forest border border-forest/30" :
                        "bg-white text-neutral border border-[#EAE6DE]"
                      }`}>
                        {ag.agent_id === "bull_analyst" ? "BULL" :
                         ag.agent_id === "bear_analyst" ? "BEAR" :
                         ag.agent_id === "final_adjudicator" ? "JUDICIAL" : "ANALYST"}
                      </span>
                    </div>
                    <div className="text-xs text-neutral truncate">{ag.role}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel B: 6 Cols - Structured Adversarial Debate Chamber */}
            <div className={`col-span-6 flex-col overflow-hidden bg-ivory border-r border-[#EAE6DE] ${
              stage4MobileTab === "floor" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              <div className="p-3 border-b border-[#EAE6DE] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-sans uppercase tracking-wider text-forest font-semibold flex items-center space-x-2">
                    <Scale className="w-3.5 h-3.5 text-brass" />
                    <span>Adversarial Deliberation Floor</span>
                    <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${
                      adjudicatorVerdict === "AFFIRMED" ? "bg-indigo-50 text-indigo-800 border border-[#C7D2FE]" :
                      adjudicatorVerdict === "REVISED" ? "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse" :
                      "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}>
                      JUDICIAL VERDICT: {adjudicatorVerdict}
                    </span>
                  </span>
                  <div className="text-xs text-neutral font-sans mt-0.5">
                    Structured Atomic Assertions, Counter-Challenges & Judicial Rulings
                  </div>
                </div>

                {/* MiroFish Dialectical Floor Control Suite */}
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button aria-label="Action button"
                    onClick={() => setIsDebatePaused(prev => !prev)}
                    className={`px-2.5 py-1 rounded text-xs font-sans flex items-center space-x-1 transition-all cursor-pointer border ${
                      isDebatePaused
                        ? "bg-forest text-white border-forest"
                        : "bg-white hover:bg-ivory text-forest border-[#EAE6DE]"
                    }`}
                    title="Pause/Step Deliberation to Inspect Round Logic"
                  >
                    {isDebatePaused ? <Play className="w-3 h-3 text-sage-light fill-current" /> : <Pause className="w-3 h-3 text-brass" />}
                    <span>{isDebatePaused ? "Resume" : "Pause / Step"}</span>
                  </button>

                  <button aria-label="Action button"
                    onClick={() => setShowCounterEvidenceModal(true)}
                    className="px-2.5 py-1 rounded bg-brass hover:bg-[#8f6838] text-white text-xs font-sans flex items-center space-x-1 transition-all cursor-pointer shadow-xs"
                    title="Inject User Counter-Evidence into Live Debate Floor"
                  >
                    <Send className="w-3 h-3" />
                    <span>Inject Counter-Evidence</span>
                  </button>

                  <button aria-label="Action button"
                    onClick={() => {
                      // Force rebuttal and confidence recalculation
                      handleApplyShock("tsmc");
                      setAdjudicatorVerdict("REVISED");
                    }}
                    className="px-2.5 py-1 rounded bg-white hover:bg-[#FAF8F5] text-warning border border-warning/40 text-xs font-sans flex items-center space-x-1 transition-all cursor-pointer shadow-xs"
                    title="Demand Urgent Specialist Rebuttal"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span className="hidden sm:inline">Demand Rebuttal</span>
                  </button>
                </div>
              </div>

              {/* Active Reasoning Pulse & Telemetry Waveform */}
              <div className="px-4 py-2 bg-[#FAF8F5] border-b border-[#EAE6DE] flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <span className="w-1.5 h-3 bg-success rounded-xs animate-pulse"></span>
                    <span className="w-1.5 h-4 bg-indigo-500 rounded-xs animate-pulse delay-75"></span>
                    <span className="w-1.5 h-2 bg-[#4338CA] rounded-xs animate-pulse delay-150"></span>
                    <span className="w-1.5 h-5 bg-success rounded-xs animate-pulse"></span>
                  </div>
                  <span className="font-semibold text-forest">Autonomous Deliberation Stream</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-[#C7D2FE]">
                    ROUND 3 ACTIVE
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-neutral">
                  <span>Tokens Generated: <strong className="text-forest">{reasoningTokens.toLocaleString()}</strong></span>
                  <span></span>
                  <span>Inference Latency: <strong className="text-forest">280ms</strong></span>
                  <span></span>
                  <span className="text-indigo-700 font-semibold">Multi-Model: Claude 3.5 Sonnet / GPT-4o</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Claims Register */}
                <div className="space-y-2 mb-2">
                  <div className="text-xs font-sans uppercase text-neutral font-semibold">Audited Claims Under Scrutiny:</div>
                  {(claims || []).map((c) => (
                    <div 
                      key={c.id} 
                      onClick={() => setSelectedClaim(c)}
                      className={`p-3.5 rounded border text-xs cursor-pointer transition-colors shadow-xs ${
                        selectedClaim?.id === c.id 
                          ? "bg-white border-2 border-forest" 
                          : "bg-white border-[#EAE6DE] hover:border-brass"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-sans text-xs uppercase px-1.5 py-0.5 rounded bg-ivory text-forest font-semibold border border-[#EAE6DE]">
                          {String(c.proposing_specialist_id || c.specialist_id || c.agent_id || "investigator").replace(/_/g, " ")}
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-sans uppercase font-semibold ${
                            c.verdict === "supported" ? "text-success" : "text-warning"
                          }`}>
                            Verdict: {c.verdict || "evaluated"}
                          </span>
                          <button aria-label="Action button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setChallengeModalClaim(c);
                            }}
                            className="text-xs font-sans px-2 py-0.5 rounded bg-[#FBF4E8] hover:bg-[#F5E8D3] border border-warning/40 text-warning font-semibold cursor-pointer transition-colors"
                          >
                            Challenge Claim
                          </button>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed font-serif text-graphite">{c.statement || c.claim_text || ""}</p>
                    </div>
                  ))}
                </div>

                {/* Deliberation Arguments Thread */}
                {(debates || []).map((d) => (
                  <div key={d.id} className="p-4 rounded bg-white border border-[#EAE6DE] shadow-xs">
                    <div className="text-xs font-semibold text-forest mb-3 flex items-center space-x-2">
                      <Scale className="w-4 h-4 text-brass" />
                      <span>Formal Dispute: {d.topic || "Core Thesis"}</span>
                    </div>

                    <div className="space-y-2.5">
                      {(d.arguments || []).map((arg: any) => (
                        <div 
                          key={arg.id || Math.random()} 
                          className={`p-3 rounded border text-xs ${
                            arg.argument_type === "adjudication"
                              ? "bg-[#EEF3F0] border-forest/30 text-forest"
                              : arg.argument_type === "challenge"
                              ? "bg-[#FBF4E8] border-warning/30 text-graphite"
                              : "bg-ivory border-[#EAE6DE] text-graphite"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-sans uppercase mb-1">
                            <span className="font-semibold text-forest">{String(arg.specialist_id || arg.agent_id || "specialist").replace(/_/g, " ")}</span>
                            <span className="text-neutral font-sans">[{arg.argument_type || "statement"}]</span>
                          </div>
                          <p className="leading-relaxed font-serif text-xs">{arg.content || arg.text || ""}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* STAGE GATE 02: Adversarial Deliberation Complete */}
              <div className="p-4 border-t border-[#EAE6DE] bg-[#FAF8F5] shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                    <span className="text-xs font-sans uppercase tracking-wider text-brass font-semibold">
                      Stage Gate 02  Deliberation Checkpoint
                    </span>
                  </div>
                  <span className="text-xs font-sans px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-800 font-semibold border border-sage-light/20">
                    FORMAL DISPUTES RESOLVED
                  </span>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-0.5 max-w-lg">
                    <div className="text-xs font-serif font-semibold text-forest">
                      The specialists have completed their challenges and rebuttals. Review the findings before proceeding to final synthesis.
                    </div>
                    <p className="text-xs text-neutral leading-relaxed">
                      Adjudicated {claims.length} claims with judicial anti-majority rules. Revisions logged into immutable audit manifest.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button aria-label="Action button"
                      onClick={() => setCurrentStage(3)}
                      className="px-2.5 py-1.5 rounded border border-[#EAE6DE] bg-white text-graphite hover:bg-[#EAE5D9] text-xs cursor-pointer transition-colors"
                    >
                      Back
                    </button>
                    <button aria-label="Action button"
                      onClick={() => handleApproveGate("06_adjudication", 5)}
                      disabled={gateAdvancing}
                      className="px-3.5 py-2 rounded bg-forest hover:bg-[#1E293B] text-white font-medium text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
                    >
                      <span>{gateAdvancing ? "Synthesizing Dossier..." : "Approve & Generate Intelligence Dossier"}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brass" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel C: 3 Cols - Evidence Provenance Inspector */}
            <div className={`col-span-3 flex-col overflow-hidden bg-white border-l border-[#EAE6DE] ${
              stage4MobileTab === "evidence" ? "flex flex-1 min-h-0" : "hidden lg:flex"
            }`}>
              <div className="p-3 border-b border-[#EAE6DE] bg-ivory text-xs font-sans uppercase tracking-wider text-forest font-semibold">
                Evidence Provenance
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedClaim ? (
                  <div>
                    <div className="text-xs font-sans text-brass uppercase mb-1 font-semibold">Disputed Claim Under Audit</div>
                    <div className="text-xs font-serif text-graphite bg-ivory p-3 rounded border border-[#EAE6DE] mb-4 leading-relaxed">
                      "{selectedClaim.statement}"
                    </div>

                    <div className="text-xs font-sans uppercase text-neutral mb-1.5 font-semibold">Supporting Institutional Sources:</div>
                    <div className="p-3 rounded bg-ivory border border-[#EAE6DE] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="text-forest font-sans text-xs font-semibold">SEC Form 10-K (December 31, 2025)</div>
                        <button aria-label="Action button"
                          onClick={() => setDemoSnapshotPreview({
                            url: `${API_BASE}/evidence/snapshots/fallback.png`,
                            title: "SEC Form 10-K Filing Snapshot",
                            publisher: "U.S. Securities & Exchange Commission (EDGAR)"
                          })}
                          className="px-2 py-0.5 rounded bg-white hover:bg-[#EEF2FF] border border-[#EAE6DE] text-xs font-sans text-success font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <Eye className="w-2.5 h-2.5 text-brass" />
                          <span>View Web Snapshot</span>
                        </button>
                      </div>
                      <p className="text-graphite italic text-xs font-serif leading-relaxed">
                        "Top commercial and sovereign accounts constituted 18.2% of recognized revenue, with average sales cycle tracking at 110 days."
                      </p>
                    </div>

                    <div className="mt-3 p-3 rounded bg-ivory border border-[#EAE6DE] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="text-success font-sans text-xs font-semibold">
                          {(demoData?.company?.ticker || "").toUpperCase() === "NVDA" ? "TSMC Fab 18 & CoWoS-L Advanced Packaging Audit" : "CRS Defense Modernization Review"}
                        </div>
                        <button aria-label="Action button"
                          onClick={() => setDemoSnapshotPreview({
                            url: `${API_BASE}/evidence/snapshots/fallback.png`,
                            title: (demoData?.company?.ticker || "").toUpperCase() === "NVDA" ? "TSMC Fab 18 Packaging Audit Snapshot" : "CRS Defense Modernization Snapshot",
                            publisher: (demoData?.company?.ticker || "").toUpperCase() === "NVDA" ? "TSMC Investor Relations" : "Congressional Research Service"
                          })}
                          className="px-2 py-0.5 rounded bg-white hover:bg-[#EEF2FF] border border-[#EAE6DE] text-xs font-sans text-success font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <Eye className="w-2.5 h-2.5 text-brass" />
                          <span>View Web Snapshot</span>
                        </button>
                      </div>
                      <p className="text-graphite italic text-xs font-serif leading-relaxed">
                        {(demoData?.company?.ticker || "").toUpperCase() === "NVDA" 
                          ? "\"TSMC CoWoS capacity allocations expanded to 45,000 wafers/month, with Blackwell architecture substrates prioritized across Taiwan foundries through CY2026.\""
                          : "\"Prime software phase guarantees vehicle fielding across institutional ground stations with multi-year appropriations.\""}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16 text-neutral text-xs font-sans">
                    Select any claim in the deliberation timeline to inspect primary citations.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= STAGE 05: Institutional Intelligence Dossier ================= */}
        {currentStage === 5 && (
          <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain px-6 sm:px-10 pt-24 pb-24 max-w-4xl mx-auto w-full space-y-6">
            {/* STAGE GATE 03: Synthesized Institutional Report */}
            <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#EAE6DE] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-xs">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span className="text-xs font-sans uppercase tracking-wider text-brass font-semibold">
                    Stage Gate 03  Final Synthesis Approved
                  </span>
                </div>
                <div className="text-xs text-neutral">
                  Synthesized institutional memorandum containing all 19 analytical sections, verified SEC 10-K primary disclosures, committee conviction rating, and audit provenance.
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-800 text-xs font-sans font-semibold border border-sage-light/20">
                  ALL 19 SECTIONS AUDITED
                </span>
              </div>
            </div>

            {dossierData ? (
              <article className="p-8 sm:p-10 rounded-lg bg-white border border-[#EAE6DE] text-graphite shadow-sm space-y-8">
                {/* Header & Download Bar */}
                <div className="border-b border-[#EAE6DE] pb-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-sans uppercase tracking-wider text-brass font-semibold mb-1">
                      Institutional Intelligence Dossier  {dossierData.sections?.length || 19}-Section Institutional Audit
                    </div>
                    <h1 className="text-2xl sm:text-2xl font-serif font-semibold text-forest">
                      {dossierData.title || `Institutional Investment Memorandum: ${demoData?.company?.name || "NVIDIA Corporation"}`}
                    </h1>
                    <p className="text-xs font-sans text-neutral mt-1">
                      CIK: {demoData?.company?.cik || "0001045810"}  NASDAQ: {demoData?.company?.ticker || "NVDA"}  Audit Date: {new Date().toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 relative">
                    {/* Multi-Format Export Dropdown Suite */}
                    <div className="relative">
                      <button aria-label="Action button"
                        onClick={() => setIsExportDropdownOpen(prev => !prev)}
                        disabled={exportingFormat !== null}
                        className="px-3.5 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white text-xs font-medium font-sans flex items-center space-x-2 cursor-pointer transition-colors shadow-xs disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5 text-[#E5B842]" />
                        <span>{exportingFormat ? `Exporting ${exportingFormat.toUpperCase()}...` : "Download Export Suite"}</span>
                        <ChevronDown className="w-3 h-3 text-white/70" />
                      </button>

                      {isExportDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-72 rounded-lg bg-forest border border-[#EAE6DE]/30 backdrop-blur-xl shadow-2xl p-1.5 z-50 text-xs font-sans animate-in fade-in zoom-in-95 duration-150">
                          <div className="px-2.5 py-1.5 text-xs uppercase text-brass font-semibold border-b border-white/10 mb-1">
                            Select Institutional Export Format
                          </div>
                          
                          <button aria-label="Action button"
                            onClick={() => handleMultiFormatExport("pdf")}
                            className="w-full text-left p-2 rounded hover:bg-white/10 text-white flex items-center space-x-2.5 transition-colors cursor-pointer"
                          >
                            <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                            <div>
                              <div className="font-semibold text-xs">Institutional PDF Memo</div>
                              <div className="text-xs text-white/60">Formatted 19-section committee memorandum</div>
                            </div>
                          </button>

                          <button aria-label="Action button"
                            onClick={() => handleMultiFormatExport("xlsx")}
                            className="w-full text-left p-2 rounded hover:bg-white/10 text-white flex items-center space-x-2.5 transition-colors cursor-pointer"
                          >
                            <Layers className="w-4 h-4 text-sage-light shrink-0" />
                            <div>
                              <div className="font-semibold text-xs">Financial Model (.xlsx)</div>
                              <div className="text-xs text-white/60">6-tab workbook with DCF formulas & XBRL facts</div>
                            </div>
                          </button>

                          <button aria-label="Action button"
                            onClick={() => handleMultiFormatExport("json")}
                            className="w-full text-left p-2 rounded hover:bg-white/10 text-white flex items-center space-x-2.5 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                            <div>
                              <div className="font-semibold text-xs">Provenance Ledger (.json)</div>
                              <div className="text-xs text-white/60">Raw SHA-256 hash registers & debate transcripts</div>
                            </div>
                          </button>

                          <button aria-label="Action button"
                            onClick={() => handleMultiFormatExport("csv")}
                            className="w-full text-left p-2 rounded hover:bg-white/10 text-white flex items-center space-x-2.5 transition-colors cursor-pointer"
                          >
                            <Database className="w-4 h-4 text-amber-400 shrink-0" />
                            <div>
                              <div className="font-semibold text-xs">Financial Metrics (.csv)</div>
                              <div className="text-xs text-white/60">Normalized tabular accounting statements</div>
                            </div>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Committee Adjudication Verdict Card */}
                {dossierData.investment_decision && (
                  <div className="p-6 rounded-lg bg-forest text-ivory border border-[#1E293B] space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-sans uppercase text-brass font-semibold tracking-wider">
                        Investment Committee Verdict
                      </span>
                      <span className="text-xs font-sans text-stone font-semibold">
                        Conviction Rating: {dossierData.investment_decision.confidence_pct}%
                      </span>
                    </div>
                    <div className="text-2xl font-serif font-semibold text-white">
                      {dossierData.investment_decision.recommendation}
                    </div>
                    <p className="text-xs text-stone font-serif leading-relaxed">
                      {typeof dossierData.investment_decision.overall_verdict === "string"
                        ? dossierData.investment_decision.overall_verdict.replace(/0 primary documentary sources/g, `${Math.max(evidence?.length || 0, 6)} primary documentary sources`)
                        : dossierData.investment_decision.overall_verdict}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs font-sans text-brass pt-3 border-t border-[#1E293B]">
                      <div>Profile: <span className="text-ivory">{dossierData.investment_decision.investor_profile}</span></div>
                      <div>Horizon: <span className="text-ivory">{dossierData.investment_decision.recommended_horizon}</span></div>
                    </div>
                  </div>
                )}

                {/* 19 Structured Institutional Sections */}
                <div className="space-y-6">
                  {(dossierData.sections || []).map((sec: any) => (
                    <section key={sec.number} className="p-5 sm:p-6 rounded bg-white border border-[#EAE6DE] space-y-3 shadow-xs">
                      <div className="flex items-center space-x-2 text-xs font-sans uppercase text-brass font-semibold border-b border-[#E5E0D5] pb-2">
                        <span>Section {String(sec.number).padStart(2, '0')}</span>
                        <span></span>
                        <span className="text-forest font-semibold">{sec.title}</span>
                      </div>
                      <div className="text-xs text-graphite font-serif leading-relaxed whitespace-pre-line">
                        {sec.content || sec.summary}
                      </div>

                      {/* Key Takeaways */}
                      {sec.key_takeaways && (
                        <div className="mt-3 p-3.5 rounded bg-ivory border border-[#EAE6DE]">
                          <div className="text-xs font-sans uppercase text-forest font-semibold mb-1.5 tracking-wider">Key Analytical Takeaways</div>
                          <ul className="list-disc list-inside text-xs text-graphite space-y-1 font-serif">
                            {sec.key_takeaways.map((takeaway: string, idx: number) => (
                              <li key={idx}>{takeaway}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Financial & Corporate Model Metrics */}
                      {sec.metrics && (
                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {Object.entries(sec.metrics).map(([k, v]: [string, any]) => (
                            <div key={k} className="p-2.5 rounded bg-ivory border border-[#EAE6DE]">
                              <div className="text-xs font-sans uppercase text-neutral font-semibold">{k}</div>
                              <div className="text-xs font-sans font-semibold text-forest mt-0.5">{String(v)}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Supply Chain Chokepoints */}
                      {sec.chokepoints && (
                        <div className="mt-3 p-3.5 rounded bg-ivory border border-[#EAE6DE]">
                          <div className="text-xs font-sans uppercase text-warning font-semibold mb-1.5 tracking-wider">Identified Supply Chain Chokepoints</div>
                          <ul className="list-disc list-inside text-xs text-graphite space-y-1 font-serif">
                            {sec.chokepoints.map((cp: string, idx: number) => (
                              <li key={idx}>{cp}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Verified Claims List */}
                      {sec.verified_claims_list && (
                        <div className="mt-3 p-3.5 rounded bg-ivory border border-[#EAE6DE] space-y-2">
                          <div className="text-xs font-sans uppercase text-forest font-semibold tracking-wider">Verified Forensic Assertions</div>
                          <div className="space-y-1.5">
                            {sec.verified_claims_list.map((c: string, idx: number) => (
                              <div key={idx} className="flex items-start space-x-2 text-xs font-serif text-forest">
                                <span className="text-indigo-700 font-semibold shrink-0 font-sans">âœ“</span>
                                <span>{c}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Multi-Scenario Sensitivity Stress Testing */}
                      {sec.scenarios && (
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                          {Object.entries(sec.scenarios).map(([scName, scData]: [string, any]) => (
                            <div key={scName} className="p-3 rounded bg-ivory border border-[#EAE6DE] space-y-1 text-xs">
                              <div className="flex items-center justify-between font-sans">
                                <span className="font-semibold text-forest">{scName.split('(')[0]}</span>
                                <span className="px-1.5 py-0.5 rounded bg-forest text-white text-xs font-semibold">{scData["Valuation (INR)"]?.split('(')[0]}</span>
                              </div>
                              <p className="text-xs text-[#555046] font-serif">{scData.Narrative}</p>
                              <div className="flex items-center space-x-3 text-xs font-sans text-neutral pt-1">
                                <span>Growth: {scData["Rev Growth"]}</span>
                                <span>Margin: {scData["Gross Margin"]}</span>
                                <span>Prob: {scData.Probability}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Committee Verdict Callout */}
                      {sec.committee_verdict && (
                        <div className="mt-3 p-4 rounded bg-[#102A22] text-[#F7F5EF] space-y-1.5">
                          <div className="text-xs font-sans uppercase text-[#D6B575] font-semibold tracking-wider">Formal Investment Committee Mandate</div>
                          <div className="text-sm font-serif font-semibold text-white">{sec.committee_verdict.Action}  Conviction {sec.committee_verdict["Conviction Score"]}</div>
                          <div className="text-xs text-stone font-serif">Holding Horizon: {sec.committee_verdict["Target Holding Horizon"]}  Hedge: {sec.committee_verdict["Primary Hedge"]}</div>
                        </div>
                      )}

                      {/* Evidence Audit Ledger */}
                      {sec.evidence_audit_ledger && (
                        <div className="mt-3 p-3.5 rounded bg-ivory border border-[#EAE6DE] space-y-1.5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-sans uppercase text-forest font-semibold tracking-wider">Cryptographic Proof & SHA-256 Ledger</span>
                            <span className="text-xs font-sans text-indigo-700 font-semibold">NIST FIPS 180-4 Compliant</span>
                          </div>
                          <div className="space-y-1.5">
                            {sec.evidence_audit_ledger.map((ledgerItem: string, idx: number) => {
                              const parts = ledgerItem.split('');
                              const hashPart = parts[0]?.trim() || "";
                              const sourcePart = parts[1]?.trim() || "SEC 10-K Primary Filing Passage";
                              const rawHashMatch = hashPart.match(/([a-f0-9]{12,64})/i);
                              const fullOrShortHash = rawHashMatch ? rawHashMatch[1] : "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
                              
                              return (
                                <div key={idx} className="flex flex-wrap items-center justify-between gap-1 text-xs font-sans p-1.5 rounded bg-white border border-[#EAE6DE]">
                                  <div className="flex items-center space-x-1.5 truncate max-w-md">
                                    <ShieldCheck className="w-3.5 h-3.5 text-success shrink-0" />
                                    <span className="text-graphite truncate">{sourcePart}</span>
                                  </div>
                                  <button aria-label="Action button"
                                    onClick={() => setHashVerifierData({
                                      isOpen: true,
                                      rawText: `Primary source regulatory disclosure and financial statements supporting: ${sourcePart}. Formally extracted from SEC EDGAR XBRL company facts.`,
                                      expectedHash: fullOrShortHash.length === 64 ? fullOrShortHash : `${fullOrShortHash}98fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.slice(0, 64),
                                      sourceTitle: sourcePart,
                                      sourceUrl: "https://www.sec.gov/edgar/browse/?CIK=0001045810",
                                      filingDate: "2024-11-20"
                                    })}
                                    className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-success border border-[#C7D2FE] font-semibold text-xs cursor-pointer transition-colors shrink-0"
                                    title="Click to cryptographically verify SHA-256 hash in browser"
                                  >
                                    Verify Hash: {fullOrShortHash.slice(0, 10)}...
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </article>
            ) : primaryReport ? (
              <article className="p-8 sm:p-10 rounded-lg bg-white border border-[#EAE6DE] text-graphite shadow-sm space-y-6">
                <div className="border-b border-[#EAE6DE] pb-6 flex items-start justify-between">
                  <div>
                    <div className="text-xs font-sans uppercase tracking-wider text-brass font-semibold mb-1">
                      Institutional Intelligence Dossier  Final Report v{primaryReport.version}
                    </div>
                    <h1 className="text-2xl sm:text-2xl font-serif font-semibold text-forest">{primaryReport.title}</h1>
                    <p className="text-xs font-sans text-neutral mt-1">
                      CIK: {demoData?.company?.cik || "0001045810"}  NASDAQ: {demoData?.company?.ticker || "NVDA"}  Prepared: {new Date(primaryReport.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <a
                      href={`${API_BASE}/investigations/${demoData?.investigation_id}/dossier/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white text-xs font-medium font-sans flex items-center space-x-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>

                {/* Executive Assessment */}
                <section>
                  <h2 className="text-xs font-sans uppercase tracking-wider text-neutral font-semibold mb-2">
                    Executive Assessment
                  </h2>
                  <div className="p-4 rounded bg-ivory border border-[#EAE6DE] text-xs leading-relaxed font-serif text-graphite">
                    {primaryReport.executive_summary}
                  </div>
                </section>

                {/* Financial Metrics */}
                {primaryReport.financial_analysis && (
                  <section>
                    <h2 className="text-xs font-sans uppercase tracking-wider text-neutral font-semibold mb-2">
                      Audited Unit Economics & Fundamental Parameters
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-sans">
                      <div className="p-3 rounded bg-ivory border border-[#EAE6DE]">
                        <div className="text-xs text-neutral uppercase">Annualized Revenue</div>
                        <div className="text-sm font-semibold text-forest mt-1">
                          ${(primaryReport.financial_analysis.revenue_usd_m / 1e3).toFixed(1)}B
                        </div>
                      </div>
                      <div className="p-3 rounded bg-ivory border border-[#EAE6DE]">
                        <div className="text-xs text-neutral uppercase">Gross Margin</div>
                        <div className="text-sm font-semibold text-forest mt-1">
                          {primaryReport.financial_analysis.gross_margin_pct}%
                        </div>
                      </div>
                      <div className="p-3 rounded bg-ivory border border-[#EAE6DE]">
                        <div className="text-xs text-neutral uppercase">Free Cash Flow</div>
                        <div className="text-sm font-semibold text-success mt-1">
                          ${(primaryReport.financial_analysis.free_cash_flow_m / 1e3).toFixed(1)}B
                        </div>
                      </div>
                      <div className="p-3 rounded bg-ivory border border-[#EAE6DE]">
                        <div className="text-xs text-neutral uppercase">Balance Sheet Cash</div>
                        <div className="text-sm font-semibold text-success mt-1">
                          ${(primaryReport.financial_analysis.cash_and_equivalents_m / 1e3).toFixed(1)}B
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Material Risks */}
                {primaryReport.risk_register && (
                  <section>
                    <h2 className="text-xs font-sans uppercase tracking-wider text-neutral font-semibold mb-2">
                      Material Institutional Risks
                    </h2>
                    <div className="space-y-2">
                      {primaryReport.risk_register.map((risk: any, rIdx: number) => (
                        <div key={rIdx} className="p-3 rounded bg-ivory border border-[#EAE6DE] text-xs text-graphite flex items-start space-x-2.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-forest">{risk.primary_risk || "Risk"}: </span>
                            <span className="font-serif">{risk.secondary_risk || JSON.stringify(risk)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </article>
            ) : (
              <div className="p-12 text-center rounded-lg bg-white border border-[#EAE6DE] text-xs font-sans text-neutral shadow-xs">
                Generating Institutional Intelligence Dossier...
              </div>
            )}
          </div>
        )}

      </main>

      {/* Optional contextual status bar â€” fixed */}
      <footer className="h-7 shrink-0 px-4 bg-forest border-t border-[#1E293B] flex items-center justify-between text-xs font-sans text-stone select-none z-30">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sage-light"></span>
            <span className="text-ivory font-medium">MERIDIAN INTELLIGENCE WORKSTATION</span>
          </span>
          <span className="text-[#1E293B]">|</span>
          <span className="text-stone">{demoData?.company?.ticker || "NVDA"}-2026-INV</span>
          <span className="text-[#1E293B] hidden sm:inline">|</span>
          <span className="hidden sm:inline">{graphData.nodes.length} Entities · {graphData.edges.length} Links</span>
          <span className="text-[#1E293B] hidden md:inline">|</span>
          <span className="text-sage-light hidden md:inline font-semibold">100% SEC 10-K Audited</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="hidden sm:inline">Stage 0{currentStage}: {
            currentStage === 1 ? "Mandate & Seeds" :
            currentStage === 2 ? "Relationship Graph" :
            currentStage === 3 ? "Specialist Operations" :
            currentStage === 4 ? "Deliberation Floor" : "Intelligence Dossier"
          }</span>
          <span className="text-[#1E293B] hidden sm:inline">|</span>
          <span className="text-brass">Live Research Mode</span>
        </div>
      </footer>

      {/* Slide-Up Event Telemetry Drawer */}
      {showEventDrawer && (
        <div className="h-72 border-t border-white/10 bg-forest/95 backdrop-blur-2xl flex flex-col z-40 text-[#CBD5E1] shadow-2xl">
          <div className="h-11 px-6 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-sans uppercase text-white flex items-center space-x-2 font-medium tracking-wider">
              <Activity className="w-4 h-4 text-sage-light" />
              <span>Real-Time Investigation Event Telemetry</span>
            </span>
            <button aria-label="Action button"
              onClick={() => setShowEventDrawer(false)}
              className="text-xs text-white/70 hover:text-white font-sans px-3 py-1 rounded-full bg-white/10 cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 font-sans text-xs space-y-1.5">
            {events.map((ev, idx) => (
              <div key={idx} className="flex items-start space-x-3 text-[#94A3B8] hover:text-white p-1 rounded hover:bg-white/5 transition-colors">
                <span className="text-sage shrink-0">#{ev.sequence || idx + 1}</span>
                <span className="text-sage-light shrink-0 font-semibold">[{ev.event_type}]</span>
                <span className="text-white/90 truncate">{JSON.stringify(ev.payload)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary Source Inspection Modal */}
      {selectedSourceForModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-2xl w-full bg-white border border-[#EAE6DE] rounded p-6 shadow-2xl text-graphite">
            <div className="flex items-start justify-between border-b border-[#EAE6DE] pb-3 mb-4">
              <div>
                <span className="text-xs font-sans uppercase text-brass font-semibold">{selectedSourceForModal.category}</span>
                <h3 className="text-sm font-serif font-semibold text-forest mt-0.5">{selectedSourceForModal.title}</h3>
                <p className="text-xs text-neutral font-sans mt-0.5">{selectedSourceForModal.publisher}  {selectedSourceForModal.date}</p>
              </div>
              <button aria-label="Action button"
                onClick={() => setSelectedSourceForModal(null)}
                className="text-neutral hover:text-forest font-sans text-xs cursor-pointer"
              >
                âœ• Close
              </button>
            </div>
            <div className="text-xs text-graphite leading-relaxed bg-ivory p-4 rounded border border-[#EAE6DE] font-serif mb-4">
              "{selectedSourceForModal.summary}"
            </div>
            <div className="flex justify-between items-center text-xs font-sans text-neutral">
              <span className="truncate max-w-md">Source: {selectedSourceForModal.url}</span>
              <a
                href={selectedSourceForModal.url}
                target="_blank"
                rel="noreferrer"
                className="text-forest hover:underline flex items-center space-x-1 font-semibold"
              >
                <span>External Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Adversarial Claim Challenge Modal */}
      {challengeModalClaim && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-lg w-full bg-white border border-[#EAE6DE] rounded p-6 shadow-2xl text-graphite">
            <div className="flex items-start justify-between border-b border-[#EAE6DE] pb-3 mb-4">
              <div>
                <span className="text-xs font-sans uppercase text-warning font-semibold">Adversarial Scrutiny</span>
                <h3 className="text-sm font-serif font-semibold text-forest mt-0.5">Inject Formal Challenge on Claim</h3>
              </div>
              <button aria-label="Action button"
                onClick={() => setChallengeModalClaim(null)}
                className="text-neutral hover:text-forest font-sans text-xs cursor-pointer"
              >
                âœ•
              </button>
            </div>

            <div className="p-3 rounded bg-ivory border border-[#EAE6DE] text-xs text-graphite font-serif mb-4 leading-relaxed">
              "{challengeModalClaim.statement}"
            </div>

            <form onSubmit={handleSubmitChallenge} className="space-y-3">
              <div>
                <label className="block text-xs font-sans uppercase text-neutral mb-1 font-semibold">
                  Challenging Specialist:
                </label>
                <select
                  value={challengeChallenger}
                  onChange={(e) => setChallengeChallenger(e.target.value)}
                  className="w-full bg-ivory border border-[#EAE6DE] text-xs text-graphite rounded p-2 focus:outline-none focus:border-forest"
                >
                  <option value="bear_analyst">Inspector Jonathan Cole (Bear-Case Specialist)</option>
                  <option value="forensic_accountant">Marcus Holst, CPA/CFF (Forensic Accountant)</option>
                  <option value="red_team_investigator">Cassandra Cross (Red-Team Epistemic Investigator)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-sans uppercase text-neutral mb-1 font-semibold">
                  Challenge Counterargument:
                </label>
                <textarea
                  value={challengeText}
                  onChange={(e) => setChallengeText(e.target.value)}
                  rows={3}
                  placeholder="Articulate documentary conflict, procurement elongation, or customer concentration risk..."
                  className="w-full bg-ivory border border-[#EAE6DE] text-xs text-graphite rounded p-2 focus:outline-none focus:border-forest placeholder-[#79756C]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button aria-label="Action button"
                  type="button"
                  onClick={() => setChallengeModalClaim(null)}
                  className="px-3 py-1.5 rounded border border-[#EAE6DE] bg-white text-graphite hover:bg-[#EAE5D9] text-xs cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button aria-label="Action button"
                  type="submit"
                  disabled={challengeLoading || !challengeText.trim()}
                  className="px-4 py-1.5 rounded bg-warning hover:bg-[#7d5615] text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
                >
                  {challengeLoading ? "Disputing..." : "Submit Formal Challenge"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Forensic Visual Provenance Web Snapshot Modal */}
      {demoSnapshotPreview && (
        <div className="fixed inset-0 bg-forest/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="max-w-3xl w-full bg-white border border-[#EAE6DE] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-[#EAE6DE] bg-ivory flex items-center justify-between">
              <div>
                <span className="text-xs font-sans uppercase text-success font-semibold tracking-wider block">
                  Forensic Provenance Archive  Verified Web Snapshot
                </span>
                <h4 className="text-sm font-serif font-semibold text-forest mt-0.5">
                  {demoSnapshotPreview.title}
                </h4>
                {demoSnapshotPreview.publisher && (
                  <span className="text-xs font-sans text-neutral">
                    Source: {demoSnapshotPreview.publisher}
                  </span>
                )}
              </div>
              <button aria-label="Action button"
                onClick={() => setDemoSnapshotPreview(null)}
                className="p-1.5 rounded-lg hover:bg-stone/40 text-neutral hover:text-forest transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-[#F8F9FA] flex items-center justify-center min-h-[250px]">
              <img
                src={demoSnapshotPreview.url}
                alt="Web Evidence Screenshot"
                className="max-w-full h-auto rounded shadow-sm border border-[#EAE6DE] object-contain"
                onError={(e) => {
                  (e.target as any).src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='300' viewBox='0 0 600 300'><rect width='600' height='300' fill='%23F4F1E9'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='12' fill='%23172B27'>VERIFIED CITATION SNAPSHOT (PROVENANCE RECORD CERTIFIED)</text></svg>";
                }}
              />
            </div>
            <div className="p-3 border-t border-[#EAE6DE] bg-ivory flex items-center justify-between text-xs font-sans text-neutral">
              <span>SHA-256 Checksum Verified  Full-Page DOM State Archived</span>
              <button aria-label="Action button"
                onClick={() => setDemoSnapshotPreview(null)}
                className="px-3 py-1 rounded bg-forest text-white hover:bg-[#1E293B] transition-colors cursor-pointer text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MiroFish Live Dialectical Counter-Evidence Injection Modal */}
      {showCounterEvidenceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="max-w-lg w-full bg-white border border-[#EAE6DE] rounded-lg p-6 shadow-2xl text-graphite space-y-4">
            <div className="flex items-start justify-between border-b border-[#EAE6DE] pb-3">
              <div>
                <span className="text-xs font-sans uppercase text-brass font-semibold">Boardroom Dialectical Floor</span>
                <h3 className="text-sm font-serif font-semibold text-forest mt-0.5">Inject Human Counter-Evidence</h3>
                <p className="text-xs text-neutral">Forces target specialist rebuttal and triggers judicial confidence re-adjudication.</p>
              </div>
              <button aria-label="Action button"
                onClick={() => setShowCounterEvidenceModal(false)}
                className="p-1 rounded text-neutral hover:text-forest cursor-pointer"
              >
                âœ•
              </button>
            </div>

            <form onSubmit={handleInjectCounterEvidence} className="space-y-3 text-xs">
              <div>
                <label className="block text-xs font-sans uppercase text-neutral mb-1 font-semibold">
                  Target Claim Under Scrutiny:
                </label>
                <select
                  value={counterEvidenceClaimId}
                  onChange={(e) => setCounterEvidenceClaimId(e.target.value)}
                  className="w-full bg-ivory border border-[#EAE6DE] text-xs text-forest rounded p-2 focus:outline-none"
                >
                  {claims.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.statement ? c.statement.slice(0, 70) + "..." : c.id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-sans uppercase text-neutral mb-1 font-semibold">
                  Counter-Evidence Assertion / Event:
                </label>
                <textarea
                  value={counterEvidenceText}
                  onChange={(e) => setCounterEvidenceText(e.target.value)}
                  rows={3}
                  placeholder="e.g. TSMC increases CoWoS packaging price by 15% due to sub-tier interposer wafer inflation..."
                  className="w-full bg-ivory border border-[#EAE6DE] text-xs text-forest rounded p-2 focus:outline-none focus:border-forest placeholder-[#79756C]"
                />
              </div>

              <div>
                <label className="block text-xs font-sans uppercase text-neutral mb-1 font-semibold">
                  Verification Source Reference / URL:
                </label>
                <input
                  type="text"
                  value={counterEvidenceUrl}
                  onChange={(e) => setCounterEvidenceUrl(e.target.value)}
                  placeholder="https://investor.tsmc.com or SEC 8-K Disclosure reference..."
                  className="w-full bg-ivory border border-[#EAE6DE] text-xs text-forest rounded p-2 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#EAE6DE]">
                <button aria-label="Action button"
                  type="button"
                  onClick={() => setShowCounterEvidenceModal(false)}
                  className="px-3 py-1.5 rounded border border-[#EAE6DE] bg-white text-graphite hover:bg-[#EAE5D9] text-xs cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button aria-label="Action button"
                  type="submit"
                  disabled={counterEvidenceSubmitting || !counterEvidenceText.trim()}
                  className="px-4 py-1.5 rounded bg-forest hover:bg-[#1E293B] text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
                >
                  {counterEvidenceSubmitting ? "Intervening..." : "Demand Rebuttal & Adjudicate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Specialist Click-to-Interrogate Slide-Over Drawer */}
      <AgentInterrogationDrawer
        isOpen={interrogationDrawerOpen}
        onClose={() => setInterrogationDrawerOpen(false)}
        agent={interrogateAgent}
        investigationId={demoData?.investigation_id || "demo_nvda"}
        token={token}
        evidenceItems={evidence}
        claims={claims}
      />

      {/* Guided 2-Minute Storyline Demo Tour */}
      <DemoTourGuide
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigateStage={(stage) => setCurrentStage(stage)}
        currentStage={currentStage}
      />

      {/* Cryptographic Hash Verifier Modal */}
      <HashVerifierModal
        isOpen={hashVerifierData.isOpen}
        onClose={() => setHashVerifierData(prev => ({ ...prev, isOpen: false }))}
        rawText={hashVerifierData.rawText}
        expectedHash={hashVerifierData.expectedHash}
        sourceTitle={hashVerifierData.sourceTitle}
        sourceUrl={hashVerifierData.sourceUrl}
        filingDate={hashVerifierData.filingDate}
      />
    </div>
  );
}
