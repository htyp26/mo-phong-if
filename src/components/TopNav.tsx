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
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-12 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => {
            if (showComparator) onToggleComparator();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          PyBranch
        </button>

        <nav
          aria-label="Chọn bài mô phỏng rẽ nhánh"
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1"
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
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  active
                    ? 'bg-sky-50 text-sky-900 font-semibold border border-sky-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <span className="font-mono text-[10.5px] text-slate-400 mr-1">
                  {item.stageNumber}.
                </span>
                {item.shortTitle}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleComparator}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              showComparator
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">So sánh if-elif</span>
            <span className="sm:hidden">So sánh</span>
          </button>
        </div>
      </div>
    </header>
  );
};
