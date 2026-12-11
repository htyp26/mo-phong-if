import React from 'react';
import { GitCompareArrows } from 'lucide-react';
import { SCENARIOS } from '../engine/pythonBranching';
import { ScenarioId } from '../types/simulation';

interface TopNavProps {
  scenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
  showComparator: boolean;
  onToggleComparator: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  scenarioId,
  onSelectScenario,
  showComparator,
  onToggleComparator,
}) => {
  return (
    <header className="shrink-0 bg-white border-b border-slate-200">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-1.5 sm:py-0 sm:h-12 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-1 sm:gap-6">
        <button
          type="button"
          onClick={() => {
            if (showComparator) onToggleComparator();
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          PyBranch
        </button>

        <div className="flex items-center shrink-0 sm:order-3">
          <button
            type="button"
            onClick={onToggleComparator}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              showComparator
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
            <span>So sánh if-elif</span>
          </button>
        </div>

        <nav
          aria-label="Chọn bài mô phỏng rẽ nhánh"
          className="w-full sm:w-auto sm:flex-1 sm:order-2 flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-0.5 border-t border-slate-100 sm:border-t-0"
        >
          {SCENARIOS.map((item) => {
            const active = !showComparator && item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (showComparator) onToggleComparator();
                  onSelectScenario(item.id);
                }}
                className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  active
                    ? 'bg-sky-50 text-sky-900 font-semibold border border-sky-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <span className="font-mono text-[10.5px] text-slate-400 mr-1">
                  {item.stageNumber}.
                </span>
                <span>{item.shortTitle}</span>
                {item.isExtension && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded text-[9.5px] font-bold leading-tight ${
                      active
                        ? 'bg-violet-200/80 text-violet-900'
                        : 'bg-violet-100 text-violet-700'
                    }`}
                  >
                    Mở rộng
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
