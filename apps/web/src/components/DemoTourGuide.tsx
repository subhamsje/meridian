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
    <div className="fixed bottom-10 right-4 sm:right-8 z-50 max-w-lg w-full animate-in slide-in-from-bottom-5 duration-300 pointer-events-auto">
      <div className="rounded-2xl bg-forest/95 border border-sage-light/40 backdrop-blur-2xl shadow-2xl p-6 text-white flex flex-col space-y-4 font-sans select-none ring-4 ring-success/15">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-success flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-sage-light font-semibold">
                Guided Executive Tour
              </span>
              <div className="text-sm font-serif font-semibold text-white leading-tight mt-0.5">
                {step.title}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <button aria-label="Action button"
              onClick={() => setIsAutoPlaying(prev => !prev)}
              aria-label={isAutoPlaying ? "Pause Tour Autoplay" : "Resume Tour Autoplay"}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                isAutoPlaying ? "bg-success/30 text-sage-light" : "text-white/60 hover:text-white"
              }`}
              title={isAutoPlaying ? "Pause Autoplay" : "Resume Autoplay"}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              aria-label="Close Tour Guide"
              className="p-1.5 rounded-lg text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Close Tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-sans px-2.5 py-1 rounded-full bg-success/20 text-sage-light border border-sage-light/30 font-medium">
              {step.badge}
            </span>
            <span className="text-xs text-white/50 font-mono">
              Stage 0{step.stage} of 05
            </span>
          </div>

          <p className="text-white/90 font-serif leading-relaxed text-[13px]">
            {step.explanation}
          </p>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#CBD5E1] font-sans flex items-start space-x-2">
            <span className="text-sage-light shrink-0 font-semibold font-mono">PRO-TIP:</span>
            <span>{step.actionNote}</span>
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
          {/* Progress Indicator Dots */}
          <div className="flex items-center space-x-1.5">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentStepIdx
                    ? "bg-success w-5"
                    : "bg-white/30"
                }`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 font-sans">
            <button
              onClick={handlePrev}
              disabled={currentStepIdx === 0}
              aria-label="Previous tour step"
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 cursor-pointer flex items-center space-x-1 transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              onClick={handleNext}
              aria-label={currentStepIdx === TOUR_STEPS.length - 1 ? "Finish tour" : "Next tour stage"}
              className="px-4 py-1.5 rounded-full bg-success hover:bg-[#4338CA] text-white font-medium flex items-center space-x-1 cursor-pointer shadow-sm transition-all"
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
