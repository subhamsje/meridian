"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveGlobeProps {
  className?: string;
  size?: number;
}

/**
 * High-performance interactive 3D particle globe rendered on HTML5 Canvas.
 * Matches Oxio / institutional dark-forest & emerald aesthetic:
 * - Latitude / longitude rings of luminous particles with depth shading
 * - Interactive mouse rotation with momentum dampening
 * - Geodesic connections and pulse beacons representing global financial nodes (NY, London, Tokyo, Singapore, Mumbai)
 */
export default function InteractiveGlobe({ className = "", size = 520 }: InteractiveGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    rotationX: 0.25,
    rotationY: 0,
    targetRotationX: 0.25,
    targetRotationY: 0,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    autoRotateSpeed: 0.0035,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = size * 2);
    let height = (canvas.height = size * 2);
    const radius = size * 0.78;

    // Generate globe vertices (lat/lon grid)
    interface Point3D {
      x: number;
      y: number;
      z: number;
      baseX: number;
      baseY: number;
      baseZ: number;
      isNode?: boolean;
      label?: string;
    }

    const points: Point3D[] = [];
    const numLatitudes = 18;
    const numLongitudes = 32;

    for (let i = 0; i <= numLatitudes; i++) {
      const lat = (Math.PI / numLatitudes) * i - Math.PI / 2;
      const y = Math.sin(lat);
      const r = Math.cos(lat);

      for (let j = 0; j < numLongitudes; j++) {
        const lon = (2 * Math.PI / numLongitudes) * j;
        const x = r * Math.sin(lon);
        const z = r * Math.cos(lon);

        points.push({
          x: x * radius,
          y: y * radius,
          z: z * radius,
          baseX: x * radius,
          baseY: y * radius,
          baseZ: z * radius,
        });
      }
    }

    // Prominent institutional global exchange hubs
    const financialNodes = [
      { name: "NYSE / SEC", lat: 0.71, lon: -1.29 },     // New York
      { name: "LSE / FCA", lat: 0.90, lon: -0.002 },     // London
      { name: "TSE", lat: 0.62, lon: 2.44 },             // Tokyo
      { name: "SGX", lat: 0.02, lon: 1.81 },             // Singapore
      { name: "NSE / BSE", lat: 0.33, lon: 1.27 },        // Mumbai
      { name: "SIX / FINMA", lat: 0.82, lon: 0.15 },     // Zurich
    ];

    const hubPoints: Point3D[] = financialNodes.map((h) => {
      const y = Math.sin(h.lat);
      const r = Math.cos(h.lat);
      const x = r * Math.sin(h.lon);
      const z = r * Math.cos(h.lon);
      return {
        x: x * radius,
        y: y * radius,
        z: z * radius,
        baseX: x * radius,
        baseY: y * radius,
        baseZ: z * radius,
        isNode: true,
        label: h.name,
      };
    });

    // Mouse drag handlers
    const onMouseDown = (e: MouseEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastMouseX = e.clientX;
      stateRef.current.lastMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!stateRef.current.isDragging) return;
      const deltaX = e.clientX - stateRef.current.lastMouseX;
      const deltaY = e.clientY - stateRef.current.lastMouseY;
      stateRef.current.targetRotationY += deltaX * 0.005;
      stateRef.current.targetRotationX += deltaY * 0.005;
      stateRef.current.lastMouseX = e.clientX;
      stateRef.current.lastMouseY = e.clientY;
    };

    const onMouseUp = () => {
      stateRef.current.isDragging = false;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    let pulseTime = 0;

    const render = () => {
      pulseTime += 0.03;
      const state = stateRef.current;
      if (!state.isDragging) {
        state.targetRotationY += state.autoRotateSpeed;
      }
      state.rotationX += (state.targetRotationX - state.rotationX) * 0.08;
      state.rotationY += (state.targetRotationY - state.rotationY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Outer atmosphere halo
      const radialGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        radius * 0.7,
        centerX,
        centerY,
        radius * 1.25
      );
      radialGlow.addColorStop(0, "rgba(45, 106, 79, 0.08)");
      radialGlow.addColorStop(0.6, "rgba(45, 106, 79, 0.03)");
      radialGlow.addColorStop(1, "rgba(251, 249, 244, 0)");
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Sphere base rim
      ctx.strokeStyle = "rgba(45, 106, 79, 0.15)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Rotate 3D points
      const cosY = Math.cos(state.rotationY);
      const sinY = Math.sin(state.rotationY);
      const cosX = Math.cos(state.rotationX);
      const sinX = Math.sin(state.rotationX);

      const transformed = points.map((p) => {
        // Y rotation
        let x1 = p.baseX * cosY - p.baseZ * sinY;
        let z1 = p.baseZ * cosY + p.baseX * sinY;
        // X rotation
        let y2 = p.baseY * cosX - z1 * sinX;
        let z2 = z1 * cosX + p.baseY * sinX;

        return {
          px: centerX + x1,
          py: centerY + y2,
          pz: z2,
        };
      });

      // Draw latitude/longitude grid dots
      for (let i = 0; i < transformed.length; i++) {
        const p = transformed[i];
        // Depth-based opacity (back is faded, front is bright)
        const alpha = Math.max(0.04, (p.pz + radius) / (2 * radius));
        if (p.pz < -radius * 0.3) {
          ctx.fillStyle = `rgba(180, 195, 185, ${alpha * 0.4})`;
          ctx.beginPath();
          ctx.arc(p.px, p.py, 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(45, 106, 79, ${alpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(p.px, p.py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Transform hubs
      const transformedHubs = hubPoints.map((h) => {
        let x1 = h.baseX * cosY - h.baseZ * sinY;
        let z1 = h.baseZ * cosY + h.baseX * sinY;
        let y2 = h.baseY * cosX - z1 * sinX;
        let z2 = z1 * cosX + h.baseY * sinX;
        return {
          px: centerX + x1,
          py: centerY + y2,
          pz: z2,
          label: h.label,
        };
      });

      // Draw geodesic connection arcs between front-facing hubs
      ctx.strokeStyle = "rgba(45, 106, 79, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);

      for (let i = 0; i < transformedHubs.length; i++) {
        for (let j = i + 1; j < transformedHubs.length; j++) {
          const h1 = transformedHubs[i];
          const h2 = transformedHubs[j];
          if (h1.pz > 0 && h2.pz > 0) {
            ctx.beginPath();
            ctx.moveTo(h1.px, h1.py);
            // Curved arc midpoint pulled slightly outwards
            const midX = (h1.px + h2.px) / 2;
            const midY = (h1.py + h2.py) / 2 - 18;
            ctx.quadraticCurveTo(midX, midY, h2.px, h2.py);
            ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);

      // Draw hubs with pulsing rings and labels
      for (const h of transformedHubs) {
        if (h.pz > -radius * 0.2) {
          const pulse = Math.sin(pulseTime * 2) * 2;
          ctx.fillStyle = "#4F46E5";
          ctx.beginPath();
          ctx.arc(h.px, h.py, 3.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(45, 106, 79, 0.6)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(h.px, h.py, 6 + pulse, 0, Math.PI * 2);
          ctx.stroke();

          // Hub label
          if (h.pz > 0 && h.label) {
            ctx.font = "10px monospace";
            ctx.fillStyle = "#111815";
            ctx.fillText(h.label, h.px + 9, h.py + 3);
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [size]);

  return (
    <div className={`relative flex items-center justify-center select-none cursor-grab active:cursor-grabbing ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ width: `${size}px`, height: `${size}px` }}
        className="max-w-full h-auto drop-shadow-[0_12px_36px_rgba(45,106,79,0.12)]"
      />
    </div>
  );
}
