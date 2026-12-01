"use client";

import React, { useRef, useEffect, useState, useMemo, useCallback } from "react";
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Play, 
  Pause, 
  Eye, 
  EyeOff,
  Crosshair,
  Filter,
  Search,
  Layers,
  Network,
  CircleDot,
  Compass,
  X,
  ChevronRight,
  Info,
  ExternalLink,
  ShieldCheck,
  Activity
} from "lucide-react";

export interface GraphNode {
  id: string;
  label: string;
  type?: string;
  sector?: string;
  ticker?: string;
  description?: string;
  confidence?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  radius?: number;
  color?: string;
  isDragging?: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  description?: string;
  confidence?: number;
  evidence_id?: string;
}

interface LivingKnowledgeGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNode: GraphNode | null;
  onSelectNode: (node: GraphNode | null) => void;
  selectedEdge: GraphEdge | null;
  onSelectEdge: (edge: GraphEdge | null) => void;
  affectedEntityNames?: string[];
  investigatingEntityNames?: string[];
  searchQuery?: string;
  typeFilter?: string;
  showInternalInspector?: boolean;
}

// Institutional Category Palette: Restrained, High-Contrast, Professional
export const INSTITUTIONAL_CATEGORIES: Record<string, {
  label: string;
  fill: string;
  border: string;
  text: string;
  accent: string;
  description: string;
}> = {
  target_entity: {
    label: "Subject Entity",
    fill: "#0F172A",
    border: "#A47B48",
    text: "#FFFFFF",
    accent: "#A47B48",
    description: "Primary corporate target under forensic research investigation"
  },
  government_customer: {
    label: "Sovereign / Defense Customer",
    fill: "#303633",
    border: "#0F172A",
    text: "#F4F1E9",
    accent: "#0F172A",
    description: "National security, intelligence, and defense procurement authorities"
  },
  defense_contract: {
    label: "Defense Program / Contract",
    fill: "#3D4642",
    border: "#64748B",
    text: "#F4F1E9",
    accent: "#64748B",
    description: "Government military and modernization programs (TITAN, Maven, Army Vantage)"
  },
  cloud_infrastructure: {
    label: "Cloud & Sovereign Infra",
    fill: "#2D443B",
    border: "#64748B",
    text: "#F4F1E9",
    accent: "#64748B",
    description: "Hyperscale cloud partners hosting classified sovereign compute"
  },
  commercial_customer: {
    label: "Commercial Enterprise Client",
    fill: "#64748B",
    border: "#0F172A",
    text: "#FFFFFF",
    accent: "#0F172A",
    description: "Fortune 500 enterprise customers deploying Foundry/AIP platforms"
  },
  core_platform: {
    label: "Core Software Platform",
    fill: "#876233",
    border: "#A47B48",
    text: "#FFFFFF",
    accent: "#A47B48",
    description: "Proprietary software architectures (Foundry, Gotham, Apollo, AIP)"
  },
  competitor: {
    label: "Market Competitor",
    fill: "#8B2834",
    border: "#8B2834",
    text: "#FFFFFF",
    accent: "#8B2834",
    description: "Enterprise software, defense analytics, or hyperscaler cloud competition"
  },
  leadership: {
    label: "Executive Leadership",
    fill: "#4A524D",
    border: "#79756C",
    text: "#F4F1E9",
    accent: "#79756C",
    description: "Named executive officers, founders, and governance directors"
  },
  regulatory_body: {
    label: "Regulatory Oversight Body",
    fill: "#79756C",
    border: "#303633",
    text: "#FFFFFF",
    accent: "#303633",
    description: "Securities, audit, defense procurement, or antitrust regulatory agencies"
  },
  default: {
    label: "Corporate Connection",
    fill: "#E8E3D7",
    border: "#D6D0C3",
    text: "#303633",
    accent: "#A47B48",
    description: "Associated institutional entity or transaction counterpart"
  }
};

export default function LivingKnowledgeGraph({
  nodes: rawNodes,
  edges: rawEdges,
  selectedNode,
  onSelectNode,
  selectedEdge,
  onSelectEdge,
  affectedEntityNames = [],
  investigatingEntityNames = [],
  searchQuery = "",
  typeFilter = "ALL",
  showInternalInspector = false
}: LivingKnowledgeGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Camera & Interaction State
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 0.9 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<GraphEdge | null>(null);
  const [draggedNode, setDraggedNode] = useState<GraphNode | null>(null);
  const [isSimulating, setIsSimulating] = useState(true);
  const [layoutMode, setLayoutMode] = useState<"force" | "radial" | "clustered">("force");
  const [showEdgeLabels, setShowEdgeLabels] = useState(true);
  const [selectedRelFilter, setSelectedRelFilter] = useState<string>("ALL");
  const [hasAutoFramed, setHasAutoFramed] = useState(false);

  // Compute node connection degrees
  const degreeMap = useMemo(() => {
    const map = new Map<string, number>();
    rawEdges.forEach(e => {
      map.set(e.source, (map.get(e.source) || 0) + 1);
      map.set(e.target, (map.get(e.target) || 0) + 1);
    });
    return map;
  }, [rawEdges]);

  // Local mutable node/edge simulation state
  const simNodesRef = useRef<GraphNode[]>([]);
  const simEdgesRef = useRef<GraphEdge[]>([]);

  // Distinct relationship types extracted from rawEdges
  const relationshipTypes = useMemo(() => {
    const types = new Set<string>();
    rawEdges.forEach(e => {
      if (e.relationship) types.add(e.relationship);
    });
    return Array.from(types).sort();
  }, [rawEdges]);

  // Fit to View Calculation — Perfectly centers the subject entity and accommodates all orbital nodes
  const fitToView = useCallback((customNodes?: GraphNode[]) => {
    const nodes = customNodes || simNodesRef.current;
    if (!nodes || nodes.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width || 800;
    const height = canvas.height || 600;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      const r = n.radius || 16;
      const x = n.x ?? 0;
      const y = n.y ?? 0;
      if (x - r < minX) minX = x - r;
      if (x + r > maxX) maxX = x + r;
      if (y - r < minY) minY = y - r;
      if (y + r > maxY) maxY = y + r;
    });

    if (!isFinite(minX) || !isFinite(maxX)) return;

    const spanX = Math.max(300, maxX - minX);
    const spanY = Math.max(300, maxY - minY);
    const paddingX = Math.min(100, width * 0.12);
    const paddingY = Math.min(100, height * 0.14);

    const zoomX = (width - paddingX * 2) / spanX;
    const zoomY = (height - paddingY * 2) / spanY;
    // Allow responsive zoom range so nodes never get clipped or lost
    const optimalZoom = Math.max(0.35, Math.min(1.1, Math.min(zoomX, zoomY)));

    // Anchor camera on target entity (Palantir) or mid-point of cluster
    const targetNode = nodes.find(n => n.type === "target_entity" || n.label?.toLowerCase().includes("palantir"));
    const anchorX = targetNode && targetNode.x !== undefined ? targetNode.x : (minX + maxX) / 2;
    const anchorY = targetNode && targetNode.y !== undefined ? targetNode.y : (minY + maxY) / 2;

    setCamera({
      x: -anchorX * optimalZoom,
      y: -anchorY * optimalZoom,
      zoom: optimalZoom
    });
  }, []);

  // Center camera on a specific node
  const centerOnNode = useCallback((node: GraphNode) => {
    const simNode = simNodesRef.current.find(n => n.id === node.id) || node;
    const targetZoom = 1.0;
    if (simNode.x !== undefined && simNode.y !== undefined) {
      setCamera({ 
        x: -simNode.x * targetZoom, 
        y: -simNode.y * targetZoom, 
        zoom: targetZoom 
      });
    }
    onSelectNode(node);
    onSelectEdge(null);
  }, [onSelectNode, onSelectEdge]);

  // Reset view to optimal framing
  const resetView = useCallback(() => {
    fitToView(simNodesRef.current);
  }, [fitToView]);

  // Initialize and lay out nodes
  useEffect(() => {
    if (!rawNodes || rawNodes.length === 0) return;

    const existingMap = new Map<string, GraphNode>();
    simNodesRef.current.forEach(n => existingMap.set(n.id, n));

    const total = rawNodes.length;

    const initializedNodes: GraphNode[] = rawNodes.map((n, idx) => {
      const existing = existingMap.get(n.id);
      const degree = degreeMap.get(n.id) || 1;
      const isTarget = n.type === "target_entity" || n.label.toLowerCase().includes("palantir");

      // Defensible radius based on connection degree and target status
      let radius = 12;
      if (isTarget) radius = 24;
      else if (degree >= 5) radius = 17;
      else if (degree >= 3) radius = 14;

      if (existing && layoutMode === "force") {
        return {
          ...n,
          x: existing.x,
          y: existing.y,
          vx: existing.vx,
          vy: existing.vy,
          radius
        };
      }

      // Compute initial positions based on layoutMode
      let x = 0;
      let y = 0;

      if (isTarget) {
        x = 0;
        y = 0;
      } else if (layoutMode === "radial") {
        let ringRadius = 180;
        let angleOffset = (idx / total) * Math.PI * 2;
        if (n.type === "core_platform") { ringRadius = 120; }
        else if (n.type === "government_customer" || n.type === "defense_contract") { ringRadius = 190; }
        else if (n.type === "commercial_customer") { ringRadius = 260; }
        else if (n.type === "cloud_infrastructure") { ringRadius = 310; }
        else if (n.type === "competitor") { ringRadius = 360; }
        else if (n.type === "leadership") { ringRadius = 150; }
        else if (n.type === "regulatory_body") { ringRadius = 240; }

        x = Math.cos(angleOffset) * ringRadius;
        y = Math.sin(angleOffset) * ringRadius;
      } else if (layoutMode === "clustered") {
        let cx = 0;
        let cy = 0;
        if (n.type === "government_customer" || n.type === "defense_contract") {
          cx = -180; cy = -130; // Defense & Sovereign
        } else if (n.type === "commercial_customer") {
          cx = 180; cy = -130; // Commercial Enterprise
        } else if (n.type === "cloud_infrastructure" || n.type === "core_platform") {
          cx = -180; cy = 130; // Infrastructure & Tech
        } else if (n.type === "competitor" || n.type === "leadership" || n.type === "regulatory_body") {
          cx = 180; cy = 130; // Market & Governance
        }
        const offsetAngle = (idx % 8) * (Math.PI / 4);
        const offsetDist = 35 + (idx % 3) * 25;
        x = cx + Math.cos(offsetAngle) * offsetDist;
        y = cy + Math.sin(offsetAngle) * offsetDist;
      } else {
        // Compact angular distribution for force layout
        const angle = (idx / total) * Math.PI * 2;
        const dist = 140 + (idx % 4) * 45;
        x = Math.cos(angle) * dist + (Math.random() - 0.5) * 15;
        y = Math.sin(angle) * dist + (Math.random() - 0.5) * 15;
      }

      return {
        ...n,
        x,
        y,
        vx: 0,
        vy: 0,
        radius
      };
    });

    simNodesRef.current = initializedNodes;
    simEdgesRef.current = rawEdges;

    if (!hasAutoFramed) {
      fitToView(initializedNodes);
      setHasAutoFramed(true);
    }
  }, [rawNodes, rawEdges, layoutMode, degreeMap, hasAutoFramed, fitToView]);

  // First-degree neighbor set for selected or hovered node
  const activeNeighborhood = useMemo(() => {
    const focusNode = hoveredNode || selectedNode;
    if (!focusNode) return null;

    const neighborIds = new Set<string>();
    const incidentEdgeIds = new Set<string>();

    neighborIds.add(focusNode.id);

    simEdgesRef.current.forEach(e => {
      if (e.source === focusNode.id) {
        neighborIds.add(e.target);
        incidentEdgeIds.add(e.id);
      } else if (e.target === focusNode.id) {
        neighborIds.add(e.source);
        incidentEdgeIds.add(e.id);
      }
    });

    return { neighborIds, incidentEdgeIds };
  }, [selectedNode, hoveredNode]);

  // Native non-passive Wheel Event Isolation (Prevents window scrolling & zooms towards cursor)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = container.getBoundingClientRect();
      const mouseScreenX = e.clientX - rect.left - rect.width / 2;
      const mouseScreenY = e.clientY - rect.top - rect.height / 2;

      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;

      setCamera(prev => {
        const newZoom = Math.max(0.45, Math.min(1.8, prev.zoom * zoomFactor));
        const scaleChange = newZoom / prev.zoom;
        const newX = mouseScreenX - (mouseScreenX - prev.x) * scaleChange;
        const newY = mouseScreenY - (mouseScreenY - prev.y) * scaleChange;
        return { x: newX, y: newY, zoom: newZoom };
      });
    };

    container.addEventListener("wheel", handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheelNative);
    };
  }, []);

  // Canvas Render Loop with Restrained Physics & ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 50 && newHeight > 50) {
          const sizeChanged = Math.abs(canvas.width - newWidth) > 20 || Math.abs(canvas.height - newHeight) > 20;
          canvas.width = newWidth;
          canvas.height = newHeight;
          width = newWidth;
          height = newHeight;
          if ((!hasAutoFramed || sizeChanged) && simNodesRef.current.length > 0) {
            fitToView(simNodesRef.current);
            setHasAutoFramed(true);
          }
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    let animFrame: number;

    const stepPhysics = () => {
      if (!isSimulating || layoutMode !== "force") return;
      const nodes = simNodesRef.current;
      const edges = simEdgesRef.current;
      const nLen = nodes.length;

      // 1. Repulsion (Coulomb) - Bounded
      for (let i = 0; i < nLen; i++) {
        for (let j = i + 1; j < nLen; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = (b.x || 0) - (a.x || 0);
          const dy = (b.y || 0) - (a.y || 0);
          const distSq = dx * dx + dy * dy + 0.01;
          const dist = Math.sqrt(distSq);

          if (dist < 200) {
            const force = (200 - dist) / dist * 0.035;
            if (!a.isDragging && a.type !== "target_entity") {
              a.vx = (a.vx || 0) - dx * force;
              a.vy = (a.vy || 0) - dy * force;
            }
            if (!b.isDragging && b.type !== "target_entity") {
              b.vx = (b.vx || 0) + dx * force;
              b.vy = (b.vy || 0) + dy * force;
            }
          }
        }
      }

      // 2. Attraction along edges (Hooke) - Bounded
      const nodeMap = new Map<string, GraphNode>();
      nodes.forEach(n => nodeMap.set(n.id, n));

      edges.forEach(e => {
        const src = nodeMap.get(e.source);
        const tgt = nodeMap.get(e.target);
        if (!src || !tgt) return;

        const dx = (tgt.x || 0) - (src.x || 0);
        const dy = (tgt.y || 0) - (src.y || 0);
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
        const targetDist = 120;
        const force = (dist - targetDist) * 0.003;

        if (!src.isDragging && src.type !== "target_entity") {
          src.vx = (src.vx || 0) + (dx / dist) * force * 10;
          src.vy = (src.vy || 0) + (dy / dist) * force * 10;
        }
        if (!tgt.isDragging && tgt.type !== "target_entity") {
          tgt.vx = (tgt.vx || 0) - (dx / dist) * force * 10;
          tgt.vy = (tgt.vy || 0) - (dy / dist) * force * 10;
        }
      });

      // 3. Center gravity & velocity damping
      nodes.forEach(n => {
        if (n.type === "target_entity") {
          n.x = 0;
          n.y = 0;
          return;
        }
        if (n.isDragging) return;

        const distCenter = Math.sqrt((n.x || 0) * (n.x || 0) + (n.y || 0) * (n.y || 0));
        if (distCenter > 240) {
          n.vx = (n.vx || 0) - (n.x || 0) * 0.002;
          n.vy = (n.vy || 0) - (n.y || 0) * 0.002;
        }

        n.vx = (n.vx || 0) * 0.85;
        n.vy = (n.vy || 0) * 0.85;
        n.x = (n.x || 0) + (n.vx || 0);
        n.y = (n.y || 0) + (n.vy || 0);
      });
    };

    const render = () => {
      stepPhysics();

      ctx.clearRect(0, 0, width, height);

      // Institutional Warm Ivory Canvas Background
      ctx.fillStyle = "#F4F1E9";
      ctx.fillRect(0, 0, width, height);

      // Subtle Precision Coordinate Grid (Stone Tone)
      ctx.save();
      ctx.strokeStyle = "rgba(214, 208, 195, 0.45)";
      ctx.lineWidth = 1;
      const gridSize = 40 * camera.zoom;
      const offsetX = (width / 2 + camera.x) % gridSize;
      const offsetY = (height / 2 + camera.y) % gridSize;

      for (let x = offsetX; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = offsetY; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Camera transformation
      ctx.save();
      ctx.translate(width / 2 + camera.x, height / 2 + camera.y);
      ctx.scale(camera.zoom, camera.zoom);

      const nodes = simNodesRef.current;
      const edges = simEdgesRef.current;
      const nodeMap = new Map<string, GraphNode>();
      nodes.forEach(n => nodeMap.set(n.id, n));

      const isNodeMatching = (n: GraphNode) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matches = n.label.toLowerCase().includes(q) || 
                          (n.ticker && n.ticker.toLowerCase().includes(q)) ||
                          (n.description && n.description.toLowerCase().includes(q));
          if (!matches) return false;
        }
        if (typeFilter && typeFilter !== "ALL") {
          return n.type?.toUpperCase() === typeFilter.toUpperCase();
        }
        return true;
      };

      const isEdgeMatching = (e: GraphEdge) => {
        if (selectedRelFilter && selectedRelFilter !== "ALL") {
          return e.relationship === selectedRelFilter;
        }
        return true;
      };

      // ---------------- LEVEL OF DETAIL 1: CLUSTER REGIONS (Far Zoom < 0.7) ----------------
      if (camera.zoom < 0.72) {
        ctx.save();
        const clusters: Record<string, { label: string; color: string; xs: number[]; ys: number[] }> = {
          defense: { label: "Sovereign & Defense", color: "rgba(37, 99, 235, 0.06)", xs: [], ys: [] },
          commercial: { label: "Commercial Enterprise", color: "rgba(16, 185, 129, 0.06)", xs: [], ys: [] },
          infra: { label: "Cloud & Sovereign Infra", color: "rgba(20, 184, 166, 0.06)", xs: [], ys: [] },
          market: { label: "Competitors & Leadership", color: "rgba(239, 68, 68, 0.06)", xs: [], ys: [] }
        };

        nodes.forEach(n => {
          let cKey = "commercial";
          if (n.type === "government_customer" || n.type === "defense_contract") cKey = "defense";
          else if (n.type === "cloud_infrastructure" || n.type === "core_platform") cKey = "infra";
          else if (n.type === "competitor" || n.type === "leadership" || n.type === "regulatory_body") cKey = "market";
          
          if (n.type !== "target_entity") {
            clusters[cKey].xs.push(n.x || 0);
            clusters[cKey].ys.push(n.y || 0);
          }
        });

        Object.values(clusters).forEach(cl => {
          if (cl.xs.length >= 2) {
            const avgX = cl.xs.reduce((a, b) => a + b, 0) / cl.xs.length;
            const avgY = cl.ys.reduce((a, b) => a + b, 0) / cl.ys.length;
            let maxR = 60;
            for (let i = 0; i < cl.xs.length; i++) {
              const d = Math.sqrt((cl.xs[i] - avgX) ** 2 + (cl.ys[i] - avgY) ** 2);
              if (d + 35 > maxR) maxR = d + 35;
            }

            ctx.beginPath();
            ctx.arc(avgX, avgY, maxR, 0, Math.PI * 2);
            ctx.fillStyle = cl.color;
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
            ctx.stroke();

            ctx.font = "600 11px Inter, sans-serif";
            ctx.fillStyle = "rgba(160, 167, 177, 0.4)";
            ctx.textAlign = "center";
            ctx.fillText(cl.label.toUpperCase(), avgX, avgY - maxR + 16);
          }
        });
        ctx.restore();
      }

      // ---------------- 1. DRAW EDGES ----------------
      edges.forEach(e => {
        const src = nodeMap.get(e.source);
        const tgt = nodeMap.get(e.target);
        if (!src || !tgt) return;

        const passesRelFilter = isEdgeMatching(e);
        const isSrcActive = activeNeighborhood?.neighborIds.has(src.id);
        const isTgtActive = activeNeighborhood?.neighborIds.has(tgt.id);
        const isIncident = isSrcActive && isTgtActive;

        const isEdgeSelected = selectedEdge?.id === e.id;
        const isEdgeHovered = hoveredEdge?.id === e.id;
        const isDimmed = activeNeighborhood && !isIncident;

        const sx = src.x || 0;
        const sy = src.y || 0;
        const tx = tgt.x || 0;
        const ty = tgt.y || 0;

        ctx.save();

        if (!passesRelFilter) {
          ctx.globalAlpha = 0.08;
        } else if (isDimmed) {
          ctx.globalAlpha = 0.12;
        }

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);

        if (isEdgeSelected) {
          ctx.strokeStyle = "#A47B48";
          ctx.lineWidth = 2.4;
        } else if (isEdgeHovered) {
          ctx.strokeStyle = "#64748B";
          ctx.lineWidth = 2.0;
        } else if (isIncident) {
          ctx.strokeStyle = "#64748B";
          ctx.lineWidth = 1.6;
        } else {
          ctx.strokeStyle = "#D6D0C3";
          ctx.lineWidth = 1.0;
        }
        ctx.stroke();

        // Directional Arrow Indicator
        const dx = tx - sx;
        const dy = ty - sy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 35 && passesRelFilter && camera.zoom > 0.6) {
          const targetRadius = tgt.radius || 14;
          const arrowOffset = targetRadius + 5;
          const ax = tx - (dx / dist) * arrowOffset;
          const ay = ty - (dy / dist) * arrowOffset;

          const arrowLen = isIncident || isEdgeSelected ? 7 : 5;
          const angle = Math.atan2(dy, dx);

          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(
            ax - arrowLen * Math.cos(angle - Math.PI / 6),
            ay - arrowLen * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            ax - arrowLen * Math.cos(angle + Math.PI / 6),
            ay - arrowLen * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fillStyle = isEdgeSelected ? "#A47B48" : (isIncident ? "#64748B" : "#79756C");
          ctx.fill();
        }

        // Relationship label pill: Level of Detail (Only shown if close zoom or selected)
        const shouldShowEdgeLabel = showEdgeLabels && passesRelFilter && (
          isEdgeSelected || isEdgeHovered || (isIncident && camera.zoom > 1.05) || camera.zoom > 1.3
        );

        if (shouldShowEdgeLabel) {
          const midX = (sx + tx) / 2;
          const midY = (sy + ty) / 2;
          const relText = (e.relationship || "RELATED_TO").replace(/_/g, " ");

          ctx.font = "500 8.5px Inter, -apple-system, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const textMetrics = ctx.measureText(relText);
          const padX = 4;
          const padY = 2;

          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(
            midX - textMetrics.width / 2 - padX,
            midY - 5 - padY,
            textMetrics.width + padX * 2,
            10 + padY * 2
          );

          ctx.strokeStyle = isEdgeSelected ? "#A47B48" : "#D6D0C3";
          ctx.lineWidth = 1;
          ctx.strokeRect(
            midX - textMetrics.width / 2 - padX,
            midY - 5 - padY,
            textMetrics.width + padX * 2,
            10 + padY * 2
          );

          ctx.fillStyle = isEdgeSelected ? "#A47B48" : "#303633";
          ctx.fillText(relText, midX, midY);
        }

        ctx.restore();
      });

      // ---------------- 2. DRAW NODES ----------------
      nodes.forEach(n => {
        const passesFilter = isNodeMatching(n);
        const isSelected = selectedNode?.id === n.id;
        const isHovered = hoveredNode?.id === n.id;
        const isNeighbor = activeNeighborhood?.neighborIds.has(n.id);
        const isDimmed = activeNeighborhood && !isNeighbor;
        const isAffectedByShock = Boolean(n.label && affectedEntityNames.some(name => name && n.label.toLowerCase().includes(name.toLowerCase())));

        const cat = INSTITUTIONAL_CATEGORIES[n.type || "default"] || INSTITUTIONAL_CATEGORIES.default;
        const radius = n.radius || 14;
        const nx = n.x || 0;
        const ny = n.y || 0;

        ctx.save();

        if (!passesFilter) {
          ctx.globalAlpha = 0.12;
        } else if (isDimmed && !isSelected) {
          ctx.globalAlpha = 0.15;
        }

        // Shock Impact State
        if (isAffectedByShock) {
          ctx.beginPath();
          ctx.arc(nx, ny, radius + 4, 0, Math.PI * 2);
          ctx.strokeStyle = "#94671A";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Selection Ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(nx, ny, radius + 4, 0, Math.PI * 2);
          ctx.strokeStyle = "#A47B48";
          ctx.lineWidth = 2.0;
          ctx.stroke();
        } else if (isHovered) {
          ctx.beginPath();
          ctx.arc(nx, ny, radius + 3, 0, Math.PI * 2);
          ctx.strokeStyle = "#64748B";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Main Node Body
        ctx.beginPath();
        ctx.arc(nx, ny, radius, 0, Math.PI * 2);
        ctx.fillStyle = cat.fill;
        ctx.fill();

        ctx.strokeStyle = isSelected ? "#A47B48" : cat.border;
        ctx.lineWidth = isSelected ? 2.0 : (n.type === "target_entity" ? 2.2 : 1.4);
        ctx.stroke();

        // Node Monogram or Center Dot
        if (n.type === "target_entity") {
          const tickerOrLabel = (n.ticker || n.label.split(" ")[0] || "TARGET").slice(0, 5).toUpperCase();
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(tickerOrLabel, nx, ny);
        } else if (radius >= 16) {
          const initials = n.label
            .split(" ")
            .map(w => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          ctx.font = "600 8.5px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = cat.text;
          ctx.fillText(initials, nx, ny);
        } else {
          ctx.beginPath();
          ctx.arc(nx, ny, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = cat.text;
          ctx.fill();
        }

        // ---------------- 3. LABELS (Level of Detail) ----------------
        // Show labels if: selected, hovered, neighbor, target, OR zoom > 0.75
        const shouldShowLabel = isSelected || isHovered || isNeighbor || n.type === "target_entity" || camera.zoom > 0.75;

        if (shouldShowLabel && passesFilter) {
          ctx.font = isSelected || n.type === "target_entity" 
            ? "600 10.5px var(--font-sans, sans-serif)" 
            : "500 9px var(--font-sans, sans-serif)";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";

          const labelY = ny + radius + 4;
          const textMetrics = ctx.measureText(n.label);
          const bgPadX = 3.5;
          const bgPadY = 1.5;

          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.fillRect(
            nx - textMetrics.width / 2 - bgPadX,
            labelY - bgPadY,
            textMetrics.width + bgPadX * 2,
            11 + bgPadY * 2
          );
          ctx.strokeStyle = "#D6D0C3";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(
            nx - textMetrics.width / 2 - bgPadX,
            labelY - bgPadY,
            textMetrics.width + bgPadX * 2,
            11 + bgPadY * 2
          );

          if (isSelected) {
            ctx.fillStyle = "#0F172A";
          } else if (isNeighbor) {
            ctx.fillStyle = "#0F172A";
          } else {
            ctx.fillStyle = "#303633";
          }
          ctx.fillText(n.label, nx, labelY);
        }

        ctx.restore();
      });

      ctx.restore(); // Exit camera coordinates

      animFrame = requestAnimationFrame(render);
    };

    animFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrame);
      if (canvas.parentElement) {
        resizeObserver.unobserve(canvas.parentElement);
      }
    };
  }, [
    camera,
    isSimulating,
    layoutMode,
    selectedNode,
    hoveredNode,
    selectedEdge,
    hoveredEdge,
    activeNeighborhood,
    affectedEntityNames,
    searchQuery,
    typeFilter,
    selectedRelFilter,
    showEdgeLabels
  ]);

  // Coordinate Conversion Helper
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { worldX: 0, worldY: 0, clientX: 0, clientY: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const width = canvas.width;
    const height = canvas.height;

    const worldX = (clientX - width / 2 - camera.x) / camera.zoom;
    const worldY = (clientY - height / 2 - camera.y) / camera.zoom;

    return { worldX, worldY, clientX, clientY };
  };

  // Mouse Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { worldX, worldY, clientX, clientY } = getCanvasCoords(e);

    const nodes = simNodesRef.current;
    let hitNode: GraphNode | null = null;

    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = worldX - (n.x || 0);
      const dy = worldY - (n.y || 0);
      const r = (n.radius || 14) + 4;
      if (dx * dx + dy * dy <= r * r) {
        hitNode = n;
        break;
      }
    }

    if (hitNode) {
      hitNode.isDragging = true;
      setDraggedNode(hitNode);
      onSelectNode(hitNode);
      onSelectEdge(null);
      return;
    }

    // Check edge click
    const edges = simEdgesRef.current;
    const nodeMap = new Map<string, GraphNode>();
    nodes.forEach(n => nodeMap.set(n.id, n));
    let hitEdge: GraphEdge | null = null;

    for (const eItem of edges) {
      const src = nodeMap.get(eItem.source);
      const tgt = nodeMap.get(eItem.target);
      if (!src || !tgt) continue;

      const sx = src.x || 0;
      const sy = src.y || 0;
      const tx = tgt.x || 0;
      const ty = tgt.y || 0;

      const dx = tx - sx;
      const dy = ty - sy;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) continue;

      let t = ((worldX - sx) * dx + (worldY - sy) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const projX = sx + t * dx;
      const projY = sy + t * dy;

      const distSq = (worldX - projX) * (worldX - projX) + (worldY - projY) * (worldY - projY);
      if (distSq < 36) {
        hitEdge = eItem;
        break;
      }
    }

    if (hitEdge) {
      onSelectEdge(hitEdge);
      onSelectNode(null);
      return;
    }

    // Canvas panning start
    setIsPanning(true);
    setPanStart({ x: clientX - camera.x, y: clientY - camera.y });
  };

  // Touch Handlers for Mobile & Tablet Pan / Pinch-to-Zoom
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartZoomRef = useRef<number>(1);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const clientX = touch.clientX - rect.left;
      const clientY = touch.clientY - rect.top;
      const worldX = (clientX - canvas.width / (2 * dpr) - camera.x) / camera.zoom;
      const worldY = (clientY - canvas.height / (2 * dpr) - camera.y) / camera.zoom;

      const nodes = simNodesRef.current;
      let hitNode: GraphNode | null = null;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const dx = worldX - (n.x || 0);
        const dy = worldY - (n.y || 0);
        const r = (n.radius || 14) + 12; // Generous touch target
        if (dx * dx + dy * dy <= r * r) {
          hitNode = n;
          break;
        }
      }

      if (hitNode) {
        onSelectNode(hitNode);
        onSelectEdge(null);
        return;
      }

      setIsPanning(true);
      setPanStart({ x: clientX - camera.x, y: clientY - camera.y });
    } else if (e.touches.length === 2) {
      setIsPanning(false);
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      touchStartDistRef.current = dist;
      touchStartZoomRef.current = camera.zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1 && isPanning) {
      const touch = e.touches[0];
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = touch.clientX - rect.left;
      const clientY = touch.clientY - rect.top;
      setCamera(prev => ({
        ...prev,
        x: clientX - panStart.x,
        y: clientY - panStart.y
      }));
    } else if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const factor = dist / touchStartDistRef.current;
      const newZoom = Math.min(2.5, Math.max(0.3, touchStartZoomRef.current * factor));
      setCamera(prev => ({
        ...prev,
        zoom: newZoom
      }));
    }
  };

  const handleTouchEnd = () => {
    setIsPanning(false);
    touchStartDistRef.current = null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { worldX, worldY, clientX, clientY } = getCanvasCoords(e);

    if (draggedNode) {
      draggedNode.x = worldX;
      draggedNode.y = worldY;
      draggedNode.vx = 0;
      draggedNode.vy = 0;
      return;
    }

    if (isPanning) {
      setCamera(prev => ({
        ...prev,
        x: clientX - panStart.x,
        y: clientY - panStart.y
      }));
      return;
    }

    // Hover detection
    const nodes = simNodesRef.current;
    let hitNode: GraphNode | null = null;

    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = worldX - (n.x || 0);
      const dy = worldY - (n.y || 0);
      const r = (n.radius || 14) + 4;
      if (dx * dx + dy * dy <= r * r) {
        hitNode = n;
        break;
      }
    }

    setHoveredNode(hitNode);
  };

  const handleMouseUp = () => {
    if (draggedNode) {
      draggedNode.isDragging = false;
      setDraggedNode(null);
    }
    setIsPanning(false);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col bg-[#F4F1E9] select-none overflow-hidden viewport-fixed">
      {/* =========================================================================
          FLOATING TOP CONTROLS (Institutional Editorial Paper Style)
         ========================================================================= */}
      
      {/* Top-Left: Mode & Stats Indicator */}
      <div className="absolute top-3 left-3 md:left-[244px] z-20 flex items-center space-x-2 bg-white border border-[#D6D0C3] shadow-xs px-3 py-1.5 rounded-[4px] text-xs">
        <div className="flex items-center space-x-1.5 text-[#303633]">
          <Network className="w-3.5 h-3.5 text-[#0F172A]" />
          <span className="font-serif font-bold text-[#0F172A] hidden sm:inline">Living Knowledge Graph</span>
        </div>

        <div className="h-3 w-px bg-[#D6D0C3]"></div>

        {/* Layout Switcher */}
        <div className="flex items-center space-x-1 bg-[#F4F1E9] p-0.5 rounded-[3px] border border-[#D6D0C3] text-[10.5px]">
          <button
            onClick={() => setLayoutMode("force")}
            className={`px-2 py-0.5 rounded-[3px] transition-colors cursor-pointer ${
              layoutMode === "force"
                ? "bg-[#0F172A] text-white font-medium"
                : "text-[#79756C] hover:text-[#0F172A]"
            }`}
          >
            Force
          </button>
          <button
            onClick={() => setLayoutMode("radial")}
            className={`px-2 py-0.5 rounded-[3px] transition-colors cursor-pointer ${
              layoutMode === "radial"
                ? "bg-[#0F172A] text-white font-medium"
                : "text-[#79756C] hover:text-[#0F172A]"
            }`}
          >
            Radial
          </button>
          <button
            onClick={() => setLayoutMode("clustered")}
            className={`px-2 py-0.5 rounded-[3px] transition-colors cursor-pointer ${
              layoutMode === "clustered"
                ? "bg-[#0F172A] text-white font-medium"
                : "text-[#79756C] hover:text-[#0F172A]"
            }`}
          >
            Clusters
          </button>
        </div>

        <div className="h-3 w-px bg-[#D6D0C3] hidden md:block"></div>

        <div className="text-[10px] font-mono text-[#79756C] hidden md:flex items-center space-x-2">
          <span>NODES: <strong className="text-[#0F172A] font-sans">{rawNodes.length}</strong></span>
          <span>LINKS: <strong className="text-[#0F172A] font-sans">{rawEdges.length}</strong></span>
          <span>ZOOM: <strong className="text-[#A47B48] font-sans">{(camera.zoom * 100).toFixed(0)}%</strong></span>
        </div>
      </div>

      {/* Top-Right: Quick Action Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center space-x-1 bg-white border border-[#D6D0C3] shadow-xs p-1 rounded-[4px]">
        <button
          onClick={() => fitToView()}
          className="p-1.5 rounded hover:bg-[#F4F1E9] text-[#79756C] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Fit Graph to View"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#0F172A]" />
        </button>

        <button
          onClick={() => setCamera(prev => ({ ...prev, zoom: Math.min(2.4, prev.zoom * 1.15) }))}
          className="p-1.5 rounded hover:bg-[#F4F1E9] text-[#79756C] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setCamera(prev => ({ ...prev, zoom: Math.max(0.35, prev.zoom * 0.85) }))}
          className="p-1.5 rounded hover:bg-[#F4F1E9] text-[#79756C] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={resetView}
          className="p-1.5 rounded hover:bg-[#F4F1E9] text-[#79756C] hover:text-[#0F172A] transition-colors cursor-pointer"
          title="Center Camera View"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>

        <div className="h-3.5 w-px bg-[#D6D0C3] mx-0.5"></div>

        <button
          onClick={() => setIsSimulating(prev => !prev)}
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            isSimulating ? "text-[#64748B] hover:bg-[#F4F1E9]" : "text-[#79756C] hover:bg-[#F4F1E9]"
          }`}
          title={isSimulating ? "Pause Physics Simulation" : "Resume Physics Simulation"}
        >
          {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={() => setShowEdgeLabels(prev => !prev)}
          className={`p-1.5 rounded transition-colors cursor-pointer ${
            showEdgeLabels ? "text-[#A47B48] hover:bg-[#F4F1E9]" : "text-[#79756C] hover:bg-[#F4F1E9]"
          }`}
          title={showEdgeLabels ? "Hide Edge Labels" : "Show Edge Labels"}
        >
          {showEdgeLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* =========================================================================
          CENTER CANVAS VIEWPORT
         ========================================================================= */}
      <div className="relative flex-1 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="absolute inset-0 w-full h-full block touch-none outline-none focus:outline-none select-none"
        />

        {/* Selected Node Notification Chip (Non-intrusive) */}
        {selectedNode && (
          <div className="absolute top-12 left-3 z-20 flex items-center space-x-2 bg-white border border-[#D6D0C3] shadow-xs px-2.5 py-1 rounded-[4px] text-[11px] pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-[#A47B48]"></span>
            <span className="text-[#79756C]">Focused:</span>
            <span className="text-[#0F172A] font-medium font-serif">{selectedNode.label}</span>
          </div>
        )}

        {/* Bottom-Left: Refined Entity Types Legend */}
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-sm border border-[#D6D0C3] shadow-sm rounded-[4px] p-2 max-w-[195px] hidden xl:block select-none">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#0F172A] font-semibold mb-1.5 flex items-center justify-between border-b border-[#D6D0C3] pb-1">
            <span>Entity Ontology</span>
            <span className="text-[#79756C] text-[9px] font-mono">{rawNodes.length} Nodes</span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
            {Object.entries(INSTITUTIONAL_CATEGORIES).map(([key, cat]) => {
              if (key === "default") return null;
              return (
                <div key={key} className="flex items-center space-x-1.5 truncate" title={cat.description}>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: cat.fill, border: `1px solid ${cat.border}` }}
                  />
                  <span className="text-[#303633] truncate text-[9.5px]">{cat.label.split("(")[0].trim()}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom-Right: Tactical Radar Minimap */}
        <div className="absolute bottom-3 right-3 z-20 bg-white/95 backdrop-blur-sm border border-[#D6D0C3] shadow-sm rounded-[4px] p-2 hidden sm:block select-none">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase text-[#79756C] mb-1">
            <span>Spatial Radar</span>
            <span>{(camera.zoom * 100).toFixed(0)}%</span>
          </div>
          <div className="w-24 h-16 bg-[#F4F1E9] border border-[#D6D0C3] rounded-[3px] relative overflow-hidden">
            {/* Draw miniature nodes in minimap */}
            {simNodesRef.current.map(n => {
              const mmScale = 0.08;
              const mx = 56 + (n.x || 0) * mmScale;
              const my = 40 + (n.y || 0) * mmScale;
              if (mx < 0 || mx > 112 || my < 0 || my > 80) return null;
              const isSel = n.id === selectedNode?.id;
              return (
                <div
                  key={n.id}
                  className={`absolute rounded-full pointer-events-none ${
                    isSel ? "w-2 h-2 bg-[#A47B48] -ml-1 -mt-1 ring-1 ring-[#0F172A]" : "w-1 h-1 bg-[#64748B] -ml-0.5 -mt-0.5"
                  }`}
                  style={{ left: `${mx}px`, top: `${my}px` }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
