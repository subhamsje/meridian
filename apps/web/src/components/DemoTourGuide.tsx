"use client";

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  Compass, 
  ShieldCheck, 
  Network, 
  Users, 
  Scale, 
  FileText,
  Play,
  Pause,
  ArrowRight
} from "lucide-react";

export interface TourStep {
  stage: 1 | 2 | 3 | 4 | 5;
  title: string;
  badge: string;
  explanation: string;
  targetFocus: string;
  actionNote: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    stage: 1,
    title: "Step 1: Falsifiable Mandate Formulation",
    badge: "Epistemic Grounding",
    explanation: "MERIDIAN formulates precise, falsifiable research questions before querying external data, anchoring investigation boundaries strictly against audited primary regulatory filings.",
    targetFocus: "Research question & verified SEC 10-K seeds",
    actionNote: "Notice the cryptographic SHA-256 seed checksums guaranteeing unalterable source integrity."
  },
  {
    stage: 2,
    title: "Step 2: Living Knowledge Graph & Counterparties",
    badge: "Structural Provenance",
    explanation: "Dynamic ontological graph mapping corporate dependencies, TSMC sole-source foundry links, hyperscaler customer concentrations, and sovereign AI treaties.",
    targetFocus: "Sole-source supplier edges & customer clusters",
    actionNote: "Use the temporal slider to scrub corporate evolution from 2021 to 2026."
  },
  {
    stage: 3,
    title: "Step 3: Multi-Agent Specialist Society",
    badge: "Groupthink Prevention",
    explanation: "Domain specialists (Forensic Accountant, Silicon Architect, Sovereign Risk Officer, Bear Analyst) conduct isolated asynchronous research to eliminate groupthink and sycophancy.",
    targetFocus: "Specialist society roster & peer deliberation stream",
    actionNote: "Click 'Interrogate' on any specialist to cross-examine their mandate."
  },
  {
    stage: 4,
    title: "Step 4: Adversarial Dialectical Deliberation",
    badge: "Truth Arbitrage",
    explanation: "Structured dialectical dispute between Bull and Bear analysts on gross margin durability, evaluated by the Judicial Adjudicator with mathematical confidence revisions.",
    targetFocus: "Formal dispute floor & judicial ruling",
    actionNote: "Try injecting human counter-evidence to trigger live confidence recalculation."
  },
  {
    stage: 5,
    title: "Step 5: Institutional Dossier & Multi-Format Models",
    badge: "Executive Synthesis",
    explanation: "Synthesized institutional memorandum with valuation sensitivity matrices, audited GAAP footnotes, and one-click export to official PDF, 6-tab Excel model (.xlsx), and JSON provenance ledger.",
    targetFocus: "Committee verdict & export suite",
    actionNote: "Download the institutional Excel model to inspect dynamic DCF formulas."
  }
];

interface DemoTourGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateStage: (stage: 1 | 2 | 3 | 4 | 5) => void;
  currentStage: 1 | 2 | 3 | 4 | 5;
}

export default function DemoTourGuide({
  isOpen,
  onClose,
  onNavigateStage,
  currentStage
}: DemoTourGuideProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  useEffect(() => {
    // Sync tour step with stage if manually changed
    const stepIdx = TOUR_STEPS.findIndex(s => s.stage === currentStage);
    if (stepIdx !== -1 && stepIdx !== currentStepIdx) {
      setCurrentStepIdx(stepIdx);
    }
  }, [currentStage]);

  // Autoplay progression timer
  useEffect(() => {
    if (!isOpen || !isAutoPlaying) return;

    const timer = setInterval(() => {
      setCurrentStepIdx(prev => {
        if (prev < TOUR_STEPS.length - 1) {
          const next = prev + 1;
          onNavigateStage(TOUR_STEPS[next].stage);
          return next;
        } else {
          setIsAutoPlaying(false);
          return prev;
        }
      });
    }, 7000);

    return () => clearInterval(timer);
  }, [isOpen, isAutoPlaying, onNavigateStage]);

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStepIdx];

  const handleNext = () => {
    if (currentStepIdx < TOUR_STEPS.length - 1) {
      const nextIdx = currentStepIdx + 1;
      setCurrentStepIdx(nextIdx);
      onNavigateStage(TOUR_STEPS[nextIdx].stage);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      const prevIdx = currentStepIdx - 1;
      setCurrentStepIdx(prevIdx);
      onNavigateStage(TOUR_STEPS[prevIdx].stage);
    }
  };

  return (
    <div className="fixed bottom-10 right-4 sm:right-8 z-50 max-w-md w-full animate-in slide-in-from-bottom-5 duration-300 pointer-events-auto">
      <div className="rounded-xl bg-[#172B27]/95 border-2 border-[#A47B48] backdrop-blur-xl shadow-2xl p-4 sm:p-5 text-white flex flex-col space-y-3 font-sans select-none ring-4 ring-[#A47B48]/20">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-[#A47B48] flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#E5B842] font-bold">
                Guided 2-Minute Executive Tour
              </span>
              <div className="text-xs font-serif font-bold text-white leading-tight">
                {step.title}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setIsAutoPlaying(prev => !prev)}
              aria-label={isAutoPlaying ? "Pause Tour Autoplay" : "Resume Tour Autoplay"}
              className={`p-1 rounded text-xs transition-colors cursor-pointer ${
                isAutoPlaying ? "bg-amber-400/20 text-amber-300" : "text-white/60 hover:text-white"
              }`}
              title={isAutoPlaying ? "Pause Autoplay" : "Resume Autoplay"}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              aria-label="Close Tour Guide"
              className="p-1 rounded text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Close Tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold">
              {step.badge}
            </span>
            <span className="text-[10.5px] text-white/50 font-mono">
              Stage 0{step.stage} of 05
            </span>
          </div>

          <p className="text-white/90 font-serif leading-relaxed text-[12px]">
            {step.explanation}
          </p>

          <div className="p-2 rounded bg-black/30 border border-white/10 text-[11px] text-[#D6D0C3] font-mono flex items-start space-x-1.5">
            <span className="text-[#E5B842] shrink-0 font-bold">PRO-TIP:</span>
            <span>{step.actionNote}</span>
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono">
          {/* Progress Indicator Dots */}
          <div className="flex items-center space-x-1.5">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentStepIdx
                    ? "bg-[#E5B842] w-4"
                    : "bg-white/30"
                }`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrev}
              disabled={currentStepIdx === 0}
              aria-label="Previous tour step"
              className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 cursor-pointer flex items-center space-x-0.5"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              onClick={handleNext}
              aria-label={currentStepIdx === TOUR_STEPS.length - 1 ? "Finish tour" : "Next tour stage"}
              className="px-3 py-1 rounded bg-[#A47B48] hover:bg-[#8e6838] text-white font-semibold flex items-center space-x-1 cursor-pointer shadow-xs transition-colors"
            >
              <span>{currentStepIdx === TOUR_STEPS.length - 1 ? "Finish Tour" : "Next Stage"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
