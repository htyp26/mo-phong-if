import React from 'react';
import { Check, Code2, Play, Terminal, X } from 'lucide-react';
import { CodeLine, CodeToken, TraceStep } from '../types/simulation';

interface CodeTracePanelProps {
  scenarioBadge: string;
  lines: CodeLine[];
  currentStep: TraceStep;
  allSteps: TraceStep[];
  hoveredNodeId: string | null;
  onHoverNode: (nodeId: string | null) => void;
  onJumpToLine: (lineIndex: number) => void;
}

const TOKEN_CLASSES: Record<CodeToken['kind'], string> = {
  keyword: 'text-violet-300 font-semibold',
  var: 'text-slate-100',
  operator: 'text-sky-300',
  number: 'text-amber-300 tabular-nums',
  string: 'text-emerald-300',
  bool: 'text-pink-300 font-semibold',
  func: 'text-cyan-300 font-medium',
  punct: 'text-slate-400',
  comment: 'text-slate-500 italic',
};

export const CodeTracePanel: React.FC<CodeTracePanelProps> = ({
  scenarioBadge,
  lines,
  currentStep,
  allSteps,
  hoveredNodeId,
  onHoverNode,
  onJumpToLine,
}) => {
  const activeLineIndex = currentStep.lineIndex;
  const skippedSet = new Set(currentStep.skippedLines);
  const clickableLines = new Set(allSteps.map((s) => s.lineIndex));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs">
      {/* Header matching screenshot Column 1 */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-violet-50/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-violet-700 shrink-0" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-bold text-violet-950 truncate">
            Mã nguồn Python
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-violet-800 whitespace-nowrap shrink-0">
          {scenarioBadge}
        </span>
      </div>

      {/* Dark Navy Code Editor */}
      <div className="p-2.5 sm:p-3 flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto">
        <div className="bg-[#152033] rounded-xl overflow-x-auto border border-slate-800 divide-y divide-slate-800/60 font-mono text-[11px] sm:text-[11.5px] xl:text-[12.5px] leading-relaxed">
          {lines.map((line, idx) => {
            const isActive = idx === activeLineIndex;
            const isSkipped = skippedSet.has(idx);
            const badge = currentStep.lineEvaluationBadges[idx];
            const canClick = clickableLines.has(idx);
            const isHoverLinked = Boolean(hoveredNodeId && line.nodeId === hoveredNodeId);

            let rowBg = 'bg-transparent';
            if (isActive) {
              rowBg =
                currentStep.kind === 'eval_cond' && currentStep.condResult === false
                  ? 'bg-rose-950/70'
                  : 'bg-teal-900/55';
            } else if (isHoverLinked) {
              rowBg = 'bg-sky-900/45';
            }

            return (
              <button
                key={line.lineNumber}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onJumpToLine(idx)}
                onMouseEnter={() => line.nodeId && onHoverNode(line.nodeId)}
                onMouseLeave={() => onHoverNode(null)}
                className={`w-full text-left flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2 sm:px-2.5 py-1.5 transition-colors ${rowBg} ${
                  canClick ? 'hover:bg-slate-800/70 cursor-pointer' : 'cursor-default'
                } ${isSkipped && !isHoverLinked ? 'opacity-40' : 'opacity-100'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400`}
              >
                <div className="flex items-center min-w-0">
                  <span className="w-4 sm:w-5 shrink-0 text-right pr-2 sm:pr-2.5 text-[11px] text-slate-500 select-none tabular-nums">
                    {line.lineNumber}
                  </span>

                  <span className="w-3.5 sm:w-4 shrink-0 flex items-center justify-center mr-1">
                    {isActive && (
                      <Play
                        className="w-3 h-3 fill-amber-400 text-amber-400"
                        aria-label="Dòng đang thực thi"
                      />
                    )}
                  </span>

                  <div className="flex items-center min-w-0 whitespace-pre-wrap lg:whitespace-pre break-words">
                    {Array.from({ length: line.indent }).map((_, indentIdx) => (
                      <span
                        key={indentIdx}
                        className="inline-block w-4 sm:w-5 border-l border-slate-700/80 h-4 shrink-0 select-none"
                        aria-hidden="true"
                      />
                    ))}
                    <span className="min-w-0">
                      {line.tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                          {tok.text}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>

                {badge && (
                  <span
                    className={`ml-9 sm:ml-0 shrink-0 inline-flex items-center gap-1 text-[10.5px] font-sans font-semibold px-1.5 py-0.5 rounded border ${
                      badge.result
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700/70'
                        : 'bg-rose-950/90 text-rose-300 border-rose-700/70'
                    }`}
                  >
                    {badge.result ? (
                      <Check className="w-2.5 h-2.5" aria-hidden="true" />
                    ) : (
                      <X className="w-2.5 h-2.5" aria-hidden="true" />
                    )}
                    <span className="tabular-nums whitespace-nowrap">{badge.text}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Console Output right inside Column 1 below Code */}
        <div className="bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800 shrink-0">
          <div className="px-3 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Kết quả màn hình (Console)</span>
            </div>
            <span className="text-[10.5px] font-mono text-slate-400">Python 3</span>
          </div>
          <div className="p-2.5 font-mono text-xs min-h-[48px] space-y-1">
            {currentStep.consoleSnapshot.length === 0 ? (
              <div className="text-slate-500 italic text-[11px]">
                (Chưa có lệnh print() nào chạy tới bước này)
              </div>
            ) : (
              currentStep.consoleSnapshot.map((line, idx) => (
                <div key={idx} className="text-emerald-300 leading-snug">
                  <span className="text-slate-500 select-none mr-1.5">&gt;&gt;&gt;</span>
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
