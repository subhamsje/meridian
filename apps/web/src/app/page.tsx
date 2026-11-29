"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { 
  Building2, 
  ShieldCheck, 
  Scale, 
  TrendingUp, 
  FileText, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Search,
  Layers,
  ChevronRight,
  Network,
  Users,
  Compass,
  Database,
  BarChart3,
  Activity,
  Zap,
  Terminal,
  Cpu,
  Eye,
  Sliders,
  Check,
  ExternalLink,
  ShieldAlert,
  Server,
  Share2,
  Sparkles,
  MessageSquare,
  Menu,
  X
} from "lucide-react";
import AnimatedRelationshipGraph from "@/components/AnimatedRelationshipGraph";
import MeridianTopology from "@/components/MeridianTopology";
import Earth3D from "@/components/Earth3D";
import { SpotlightCard, NumberTicker, AnimatedGradientBadge, InteractiveDotGrid } from "@/components/OpenSourceVisuals";

export default function LandingPage() {
  const [activePreviewTab, setActivePreviewTab] = useState<"graph" | "debate" | "financials" | "provenance">("graph");
  const [activeScenario, setActiveScenario] = useState<"base" | "bull" | "bear" | "stress">("base");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeEvidenceItem, setActiveEvidenceItem] = useState<number>(0);

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F4] text-[#111815] font-sans selection:bg-[#2D6A4F] selection:text-[#FBF9F4]">
      {/* =========================================================================
          TOP NAVIGATION (Oxio-style warm off-white frosted header)
         ========================================================================= */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#FBF9F4]/90 backdrop-blur-md border-b border-[#EAE6DE] h-18 transition-all">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
          {/* Brand Mark: Oxio-style soft circular badge + wide-spaced brand text */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link href="/" className="flex items-center space-x-3 group whitespace-nowrap">
              <div className="w-9 h-9 rounded-full bg-[#E8F3EE] border border-[#C5E1D4] flex items-center justify-center font-serif font-bold text-[#2D6A4F] text-base shadow-xs group-hover:bg-[#2D6A4F] group-hover:text-white transition-all">
                ✦
              </div>
              <span className="font-sans font-semibold text-sm tracking-[0.25em] uppercase text-[#111815] group-hover:text-[#2D6A4F] transition-colors">
                MERIDIAN
              </span>
            </Link>
          </div>

          {/* Clean Editorial Navigation (Wide-spaced uppercase sans/mono) */}
          <nav className="hidden lg:flex items-center space-x-8 text-xs font-mono uppercase tracking-[0.2em] text-[#6B726F] shrink-0" aria-label="Main Navigation">
            <Link href="#process" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Thesis
            </Link>
            <Link href="#topology" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Topology
            </Link>
            <Link href="#graph" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Graph
            </Link>
            <Link href="#society" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Specialists
            </Link>
            <Link href="#provenance" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Evidence
            </Link>
            <Link href="#financials" className="whitespace-nowrap hover:text-[#111815] transition-colors py-1">
              Valuation
            </Link>
          </nav>

          {/* Action Triggers — Oxio-style rounded-full pill buttons with arrow */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link 
              href="/demo"
              className="hidden sm:inline-flex whitespace-nowrap text-xs px-4 py-2 rounded-full border border-[#D5CFBF] hover:border-[#2D6A4F] bg-white/70 text-[#111815] font-mono tracking-wider transition-all items-center space-x-1.5 shadow-xs"
            >
              <span>FLAGSHIP DEMO</span>
              <ArrowRight className="w-3 h-3 text-[#2D6A4F]" />
            </Link>
            <Link 
              href="/app"
              className="whitespace-nowrap text-xs px-5 py-2.5 rounded-full border border-[#2D6A4F] bg-white hover:bg-[#2D6A4F] text-[#2D6A4F] hover:text-white font-mono uppercase tracking-wider font-semibold transition-all shadow-xs active:scale-[0.98] flex items-center space-x-1.5"
            >
              <span>LAUNCH WORKSPACE</span>
              <span className="text-sm leading-none">↗</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 rounded-full text-[#6B726F] hover:text-[#111815] hover:bg-black/5 transition-colors cursor-pointer shrink-0"
              aria-label="Toggle mobile navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden animate-fadeIn">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <nav className="fixed top-18 inset-x-0 bg-[#FBF9F4] border-b border-[#EAE6DE] p-6 shadow-2xl flex flex-col space-y-3 text-sm font-mono tracking-wider uppercase z-50 text-[#111815]">
            <Link href="#process" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Forensic Thesis</Link>
            <Link href="#topology" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Autonomous Topology</Link>
            <Link href="#graph" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Knowledge Graph</Link>
            <Link href="#society" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Specialist Society</Link>
            <Link href="#provenance" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Evidence Standard</Link>
            <Link href="#financials" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#2D6A4F] transition-colors py-2 border-b border-[#EAE6DE]">Valuation Engine</Link>
            <div className="pt-4 border-t border-[#EAE6DE] flex flex-col space-y-2.5">
              <Link href="/demo" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-2.5 rounded-full bg-white border border-[#D5CFBF] text-[#111815] text-xs font-mono">
                Explore Live Demo ↗
              </Link>
              <Link href="/app" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-2.5 rounded-full bg-[#2D6A4F] text-white text-xs font-semibold">
                Launch Workspace ↗
              </Link>
            </div>
          </nav>
        </div>
      )}

      {/* =========================================================================
          HERO SECTION: Oxio High-End Editorial Clarity & Counter Strip
         ========================================================================= */}
      <section className="relative pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full overflow-hidden">
        {/* Soft radial green atmosphere in background (subtle Oxio glow) */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-[#E2F0E8]/50 via-[#EBF5EF]/20 to-transparent blur-3xl pointer-events-none -z-10" />

        {/* Hero split layout: Editorial Typography Left, Interactive 3D Financial Node Globe Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 mb-8">
          <div className="lg:col-span-7 text-left space-y-6">
            {/* Eyebrow header with green horizontal accent rule */}
            <motion.div 
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-3"
            >
              <span className="w-6 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono text-[#2D6A4F] uppercase tracking-[0.25em] font-semibold">
                OUR THESIS · COMPANY INTELLIGENCE
              </span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-6.5xl font-serif tracking-tight text-[#111815] leading-[1.08] font-normal"
            >
              Understand the company <span className="text-[#2D6A4F] italic font-serif">behind the numbers.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-base sm:text-lg text-[#555E59] leading-relaxed max-w-xl font-normal"
            >
              Independent corporate intelligence backed by primary evidence, multi-agent adversarial debate, and deterministic financial modeling across global capital markets.
            </motion.p>

            {/* Clean Oxio-Style Pill Actions */}
            <motion.div 
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 pt-2"
            >
              <Link 
                href="/app"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#111815] hover:bg-[#2D6A4F] text-[#FBF9F4] font-medium transition-all flex items-center justify-center space-x-2.5 text-xs tracking-wider font-mono shadow-sm"
              >
                <span>START AN INVESTIGATION</span>
                <span className="text-sm leading-none">↗</span>
              </Link>
              <Link 
                href="/demo"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#D5CFBF] bg-white hover:bg-[#FAF8F5] text-[#111815] font-medium transition-all text-xs tracking-wider font-mono flex items-center justify-center space-x-2.5 shadow-sm"
              >
                <span>EXPLORE DEMO (NVIDIA)</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#2D6A4F]" />
              </Link>
            </motion.div>
          </div>

          {/* Realistic 3D Earth Globe Model (Right Column) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="lg:col-span-5 flex flex-col items-center justify-center relative"
          >
            <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center">
              {/* Subtle radial aura */}
              <div className="absolute inset-0 bg-[#E8F3EE]/60 rounded-full blur-3xl -z-10" />
              <Earth3D texturePath="/earth_texture.jpg" className="w-full h-full" />
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono text-[#7B8580] uppercase tracking-wider mt-2">
              <span className="w-2 h-2 rounded-full bg-[#2D6A4F] animate-pulse"></span>
              <span>Photorealistic 3D Earth · Drag to Rotate · Scroll to Zoom</span>
            </div>
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Oxio Minimalist Metric / Counter Strip */}
          <motion.div 
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 pb-10 border-y border-[#EAE6DE] my-8"
          >
            <div className="text-left space-y-1">
              <div className="flex items-center space-x-2 text-[#2D6A4F] text-xs">
                <span>✦</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7B8580]">CIK / EDGAR</span>
              </div>
              <div className="text-3xl sm:text-4xl font-serif text-[#111815] font-normal">100%</div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6B726F]">Grounded Disclosures</div>
            </div>

            <div className="text-left space-y-1">
              <div className="flex items-center space-x-2 text-[#2D6A4F] text-xs">
                <span>✦</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7B8580]">Specialists</span>
              </div>
              <div className="text-3xl sm:text-4xl font-serif text-[#111815] font-normal">14</div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6B726F]">Adversarial Personas</div>
            </div>

            <div className="text-left space-y-1">
              <div className="flex items-center space-x-2 text-[#2D6A4F] text-xs">
                <span>✦</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7B8580]">DuckDB OLAP</span>
              </div>
              <div className="text-3xl sm:text-4xl font-serif text-[#111815] font-normal">&lt;2ms</div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6B726F]">Matrix Calculation</div>
            </div>

            <div className="text-left space-y-1">
              <div className="flex items-center space-x-2 text-[#2D6A4F] text-xs">
                <span>✦</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7B8580]">Dual-Engine</span>
              </div>
              <div className="text-3xl sm:text-4xl font-serif text-[#111815] font-normal">60 FPS</div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6B726F]">Graph React Flow</div>
            </div>
          </motion.div>

          {/* Oxio Sector / Domain Horizontal Ticker Marquee */}
          <div className="py-4 border-b border-[#EAE6DE] overflow-hidden whitespace-nowrap mb-12">
            <div className="inline-flex space-x-8 text-xs font-mono uppercase tracking-[0.25em] text-[#6B726F]">
              <span>SEC 10-K &amp; 10-Q FILINGS</span>
              <span className="text-[#2D6A4F]">✦</span>
              <span>SUPPLY CHAIN GRAPH</span>
              <span className="text-[#2D6A4F]">✦</span>
              <span>FORENSIC ACCOUNTING</span>
              <span className="text-[#2D6A4F]">✦</span>
              <span>DETERMINISTIC DCF</span>
              <span className="text-[#2D6A4F]">✦</span>
              <span>ADVERSARIAL RED-TEAMING</span>
              <span className="text-[#2D6A4F]">✦</span>
              <span>GEOPOLITICAL EXPORT AUDIT</span>
            </div>
          </div>

          {/* Autonomous Intelligence Topology (Centerpiece Graph — Strictly Untouched & Preserved) */}
          <motion.div
            id="topology"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full my-8 scroll-mt-24 p-2 sm:p-4 rounded-3xl bg-white border border-[#EAE6DE] shadow-[0_4px_24px_rgba(0,0,0,0.03)]"
          >
            <MeridianTopology />
          </motion.div>

          {/* Oxio-Style "Three movements of investigation" Cards with Green Accents & SIGNATURE Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-left mt-20 mb-8"
          >
            <div className="inline-flex items-center space-x-2 mb-2">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono text-[#2D6A4F] uppercase tracking-[0.22em] font-semibold">
                EXECUTION FLOW
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight">
                Three movements of <span className="text-[#2D6A4F] italic">investigation</span>
              </h2>
              <p className="text-xs font-sans text-[#6B726F] max-w-sm leading-relaxed">
                Every target is ingested through raw statutory disclosures, deliberated by specialist agents, and adjudicated into an audited memo.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="my-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-left"
          >
            {/* Card 1: Venture / Ingestion */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-7 rounded-2xl bg-white border border-[#EAE6DE] shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-6 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all"
            >
              <div className="space-y-4">
                <div className="text-[11px] font-mono text-[#2D6A4F] uppercase tracking-[0.2em] font-semibold">
                  INGESTION
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-normal text-[#111815]">
                  Origin
                </div>
                <div className="space-y-1">
                  <div className="text-xl sm:text-2xl font-serif text-[#111815]">
                    SEC EDGAR <span className="text-xs font-mono text-[#7B8580] font-normal">CIK SEARCH</span>
                  </div>
                  <p className="text-xs font-mono text-[#7B8580] pt-1">
                    Raw 10-K, 10-Q &amp; statutory disclosures
                  </p>
                </div>
                <p className="text-sm text-[#555E59] leading-relaxed pt-3 border-t border-[#F0ECE1]">
                  Drop any company ticker or official regulatory filing. Meridian validates document integrity before parsing a single token.
                </p>
                <div className="space-y-2 pt-2 text-[#3A433E]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Cryptographic SHA-256 chunk hashing</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Table-level statutory financial extraction</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Deterministic entity relationship mapping</span>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2D6A4F] bg-[#EBF5EF] px-3 py-1 rounded-full font-semibold">
                  ✓ ZERO HALLUCINATION INGESTION
                </span>
              </div>
            </motion.div>

            {/* Card 2: Growth / Deliberation (Oxio SIGNATURE Style) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-7 rounded-2xl bg-white border-2 border-[#2D6A4F] shadow-[0_8px_32px_rgba(45,106,79,0.08)] flex flex-col justify-between space-y-6 relative hover:shadow-[0_12px_40px_rgba(45,106,79,0.12)] hover:-translate-y-1 transition-all"
            >
              {/* Oxio Signature Pill Badge */}
              <div className="absolute -top-3.5 left-7 px-3.5 py-1 rounded-full bg-[#2D6A4F] text-white font-mono text-[10px] uppercase tracking-widest font-semibold flex items-center space-x-1.5 shadow-xs">
                <span>👑</span>
                <span>SIGNATURE</span>
              </div>

              <div className="space-y-4 pt-2">
                <div className="text-[11px] font-mono text-[#2D6A4F] uppercase tracking-[0.2em] font-semibold">
                  DELIBERATION
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-normal text-[#111815]">
                  Momentum
                </div>
                <div className="space-y-1">
                  <div className="text-xl sm:text-2xl font-serif text-[#2D6A4F]">
                    14 Specialists <span className="text-xs font-mono text-[#7B8580] font-normal">RED-TEAM</span>
                  </div>
                  <p className="text-xs font-mono text-[#7B8580] pt-1">
                    Multi-round adversarial cross-examination
                  </p>
                </div>
                <p className="text-sm text-[#555E59] leading-relaxed pt-3 border-t border-[#F0ECE1]">
                  Independent specialist personas challenge assumptions, probe customer concentration, and cross-examine management commentary.
                </p>
                <div className="space-y-2 pt-2 text-[#3A433E]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Formal debate actions (CHALLENGE / CONCEDE)</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Supply chain single points of failure</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Real-time SSE deliberation streaming</span>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2D6A4F] bg-[#EBF5EF] px-3 py-1 rounded-full font-semibold">
                  ✓ ADVERSARIAL INTEGRITY
                </span>
              </div>
            </motion.div>

            {/* Card 3: Continuum / Adjudication */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="p-7 rounded-2xl bg-white border border-[#EAE6DE] shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-6 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all"
            >
              <div className="space-y-4">
                <div className="text-[11px] font-mono text-[#2D6A4F] uppercase tracking-[0.2em] font-semibold">
                  SYNTHESIS
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-normal text-[#111815]">
                  Continuum
                </div>
                <div className="space-y-1">
                  <div className="text-xl sm:text-2xl font-serif text-[#111815]">
                    Adjudicated <span className="text-xs font-mono text-[#7B8580] font-normal">MEMO</span>
                  </div>
                  <p className="text-xs font-mono text-[#7B8580] pt-1">
                    Deterministic valuation &amp; conviction score
                  </p>
                </div>
                <p className="text-sm text-[#555E59] leading-relaxed pt-3 border-t border-[#F0ECE1]">
                  A judicial verdict synthesizing consensus and minority dissents with DuckDB OLAP calculations and full PDF / Excel export.
                </p>
                <div className="space-y-2 pt-2 text-[#3A433E]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Four-scenario valuation stress testing</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Indian numbering standard (₹ Cr)</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    <span>Full evidence citation audit trail</span>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2D6A4F] bg-[#EBF5EF] px-3 py-1 rounded-full font-semibold">
                  ✓ VERIFIABLE MEMO EXPORT
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* =========================================================================
            LIVE PRODUCT WORKSTATION PREVIEW (Paper Sheet Folio)
           ========================================================================= */}
        <motion.div 
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 rounded-2xl border border-[#EAE6DE] bg-white overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.04)]"
        >
          {/* Top Preview Sub-Header with Operational Controls */}
          <div className="h-12 bg-[#FBF9F4] border-b border-[#EAE6DE] px-5 flex items-center justify-between text-xs font-mono text-[#6B726F]">
            <div className="flex items-center space-x-3">
              <span className="font-semibold text-[#111815] uppercase tracking-wider">MERIDIAN WORKSTATION</span>
              <span className="text-[#D5CFBF]">|</span>
              <span className="text-[#6B726F] hidden sm:inline">SESSION NVDA-2026-INV</span>
            </div>

            {/* Preview View Mode Switcher */}
            <div className="flex items-center space-x-1 bg-white p-1 rounded-full border border-[#EAE6DE] text-[11px]">
              {[
                { key: "graph", label: "Knowledge Graph", icon: Network },
                { key: "debate", label: "Adversarial Debate", icon: MessageSquare },
                { key: "financials", label: "Valuation Engine", icon: BarChart3 },
                { key: "provenance", label: "Claim Provenance", icon: ShieldCheck }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activePreviewTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActivePreviewTab(tab.key as any)}
                    className={`px-3 py-1 rounded-full flex items-center space-x-1.5 transition-all cursor-pointer ${
                      active ? "bg-[#111815] text-[#FBF9F4] font-medium shadow-xs" : "text-[#6B726F] hover:text-[#111815]"
                    }`}
                  >
                    <Icon className="w-3 h-3 text-[#2D6A4F]" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Screen Preview Container */}
          <div className="p-6 sm:p-8 bg-white min-h-[340px]">
            {activePreviewTab === "graph" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono border-b border-[#EAE6DE] pb-3">
                  <div className="flex items-center space-x-2 text-[#111815]">
                    <span className="w-2 h-2 rounded-full bg-[#2D6A4F]"></span>
                    <span className="font-bold">SUBJECT: Palantir Technologies Inc. (NYSE: PLTR)</span>
                    <span className="text-[#6B726F]">· 28 Entities · 42 Validated Edges</span>
                  </div>
                  <span className="text-[10px] text-[#2D6A4F] bg-[#EBF5EF] px-2.5 py-0.5 rounded-full border border-[#C5E1D4] font-mono font-semibold">
                    GRAPH ENGINE: ACTIVE
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-1">
                    <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Sovereign Cohort</span>
                    <div className="font-serif font-bold text-[#111815]">DoD Project Maven / TITAN</div>
                    <p className="text-[11.5px] text-[#555E59]">US Army Tactical Intelligence Ground Node award (\$178.4M firm-fixed).</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-1">
                    <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Infrastructure Moat</span>
                    <div className="font-serif font-bold text-[#111815]">FedRAMP High & IL-6 Cloud</div>
                    <p className="text-[11.5px] text-[#555E59]">Zero-trust air-gapped deployment authority across AWS GovCloud & Azure.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-1">
                    <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Commercial Expansion</span>
                    <div className="font-serif font-bold text-[#111815]">AIP Enterprise Bootcamps</div>
                    <p className="text-[11.5px] text-[#555E59]">Commercial customer count grew 83% YoY to 295 US commercial accounts.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-1">
                    <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Governance Risk</span>
                    <div className="font-serif font-bold text-[#111815]">Class F Multi-Voting Stock</div>
                    <p className="text-[11.5px] text-[#555E59]">Founder voting trust maintains 49.999% irrevocable governance control.</p>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === "debate" && (
              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl bg-[#FBF9F4] border-l-4 border-l-[#D97706] border border-[#EAE6DE] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#D97706] font-bold">CHALLENGE · Round #2</span>
                    <span className="text-[#6B726F]">Forensic Accountant → Growth Specialist</span>
                  </div>
                  <p className="text-[#111815] font-serif leading-relaxed">
                    "Growth Lead cites 83% US commercial expansion. However, Rule of 40 accounting reveals customer concentration: Top 20 accounts represent 54% of revenue. If government procurement cycles extend, cash flow contraction risks are underpriced."
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FBF9F4] border-l-4 border-l-[#2D6A4F] border border-[#EAE6DE] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#2D6A4F] font-bold">REBUTTAL & TOOL INVOCATION · Round #3</span>
                    <span className="text-[#6B726F]">Tech Architect → Forensic Accountant</span>
                  </div>
                  <p className="text-[#111815] font-serif leading-relaxed">
                    "Invoking duckdb_math on SEC 10-K Cash Runway: Cash reserves stand at \$3.67B with zero funded debt and \$580M trailing OCF. Even under a 40% government spending freeze, operational runway exceeds 74 months."
                  </p>
                </div>
              </div>
            )}

            {activePreviewTab === "financials" && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] text-[#6B726F] uppercase">FY2023 Revenue</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-0.5 tabular-nums">
                      <NumberTicker value={2225} prefix="$" suffix="M" />
                    </div>
                    <div className="text-[10px] text-[#2D6A4F] font-semibold">+17.5% YoY</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] text-[#6B726F] uppercase">Gross Margin</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-0.5 tabular-nums">
                      <NumberTicker value={79.5} decimalPlaces={1} suffix="%" />
                    </div>
                    <div className="text-[10px] text-[#2D6A4F] font-semibold">Benchmark Top Quartile</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] text-[#6B726F] uppercase">Cash Reserves</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-0.5 tabular-nums">
                      <NumberTicker value={3670} prefix="$" suffix="M" />
                    </div>
                    <div className="text-[10px] text-[#2D6A4F] font-semibold">Zero Debt Balance</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] text-[#6B726F] uppercase">Operating Cash Flow</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-0.5 tabular-nums">
                      <NumberTicker value={580} prefix="$" suffix="M" />
                    </div>
                    <div className="text-[10px] text-[#2D6A4F] font-semibold">26.1% Margin</div>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === "provenance" && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between text-[11px] font-mono border-b border-[#EAE6DE] pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-[#2D6A4F] animate-pulse"></span>
                    <span className="font-bold text-[#111815]">CRYPTOGRAPHIC PROVENANCE LEDGER</span>
                    <span className="text-[#6B726F] hidden sm:inline">· Primary Regulatory Ground Truth</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EBF5EF] text-[#2D6A4F] border border-[#C5E1D4] font-bold text-[10px]">
                    100% VERIFIED DISCLOSURES
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#111815] text-white font-bold">SEC 10-K · ITEM 1</span>
                      <span className="text-[#2D6A4F] font-bold">AUDITED DISCLOSURE</span>
                    </div>
                    <div className="font-serif text-[#111815] font-semibold text-xs">
                      Single-Foundry TSMC Wafer & Packaging Allocation
                    </div>
                    <p className="font-serif text-[11px] text-[#555E59] leading-relaxed italic bg-white p-3 rounded-lg border border-[#EAE6DE]">
                      "We rely on third-party foundry TSMC to manufacture our silicon wafers and utilize advanced packaging (CoWoS-L)... packaging capacity dictates delivery lead times."
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-[#6B726F] pt-1 border-t border-[#EAE6DE]">
                      <span>Auditor: Supply Chain Lead</span>
                      <span className="font-mono text-[#2D6A4F]">SHA-256: 9f8e7d...3120</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#2D6A4F] text-white font-bold">SEC 10-Q · NOTE 14</span>
                      <span className="text-[#2D6A4F] font-bold">AUDITED DISCLOSURE</span>
                    </div>
                    <div className="font-serif text-[#111815] font-semibold text-xs">
                      Hyperscaler Customer Concentration & Capex
                    </div>
                    <p className="font-serif text-[11px] text-[#555E59] leading-relaxed italic bg-white p-3 rounded-lg border border-[#EAE6DE]">
                      "Customer A and Customer B represented 14% and 11% of total revenue. Cloud service provider customers accounted for ~41% of compute segment net sales."
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-[#6B726F] pt-1 border-t border-[#EAE6DE]">
                      <span>Auditor: Forensic Accountant</span>
                      <span className="font-mono text-[#2D6A4F]">SHA-256: 4a3b2c...1234</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* =========================================================================
          SECTION 1: THE FORENSIC THESIS — LLMs vs Verifiable Ground Truth
         ========================================================================= */}
      <section id="process" className="py-24 border-t border-[#EAE6DE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-14"
          >
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">The Forensic Thesis</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4 leading-tight">
              LLMs generate plausible text. Institutional research requires <span className="text-[#2D6A4F] italic">defensible truth.</span>
            </h2>
            <p className="text-base text-[#555E59] leading-relaxed font-normal">
              When millions in capital allocation or strategic acquisitions are at stake, synthetic hallucinations, agreeable prompt-following, and unverified summaries are catastrophic failure modes.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
            {/* Left: Consumer Chatbots */}
            <motion.div 
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 rounded-2xl border border-[#F0ECE1] bg-[#FBF9F4] space-y-5 shadow-[0_4px_24px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-center space-x-2 text-[#991B1B]">
                <ShieldAlert className="w-5 h-5 text-[#DC2626]" />
                <h3 className="font-mono uppercase font-bold tracking-wider text-xs">Generic AI Chatbots &amp; Summarizers</h3>
              </div>
              <ul className="space-y-3.5 text-[#555E59] text-sm">
                <li className="flex items-start space-x-3">
                  <span className="text-[#DC2626] font-bold text-base leading-none">✕</span>
                  <span><strong>Hallucinated Financials:</strong> Fabricates quarterly metrics and valuation multiples when exact disclosures are absent.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#DC2626] font-bold text-base leading-none">✕</span>
                  <span><strong>Superficial Consensus:</strong> Agreeable prompt-following that fails to challenge corporate PR spin or hidden balance sheet risks.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-[#DC2626] font-bold text-base leading-none">✕</span>
                  <span><strong>Zero Provenance:</strong> Unverifiable assertions with missing citations, fabricated URLs, and non-reproducible answers.</span>
                </li>
              </ul>
            </motion.div>

            {/* Right: MERIDIAN Architecture */}
            <motion.div 
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 rounded-2xl border border-[#C5E1D4] bg-[#F4F9F6] space-y-5 shadow-[0_4px_24px_rgba(45,106,79,0.04)]"
            >
              <div className="flex items-center space-x-2 text-[#2D6A4F]">
                <ShieldCheck className="w-5 h-5 text-[#2D6A4F]" />
                <h3 className="font-mono uppercase font-bold tracking-wider text-xs">MERIDIAN Research Architecture</h3>
              </div>
              <ul className="space-y-3.5 text-[#111815] text-sm">
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span><strong>Deterministic DuckDB OLAP:</strong> Financial ratios and sensitivity analysis calculated directly from verified disclosures in &lt;2ms.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span><strong>Adversarial Specialist Society:</strong> Red-team forensic accountants actively interrogate growth theses and force concessions.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span><strong>SHA-256 Cryptographic Provenance:</strong> Every claim bound to an exact immutable paragraph from SEC filings or official records.</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DYNAMIC KNOWLEDGE GRAPH SHOWCASE
         ========================================================================= */}
      <section id="graph" className="py-24 border-t border-[#EAE6DE] bg-[#FBF9F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12"
          >
            <div>
              <div className="inline-flex items-center space-x-2 mb-2">
                <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
                <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Graph Intelligence</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight">
                Visualizing corporate lineage, <span className="text-[#2D6A4F] italic">dependencies,</span> and risk.
              </h2>
            </div>
            <p className="text-xs text-[#6B726F] font-mono mt-3 md:mt-0 tracking-wider">
              DUAL-ENGINE: CANVAS (60 FPS) + REACT FLOW v13
            </p>
          </motion.div>

          {/* Interactive Corporate Knowledge Graph Showcase (Preserved & Framed) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] rounded-2xl overflow-hidden border border-[#EAE6DE] bg-white p-2"
          >
            <AnimatedRelationshipGraph />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs hover:-translate-y-1 transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Network className="w-4 h-4" />
              </div>
              <h3 className="text-base font-serif font-normal text-[#111815]">Multi-Layout Topologies</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Toggle seamlessly between Force-Relaxed spatial layout, Radial Hierarchical concentric orbits, and Domain Clustering by customer cohort.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs hover:-translate-y-1 transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-base font-serif font-normal text-[#111815]">Entity &amp; Provenance Directory</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Collapsible side drawer with instant search across all extracted entities, degree centrality rankings, and 1-hop neighborhood highlighting.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs hover:-translate-y-1 transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-base font-serif font-normal text-[#111815]">Real-Time Shock Propagation</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Inject exogenous regulatory shocks or counterparty defaults; observe network illumination and immediate confidence recalibration across all nodes.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: MULTI-AGENT ADVERSARIAL SOCIETY & 6-ROUND DELIBERATION
         ========================================================================= */}
      <section id="society" className="py-24 border-t border-[#EAE6DE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-12"
          >
            <div className="inline-flex items-center space-x-2 mb-2">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Adversarial Deliberation</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-3">
              13+ Specialist Personas. Structured Cross-Examination. <span className="text-[#2D6A4F] italic">Zero Scripted Outcomes.</span>
            </h2>
            <p className="text-base text-[#555E59] leading-relaxed font-normal">
              Every specialist operates under an independent mandate with private memories, permitted tools, and formal debate actions (`CHALLENGE`, `REBUT`, `CONCEDE`).
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            {[
              { role: "Principal Systems Architect", name: "Dr. Elena Vance", mandate: "Evaluate architectural integrity, technical bottlenecks, and failure modes.", style: "First-Principles Rigorous Engineering" },
              { role: "Chief Sovereign Risk Officer", name: "Marcus Aurelius Vance", mandate: "Identify regulatory landmines, jurisdictional liability, and governance risks.", style: "Adversarial Forensic Scrutiny" },
              { role: "Chief Quantitative Economist", name: "Dr. Julian Croft", mandate: "Audit economic incentives, unit margins, and capital return thresholds.", style: "Deterministic Quantitative Modeling" },
              { role: "Counter-Thesis (Devil's Advocate)", name: "Sophia Zhang", mandate: "Dismantle dominant assumptions and expose hidden single points of failure.", style: "Uncompromising Adversarial Challenge" },
              { role: "Strategic Growth Lead", name: "Alexander Sterling", mandate: "Identify strategic moats, rapid adoption curves, and enterprise lock-in.", style: "Empirical Expansion Optimism" },
              { role: "Independent Adjudicator", name: "Hon. Evelyn Cross", mandate: "Ensure debate integrity, weight evidence, and synthesize ground truth.", style: "Objective Evidentiary Arbitration" }
            ].map((sp, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 rounded-2xl bg-[#FBF9F4] border border-[#EAE6DE] space-y-3 shadow-xs hover:border-[#2D6A4F] hover:-translate-y-1 transition-all"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#2D6A4F] font-semibold tracking-wider uppercase">{sp.role}</span>
                  <span className="text-[#7B8580]">#{idx + 1}</span>
                </div>
                <div className="font-serif text-xl text-[#111815] font-normal">{sp.name}</div>
                <p className="text-[#555E59] leading-relaxed text-xs">{sp.mandate}</p>
                <div className="text-[10px] font-mono text-[#7B8580] pt-2 border-t border-[#EAE6DE]">
                  Style: {sp.style}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: EVIDENCE STANDARD & CRYPTOGRAPHIC PROVENANCE (id="provenance")
         ========================================================================= */}
      <section id="provenance" className="py-24 border-t border-[#EAE6DE] bg-white scroll-mt-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-14"
          >
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Cryptographic Ground Truth</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4 leading-tight">
              Every strategic thesis anchored to primary proof. <span className="text-[#2D6A4F] italic">Zero synthetic citations.</span>
            </h2>
            <p className="text-base text-[#555E59] leading-relaxed font-normal">
              MERIDIAN enforces an institutional 4-tier evidentiary verification hierarchy. Every claim, graph edge, and debate argument is mathematically bound to raw regulatory disclosures with immutable SHA-256 integrity checksums.
            </p>
          </motion.div>

          {/* 4-Tier Evidentiary Verification Hierarchy Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14 text-xs">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-6 rounded-2xl border border-[#C5E1D4] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2D6A4F] text-white font-semibold">TIER 01</span>
                <span className="text-[#2D6A4F] font-bold">100% AUDITED</span>
              </div>
              <div className="font-serif text-lg text-[#111815] font-normal">SEC Filings</div>
              <p className="text-[#555E59] text-xs leading-relaxed">
                Direct statutory disclosures from SEC EDGAR (Form 10-K, 10-Q, 8-K) with exact item, page, and table line references.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#111815] text-white font-semibold">TIER 02</span>
                <span className="text-[#6B726F] font-bold">REPORTED</span>
              </div>
              <div className="font-serif text-lg text-[#111815] font-normal">Transcripts &amp; Q&amp;A</div>
              <p className="text-[#555E59] text-xs leading-relaxed">
                Official quarterly earnings call transcripts, management disclosures, and formal investor presentations.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2D6A4F] text-white font-semibold">TIER 03</span>
                <span className="text-[#2D6A4F] font-bold">DETERMINISTIC</span>
              </div>
              <div className="font-serif text-lg text-[#111815] font-normal">DuckDB OLAP</div>
              <p className="text-[#555E59] text-xs leading-relaxed">
                Calculated strictly in Python &amp; DuckDB SQL arithmetic. Ratios, cash runways, and margins are never guessed by an LLM.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="p-6 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#D97706] text-white font-semibold">TIER 04</span>
                <span className="text-[#D97706] font-bold">DISPUTED</span>
              </div>
              <div className="font-serif text-lg text-[#111815] font-normal">Adversarial Hypotheses</div>
              <p className="text-[#555E59] text-xs leading-relaxed">
                Contested claims under active multi-agent cross-examination awaiting formal evidentiary rebuttal or judicial concession.
              </p>
            </motion.div>
          </div>

          {/* Interactive Live Evidence Inspector Widget */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="p-7 sm:p-8 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] shadow-xs space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#EAE6DE] pb-4 text-xs font-mono">
              <div className="flex items-center space-x-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F] animate-pulse"></span>
                <span className="font-bold text-[#111815] uppercase tracking-wider">LIVE EVIDENCE PROVENANCE INSPECTOR</span>
                <span className="text-[#6B726F]">· Click Disclosure Below</span>
              </div>
              <span className="text-[10px] text-[#2D6A4F] bg-[#EBF5EF] px-3 py-1 rounded-full border border-[#C5E1D4] font-semibold">
                SHA-256 LEDGER: ACTIVE
              </span>
            </div>

            {/* Selector Buttons for 3 Real Filings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { title: "TSMC Packaging Lead Times", filing: "SEC 10-K · Item 1", tag: "SUPPLY CHAIN" },
                { title: "Hyperscaler Capex Concentration", filing: "SEC 10-Q · Note 14", tag: "FORENSIC ACC" },
                { title: "BIS Compute Export Thresholds", filing: "15 CFR 744 Rule", tag: "GEOPOLITICAL" }
              ].map((item, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setActiveEvidenceItem(idx)}
                  className={`p-4 rounded-xl text-left transition-all cursor-pointer border ${
                    activeEvidenceItem === idx
                      ? "bg-[#111815] text-[#FBF9F4] border-[#111815] shadow-xs"
                      : "bg-white text-[#111815] border-[#EAE6DE] hover:border-[#2D6A4F]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                    <span className={activeEvidenceItem === idx ? "text-[#2D6A4F]" : "text-[#6B726F]"}>
                      {item.filing}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold ${activeEvidenceItem === idx ? "bg-white/20 text-white" : "bg-[#EBF5EF] text-[#2D6A4F]"}`}>
                      {item.tag}
                    </span>
                  </div>
                  <div className="font-semibold text-xs truncate">{item.title}</div>
                </button>
              ))}
            </div>

            {/* Display Active Disclosure Card */}
            <div className="p-6 rounded-xl bg-white border border-[#EAE6DE] space-y-4">
              {activeEvidenceItem === 0 && (
                <>
                  <div className="flex items-center justify-between text-[10px] font-mono border-b border-[#EAE6DE] pb-2.5">
                    <span className="font-bold text-[#111815]">SEC FORM 10-K (CIK: 0001045810) • Item 1. Business</span>
                    <span className="text-[#2D6A4F] font-bold">STATUS: AUDITED STATUTORY DISCLOSURE</span>
                  </div>
                  <p className="font-serif text-sm text-[#111815] leading-relaxed italic bg-[#FBF9F4] p-4 rounded-xl border border-[#EAE6DE]">
                    "We rely on third-party foundry TSMC to manufacture our silicon wafers and utilize advanced packaging (CoWoS-L)... packaging capacity dictates delivery lead times. Any capacity constraints or geographic disruptions would materially impact revenue recognition."
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono pt-1 text-[#6B726F]">
                    <div>Auditing Persona: <span className="text-[#111815] font-semibold">Supply Chain Forensic Auditor</span></div>
                    <div>Integrity Hash: <span className="text-[#2D6A4F]">SHA-256: 9f8e7d6c5b4a3120ef891234abcd5678</span></div>
                  </div>
                </>
              )}

              {activeEvidenceItem === 1 && (
                <>
                  <div className="flex items-center justify-between text-[10px] font-mono border-b border-[#EAE6DE] pb-2.5">
                    <span className="font-bold text-[#111815]">SEC FORM 10-Q • Note 14. Customer Segment Concentration</span>
                    <span className="text-[#2D6A4F] font-bold">STATUS: AUDITED STATUTORY DISCLOSURE</span>
                  </div>
                  <p className="font-serif text-sm text-[#111815] leading-relaxed italic bg-[#FBF9F4] p-4 rounded-xl border border-[#EAE6DE]">
                    "Customer A and Customer B represented 14% and 11% of total revenue. Top 4 cloud service provider customers accounted for ~41% of compute segment net sales, creating structural revenue sensitivity to hyperscaler capital expenditure cycles."
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono pt-1 text-[#6B726F]">
                    <div>Auditing Persona: <span className="text-[#111815] font-semibold">Forensic Accounting Specialist</span></div>
                    <div>Integrity Hash: <span className="text-[#2D6A4F]">SHA-256: 4a3b2c1d9e8f70615243abcd1234ef56</span></div>
                  </div>
                </>
              )}

              {activeEvidenceItem === 2 && (
                <>
                  <div className="flex items-center justify-between text-[10px] font-mono border-b border-[#EAE6DE] pb-2.5">
                    <span className="font-bold text-[#111815]">FEDERAL REGISTER • DoC Bureau of Industry &amp; Security (15 CFR 744)</span>
                    <span className="text-[#2D6A4F] font-bold">STATUS: BINDING REGULATORY STATUTE</span>
                  </div>
                  <p className="font-serif text-sm text-[#111815] leading-relaxed italic bg-[#FBF9F4] p-4 rounded-xl border border-[#EAE6DE]">
                    "Total processing performance thresholds of 4800 and interconnect bandwidth density rules restrict export of advanced accelerator systems without individual validated end-user license. Compliance revisions prohibit unmodified high-bandwidth packaging to restricted regional jurisdictions."
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono pt-1 text-[#6B726F]">
                    <div>Auditing Persona: <span className="text-[#111815] font-semibold">Geopolitical &amp; Export Controls Analyst</span></div>
                    <div>Integrity Hash: <span className="text-[#2D6A4F]">SHA-256: c8d7e6f5a4b321098765fedc4321ba98</span></div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: FINANCIAL INTELLIGENCE & SCENARIO ANALYSIS
         ========================================================================= */}
      <section id="financials" className="py-24 border-t border-[#EAE6DE] bg-[#FBF9F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-10"
          >
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Deterministic Valuation &amp; Stress Testing</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4 leading-tight">
              In-process DuckDB calculations. <span className="text-[#2D6A4F] italic">Never LLM-hallucinated numbers.</span>
            </h2>
            <p className="text-base text-[#555E59] leading-relaxed font-normal">
              Every financial model is calculated deterministically with pure SQL formulas over verified SEC disclosures, stress-testing valuation under four macro scenarios with institutional INR presentation.
            </p>
          </motion.div>

          {/* Scenario Selector Buttons — Oxio Pill Style */}
          <div className="flex flex-wrap items-center gap-3 mb-8 text-xs font-mono" role="tablist" aria-label="Valuation Stress Test Scenarios">
            {[
              { key: "base", label: "Base Case", sub: "Consensus" },
              { key: "bull", label: "Bull Expansion", sub: "+38.9%" },
              { key: "bear", label: "Bear Contraction", sub: "-30.5%" },
              { key: "stress", label: "Severe Stress Shock", sub: "-56.2%" }
            ].map((sc) => {
              const isSelected = activeScenario === sc.key;
              return (
                <button
                  key={sc.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveScenario(sc.key as any)}
                  className={`px-5 py-2.5 rounded-full transition-all duration-150 cursor-pointer flex items-center space-x-2.5 border select-none active:scale-[0.98] focus:outline-none ${
                    isSelected
                      ? "bg-[#111815] text-[#FBF9F4] border-[#111815] shadow-xs"
                      : "bg-white text-[#111815] border-[#EAE6DE] hover:border-[#2D6A4F] hover:bg-[#FBF9F4]"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? "bg-[#2D6A4F] animate-pulse" : "bg-[#A8A295]"}`}></span>
                  <span className={`font-mono font-semibold tracking-wider uppercase text-xs ${isSelected ? "text-white" : "text-[#111815]"}`}>{sc.label}</span>
                  <span className={`text-[10px] font-mono ${isSelected ? "text-[#D5CFBF]" : "text-[#7B8580]"}`}>({sc.sub})</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Active Scenario Hero Card */}
          {(() => {
            const profiles: Record<string, {
              title: string;
              valInr: string;
              valUsd: string;
              horizon: string;
              gm: string;
              wacc: string;
              fcf: string;
              verdict: string;
              desc: string;
            }> = {
              base: {
                title: "Base Case • Standard Equilibrium Trajectory",
                valInr: "₹3,80,358 Cr",
                valUsd: "$45.2B",
                horizon: "74 Months",
                gm: "79.5%",
                wacc: "9.2%",
                fcf: "62.4%",
                verdict: "High-Conviction Allocation",
                desc: "Assumes continuous 18.2% enterprise customer cohort expansion, stable TSMC wafer yield allocation, and 75%+ gross margin durability."
              },
              bull: {
                title: "Bull Expansion • Hyperscaler Compute Supercycle",
                valInr: "₹5,28,462 Cr",
                valUsd: "$62.8B",
                horizon: "Infinite (FCF+)",
                gm: "82.0%",
                wacc: "8.5%",
                fcf: "71.0%",
                verdict: "Aggressive Outperform",
                desc: "Models accelerated CoWoS-L packaging ramp to 45k wpm, sovereign AI datacenter procurement, and Blackwell ASP expansion."
              },
              bear: {
                title: "Bear Contraction • Regulatory Density Caps & ASIC Substitution",
                valInr: "₹2,64,231 Cr",
                valUsd: "$31.4B",
                horizon: "48 Months",
                gm: "74.0%",
                wacc: "10.4%",
                fcf: "51.0%",
                verdict: "Monitored Defensive Hedge",
                desc: "Tests strict US BIS export cap enforcement across Greater China SKUs and internal custom silicon displacement (TPU / Trainium / MTIA)."
              },
              stress: {
                title: "Severe Stress Shock • Sole-Source Foundry Interruption",
                valInr: "₹1,66,617 Cr",
                valUsd: "$19.8B",
                horizon: "32 Months",
                gm: "68.0%",
                wacc: "12.8%",
                fcf: "38.0%",
                verdict: "Capital Preservation / Tactical Put",
                desc: "Simulates severe geopolitical supply chain bottlenecks, Taiwan foundry logistics choke points, and HBM packaging delays."
              }
            };
            const current = profiles[activeScenario] || profiles.base;
            return (
              <div key={activeScenario} className="mb-8 p-8 rounded-2xl bg-white border border-[#EAE6DE] shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-6 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DE] pb-4">
                  <div className="space-y-1">
                    <div className="text-[10px] font-mono uppercase text-[#2D6A4F] font-semibold tracking-widest">
                      Active Stress Test Model
                    </div>
                    <div className="text-xl sm:text-2xl font-serif text-[#111815] font-normal">
                      {current.title}
                    </div>
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] text-[#2D6A4F] text-xs font-mono font-semibold">
                    {current.verdict}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] font-mono text-[#6B726F] uppercase">Implied Valuation (INR)</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-1">{current.valInr}</div>
                    <div className="text-[10px] font-mono text-[#6B726F] mt-0.5">{current.valUsd} USD equiv.</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] font-mono text-[#6B726F] uppercase">Cash Runway Horizon</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-1">{current.horizon}</div>
                    <div className="text-[10px] font-mono text-[#2D6A4F] mt-0.5 font-semibold">SEC 10-K Cash Assets</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] font-mono text-[#6B726F] uppercase">Gross Margin Profile</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-1">{current.gm}</div>
                    <div className="text-[10px] font-mono text-[#6B726F] mt-0.5">Cost of Rev Audited</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#EAE6DE]">
                    <div className="text-[10px] font-mono text-[#6B726F] uppercase">Discount Rate (WACC)</div>
                    <div className="text-xl font-serif font-bold text-[#111815] mt-1">{current.wacc}</div>
                    <div className="text-[10px] font-mono text-[#6B726F] mt-0.5">{current.fcf} FCF Conv.</div>
                  </div>
                </div>

                <p className="text-sm text-[#555E59] leading-relaxed pt-2 border-t border-[#EAE6DE] italic font-serif">
                  "{current.desc}"
                </p>
              </div>
            );
          })()}

          {/* Full Scenario Comparative Datagrid */}
          <div className="p-6 sm:p-8 rounded-2xl border border-[#EAE6DE] bg-white overflow-x-auto text-xs font-mono shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
            <table className="w-full text-left min-w-[580px]">
              <thead>
                <tr className="border-b border-[#EAE6DE] text-[#6B726F] text-[10px] uppercase tracking-wider">
                  <th className="pb-3 px-3">Valuation &amp; Solvency Metric</th>
                  <th className={`pb-3 px-3 rounded-t-lg ${activeScenario === "base" ? "bg-[#EBF5EF] text-[#2D6A4F] font-bold" : ""}`}>
                    Base Case {activeScenario === "base" ? "• Active" : ""}
                  </th>
                  <th className={`pb-3 px-3 rounded-t-lg ${activeScenario === "bull" ? "bg-[#EBF5EF] text-[#2D6A4F] font-bold" : ""}`}>
                    Bull Case {activeScenario === "bull" ? "• Active" : ""}
                  </th>
                  <th className={`pb-3 px-3 rounded-t-lg ${activeScenario === "bear" ? "bg-[#EBF5EF] text-[#2D6A4F] font-bold" : ""}`}>
                    Bear Case {activeScenario === "bear" ? "• Active" : ""}
                  </th>
                  <th className={`pb-3 px-3 rounded-t-lg ${activeScenario === "stress" ? "bg-[#EBF5EF] text-[#2D6A4F] font-bold" : ""}`}>
                    Stress Shock {activeScenario === "stress" ? "• Active" : ""}
                  </th>
                  <th className="pb-3 px-3">Verification Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DE] text-[#111815]">
                <tr>
                  <td className="py-3.5 px-3 font-serif font-bold text-sm text-[#111815]">Implied Enterprise Valuation (INR)</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "base" ? "bg-[#EBF5EF] font-bold text-[#111815]" : "font-medium"}`}>
                    ₹3,80,358 Cr <span className="text-[10px] text-[#6B726F]">($45.2B)</span>
                  </td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bull" ? "bg-[#EBF5EF] font-bold text-[#2D6A4F]" : "text-[#2D6A4F]"}`}>
                    ₹5,28,462 Cr <span className="text-[10px] text-[#6B726F]">($62.8B)</span>
                  </td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bear" ? "bg-[#EBF5EF] font-bold text-[#D97706]" : "text-[#D97706]"}`}>
                    ₹2,64,231 Cr <span className="text-[10px] text-[#6B726F]">($31.4B)</span>
                  </td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "stress" ? "bg-[#EBF5EF] font-bold text-[#DC2626]" : "text-[#DC2626]"}`}>
                    ₹1,66,617 Cr <span className="text-[10px] text-[#6B726F]">($19.8B)</span>
                  </td>
                  <td className="py-3.5 px-3 text-[#6B726F]">DuckDB DCF (RBI Benchmark 84.15)</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-3 font-serif font-bold text-sm text-[#111815]">Cash Runway Horizon</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "base" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>74 Months</td>
                  <td className={`py-3.5 px-3 ${activeScenario === "bull" ? "bg-[#EBF5EF] font-bold text-[#2D6A4F]" : "text-[#2D6A4F]"}`}>Infinite (FCF+)</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bear" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>48 Months</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "stress" ? "bg-[#EBF5EF] font-bold text-[#DC2626]" : ""}`}>32 Months</td>
                  <td className="py-3.5 px-3 text-[#6B726F]">SEC 10-K Cash + ST Inv</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-3 font-serif font-bold text-sm text-[#111815]">Top-20 Client Concentration</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "base" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>54.0%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bull" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>42.0%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bear" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>62.0%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "stress" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>71.0%</td>
                  <td className="py-3.5 px-3 text-[#6B726F]">Segment Revenue Reporting</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-3 font-serif font-bold text-sm text-[#111815]">Gross Margin Stability</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "base" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>79.5%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bull" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>82.0%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "bear" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>74.0%</td>
                  <td className={`py-3.5 px-3 tabular-nums ${activeScenario === "stress" ? "bg-[#EBF5EF] font-bold text-[#111815]" : ""}`}>68.0%</td>
                  <td className="py-3.5 px-3 text-[#6B726F]">Audited Cost of Revenue</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-5 pt-3 border-t border-[#EAE6DE] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#6B726F]">
              <span>* All valuations presented in INR under Indian Numbering System standards (₹ Lakh, ₹ Crore, ₹ Lakh Crore) at 1 USD = ₹84.15 benchmark exchange rate.</span>
              <span className="font-semibold text-[#2D6A4F]">Deterministic DuckDB OLAP Engine</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: ENTERPRISE USE CASES
         ========================================================================= */}
      <section className="py-24 border-t border-[#EAE6DE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Operational Mandates</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4">
              Engineered for capital allocators, forensic teams, and <span className="text-[#2D6A4F] italic">sovereign strategists.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] transition-all">
              <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Institutional Capital</span>
              <h3 className="text-lg font-serif text-[#111815] font-normal">Long/Short Equity</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Test long theses against adversarial forensic red-teams before establishing multi-hundred-million-dollar positions.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] transition-all">
              <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Corporate Strategy</span>
              <h3 className="text-lg font-serif text-[#111815] font-normal">M&amp;A Cross-Exam</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Audit integration friction, regulatory antitrust exposure, and true customer concentration prior to binding acquisition bids.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] transition-all">
              <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Forensic Accounting</span>
              <h3 className="text-lg font-serif text-[#111815] font-normal">Short-Seller Audit</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Probe circular transactions, off-balance-sheet commitments, and aggressive revenue recognition patterns across subsidiaries.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] space-y-3 shadow-xs hover:border-[#2D6A4F] transition-all">
              <span className="text-[10px] font-mono text-[#2D6A4F] uppercase tracking-wider font-semibold">Sovereign &amp; Defense</span>
              <h3 className="text-lg font-serif text-[#111815] font-normal">Supply Chain Moat</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Verify defense contractor software supply chains, foreign beneficial ownership, and export control adherence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: ARCHITECTURE & SECURITY
         ========================================================================= */}
      <section id="architecture" className="py-24 border-t border-[#EAE6DE] bg-[#FBF9F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Production Architecture</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4">
              Composable, air-gappable, and observable down to the <span className="text-[#2D6A4F] italic">microsecond.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Server className="w-4 h-4" />
              </div>
              <h3 className="font-serif text-lg text-[#111815] font-normal">In-Process DuckDB OLAP</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                DuckDB embedded analytics engine executing deterministic multi-scenario matrix evaluations in &lt;2ms with zero external daemon dependencies.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="font-serif text-lg text-[#111815] font-normal">Multi-Agent State Machine</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Asynchronous state machine with event streaming over SSE, sequence numbers, Last-Event-ID reconnection, and persistent SQLite/PostgreSQL storage.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#EAE6DE] bg-white space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center text-[#2D6A4F]">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="font-serif text-lg text-[#111815] font-normal">Tenant Isolation &amp; Security</h3>
              <p className="text-[#555E59] leading-relaxed text-xs">
                Organization-scoped authorization, RBAC seat allocation, PBKDF2 cryptographic password hashing, and zero training retention data pipelines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: INSTITUTIONAL TIERS
         ========================================================================= */}
      <section id="tiers" className="py-24 border-t border-[#EAE6DE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center space-x-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
              <span className="text-xs font-mono uppercase text-[#2D6A4F] tracking-[0.22em] font-semibold">Deployment Models</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#111815] font-normal tracking-tight mb-4">
              Institutional seats and sovereign enterprise <span className="text-[#2D6A4F] italic">infrastructure.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {/* Tier 1 */}
            <div className="p-8 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] flex flex-col justify-between space-y-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:border-[#2D6A4F] transition-all">
              <div className="space-y-5">
                <span className="text-[10px] font-mono uppercase px-3 py-1 rounded-full bg-white text-[#2D6A4F] border border-[#EAE6DE] font-semibold">
                  PROFESSIONAL SEAT
                </span>
                <h3 className="text-2xl font-serif font-normal text-[#111815]">Principal Analyst</h3>
                <p className="text-[#555E59] leading-relaxed text-xs">
                  Single-investigator workstation for equity research analysts and independent forensic specialists.
                </p>
                <div className="space-y-3 text-[#111815] pt-3 border-t border-[#EAE6DE]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>6 Active Autonomous Specialists</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Living Knowledge Graph (Dual-Engine)</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>DuckDB Financial Modeling</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/app"
                className="w-full py-3 rounded-full border border-[#D5CFBF] bg-white hover:bg-[#FBF9F4] text-[#111815] font-mono uppercase tracking-wider text-center transition-all text-xs font-semibold shadow-xs"
              >
                Provision Analyst Seat ↗
              </Link>
            </div>

            {/* Tier 2: Recommended (Oxio Signature Card Style) */}
            <div className="p-8 rounded-2xl border-2 border-[#2D6A4F] bg-white flex flex-col justify-between space-y-8 relative shadow-[0_8px_32px_rgba(45,106,79,0.08)]">
              <div className="absolute -top-3.5 left-8 px-3.5 py-1 rounded-full bg-[#2D6A4F] text-white font-mono text-[10px] uppercase tracking-widest font-semibold flex items-center space-x-1.5 shadow-xs">
                <span>👑</span>
                <span>SIGNATURE INSTITUTIONAL</span>
              </div>
              <div className="space-y-5 pt-2">
                <span className="text-[10px] font-mono uppercase px-3 py-1 rounded-full bg-[#EBF5EF] text-[#2D6A4F] font-semibold">
                  INSTITUTIONAL GROUP
                </span>
                <h3 className="text-2xl font-serif font-normal text-[#111815]">Investment Committee</h3>
                <p className="text-[#555E59] leading-relaxed text-xs">
                  Multi-seat collaborative deployment for fund investment committees, strategy groups, and M&amp;A deal teams.
                </p>
                <div className="space-y-3 text-[#111815] pt-3 border-t border-[#EAE6DE]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>14+ Specialist Society with Plenary Surveys</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>God-View Mid-Stream Interventions</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Real-Time SSE Event Broadcasting</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Official Adjudication Dossier Export</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/app"
                className="w-full py-3 rounded-full bg-[#2D6A4F] hover:bg-[#1E4D38] text-white font-mono uppercase tracking-wider text-center transition-all text-xs font-semibold shadow-xs"
              >
                Launch Institutional Trial ↗
              </Link>
            </div>

            {/* Tier 3 */}
            <div className="p-8 rounded-2xl border border-[#EAE6DE] bg-[#FBF9F4] flex flex-col justify-between space-y-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:border-[#2D6A4F] transition-all">
              <div className="space-y-5">
                <span className="text-[10px] font-mono uppercase px-3 py-1 rounded-full bg-white text-[#2D6A4F] border border-[#EAE6DE] font-semibold">
                  SOVEREIGN / DEFENSE
                </span>
                <h3 className="text-2xl font-serif font-normal text-[#111815]">Air-Gapped Enterprise</h3>
                <p className="text-[#555E59] leading-relaxed text-xs">
                  Self-hosted on-premise sovereign cloud deployment for defense intelligence and regulated financial infrastructure.
                </p>
                <div className="space-y-3 text-[#111815] pt-3 border-t border-[#EAE6DE]">
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>100% Air-Gapped / IL-6 Architecture</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Custom On-Premises LLM Integration</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Check className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Dedicated Technical Advisory SLA</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/app"
                className="w-full py-3 rounded-full border border-[#D5CFBF] bg-white hover:bg-[#FBF9F4] text-[#111815] font-mono uppercase tracking-wider text-center transition-all text-xs font-semibold shadow-xs"
              >
                Inquire Sovereign Deployment ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FINAL CALL TO ACTION & OXIO EDITORIAL FOOTER
         ========================================================================= */}
      <section className="py-28 border-t border-[#EAE6DE] bg-[#FBF9F4] text-[#111815] relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7 relative z-10">
          <div className="inline-flex items-center space-x-2">
            <span className="w-5 h-[1.5px] bg-[#2D6A4F]"></span>
            <span className="text-xs font-mono uppercase px-3 py-1 rounded-full bg-[#EBF5EF] text-[#2D6A4F] border border-[#C5E1D4] font-semibold tracking-widest">
              DEPLOYMENT READINESS
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-serif text-[#111815] font-normal tracking-tight leading-tight">
            Experience corporate intelligence <span className="text-[#2D6A4F] italic">as it should be.</span>
          </h2>
          <p className="text-base text-[#555E59] max-w-xl mx-auto leading-relaxed">
            Run your first autonomous investigation in under two minutes. Access live corporate knowledge graphs, specialist debates, and deterministic financial valuations.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              href="/app"
              className="px-8 py-3.5 rounded-full bg-[#111815] hover:bg-[#2D6A4F] text-[#FBF9F4] text-xs font-mono uppercase tracking-wider transition-all shadow-sm flex items-center space-x-2"
            >
              <span>LAUNCH WORKSPACE</span>
              <span className="text-sm leading-none">↗</span>
            </Link>
            <Link 
              href="/demo"
              className="px-8 py-3.5 rounded-full border border-[#D5CFBF] bg-white hover:bg-[#FAF8F5] text-[#111815] text-xs font-mono uppercase tracking-wider transition-all shadow-sm flex items-center space-x-2"
            >
              <span>EXPLORE FLAGSHIP DEMO</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#2D6A4F]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Oxio Editorial Footer with Giant Watermark Typography */}
      <footer className="border-t border-[#EAE6DE] bg-[#FBF9F4] py-16 px-4 sm:px-6 lg:px-8 text-xs text-[#6B726F] relative overflow-hidden">
        {/* Subtle Giant MERIDIAN Watermark (Oxio Reference Style) */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 font-serif text-[110px] sm:text-[180px] font-bold text-[#EFECE3] select-none pointer-events-none opacity-60 leading-none whitespace-nowrap tracking-wider">
          MERIDIAN
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[#EAE6DE]">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-[#EBF5EF] border border-[#C5E1D4] flex items-center justify-center font-serif font-bold text-[#2D6A4F] text-sm">
                ✦
              </div>
              <span className="font-sans font-semibold text-sm tracking-[0.25em] uppercase text-[#111815]">
                MERIDIAN
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs font-mono uppercase tracking-wider text-[#6B726F]">
              <Link href="#process" className="hover:text-[#111815] transition-colors">THESIS</Link>
              <Link href="#graph" className="hover:text-[#111815] transition-colors">GRAPH</Link>
              <Link href="#society" className="hover:text-[#111815] transition-colors">SPECIALISTS</Link>
              <Link href="#provenance" className="hover:text-[#111815] transition-colors">EVIDENCE</Link>
              <Link href="#financials" className="hover:text-[#111815] transition-colors">VALUATION</Link>
              <Link href="/demo" className="hover:text-[#111815] transition-colors">DEMO ↗</Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono text-[#7B8580]">
            <p>
              Meridian is an enterprise autonomous equity research and corporate intelligence platform.
            </p>
            <p>
              © 2026 MERIDIAN INTELLIGENCE INC. · AD VERITATEM
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
