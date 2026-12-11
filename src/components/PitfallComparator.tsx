import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, X } from 'lucide-react';

interface PitfallComparatorProps {
  onClose: () => void;
}

export const PitfallComparator: React.FC<PitfallComparatorProps> = ({ onClose }) => {
  const [testScore, setTestScore] = useState<number>(9.0);

  const c1 = testScore >= 8.5;
  const c2 = testScore >= 6.5;
  const c3 = testScore >= 5.0;

  const elifResult = c1 ? 'Giỏi' : c2 ? 'Khá' : c3 ? 'Trung bình' : 'Chưa đạt';

  const multiMatches: string[] = [];
  let multiResult = 'Chưa đạt';
  if (c1) {
    multiResult = 'Giỏi';
    multiMatches.push('Giỏi');
  }
  if (c2) {
    multiResult = 'Khá';
    multiMatches.push('Khá');
  }
  if (c3) {
    multiResult = 'Trung bình';
    multiMatches.push('Trung bình');
  }

  const hasBug = elifResult !== multiResult;

  return (
    <section
      id="comparator-lab"
      className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-6 space-y-4 sm:space-y-5 shadow-xs flex-1 overflow-y-auto"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1.5 max-w-2xl">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quay lại mô phỏng chính</span>
          </button>
          <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900 text-balance">
            Phân biệt chuỗi if - elif và nhiều lệnh if độc lập
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Thử kéo điểm số lên 9.0 để quan sát lỗi ghi đè biến khi dùng nhiều câu lệnh{' '}
            <code className="font-mono font-semibold text-slate-900">if</code> liên tiếp thay vì{' '}
            <code className="font-mono font-semibold text-slate-900">elif</code>.
          </p>
        </div>

        <div className="bg-sky-50/70 border border-sky-200 rounded-xl px-4 py-3 w-full lg:w-auto lg:min-w-[260px]">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-950 mb-1.5">
            <label htmlFor="pitfall-score-slider">Thử giá trị diem:</label>
            <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {testScore.toFixed(1)} điểm
            </span>
          </div>
          <input
            id="pitfall-score-slider"
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={testScore}
            onChange={(e) => setTestScore(parseFloat(e.target.value))}
            className="w-full accent-sky-700 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="border border-emerald-200 rounded-2xl overflow-hidden bg-white">
          <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 bg-emerald-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>Dùng if - elif - else (Đúng logic)</span>
            </div>
            <span className="font-mono text-xs font-semibold text-emerald-800">
              Kết quả: &quot;{elifResult}&quot;
            </span>
          </div>

          <div className="p-4 font-mono text-xs space-y-2 text-slate-800">
            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c1 ? 'bg-emerald-50 font-semibold' : 'bg-rose-50/60'
              }`}
            >
              <span>if diem &gt;= 8.5: xep_loai = &quot;Giỏi&quot;</span>
              <span className={c1 ? 'text-emerald-700' : 'text-rose-700'}>
                {c1 ? 'Đúng (chọn & dừng)' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c1
                  ? 'opacity-45 bg-slate-50'
                  : c2
                    ? 'bg-emerald-50 font-semibold'
                    : 'bg-rose-50/60'
              }`}
            >
              <span>elif diem &gt;= 6.5: xep_loai = &quot;Khá&quot;</span>
              <span
                className={
                  c1 ? 'text-slate-500' : c2 ? 'text-emerald-700' : 'text-rose-700'
                }
              >
                {c1 ? 'Bỏ qua' : c2 ? 'Đúng (chọn & dừng)' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c1 || c2
                  ? 'opacity-45 bg-slate-50'
                  : c3
                    ? 'bg-emerald-50 font-semibold'
                    : 'bg-rose-50/60'
              }`}
            >
              <span>elif diem &gt;= 5.0: xep_loai = &quot;Trung bình&quot;</span>
              <span
                className={
                  c1 || c2
                    ? 'text-slate-500'
                    : c3
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                }
              >
                {c1 || c2 ? 'Bỏ qua' : c3 ? 'Đúng (chọn & dừng)' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c1 || c2 || c3 ? 'opacity-45 bg-slate-50' : 'bg-emerald-50 font-semibold'
              }`}
            >
              <span>else: xep_loai = &quot;Chưa đạt&quot;</span>
              <span className={c1 || c2 || c3 ? 'text-slate-500' : 'text-emerald-700'}>
                {c1 || c2 || c3 ? 'Bỏ qua' : 'Thực thi'}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`border rounded-2xl overflow-hidden bg-white ${
            hasBug ? 'border-rose-300' : 'border-slate-200'
          }`}
        >
          <div
            className={`px-3.5 sm:px-4 py-2.5 sm:py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
              hasBug
                ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              {hasBug ? (
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
              ) : (
                <X className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              )}
              <span>Dùng nhiều lệnh if tách rời</span>
            </div>
            <span
              className={`font-mono text-xs font-semibold ${
                hasBug ? 'text-rose-800' : 'text-slate-700'
              }`}
            >
              Kết quả: &quot;{multiResult}&quot;
            </span>
          </div>

          <div className="p-4 font-mono text-xs space-y-2 text-slate-800">
            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c1 ? 'bg-amber-50 font-semibold' : 'bg-slate-50'
              }`}
            >
              <span>if diem &gt;= 8.5: xep_loai = &quot;Giỏi&quot;</span>
              <span className={c1 ? 'text-amber-800' : 'text-slate-500'}>
                {c1 ? 'Đúng (gán "Giỏi")' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c2 ? 'bg-amber-50 font-semibold' : 'bg-slate-50'
              }`}
            >
              <span>if diem &gt;= 6.5: xep_loai = &quot;Khá&quot;</span>
              <span className={c2 ? 'text-amber-800' : 'text-slate-500'}>
                {c2 ? 'Đúng (ghi đè "Khá")' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                c3 ? 'bg-rose-50 font-semibold' : 'bg-slate-50'
              }`}
            >
              <span>if diem &gt;= 5.0: xep_loai = &quot;Trung bình&quot;</span>
              <span className={c3 ? 'text-rose-700' : 'text-slate-500'}>
                {c3 ? 'Đúng (ghi đè "TB")' : 'Sai'}
              </span>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 sm:px-3 py-2 rounded-lg ${
                !c3 ? 'bg-slate-100 font-semibold' : 'opacity-45 bg-slate-50'
              }`}
            >
              <span>else: xep_loai = &quot;Chưa đạt&quot;</span>
              <span className={!c3 ? 'text-slate-800' : 'text-slate-500'}>
                {!c3 ? 'Thực thi' : 'Bỏ qua'}
              </span>
            </div>
          </div>

          {hasBug && (
            <div className="px-4 py-2.5 bg-rose-50/70 border-t border-rose-200 text-xs text-rose-900">
              Vì cả {multiMatches.length} câu lệnh{' '}
              <code className="font-mono font-semibold">if</code> đều được kiểm tra độc lập, giá trị cuối cùng bị ghi đè thành{' '}
              <code className="font-mono font-semibold">&quot;{multiResult}&quot;</code> thay vì{' '}
              <code className="font-mono font-semibold">&quot;{elifResult}&quot;</code>.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
