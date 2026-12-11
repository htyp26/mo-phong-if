import React, { useState } from 'react';
import {
  FastForward,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CUSTOM_SUB_LESSONS, LOGICAL_SUB_LESSONS } from '../engine/pythonBranching';
import {
  ComparisonOp,
  ConditionOverride,
  CustomSubLessonId,
  LogicCombinator,
  LogicalSubLessonId,
  ScenarioDefinition,
  VariableValue,
  VariableValuesMap,
} from '../types/simulation';

interface VariableControlsProps {
  scenario: ScenarioDefinition;
  logicalSubId?: LogicalSubLessonId;
  onSelectLogicalSub?: (id: LogicalSubLessonId) => void;
  customSubId?: CustomSubLessonId;
  onSelectCustomSub?: (id: CustomSubLessonId) => void;
  values: VariableValuesMap;
  conditions: ConditionOverride[];
  logicCombinator: LogicCombinator;
  onChangeValue: (name: string, val: VariableValue) => void;
  onApplyPreset: (values: VariableValuesMap) => void;
  onChangeCondition: (id: string, patch: Partial<ConditionOverride>) => void;
  onChangeCombinator: (comb: LogicCombinator) => void;
  onResetScenario: () => void;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onTogglePlay: () => void;
  onNextStep: () => void;
  onRestartSteps: () => void;
  onChangeSpeed: (speed: number) => void;
}

const OPERATORS: ComparisonOp[] = ['>', '>=', '<', '<=', '==', '!='];

export const VariableControls: React.FC<VariableControlsProps> = ({
  scenario,
  logicalSubId = 'logic_and',
  onSelectLogicalSub,
  customSubId = 'custom_score',
  onSelectCustomSub,
  values,
  conditions,
  logicCombinator,
  onChangeValue,
  onApplyPreset,
  onChangeCondition,
  onChangeCombinator,
  onResetScenario,
  stepIndex,
  totalSteps,
  isPlaying,
  playbackSpeed,
  onTogglePlay,
  onNextStep,
  onRestartSteps,
  onChangeSpeed,
}) => {
  const [showConditionPopover, setShowConditionPopover] = useState(false);

  const getDynamicProblemStatement = () => {
    const c0 = conditions[0];
    if (scenario.id === 'single_if' && c0) {
      return `Cho nhiệt độ phòng (nhiet_do). Nếu nhiet_do ${c0.op} ${c0.threshold}°C thì cập nhật trạng thái và in cảnh báo "Bật làm mát!", sau đó luôn in trạng thái phòng.`;
    }
    if (scenario.id === 'if_else' && c0) {
      return `Cho tuổi khách tham quan (tuoi). Nếu tuoi ${c0.op} ${c0.threshold} thì áp dụng vé ưu đãi 50.000đ, ngược lại áp dụng vé tiêu chuẩn 120.000đ và in giá vé.`;
    }
    if (scenario.id === 'if_elif_else' && conditions.length >= 3) {
      const [g, k, tb] = conditions;
      return `Cho điểm trung bình (diem). Xếp loại học lực tuần tự: diem ${g.op} ${g.threshold} đạt "Giỏi", elif diem ${k.op} ${k.threshold} đạt "Khá", elif diem ${tb.op} ${tb.threshold} đạt "Trung bình", còn lại "Chưa đạt".`;
    }
    if (scenario.id === 'nested_if' && c0) {
      return `Cho đơn hàng (don_hang) và thẻ thành viên (la_thanh_vien). Nếu don_hang ${c0.op} ${c0.threshold}k: có thẻ VIP được miễn phí ship (0đ), không có thẻ phí 15k; ngược lại phí 30k.`;
    }
    if (scenario.id === 'logical_ops') {
      if (logicalSubId === 'logic_and' && c0) {
        return `Bài 1 (Toán tử and): Học sinh được vào CLB Tin học khi đồng thời thỏa CẢ HAI điều kiện: diem_tin ${c0.op} ${c0.threshold} VÀ cham_hoc == True.`;
      }
      if (logicalSubId === 'logic_or' && c0) {
        return `Bài 2 (Toán tử or): Khán giả được vào rạp phim 18+ khi thỏa ÍT NHẤT MỘT điều kiện: tuoi ${c0.op} ${c0.threshold} HOẶC có người lớn đi cùng (di_cung_nguoi_lon == True).`;
      }
      if (logicalSubId === 'logic_not') {
        return `Bài 3 (Toán tử not): Cho trạng thái khóa tài khoản (bi_khoa). Nếu KHÔNG bị khóa (not bi_khoa cho kết quả True) thì đăng nhập thành công; ngược lại báo tài khoản đang bị khóa.`;
      }
    }
    if (scenario.id === 'custom_builder') {
      if (customSubId === 'custom_and_or' && c0) {
        return `Ví dụ 2 (if - else có and / or): Xét khen thưởng cuối kỳ. Nếu diem_tb ${c0.op} ${c0.threshold} ${logicCombinator === 'or' ? 'HOẶC' : 'VÀ'} hanh_kiem_tot (dùng ${logicCombinator}) thì "Được khen thưởng", ngược lại "Chưa đủ điều kiện".`;
      }
      if (customSubId === 'custom_not') {
        return `Ví dụ 3 (if - else có not): Kiểm tra đặt vé xem phim qua biến het_ve. Nếu CHƯA hết vé (not het_ve là True) thì gán trang_thai = "Đặt vé thành công", ngược lại gán "Đã hết vé".`;
      }
      if (c0) {
        return `Ví dụ 1 (if - else đơn giản): Cho điểm kiểm tra (diem). Nếu diem ${c0.op} ${c0.threshold} thì xếp loại "Đạt", ngược lại xếp loại "Chưa đạt" và in kết quả.`;
      }
    }
    return scenario.problemStatement;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2 shadow-xs relative shrink-0 space-y-2">
      {/* 3 Sub-lessons bar inside 05. and / or / not */}
      {scenario.id === 'logical_ops' && onSelectLogicalSub && (
        <div className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 mr-1">
            Chọn bài thực hành:
          </span>
          {LOGICAL_SUB_LESSONS.map((sub) => {
            const active = sub.id === logicalSubId;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectLogicalSub(sub.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-700 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-900 hover:border-sky-200'
                }`}
              >
                {sub.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* 3 Examples bar inside 06. Tự tùy chỉnh */}
      {scenario.id === 'custom_builder' && onSelectCustomSub && (
        <div className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 mr-1">
            Chọn ví dụ thực hành:
          </span>
          {CUSTOM_SUB_LESSONS.map((sub) => {
            const active = sub.id === customSubId;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectCustomSub(sub.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-700 text-white border-violet-800 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-violet-50 hover:text-violet-900 hover:border-violet-200'
                }`}
              >
                {sub.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Problem Statement ("Đề bài") bar */}
      <div className="flex items-start sm:items-center gap-2 pb-1.5 border-b border-slate-100 text-xs">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-bold shrink-0">
          <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>Đề bài</span>
        </span>
        <p className="font-medium text-slate-800 leading-snug">
          {getDynamicProblemStatement()}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        {/* Left: Variable Inputs */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
          {scenario.variables.map((v) => {
            const currentVal = values[v.name] ?? v.defaultValue;

            if (v.type === 'bool') {
              const boolVal = Boolean(currentVal);
              return (
                <div
                  key={v.name}
                  className="w-full sm:w-auto px-2.5 py-1.5 bg-sky-50/70 border border-sky-200 rounded-xl flex items-center justify-between sm:justify-start gap-2"
                >
                  <span className="text-xs font-semibold text-sky-900 font-mono truncate">
                    {v.name}:
                  </span>
                  <div className="inline-flex items-center p-0.5 bg-white border border-sky-200 rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => onChangeValue(v.name, true)}
                      className={`px-2 py-0.5 text-xs font-mono font-semibold rounded cursor-pointer transition-colors ${
                        boolVal
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      True
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeValue(v.name, false)}
                      className={`px-2 py-0.5 text-xs font-mono font-semibold rounded cursor-pointer transition-colors ${
                        !boolVal
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      False
                    </button>
                  </div>
                </div>
              );
            }

            const numVal = Number(currentVal);
            const min = v.min ?? 0;
            const max = v.max ?? 100;
            const step = v.step ?? 1;

            return (
              <div
                key={v.name}
                className="w-full sm:w-auto px-2.5 sm:px-3 py-1.5 bg-sky-50/70 border border-sky-200 rounded-xl flex items-center justify-between sm:justify-start gap-2 sm:gap-2.5"
              >
                <label
                  htmlFor={`var-input-${v.name}`}
                  className="text-xs font-semibold text-sky-900 whitespace-nowrap shrink-0"
                >
                  Giá trị <span className="font-mono">{v.name}</span>:
                </label>

                <input
                  type="range"
                  aria-label={v.label}
                  min={min}
                  max={max}
                  step={step}
                  value={Math.min(max, Math.max(min, numVal))}
                  onChange={(e) => {
                    const parsed =
                      v.type === 'float'
                        ? parseFloat(e.target.value)
                        : parseInt(e.target.value, 10);
                    onChangeValue(v.name, parsed);
                  }}
                  className="flex-1 min-w-[68px] sm:flex-none sm:w-20 md:w-24 accent-sky-700 cursor-pointer h-1.5"
                />

                <input
                  id={`var-input-${v.name}`}
                  type="number"
                  min={min - 100}
                  max={max + 500}
                  step={step}
                  value={numVal}
                  onChange={(e) => {
                    const parsed =
                      v.type === 'float'
                        ? parseFloat(e.target.value)
                        : parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) {
                      onChangeValue(v.name, parsed);
                    }
                  }}
                  className="w-14 sm:w-16 px-1.5 sm:px-2 py-1 text-center font-mono text-xs font-bold text-slate-900 bg-white border border-sky-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-600 shrink-0"
                />
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => setShowConditionPopover((p) => !p)}
            className={`w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              showConditionPopover
                ? 'bg-sky-50 text-sky-900 border-sky-300'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Điều kiện & Mẫu thử</span>
          </button>
        </div>

        {/* Right: Playback Buttons matching reference screenshot */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNextStep}
            disabled={stepIndex >= totalSteps - 1}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-45 disabled:pointer-events-none rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-xs"
          >
            <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chạy từng bước</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-xs"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tạm dừng</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tự động chạy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartSteps}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm lại</span>
          </button>

          <div className="flex items-center justify-between sm:justify-start gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
            <label htmlFor="speed-select" className="text-xs text-slate-600 whitespace-nowrap">
              Tốc độ:
            </label>
            <select
              id="speed-select"
              value={playbackSpeed}
              onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
              className="text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-md px-1.5 py-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value={0.5}>Chậm (1.8s)</option>
              <option value={1}>Vừa (0.9s)</option>
              <option value={2}>Nhanh (0.45s)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Floating Popover for Presets + Condition Operator/Threshold Customization */}
      {showConditionPopover && (
        <div className="absolute left-3 right-3 sm:right-auto sm:w-[460px] max-h-[70vh] overflow-y-auto top-full mt-2 z-30 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-900">
              Bộ giá trị mẫu & Tùy chỉnh biểu thức điều kiện
            </span>
            <button
              type="button"
              onClick={() => setShowConditionPopover(false)}
              aria-label="Đóng"
              className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-500">
              Chọn nhanh tình huống mẫu:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scenario.presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.values)}
                  title={preset.note}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-sky-400 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onResetScenario}
                className="px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
              >
                Khôi phục mặc định
              </button>
            </div>
          </div>

          {conditions.length > 0 && (
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="text-[11px] font-medium text-slate-500">
                Tùy chỉnh phép so sánh & ngưỡng:
              </div>
              {scenario.supportsLogicToggle && (
                <div className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700">Toán tử logic:</span>
                  <div className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-md">
                    {(['and', 'or'] as LogicCombinator[]).map((comb) => (
                      <button
                        key={comb}
                        type="button"
                        onClick={() => onChangeCombinator(comb)}
                        className={`px-2.5 py-0.5 text-xs font-mono font-semibold rounded cursor-pointer ${
                          logicCombinator === comb
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {comb}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {conditions.map((cond) => (
                <div
                  key={cond.id}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-slate-700">{cond.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-slate-800">
                      {cond.variable}
                    </span>
                    <select
                      aria-label={`Toán tử so sánh cho ${cond.label}`}
                      value={cond.op}
                      onChange={(e) =>
                        onChangeCondition(cond.id, { op: e.target.value as ComparisonOp })
                      }
                      className="px-1.5 py-0.5 font-mono text-xs font-semibold text-sky-800 bg-white border border-slate-300 rounded cursor-pointer"
                    >
                      {OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      aria-label={`Ngưỡng giá trị cho ${cond.label}`}
                      min={cond.minThreshold - 50}
                      max={cond.maxThreshold + 100}
                      step={cond.stepThreshold}
                      value={cond.threshold}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val)) {
                          onChangeCondition(cond.id, { threshold: val });
                        }
                      }}
                      className="w-16 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded tabular-nums text-right"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
