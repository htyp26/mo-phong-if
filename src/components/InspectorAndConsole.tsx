import React from 'react';
import { BookOpen, Box, Check, ClipboardList, Table2, X } from 'lucide-react';
import { TraceStep } from '../types/simulation';

export interface CustomBannerNotice {
  badge: string;
  title: string;
  message: string;
  tone: 'info' | 'warning' | 'error';
}

interface StepExplanationBannerProps {
  currentStep: TraceStep;
  customBannerNotice?: CustomBannerNotice | null;
}

export const StepExplanationBanner: React.FC<StepExplanationBannerProps> = ({
  currentStep,
  customBannerNotice,
}) => {
  const borderClass =
    customBannerNotice?.tone === 'error'
      ? 'border-rose-300'
      : customBannerNotice?.tone === 'warning'
        ? 'border-amber-300'
        : 'border-emerald-300';

  return (
    <section
      aria-label="Giải thích bước đang thực thi"
      className={`bg-white border-2 ${borderClass} rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-xs shrink-0`}
    >
      <div className="flex items-start sm:items-center gap-2.5 sm:gap-3.5">
        {/* Friendly educational guide mascot icon (non-AI deterministic explainer) */}
        <div
          className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            customBannerNotice?.tone === 'error'
              ? 'bg-rose-50 border-rose-200'
              : customBannerNotice?.tone === 'warning'
                ? 'bg-amber-50 border-amber-200'
                : 'bg-emerald-50 border-emerald-200'
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 40 40"
            className="w-6 h-6 sm:w-8 sm:h-8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <line x1="20" y1="4" x2="20" y2="9" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="20" cy="4" r="2.2" fill="#10B981" />
            <rect x="7" y="10" width="26" height="21" rx="7" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
            <rect x="11" y="14" width="18" height="10" rx="4" fill="#0F172A" />
            <circle cx="16" cy="19" r="2" fill="#34D399" />
            <circle cx="24" cy="19" r="2" fill="#34D399" />
            <path d="M16 26.5C17.5 27.8 22.5 27.8 24 26.5" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>

        {customBannerNotice ? (
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-semibold ${
                  customBannerNotice.tone === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : customBannerNotice.tone === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                <BookOpen className="w-3 h-3" aria-hidden="true" />
                <span>{customBannerNotice.badge}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-[13.5px] text-slate-900 leading-snug">
              <span className="font-bold text-slate-950">{customBannerNotice.title}:</span>
              <span className="text-slate-700">{customBannerNotice.message}</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11.5px] font-semibold">
                <BookOpen className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                <span>Hướng dẫn giải thích từng bước</span>
              </span>

              <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                {currentStep.stepIndex < 0
                  ? 'Chưa chạy · Bấm nút để bắt đầu'
                  : currentStep.lineIndex >= 0
                    ? `Bước ${currentStep.stepIndex + 1} · Dòng ${currentStep.lineIndex + 1}`
                    : `Bước ${currentStep.stepIndex + 1} · Sơ đồ khối`}
              </span>

              {currentStep.kind === 'eval_cond' && currentStep.condResult !== undefined && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                    currentStep.condResult
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {currentStep.condResult ? (
                    <Check className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <X className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{currentStep.condResult ? 'ĐÚNG (True)' : 'SAI (False)'}</span>
                </span>
              )}

              {currentStep.expression && currentStep.substituted && (
                <span className="max-w-full inline-flex flex-wrap items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-[10.5px] sm:text-[11px] text-slate-800 break-all sm:break-normal">
                  <span>{currentStep.expression}</span>
                  <span className="text-slate-400">⇒</span>
                  <strong className="text-sky-800 font-semibold">
                    {currentStep.substituted}
                  </strong>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-[13.5px] text-slate-900 leading-snug">
              <span className="font-bold text-slate-950">{currentStep.title}:</span>
              <span className="text-slate-700">{currentStep.explanation}</span>
            </div>

            {currentStep.subEvaluations && currentStep.subEvaluations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {currentStep.subEvaluations.map((sub) => (
                  <span
                    key={sub.id}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-mono ${
                      sub.result
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50/70 border-rose-200 text-rose-900'
                    }`}
                  >
                    <span>
                      {sub.expression} ({sub.substituted})
                    </span>
                    <span className="font-sans font-bold">
                      {sub.result ? '✓ True' : '✕ False'}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

interface TraceTablePanelProps {
  trace: TraceStep[];
  currentStepIndex: number;
  finalBranchLabel: string;
  evaluatedConditionsCount: number;
  skippedBranchesCount: number;
  onSelectStep: (stepIndex: number) => void;
}

export const TraceTablePanel: React.FC<TraceTablePanelProps> = ({
  trace,
  currentStepIndex,
  finalBranchLabel,
  evaluatedConditionsCount,
  skippedBranchesCount,
  onSelectStep,
}) => {
  const isIdle = currentStepIndex < 0;
  const currentStep = isIdle ? null : (trace[currentStepIndex] ?? null);
  const visibleHistory = isIdle ? [] : trace.slice(0, currentStepIndex + 1);

  const getStepBadge = (step: TraceStep) => {
    if (step.kind === 'start') {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-semibold">
          Bắt đầu
        </span>
      );
    }
    if (step.kind === 'eval_cond') {
      return step.condResult ? (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-semibold">
          <Check className="w-2.5 h-2.5" aria-hidden="true" />
          True
        </span>
      ) : (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 text-[10.5px] font-semibold">
          <X className="w-2.5 h-2.5" aria-hidden="true" />
          False
        </span>
      );
    }
    if (step.kind === 'assign') {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200 text-[10.5px] font-semibold">
          Gán biến
        </span>
      );
    }
    if (step.kind === 'enter_else') {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-semibold">
          Vào else
        </span>
      );
    }
    if (step.kind === 'exec_stmt') {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[10.5px] font-semibold">
          Thực thi
        </span>
      );
    }
    return (
      <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10.5px] font-semibold">
        Kết thúc
      </span>
    );
  };

  const formatVarsSummary = (step: TraceStep) => {
    return step.variablesSnapshot
      .map((v) => `${v.name}=${v.displayValue}`)
      .join(', ');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs">
      {/* Header matching screenshot Column 3 */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-amber-50/75 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Table2 className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-bold text-amber-950 truncate">
            Bảng theo dõi biến (Trace Table)
          </h3>
        </div>

        <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0">
          Bước: {isIdle ? 0 : currentStepIndex + 1} / {trace.length}
        </span>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-3 flex-1 min-h-0 flex flex-col gap-2.5">
        {/* Top block: Memory Boxes */}
        <div className="space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Box className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>Giá trị hiện tại trong ô nhớ:</span>
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {currentStep ? currentStep.variablesSnapshot.length : 0} biến
            </span>
          </div>

          {!currentStep || currentStep.variablesSnapshot.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-3 py-2.5 text-center text-[11.5px] text-slate-500">
              {isIdle
                ? 'Chưa chạy — bấm "Chạy từng bước" hoặc "Tự động chạy" để bắt đầu từ khối Bắt đầu.'
                : 'Đang ở khối Bắt đầu — chưa có biến nào được tạo trong bộ nhớ.'}
            </div>
          ) : (
            <div
              className={`grid gap-2 ${
                currentStep.variablesSnapshot.length === 1
                  ? 'grid-cols-1'
                  : currentStep.variablesSnapshot.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {currentStep.variablesSnapshot.map((item) => {
                const isChanged = currentStep.changedVar === item.name;
                return (
                  <div
                    key={item.name}
                    className={`rounded-xl border px-2 py-1.5 text-center transition-colors min-w-0 ${
                      isChanged
                        ? 'bg-amber-100/90 border-amber-400 ring-2 ring-amber-300/60'
                        : 'bg-amber-50/85 border-amber-300/90'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-[10.5px] sm:text-[11px] font-mono font-semibold text-amber-900 truncate">
                      <span className="truncate">{item.name}</span>
                      <span className="text-amber-700/80 font-normal shrink-0">({item.pyType})</span>
                    </div>
                    <div className="mt-0.5 font-mono text-sm sm:text-base xl:text-lg font-bold text-slate-900 tabular-nums truncate">
                      {item.displayValue}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom block: Step-by-step Trace History Table */}
        <div className="flex-1 min-h-[150px] flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <ClipboardList className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
              <span>Lịch sử biến thiên qua từng bước:</span>
            </div>
            <span className="text-[10.5px] text-slate-400 hidden xl:inline">
              Bấm dòng để tua nhanh
            </span>
          </div>

          <div className="flex-1 min-h-0 max-h-[300px] sm:max-h-none overflow-auto border border-slate-200 rounded-xl bg-white">
            <table className="w-full min-w-[270px] text-left border-collapse text-[11px] xl:text-[11.5px]">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600 z-10">
                <tr>
                  <th className="py-1.5 xl:py-2 px-1.5 xl:px-2.5 font-semibold whitespace-nowrap">Bước</th>
                  <th className="py-1.5 xl:py-2 px-1.5 xl:px-2 font-semibold whitespace-nowrap">Trạng thái</th>
                  <th className="py-1.5 xl:py-2 px-1.5 xl:px-2 font-semibold">Biến nhớ</th>
                  <th className="py-1.5 xl:py-2 px-1.5 xl:px-2.5 font-semibold">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleHistory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-5 px-3 text-center text-xs text-slate-400 italic"
                    >
                      Chưa có bước thực thi. Bấm &quot;Chạy từng bước&quot; hoặc &quot;Tự động chạy&quot; để quan sát từ khối Bắt đầu.
                    </td>
                  </tr>
                ) : (
                  visibleHistory.map((step) => {
                    const isCurrentRow = step.stepIndex === currentStepIndex;
                    return (
                      <tr
                        key={step.stepIndex}
                        onClick={() => onSelectStep(step.stepIndex)}
                        className={`cursor-pointer transition-colors ${
                          isCurrentRow
                            ? 'bg-sky-50/90 font-medium'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-1.5 xl:py-2 px-1.5 xl:px-2.5 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                          #{step.stepIndex + 1}
                          {step.lineIndex >= 0 && (
                            <span className="text-slate-400 ml-1">D{step.lineIndex + 1}</span>
                          )}
                        </td>
                        <td className="py-1.5 xl:py-2 px-1.5 xl:px-2 whitespace-nowrap">{getStepBadge(step)}</td>
                        <td className="py-1.5 xl:py-2 px-1.5 xl:px-2 font-mono text-[10.5px] xl:text-[11px] text-slate-800 tabular-nums">
                          {formatVarsSummary(step) || '—'}
                        </td>
                        <td className="py-1.5 xl:py-2 px-1.5 xl:px-2.5 text-slate-700 leading-snug">
                          {step.title}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Subtle summary footer */}
      <div className="px-3.5 py-2 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 shrink-0">
        {isIdle ? (
          <>
            <span className="truncate">
              Trạng thái: <strong className="text-slate-900">Đang chờ chạy</strong>
            </span>
            <span className="whitespace-nowrap">Bắt đầu → Kết thúc</span>
          </>
        ) : (
          <>
            <span className="truncate">
              Nhánh: <strong className="text-slate-900">{finalBranchLabel}</strong>
            </span>
            <span className="tabular-nums whitespace-nowrap">
              Xét {evaluatedConditionsCount} ĐK · Bỏ qua {skippedBranchesCount} nhánh
            </span>
          </>
        )}
      </div>
    </div>
  );
};
