import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import type { AppLink, AppNode, LayoutLink, LayoutNode } from '../types';
import { computeSankeyLayout } from '../utils/sankey';

interface Props {
  nodes: AppNode[];
  links: AppLink[];
  selectedNodeId: string | null;
  selectedLinkId: string | null;
  onNodeSelect: (id: string | null) => void;
  onLinkSelect: (id: string | null) => void;
  darkMode: boolean;
  unit: string;
}

interface DragState {
  nodeId: string;
  startClientY: number;
  nodeStartY: number;
}

interface PanState {
  startX: number;
  startY: number;
  startTx: number;
  startTy: number;
}

const MIN_SCALE = 0.3;
const MAX_SCALE = 3;

export const SankeyDiagram: React.FC<Props> = ({
  nodes,
  links,
  selectedNodeId,
  selectedLinkId,
  onNodeSelect,
  onLinkSelect,
  darkMode,
  unit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1100, height: 600 });
  const [customY, setCustomY] = useState<Record<string, number>>({});
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [dragging, setDragging] = useState<DragState | null>(null);
  const [panning, setPanning] = useState<PanState | null>(null);

  // Observe container size
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset custom Y when nodes change structurally
  useEffect(() => {
    setCustomY({});
  }, [nodes.map(n => n.id).join(',')]);

  const { layoutNodes, layoutLinks } = useMemo(
    () => computeSankeyLayout(nodes, links, dimensions.width, dimensions.height, undefined, customY),
    [nodes, links, dimensions, customY]
  );

  const layoutNodeMap = useMemo(() => new Map(layoutNodes.map(n => [n.id, n])), [layoutNodes]);

  // ─── Drag nodes ───────────────────────────────────────────────────────────
  const handleNodeMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      e.stopPropagation();
      const node = layoutNodeMap.get(nodeId);
      if (!node) return;
      setDragging({ nodeId, startClientY: e.clientY, nodeStartY: node.y0 });
    },
    [layoutNodeMap]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragging) {
        const dy = (e.clientY - dragging.startClientY) / transform.scale;
        const newY = dragging.nodeStartY + dy;
        setCustomY(prev => ({ ...prev, [dragging.nodeId]: newY }));
        return;
      }
      if (panning) {
        setTransform(prev => ({
          ...prev,
          x: panning.startTx + (e.clientX - panning.startX),
          y: panning.startTy + (e.clientY - panning.startY),
        }));
      }
    },
    [dragging, panning, transform.scale]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setPanning(null);
  }, []);

  // ─── Pan ──────────────────────────────────────────────────────────────────
  const handleSvgMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget || (e.target as Element).tagName === 'svg') {
        onNodeSelect(null);
        onLinkSelect(null);
        setPanning({ startX: e.clientX, startY: e.clientY, startTx: transform.x, startTy: transform.y });
      }
    },
    [transform, onNodeSelect, onLinkSelect]
  );

  // ─── Zoom ─────────────────────────────────────────────────────────────────
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setTransform(prev => {
      const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { ...prev, scale: newScale };
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      return {
        scale: newScale,
        x: mx - (mx - prev.x) * (newScale / prev.scale),
        y: my - (my - prev.y) * (newScale / prev.scale),
      };
    });
  }, []);

  const resetZoom = () => setTransform({ x: 0, y: 0, scale: 1 });

  // ─── Link hover ───────────────────────────────────────────────────────────
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null);

  // ─── Colors ───────────────────────────────────────────────────────────────
  const bgColor = darkMode ? '#0f172a' : '#f8fafc';
  const textColor = darkMode ? '#e2e8f0' : '#0f172a';
  const nodeLabelBg = darkMode ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.85)';

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Zoom controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1">
        <button
          onClick={() => setTransform(prev => ({ ...prev, scale: Math.min(MAX_SCALE, prev.scale * 1.2) }))}
          className="w-8 h-8 rounded bg-white dark:bg-slate-700 shadow text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 font-bold text-lg flex items-center justify-center"
          title="Inzoomen"
        >+</button>
        <button
          onClick={() => setTransform(prev => ({ ...prev, scale: Math.max(MIN_SCALE, prev.scale * 0.8) }))}
          className="w-8 h-8 rounded bg-white dark:bg-slate-700 shadow text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 font-bold text-lg flex items-center justify-center"
          title="Uitzoomen"
        >−</button>
        <button
          onClick={resetZoom}
          className="w-8 h-8 rounded bg-white dark:bg-slate-700 shadow text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs flex items-center justify-center"
          title="Reset weergave"
        >⊙</button>
      </div>

      {/* Tip */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-slate-400 dark:text-slate-500 pointer-events-none">
        Sleep nodes om te herpositioneren · Scroll om in/uit te zoomen · Sleep achtergrond om te pannen
      </div>

      <div
        ref={containerRef}
        className="flex-1 rounded-lg overflow-hidden"
        style={{ background: bgColor, cursor: panning ? 'grabbing' : dragging ? 'ns-resize' : 'default' }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <svg
          width="100%"
          height="100%"
          onMouseDown={handleSvgMouseDown}
          style={{ display: 'block' }}
        >
          <defs>
            {layoutLinks.map(link => {
              const isSelected = selectedLinkId === link.id;
              const isHovered = hoveredLinkId === link.id;
              const opacity = isSelected || isHovered ? 0.7 : 0.35;
              const color = link.color ?? link.source.color;
              return (
                <linearGradient
                  key={`grad-${link.id}`}
                  id={`grad-${link.id}`}
                  x1="0%" y1="0%" x2="100%" y2="0%"
                >
                  <stop offset="0%" stopColor={link.source.color} stopOpacity={opacity} />
                  <stop offset="100%" stopColor={link.target.color} stopOpacity={opacity} />
                </linearGradient>
              );
            })}
          </defs>

          <g transform={`translate(${transform.x},${transform.y}) scale(${transform.scale})`}>
            {/* Links */}
            {layoutLinks.map(link => {
              const isSelected = selectedLinkId === link.id;
              const isHovered = hoveredLinkId === link.id;
              return (
                <path
                  key={link.id}
                  d={link.path}
                  fill="none"
                  stroke={`url(#grad-${link.id})`}
                  strokeWidth={Math.max(1, link.width)}
                  strokeOpacity={isSelected ? 0.85 : isHovered ? 0.65 : 0.4}
                  style={{ transition: 'stroke-opacity 0.15s', cursor: 'pointer' }}
                  onClick={(e) => { e.stopPropagation(); onLinkSelect(isSelected ? null : link.id); }}
                  onMouseEnter={() => setHoveredLinkId(link.id)}
                  onMouseLeave={() => setHoveredLinkId(null)}
                >
                  <title>{`${link.source.name} → ${link.target.name}: ${link.value} ${unit}`}</title>
                </path>
              );
            })}

            {/* Nodes */}
            {layoutNodes.map(node => {
              const isSelected = selectedNodeId === node.id;
              const cat = CATEGORIES[node.category];
              const nodeW = node.x1 - node.x0;
              const nodeH = node.y1 - node.y0;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x0},${node.y0})`}
                  style={{ cursor: 'ns-resize' }}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onNodeSelect(isSelected ? null : node.id);
                  }}
                >
                  {/* Drop shadow */}
                  <rect
                    x={2} y={2}
                    width={nodeW} height={nodeH}
                    rx={4}
                    fill="rgba(0,0,0,0.18)"
                    style={{ filter: 'blur(3px)' }}
                  />
                  {/* Node body */}
                  <rect
                    width={nodeW} height={nodeH}
                    rx={4}
                    fill={node.color}
                    stroke={isSelected ? '#ffffff' : 'transparent'}
                    strokeWidth={isSelected ? 2 : 0}
                    style={{ transition: 'stroke 0.1s' }}
                  />
                  {/* Selection glow */}
                  {isSelected && (
                    <rect
                      x={-3} y={-3}
                      width={nodeW + 6} height={nodeH + 6}
                      rx={6}
                      fill="none"
                      stroke={node.color}
                      strokeWidth={2}
                      strokeOpacity={0.5}
                    />
                  )}

                  {/* Label — right side */}
                  <g transform={`translate(${nodeW + 8}, ${nodeH / 2})`}>
                    <rect
                      x={-2} y={-9}
                      width={node.name.length * 6.5 + 10}
                      height={18}
                      rx={3}
                      fill={nodeLabelBg}
                    />
                    <text
                      x={3}
                      y={4}
                      fontSize={11}
                      fontFamily="Inter, system-ui, sans-serif"
                      fontWeight={isSelected ? '600' : '400'}
                      fill={textColor}
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {node.name}
                    </text>
                  </g>

                  {/* Value label */}
                  {nodeH > 20 && (
                    <text
                      x={nodeW / 2}
                      y={nodeH / 2 + 4}
                      textAnchor="middle"
                      fontSize={9}
                      fill="white"
                      fillOpacity={0.9}
                      fontFamily="Inter, system-ui, sans-serif"
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {node.value?.toFixed(0)}
                    </text>
                  )}

                  {/* Category icon */}
                  <text
                    x={nodeW / 2}
                    y={-6}
                    textAnchor="middle"
                    fontSize={12}
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {cat?.icon}
                  </text>
                </g>
              );
            })}

            {/* Link value labels */}
            {layoutLinks.map(link => {
              if (link.width < 8) return null;
              const mx = (link.source.x1 + link.target.x0) / 2;
              const my = (link.y0 + link.y1) / 2;
              const isVisible = selectedLinkId === link.id || hoveredLinkId === link.id || link.width > 20;
              if (!isVisible) return null;
              return (
                <g key={`label-${link.id}`} transform={`translate(${mx},${my})`} style={{ pointerEvents: 'none' }}>
                  <rect x={-22} y={-8} width={44} height={16} rx={3} fill={nodeLabelBg} />
                  <text
                    textAnchor="middle"
                    y={4}
                    fontSize={9}
                    fill={textColor}
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {link.value} {unit.split('/')[0]}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
