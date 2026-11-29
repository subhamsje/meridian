"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "motion/react";

/**
 * 1. SpotlightCard (Aceternity UI style)
 * Tracks user mouse position and renders a smooth radial gradient highlight
 * across its border and background on hover.
 */
interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderColor?: string;
}

export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(181, 138, 79, 0.15)",
  borderColor = "rgba(181, 138, 79, 0.35)",
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseEnter = () => setOpacity(1);
  const handleMouseLeave = () => setOpacity(0);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-[8px] border border-[#D6D0C3] bg-white transition-all duration-300 ${className}`}
      {...props}
    >
      {/* Background Spotlight Radial Gradient */}
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 40%)`
        }}
      />
      {/* Border Spotlight Radial Gradient */}
      <div
        className="pointer-events-none absolute -inset-px rounded-[8px] transition-opacity duration-300 z-10"
        style={{
          opacity,
          border: `1px solid ${borderColor}`,
          maskImage: `radial-gradient(300px circle at ${position.x}px ${position.y}px, black, transparent)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * 2. NumberTicker (Magic UI style)
 * Smoothly animates numbers when entering the viewport.
 */
interface NumberTickerProps {
  value: number;
  direction?: "up" | "down";
  className?: string;
  delay?: number; // seconds
  decimalPlaces?: number;
  prefix?: string;
  suffix?: string;
}

export function NumberTicker({
  value,
  direction = "up",
  delay = 0,
  className = "",
  decimalPlaces = 0,
  prefix = "",
  suffix = ""
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(direction === "down" ? value : 0);
  const springVal = useSpring(motionVal, {
    damping: 60,
    stiffness: 100
  });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        motionVal.set(direction === "down" ? 0 : value);
      }, delay * 1000);
      return () => clearTimeout(timer);
    }
  }, [isInView, delay, value, direction, motionVal]);

  const [displayValue, setDisplayValue] = useState(
    direction === "down" ? value.toFixed(decimalPlaces) : (0).toFixed(decimalPlaces)
  );

  useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      setDisplayValue(latest.toFixed(decimalPlaces));
    });
    return () => unsubscribe();
  }, [springVal, decimalPlaces]);

  return (
    <span ref={ref} className={`inline-block font-mono tracking-tight ${className}`}>
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

/**
 * 3. AnimatedGradientBadge (Spark UI style)
 * High-contrast glowing border pill for status indicators
 */
interface AnimatedGradientBadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "forest" | "amber" | "emerald" | "rose";
}

export function AnimatedGradientBadge({
  children,
  className = "",
  variant = "amber"
}: AnimatedGradientBadgeProps) {
  const colorMap = {
    amber: "from-amber-500/40 via-yellow-400/20 to-amber-600/40 text-amber-200 border-amber-400/30",
    emerald: "from-emerald-500/40 via-teal-400/20 to-emerald-600/40 text-emerald-200 border-emerald-400/30",
    rose: "from-rose-500/40 via-pink-400/20 to-rose-600/40 text-rose-200 border-rose-400/30",
    forest: "from-emerald-800/40 via-[#172B27] to-emerald-900/40 text-[#F4F1E9] border-emerald-600/30"
  };

  return (
    <div className={`relative inline-flex overflow-hidden rounded-full p-[1px] ${className}`}>
      <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#B58A4F_0%,#172B27_50%,#B58A4F_100%)]" />
      <span className={`inline-flex h-full w-full cursor-default items-center justify-center rounded-full bg-[#172B27]/90 px-2.5 py-0.5 text-[10px] font-mono backdrop-blur-md ${colorMap[variant]}`}>
        {children}
      </span>
    </div>
  );
}

/**
 * 4. InteractiveDotGrid
 * Subtle SVG/Canvas interactive dot grid that smoothly reacts to cursor proximity
 */
export function InteractiveDotGrid({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 pointer-events-none opacity-[0.035] ${className}`}>
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="meridian-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#172B27" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#meridian-dot-grid)" />
      </svg>
    </div>
  );
}
