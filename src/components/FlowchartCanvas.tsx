import React, { useEffect, useState } from 'react';
import { Check, CircleDot, Compass, Maximize2, Minus, X } from 'lucide-react';
import { BranchVisualState, FlowEdge, FlowNode, TraceStep } from '../types/simulation';

interface FlowchartCanvasProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  svgWidth: number;
  svgHeight: number;
  currentStep: TraceStep;
  hoveredNodeId: string | null;
  onHoverNode: (nodeId: string | null) => void;
  onSelectNode: (nodeId: string) => void;
}

export const FlowchartCanvas: React.FC<FlowchartCanvasProps> = ({
  nodes,
  edges,
  svgWidth,
  svgHeight,
  currentStep,
  hoveredNodeId,
  onHoverNode,
  onSelectNode,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isExpanded]);

  const getNodeColors = (
    state: BranchVisualState,
    isCurrent: boolean,
    isHovered: boolean
  ) => {
    if (isCurrent) {
      if (state === 'false') {
        return {
          fill: '#FFF1F2',
          stroke: '#E11D48',
          text: '#881337',
          subtext: '#BE123C',
          strokeWidth: 2.6,
          dash: undefined,
        };
      }
      if (state === 'taken') {
        return {
          fill: '#ECFDF5',
          stroke: '#059669',
          text: '#064E3B',
          subtext: '#047857',
          strokeWidth: 2.6,
          dash: undefined,
        };
      }
      return {
        fill: '#F0F9FF',
        stroke: '#0284C7',
        text: '#0C4A6E',
        subtext: '#0369A1',
        strokeWidth: 2.6,
        dash: undefined,
      };
    }

    if (isHovered) {
      return {
        fill: '#F0F9FF',
        stroke: '#0284C7',
        text: '#0F172A',
        subtext: '#0369A1',
        strokeWidth: 2.2,
        dash: undefined,
      };
    }

    switch (state) {
      case 'taken':
        return {
          fill: '#ECFDF5',
          stroke: '#10B981',
          text: '#065F46',
          subtext: '#047857',
          strokeWidth: 1.85,
          dash: undefined,
        };
      case 'false':
        return {
          fill: '#FFF1F2',
          stroke: '#F43F5E',
          text: '#9F1239',
          subtext: '#BE123C',
          strokeWidth: 1.85,
          dash: undefined,
        };
      case 'skipped':
        return {
          fill: '#F8FAFC',
          stroke: '#CBD5E1',
          text: '#94A3B8',
          subtext: '#94A3B8',
          strokeWidth: 1.25,
          dash: '4 4',
        };
      default:
        return {
          fill: '#FFFFFF',
          stroke: '#94A3B8',
          text: '#1E293B',
          subtext: '#64748B',
          strokeWidth: 1.5,
          dash: undefined,
        };
    }
  };

  const renderSvgDiagram = (prefix: string, largeMode: boolean) => (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      preserveAspectRatio="xMidYMid meet"
      className={
        largeMode
          ? 'w-full max-w-[860px] max-h-[78vh] h-auto select-none'
          : 'w-full h-full max-h-[480px] sm:max-h-full select-none'
      }
      role="img"
      aria-label="Sơ đồ khối luồng thực thi câu lệnh rẽ nhánh Python"
    >
      <defs>
        <marker
          id={`${prefix}-arrow-idle`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
        </marker>
        <marker
          id={`${prefix}-arrow-taken-true`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
        </marker>
        <marker
          id={`${prefix}-arrow-taken-false`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#E11D48" />
        </marker>
        <marker
          id={`${prefix}-arrow-taken-next`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
        </marker>
      </defs>

      {edges.map((edge) => {
        const eState = currentStep.edgeStates[edge.id] ?? 'idle';
        const isTaken = eState === 'taken';
        const isUntaken = eState === 'untaken';

        const fromNode = nodes.find((n) => n.id === edge.from);
        const fromState = currentStep.nodeStates[edge.from];
        const isMatchedOnEval =
          fromNode?.kind === 'decision' &&
          ((fromState === 'taken' && edge.edgeType === 'true') ||
            (fromState === 'false' && edge.edgeType === 'false'));
        const isOppositeOnEval =
          fromNode?.kind === 'decision' &&
          ((fromState === 'taken' && edge.edgeType === 'false') ||
            (fromState === 'false' && edge.edgeType === 'true'));

        const isBranchHighlighted = isTaken || isMatchedOnEval;
        const isBranchDimmed = isUntaken || isOppositeOnEval;

        let strokeColor = '#CBD5E1';
        let marker = `url(#${prefix}-arrow-idle)`;
        if (isBranchHighlighted) {
          if (edge.edgeType === 'true') {
            strokeColor = '#16A34A';
            marker = `url(#${prefix}-arrow-taken-true)`;
          } else if (edge.edgeType === 'false') {
            strokeColor = '#DC2626';
            marker = `url(#${prefix}-arrow-taken-false)`;
          } else {
            strokeColor = '#0284C7';
            marker = `url(#${prefix}-arrow-taken-next)`;
          }
        }

        const labelBoxWidth = edge.label
          ? Math.max(62, edge.label.length * 8.5 + 18)
          : 62;

        return (
          <g key={edge.id} className={isBranchDimmed ? 'opacity-35' : 'opacity-100'}>
            <path
              d={edge.pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth={isBranchHighlighted ? 2.8 : 1.6}
              className={isTaken ? 'flow-edge-active' : undefined}
              markerEnd={marker}
            />
            {edge.label && edge.labelPos && (
              <g transform={`translate(${edge.labelPos.x}, ${edge.labelPos.y})`}>
                <rect
                  x={-labelBoxWidth / 2}
                  y={-12}
                  width={labelBoxWidth}
                  height={23}
                  rx={6}
                  fill={
                    isBranchHighlighted
                      ? edge.edgeType === 'true'
                        ? '#16A34A'
                        : '#DC2626'
                      : '#FFFFFF'
                  }
                  stroke={
                    isBranchHighlighted
                      ? edge.edgeType === 'true'
                        ? '#15803D'
                        : '#B91C1C'
                      : '#CBD5E1'
                  }
                  strokeWidth={isBranchHighlighted ? 1.6 : 1.1}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fill={isBranchHighlighted ? '#FFFFFF' : '#475569'}
                >
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {nodes.map((node) => {
        const state = currentStep.nodeStates[node.id] ?? 'idle';
        const isCurrent = currentStep.nodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const colors = getNodeColors(state, isCurrent, isHovered);
        const cx = node.x + node.width / 2;
        const cy = node.y + node.height / 2;
        const clickable = node.kind !== 'start' && node.kind !== 'end';

        return (
          <g
            key={node.id}
            onClick={() => clickable && onSelectNode(node.id)}
            onMouseEnter={() => clickable && onHoverNode(node.id)}
            onMouseLeave={() => onHoverNode(null)}
            className={clickable ? 'cursor-pointer' : 'cursor-default'}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-label={clickable ? `Nhảy đến khối ${node.label}` : node.label}
            onKeyDown={(e) => {
              if (clickable && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onSelectNode(node.id);
              }
            }}
          >
            {(isCurrent || isHovered) && node.kind !== 'decision' && (
              <rect
                x={node.x - 4}
                y={node.y - 4}
                width={node.width + 8}
                height={node.height + 8}
                rx={node.kind === 'start' || node.kind === 'end' ? 24 : 11}
                fill="none"
                stroke={colors.stroke}
                strokeOpacity={0.28}
                strokeWidth={4}
              />
            )}

            {node.kind === 'decision' ? (
              <>
                {(isCurrent || isHovered) && (
                  <polygon
                    points={`${cx},${node.y - 5} ${node.x + node.width + 6},${cy} ${cx},${
                      node.y + node.height + 5
                    } ${node.x - 6},${cy}`}
                    fill="none"
                    stroke={colors.stroke}
                    strokeOpacity={0.28}
                    strokeWidth={4}
                  />
                )}
                <polygon
                  points={`${cx},${node.y} ${node.x + node.width},${cy} ${cx},${
                    node.y + node.height
                  } ${node.x},${cy}`}
                  fill={colors.fill}
                  stroke={colors.stroke}
                  strokeWidth={colors.strokeWidth}
                  strokeDasharray={colors.dash}
                />
              </>
            ) : (
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                rx={node.kind === 'start' || node.kind === 'end' ? node.height / 2 : 8}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={colors.strokeWidth}
                strokeDasharray={colors.dash}
              />
            )}

            {(() => {
              const mainFontSize =
                node.kind === 'start' || node.kind === 'end'
                  ? 15
                  : node.kind === 'decision'
                    ? node.label.length > 28
                      ? 11.5
                      : node.label.length > 20
                        ? 13
                        : 14.5
                    : node.label.length > 28
                      ? 12
                      : node.label.length > 22
                        ? 13.5
                        : 14.5;
              const subFontSize =
                node.sublabel && node.sublabel.length > 26 ? 11 : 12.5;

              return (
                <>
                  <text
                    x={cx}
                    y={node.sublabel ? cy - 4 : cy + 5}
                    textAnchor="middle"
                    fontSize={mainFontSize}
                    fontWeight="700"
                    fontFamily={
                      node.kind === 'start' || node.kind === 'end'
                        ? 'Plus Jakarta Sans, sans-serif'
                        : 'IBM Plex Mono, monospace'
                    }
                    fill={colors.text}
                  >
                    {node.label}
                  </text>

                  {node.sublabel && (
                    <text
                      x={cx}
                      y={cy + 14}
                      textAnchor="middle"
                      fontSize={subFontSize}
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                      fill={colors.subtext}
                    >
                      {node.sublabel}
                    </text>
                  )}
                </>
              );
            })()}

            {isHovered && node.lineIndex !== undefined && (
              <g
                transform={`translate(${node.x + node.width - 4}, ${
                  node.kind === 'decision' ? cy - 16 : node.y - 4
                })`}
              >
                <rect x={-26} y={-9} width={52} height={16} rx={4} fill="#0F172A" />
                <text
                  x={0}
                  y={2}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fill="#F8FAFC"
                >
                  Dòng {node.lineIndex + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );

  return (
    <>
      <div
        id="flowchart-stage"
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs"
      >
        {/* Header matching screenshot Column 2 */}
        <div className="px-3.5 py-2.5 border-b border-slate-200 bg-sky-50/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
            <h3 className="text-xs sm:text-sm font-bold text-sky-950 truncate">
              Sơ đồ khối luồng thực thi
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden xl:inline text-[11px] font-semibold text-sky-700 whitespace-nowrap">
              Trực quan hóa thuật toán
            </span>
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              aria-label="Phóng to sơ đồ khối"
              title="Phóng to sơ đồ khối"
              className="p-1 text-sky-800 hover:bg-sky-100 rounded-md transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-1.5 sm:p-2 bg-[#F8FAFC]/70 flex-1 min-h-0 flex items-center justify-center overflow-auto">
          {renderSvgDiagram('inline', false)}
        </div>

        <div className="px-3 py-2 border-t border-slate-200 bg-white flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-600" aria-hidden="true" />
            <span>Đúng / Đã chạy</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <X className="w-3 h-3 text-rose-600" aria-hidden="true" />
            <span>Điều kiện Sai</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <CircleDot className="w-3 h-3 text-sky-600" aria-hidden="true" />
            <span>Đang xét</span>
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Minus className="w-3 h-3" aria-hidden="true" />
            <span>Bỏ qua</span>
          </span>
        </div>
      </div>

      {isExpanded && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Sơ đồ khối phóng to"
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-slate-200 bg-sky-50/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <h3 className="text-sm font-bold text-sky-950">
                  Sơ đồ khối luồng thực thi (Chế độ xem lớn)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="p-6 bg-[#F8FAFC] flex-1 overflow-auto flex items-center justify-center">
              {renderSvgDiagram('modal', true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
