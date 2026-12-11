import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  GripVertical,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { CustomSubLessonMeta } from '../engine/pythonBranching';
import {
  CodeLine,
  CodeToken,
  ComparisonOp,
  ConditionOverride,
  LogicCombinator,
  TraceStep,
} from '../types/simulation';

export type CustomSlotId = 'slot_if' | 'slot_mid' | 'slot_tail';

export type CustomSlotsState = Record<CustomSlotId, string | null>;

export const INITIAL_CUSTOM_SLOTS: CustomSlotsState = {
  slot_if: null,
  slot_mid: null,
  slot_tail: null,
};

const VALID_COMPARISON_OPS: ComparisonOp[] = ['>=', '>', '<', '<=', '==', '!='];

const PIECE_BANK = [
  { id: 'if', label: 'if', hint: 'Mở đầu câu lệnh rẽ nhánh' },
  { id: 'else', label: 'else', hint: 'Nhánh ngược lại khi if Sai' },
  { id: 'elif', label: 'elif', hint: 'Dùng khi có thêm điều kiện thứ 2' },
  { id: 'and', label: 'and', hint: 'Đúng khi CẢ HAI điều kiện đều Đúng' },
  { id: 'or', label: 'or', hint: 'Đúng khi ÍT NHẤT MỘT điều kiện Đúng' },
  { id: 'not', label: 'not', hint: 'Phủ định (đảo ngược True ↔ False)' },
  { id: '>=', label: '>=', hint: 'Lớn hơn hoặc bằng' },
  { id: '>', label: '>', hint: 'Lớn hơn hẳn' },
  { id: '<', label: '<', hint: 'Nhỏ hơn' },
  { id: '==', label: '==', hint: 'So sánh bằng' },
];

export interface CustomValidationResult {
  isComplete: boolean;
  isSyntaxValid: boolean;
  errorLineIndex: number | null;
  errorMessage: string | null;
  invalidSlots: CustomSlotId[];
  logicNote: string | null;
  resolvedOp: ComparisonOp;
  resolvedLogicOp: LogicCombinator;
}

export function validateCustomSlots(
  slots: CustomSlotsState,
  customSubMeta: CustomSubLessonMeta
): CustomValidationResult {
  const missing = (Object.keys(slots) as CustomSlotId[]).filter((k) => !slots[k]);
  if (missing.length > 0) {
    return {
      isComplete: false,
      isSyntaxValid: false,
      errorLineIndex: null,
      errorMessage: `Còn ${missing.length} ô trống chưa điền. Hãy kéo thả mảnh ghép vào đủ 3 vị trí rồi bấm Chạy.`,
      invalidSlots: missing,
      logicNote: null,
      resolvedOp: customSubMeta.recommendedOp,
      resolvedLogicOp: customSubMeta.recommendedLogicOp,
    };
  }

  const invalidSlots: CustomSlotId[] = [];
  let errorLineIndex: number | null = null;
  let errorMessage: string | null = null;
  const ifLineIdx = customSubMeta.midKind === 'binary_logic' ? 2 : 1;
  const tailLineIdx = customSubMeta.midKind === 'binary_logic' ? 4 : 3;

  if (slots.slot_if !== 'if') {
    invalidSlots.push('slot_if');
    errorLineIndex = ifLineIdx;
    errorMessage = `Lỗi cú pháp dòng ${ifLineIdx + 1}: Câu lệnh điều kiện mở đầu phải là từ khóa "if", không thể dùng "${slots.slot_if}".`;
  } else if (
    customSubMeta.midKind === 'compare' &&
    !VALID_COMPARISON_OPS.includes(slots.slot_mid as ComparisonOp)
  ) {
    invalidSlots.push('slot_mid');
    errorLineIndex = ifLineIdx;
    errorMessage = `Lỗi cú pháp dòng ${ifLineIdx + 1}: Giữa biến "${customSubMeta.variableName}" và số ngưỡng cần một phép so sánh (>=, >, <, ==), không thể dùng "${slots.slot_mid}".`;
  } else if (
    customSubMeta.midKind === 'binary_logic' &&
    slots.slot_mid !== 'and' &&
    slots.slot_mid !== 'or'
  ) {
    invalidSlots.push('slot_mid');
    errorLineIndex = ifLineIdx;
    errorMessage = `Lỗi cú pháp dòng ${ifLineIdx + 1}: Để kết hợp 2 điều kiện cần dùng toán tử "and" hoặc "or", không thể dùng "${slots.slot_mid}".`;
  } else if (customSubMeta.midKind === 'unary_not' && slots.slot_mid !== 'not') {
    invalidSlots.push('slot_mid');
    errorLineIndex = ifLineIdx;
    errorMessage = `Lỗi cú pháp dòng ${ifLineIdx + 1}: Để phủ định giá trị biến "${customSubMeta.variableName}", cần dùng toán tử "not", không thể dùng "${slots.slot_mid}".`;
  } else if (slots.slot_tail !== customSubMeta.recommendedSlots.slot_tail) {
    invalidSlots.push('slot_tail');
    errorLineIndex = tailLineIdx;
    errorMessage = `Lỗi cú pháp dòng ${tailLineIdx + 1}: Nhánh ngược lại của câu lệnh if phải là từ khóa "else", không thể dùng "${slots.slot_tail}".`;
  }

  const resolvedOp: ComparisonOp =
    customSubMeta.midKind === 'compare' &&
    VALID_COMPARISON_OPS.includes(slots.slot_mid as ComparisonOp)
      ? (slots.slot_mid as ComparisonOp)
      : customSubMeta.recommendedOp;

  const resolvedLogicOp: LogicCombinator =
    customSubMeta.midKind === 'binary_logic' &&
    (slots.slot_mid === 'and' || slots.slot_mid === 'or')
      ? (slots.slot_mid as LogicCombinator)
      : customSubMeta.recommendedLogicOp;

  let logicNote: string | null = null;
  if (!errorMessage) {
    if (customSubMeta.midKind === 'compare' && resolvedOp !== customSubMeta.recommendedOp) {
      logicNote = `Code hợp lệ với phép so sánh "${resolvedOp}"! ${customSubMeta.logicReminder}`;
    } else if (
      customSubMeta.midKind === 'binary_logic' &&
      resolvedLogicOp !== customSubMeta.recommendedLogicOp
    ) {
      logicNote = `Code đang chạy với toán tử "${resolvedLogicOp}"! ${customSubMeta.logicReminder}`;
    }
  }

  return {
    isComplete: true,
    isSyntaxValid: invalidSlots.length === 0,
    errorLineIndex,
    errorMessage,
    invalidSlots,
    logicNote,
    resolvedOp,
    resolvedLogicOp,
  };
}

interface DragDropCodePanelProps {
  scenarioBadge: string;
  customSubMeta: CustomSubLessonMeta;
  lines: CodeLine[];
  conditions: ConditionOverride[];
  slots: CustomSlotsState;
  customHasRun: boolean;
  validationError: CustomValidationResult | null;
  currentStep: TraceStep;
  hoveredNodeId: string | null;
  onHoverNode: (nodeId: string | null) => void;
  onUpdateSlot: (slotId: CustomSlotId, value: string | null) => void;
  onClearAllSlots: () => void;
  onFillExample: () => void;
  onRunCustom: () => void;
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

export const DragDropCodePanel: React.FC<DragDropCodePanelProps> = ({
  scenarioBadge,
  customSubMeta,
  lines,
  conditions,
  slots,
  customHasRun,
  validationError,
  currentStep,
  hoveredNodeId,
  onHoverNode,
  onUpdateSlot,
  onClearAllSlots,
  onFillExample,
  onRunCustom,
}) => {
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<CustomSlotId | null>(null);

  const filledCount = (Object.values(slots) as (string | null)[]).filter(Boolean).length;
  const activeLineIndex = customHasRun ? currentStep.lineIndex : -1;
  const skippedSet = customHasRun ? new Set(currentStep.skippedLines) : new Set<number>();

  const [c1] = conditions;

  const handleDropOnSlot = (slotId: CustomSlotId, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverSlot(null);
    const piece = e.dataTransfer.getData('text/plain');
    if (piece) {
      onUpdateSlot(slotId, piece);
      setSelectedPiece(null);
    }
  };

  const handleSlotClick = (slotId: CustomSlotId) => {
    if (selectedPiece) {
      onUpdateSlot(slotId, selectedPiece);
      setSelectedPiece(null);
      return;
    }
    if (slots[slotId]) {
      onUpdateSlot(slotId, null);
    }
  };

  const renderSlot = (slotId: CustomSlotId, placeholder: string) => {
    const val = slots[slotId];
    const isDragTarget = dragOverSlot === slotId;
    const isInvalid = Boolean(validationError?.invalidSlots.includes(slotId));

    return (
      <button
        type="button"
        onClick={() => handleSlotClick(slotId)}
        onDragOver={(e) => {
          e.preventDefault();
          if (dragOverSlot !== slotId) setDragOverSlot(slotId);
        }}
        onDragLeave={() => setDragOverSlot(null)}
        onDrop={(e) => handleDropOnSlot(slotId, e)}
        title={
          val
            ? `Bấm để gỡ "${val}" hoặc kéo mảnh khác đè lên`
            : 'Kéo thả mảnh ghép vào đây (hoặc chọn mảnh ở trên rồi bấm vào ô)'
        }
        className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 mx-0.5 rounded-md font-mono text-[11.5px] font-bold transition-all cursor-pointer align-middle ${
          val
            ? isInvalid
              ? 'bg-rose-900/90 text-rose-200 border border-rose-400'
              : 'bg-amber-400/20 text-amber-200 border border-amber-400/80 hover:bg-rose-900/60 hover:border-rose-400'
            : isDragTarget
              ? 'bg-sky-500/30 text-sky-200 border-2 border-dashed border-sky-300 scale-105'
              : isInvalid
                ? 'bg-rose-950/80 text-rose-300 border-2 border-dashed border-rose-400 ring-2 ring-rose-400/50'
                : selectedPiece
                  ? 'bg-sky-900/60 text-sky-200 border-2 border-dashed border-sky-400 hover:bg-sky-800/70'
                  : 'bg-slate-800/90 text-amber-300/90 border border-dashed border-amber-400/60 hover:border-amber-300'
        }`}
      >
        <span>{val ?? placeholder}</span>
        {val && <X className="w-2.5 h-2.5 opacity-75" aria-hidden="true" />}
      </button>
    );
  };

  const renderLineContent = (idx: number, line: CodeLine) => {
    const ifLineIdx = customSubMeta.midKind === 'binary_logic' ? 2 : 1;
    const tailLineIdx = customSubMeta.midKind === 'binary_logic' ? 4 : 3;

    if (idx === ifLineIdx) {
      if (customSubMeta.midKind === 'compare' && c1) {
        return (
          <span className="inline-flex flex-wrap items-center gap-y-0.5">
            {renderSlot('slot_if', 'từ khóa 1')}
            <span className="text-slate-100 ml-1">{customSubMeta.variableName}</span>
            <span className="mx-0.5">{renderSlot('slot_mid', customSubMeta.midPlaceholder)}</span>
            <span className="text-amber-300 tabular-nums">{c1.threshold}</span>
            <span className="text-slate-400">:</span>
          </span>
        );
      }

      if (customSubMeta.midKind === 'binary_logic' && c1) {
        return (
          <span className="inline-flex flex-wrap items-center gap-y-0.5">
            {renderSlot('slot_if', 'từ khóa 1')}
            <span className="text-slate-100 ml-1">{customSubMeta.variableName}</span>
            <span className="text-sky-300 mx-1">{c1.op}</span>
            <span className="text-amber-300 tabular-nums">{c1.threshold}</span>
            <span className="mx-0.5">{renderSlot('slot_mid', customSubMeta.midPlaceholder)}</span>
            <span className="text-slate-100">{customSubMeta.secondVariableName}</span>
            <span className="text-slate-400">:</span>
          </span>
        );
      }

      if (customSubMeta.midKind === 'unary_not') {
        return (
          <span className="inline-flex flex-wrap items-center gap-y-0.5">
            {renderSlot('slot_if', 'từ khóa 1')}
            <span className="mx-0.5">{renderSlot('slot_mid', customSubMeta.midPlaceholder)}</span>
            <span className="text-slate-100 ml-0.5">{customSubMeta.variableName}</span>
            <span className="text-slate-400">:</span>
          </span>
        );
      }
    }

    if (idx === tailLineIdx) {
      return (
        <span className="inline-flex items-center">
          {renderSlot('slot_tail', 'từ khóa 2')}
          <span className="text-slate-400">:</span>
        </span>
      );
    }

    return (
      <span>
        {line.tokens.map((tok, tIdx) => (
          <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
            {tok.text}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs">
      {/* Header matching Column 1 */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-violet-50/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-violet-700 shrink-0" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-bold text-violet-950 truncate">
            Mã nguồn Python (Kéo thả)
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-violet-800 whitespace-nowrap shrink-0">
          {scenarioBadge}
        </span>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-3 flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto">
        {/* Piece Bank */}
        <div className="p-2.5 bg-violet-50/60 border border-violet-200 rounded-xl space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[11px] sm:text-[11.5px] font-bold text-violet-950">
              Kho mảnh ghép (kéo thả hoặc chạm chọn rồi chạm ô):
            </span>
            <span
              className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md shrink-0 ${
                filledCount === 3
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {filledCount} / 3 ô
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PIECE_BANK.map((piece) => {
              const isSelected = selectedPiece === piece.id;
              return (
                <button
                  key={piece.id}
                  type="button"
                  draggable
                  title={piece.hint}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', piece.id);
                    e.dataTransfer.effectAllowed = 'copy';
                    setSelectedPiece(piece.id);
                  }}
                  onDragEnd={() => setDragOverSlot(null)}
                  onClick={() =>
                    setSelectedPiece((prev) => (prev === piece.id ? null : piece.id))
                  }
                  className={`inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 rounded-lg font-mono text-xs font-bold border transition-all cursor-grab active:cursor-grabbing select-none ${
                    isSelected
                      ? 'bg-violet-700 text-white border-violet-800 shadow-xs ring-2 ring-violet-300'
                      : 'bg-white text-slate-900 border-violet-300 hover:border-violet-500 hover:bg-violet-50 shadow-2xs'
                  }`}
                >
                  <GripVertical className="w-3 h-3 opacity-50" aria-hidden="true" />
                  <span>{piece.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Dark Navy Code Editor */}
        <div className="bg-[#152033] rounded-xl overflow-x-auto border border-slate-800 divide-y divide-slate-800/60 font-mono text-[11px] sm:text-[11.5px] xl:text-[12px] leading-relaxed shrink-0">
          {lines.map((line, idx) => {
            const isActive = customHasRun && idx === activeLineIndex;
            const isSkipped = skippedSet.has(idx);
            const badge = customHasRun ? currentStep.lineEvaluationBadges[idx] : undefined;
            const isHoverLinked = Boolean(
              customHasRun && hoveredNodeId && line.nodeId === hoveredNodeId
            );
            const isErrorRow = validationError?.errorLineIndex === idx;

            let rowBg = 'bg-transparent';
            if (isErrorRow) {
              rowBg = 'bg-rose-950/75';
            } else if (isActive) {
              rowBg =
                currentStep.kind === 'eval_cond' && currentStep.condResult === false
                  ? 'bg-rose-950/70'
                  : 'bg-teal-900/55';
            } else if (isHoverLinked) {
              rowBg = 'bg-sky-900/45';
            }

            return (
              <div
                key={line.lineNumber}
                onMouseEnter={() => customHasRun && line.nodeId && onHoverNode(line.nodeId)}
                onMouseLeave={() => onHoverNode(null)}
                className={`w-full flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2 sm:px-2.5 py-1.5 transition-colors ${rowBg} ${
                  isSkipped && !isHoverLinked ? 'opacity-40' : 'opacity-100'
                }`}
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
                    {renderLineContent(idx, line)}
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
              </div>
            );
          })}
        </div>

        {/* Action Row: Run, Fill Hint, Clear */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onRunCustom}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Bấm chạy quan sát</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onFillExample}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-semibold text-violet-800 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Điền mẫu</span>
            </button>
            <button
              type="button"
              onClick={onClearAllSlots}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Làm trống</span>
            </button>
          </div>
        </div>

        {/* Console Output / Syntax Error Box */}
        <div className="bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800 shrink-0">
          <div className="px-3 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Kết quả màn hình (Console)</span>
            </div>
            <span className="text-[10.5px] font-mono text-slate-400">Python 3</span>
          </div>
          <div className="p-2.5 font-mono text-xs min-h-[46px] space-y-1">
            {validationError?.errorMessage ? (
              <div className="flex items-start gap-1.5 text-rose-300 text-[11.5px] leading-snug font-sans">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" aria-hidden="true" />
                <span>{validationError.errorMessage}</span>
              </div>
            ) : !customHasRun ? (
              <div className="text-slate-400 italic text-[11px] font-sans">
                (Điền đủ 3 mảnh ghép rồi bấm &quot;Bấm chạy quan sát&quot; để xem kết quả)
              </div>
            ) : currentStep.consoleSnapshot.length === 0 ? (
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
