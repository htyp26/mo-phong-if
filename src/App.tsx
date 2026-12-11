/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Play, Table2 } from 'lucide-react';
import { TopNav } from './components/TopNav';
import { CodeTracePanel } from './components/CodeTracePanel';
import {
  CustomSlotId,
  CustomSlotsState,
  CustomValidationResult,
  DragDropCodePanel,
  INITIAL_CUSTOM_SLOTS,
  validateCustomSlots,
} from './components/DragDropCodePanel';
import { FlowchartCanvas } from './components/FlowchartCanvas';
import { VariableControls } from './components/VariableControls';
import {
  CustomBannerNotice,
  StepExplanationBanner,
  TraceTablePanel,
} from './components/InspectorAndConsole';
import { PitfallComparator } from './components/PitfallComparator';
import {
  compileScenarioSimulation,
  createIdleStep,
  getCustomSubLesson,
  getLogicalSubLesson,
  getScenarioById,
} from './engine/pythonBranching';
import {
  ComparisonOp,
  ConditionOverride,
  CustomSubLessonId,
  LogicCombinator,
  LogicalSubLessonId,
  ScenarioDefinition,
  ScenarioId,
  VariableDefinition,
  VariableValue,
  VariableValuesMap,
} from './types/simulation';

function buildDefaultValuesFromVars(variables: VariableDefinition[]): VariableValuesMap {
  const map: VariableValuesMap = {};
  for (const v of variables) {
    map[v.name] = v.defaultValue;
  }
  return map;
}

function buildDefaultValues(scenarioId: ScenarioId): VariableValuesMap {
  const sc = getScenarioById(scenarioId);
  return buildDefaultValuesFromVars(sc.variables);
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('single_if');
  const [logicalSubId, setLogicalSubId] = useState<LogicalSubLessonId>('logic_and');
  const [customSubId, setCustomSubId] = useState<CustomSubLessonId>('custom_score');
  const baseScenario = useMemo(() => getScenarioById(scenarioId), [scenarioId]);
  const customSubMeta = useMemo(() => getCustomSubLesson(customSubId), [customSubId]);

  const scenario = useMemo<ScenarioDefinition>(() => {
    if (scenarioId === 'logical_ops') {
      const sub = getLogicalSubLesson(logicalSubId);
      return {
        ...baseScenario,
        problemStatement: sub.problemStatement,
        variables: sub.variables,
        defaultConditions: sub.defaultConditions,
        presets: sub.presets,
      };
    }
    if (scenarioId === 'custom_builder') {
      return {
        ...baseScenario,
        problemStatement: customSubMeta.problemStatement,
        variables: customSubMeta.variables,
        defaultConditions: customSubMeta.defaultConditions,
        presets: customSubMeta.presets,
      };
    }
    return baseScenario;
  }, [baseScenario, scenarioId, logicalSubId, customSubMeta]);

  const [values, setValues] = useState<VariableValuesMap>(() =>
    buildDefaultValues('single_if')
  );
  const [conditions, setConditions] = useState<ConditionOverride[]>(() =>
    getScenarioById('single_if').defaultConditions.map((c) => ({ ...c }))
  );
  const [logicCombinator, setLogicCombinator] = useState<LogicCombinator>('and');

  // -1 means idle/uncolored before execution starts from "Bắt đầu"
  const [stepIndex, setStepIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [showComparator, setShowComparator] = useState<boolean>(false);

  // Drag-and-drop state for 06. Tự tùy chỉnh
  const [customSlots, setCustomSlots] = useState<CustomSlotsState>(INITIAL_CUSTOM_SLOTS);
  const [customHasRun, setCustomHasRun] = useState<boolean>(false);
  const [customValidation, setCustomValidation] = useState<CustomValidationResult | null>(
    null
  );

  const isCustomMode = scenarioId === 'custom_builder';

  const simulation = useMemo(
    () =>
      compileScenarioSimulation(
        scenario,
        values,
        conditions,
        logicCombinator,
        logicalSubId,
        customSubId
      ),
    [scenario, values, conditions, logicCombinator, logicalSubId, customSubId]
  );

  const idleStep = useMemo(() => createIdleStep(simulation), [simulation]);
  const isIdle = stepIndex < 0;
  const clampedStepIndex = isIdle
    ? -1
    : Math.max(0, Math.min(stepIndex, simulation.trace.length - 1));
  const currentStep = isIdle
    ? idleStep
    : (simulation.trace[clampedStepIndex] ?? idleStep);

  useEffect(() => {
    setStepIndex(-1);
    setIsPlaying(false);
    setHoveredNodeId(null);
  }, [scenarioId, logicalSubId, customSubId]);

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIndex >= simulation.trace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(900 / playbackSpeed);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) =>
        prev < 0 ? 0 : Math.min(prev + 1, simulation.trace.length - 1)
      );
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedStepIndex, simulation.trace.length, playbackSpeed]);

  const handleSelectScenario = (nextId: ScenarioId) => {
    const nextScenario = getScenarioById(nextId);
    setScenarioId(nextId);
    if (nextId === 'logical_ops') {
      const sub = getLogicalSubLesson('logic_and');
      setLogicalSubId('logic_and');
      setValues(buildDefaultValuesFromVars(sub.variables));
      setConditions(sub.defaultConditions.map((c) => ({ ...c })));
    } else if (nextId === 'custom_builder') {
      const sub = getCustomSubLesson('custom_score');
      setCustomSubId('custom_score');
      setValues(buildDefaultValuesFromVars(sub.variables));
      setConditions(sub.defaultConditions.map((c) => ({ ...c })));
      setCustomSlots(INITIAL_CUSTOM_SLOTS);
      setCustomHasRun(false);
      setCustomValidation(null);
    } else {
      setValues(buildDefaultValues(nextId));
      setConditions(nextScenario.defaultConditions.map((c) => ({ ...c })));
    }
    setLogicCombinator('and');
    setStepIndex(-1);
    setIsPlaying(false);
  };

  const handleSelectLogicalSub = (nextSubId: LogicalSubLessonId) => {
    const sub = getLogicalSubLesson(nextSubId);
    setLogicalSubId(nextSubId);
    setValues(buildDefaultValuesFromVars(sub.variables));
    setConditions(sub.defaultConditions.map((c) => ({ ...c })));
    setStepIndex(-1);
    setIsPlaying(false);
    setHoveredNodeId(null);
  };

  const handleSelectCustomSub = (nextSubId: CustomSubLessonId) => {
    const sub = getCustomSubLesson(nextSubId);
    setCustomSubId(nextSubId);
    setValues(buildDefaultValuesFromVars(sub.variables));
    setConditions(sub.defaultConditions.map((c) => ({ ...c })));
    setLogicCombinator(sub.recommendedLogicOp);
    setCustomSlots(INITIAL_CUSTOM_SLOTS);
    setCustomHasRun(false);
    setCustomValidation(null);
    setStepIndex(-1);
    setIsPlaying(false);
    setHoveredNodeId(null);
  };

  const handleChangeValue = (name: string, val: VariableValue) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleApplyPreset = (presetValues: VariableValuesMap) => {
    setValues({ ...presetValues });
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleChangeCondition = (id: string, patch: Partial<ConditionOverride>) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
    if (isCustomMode && patch.op && customSubMeta.midKind === 'compare') {
      setCustomSlots((prev) => ({ ...prev, slot_mid: patch.op! }));
    }
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleChangeCombinator = (comb: LogicCombinator) => {
    setLogicCombinator(comb);
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleResetScenario = () => {
    if (scenarioId === 'logical_ops') {
      const sub = getLogicalSubLesson(logicalSubId);
      setValues(buildDefaultValuesFromVars(sub.variables));
      setConditions(sub.defaultConditions.map((c) => ({ ...c })));
      setLogicCombinator('and');
    } else if (scenarioId === 'custom_builder') {
      setValues(buildDefaultValuesFromVars(customSubMeta.variables));
      setConditions(customSubMeta.defaultConditions.map((c) => ({ ...c })));
      setLogicCombinator(customSubMeta.recommendedLogicOp);
    } else {
      setValues(buildDefaultValues(scenarioId));
      setConditions(scenario.defaultConditions.map((c) => ({ ...c })));
      setLogicCombinator('and');
    }
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const runCustomValidation = (autoPlay: boolean, startFromZero: boolean) => {
    const result = validateCustomSlots(customSlots, customSubMeta);
    setCustomValidation(result);
    if (!result.isComplete || !result.isSyntaxValid) {
      setCustomHasRun(false);
      setIsPlaying(false);
      return false;
    }
    setConditions((prev) =>
      prev.map((c, idx) => (idx === 0 ? { ...c, op: result.resolvedOp } : c))
    );
    setLogicCombinator(result.resolvedLogicOp);
    setCustomHasRun(true);
    if (startFromZero) {
      setStepIndex(0);
    }
    setIsPlaying(autoPlay);
    return true;
  };

  const VALID_CUSTOM_OPS: ComparisonOp[] = ['>=', '>', '<', '<=', '==', '!='];

  const handleUpdateCustomSlot = (slotId: CustomSlotId, value: string | null) => {
    setCustomSlots((prev) => ({ ...prev, [slotId]: value }));
    setCustomHasRun(false);
    setCustomValidation(null);
    setIsPlaying(false);
    if (slotId === 'slot_mid' && value) {
      if (
        customSubMeta.midKind === 'compare' &&
        VALID_CUSTOM_OPS.includes(value as ComparisonOp)
      ) {
        setConditions((prev) =>
          prev.map((c, idx) =>
            idx === 0 ? { ...c, op: value as ComparisonOp } : c
          )
        );
      } else if (
        customSubMeta.midKind === 'binary_logic' &&
        (value === 'and' || value === 'or')
      ) {
        setLogicCombinator(value);
      }
    }
  };

  const handleClearCustomSlots = () => {
    setCustomSlots(INITIAL_CUSTOM_SLOTS);
    setCustomHasRun(false);
    setCustomValidation(null);
    setIsPlaying(false);
  };

  const handleFillCustomExample = () => {
    setCustomSlots({ ...customSubMeta.recommendedSlots });
    setConditions((prev) =>
      prev.map((c, idx) =>
        idx === 0 ? { ...c, op: customSubMeta.recommendedOp } : c
      )
    );
    setLogicCombinator(customSubMeta.recommendedLogicOp);
    setCustomValidation(null);
    setCustomHasRun(false);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isCustomMode && !customHasRun) {
      runCustomValidation(true, true);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stepIndex < 0 || clampedStepIndex >= simulation.trace.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    if (isCustomMode && !customHasRun) {
      runCustomValidation(false, true);
      return;
    }
    setIsPlaying(false);
    if (stepIndex < 0) {
      setStepIndex(0);
      return;
    }
    if (clampedStepIndex >= simulation.trace.length - 1) {
      return;
    }
    setStepIndex((prev) => Math.min(simulation.trace.length - 1, prev + 1));
  };

  const handleRestartSteps = () => {
    if (isCustomMode && !customHasRun) {
      runCustomValidation(false, true);
      return;
    }
    setIsPlaying(false);
    setStepIndex(-1);
  };

  const handleJumpToLine = (lineIdx: number) => {
    const found = simulation.trace.find((s) => s.lineIndex === lineIdx);
    if (found) {
      setIsPlaying(false);
      setStepIndex(found.stepIndex);
    }
  };

  const handleSelectFlowNode = (nodeId: string) => {
    const found = simulation.trace.find((s) => s.nodeId === nodeId);
    if (found) {
      setIsPlaying(false);
      setStepIndex(found.stepIndex);
    }
  };

  const customBannerNotice: CustomBannerNotice | null = useMemo(() => {
    if (!isCustomMode) return null;
    if (customValidation?.errorMessage) {
      return {
        badge: 'Kiểm tra cú pháp Python',
        title: 'Chưa thể chạy mô phỏng',
        message: customValidation.errorMessage,
        tone: 'error',
      };
    }
    if (!customHasRun) {
      const filled = (Object.values(customSlots) as (string | null)[]).filter(Boolean)
        .length;
      const modeTitle =
        customSubMeta.midKind === 'binary_logic'
          ? 'Thực hành kéo thả if - else có and / or'
          : customSubMeta.midKind === 'unary_not'
            ? 'Thực hành kéo thả if - else có not'
            : 'Thực hành kéo thả câu lệnh if - else';
      if (filled < 3) {
        return {
          badge: modeTitle,
          title: 'Hoàn thiện mã nguồn',
          message: `Kéo các mảnh ghép từ Kho mảnh ghép thả vào 3 ô trống trong cột Mã nguồn Python (${filled}/3 ô), sau đó bấm "Bấm chạy quan sát".`,
          tone: 'info',
        };
      }
      return {
        badge: 'Đã điền đủ 3/3 mảnh ghép',
        title: 'Sẵn sàng chạy',
        message:
          'Bấm nút "Bấm chạy quan sát" (hoặc "Tự động chạy" / "Chạy từng bước") để xem sơ đồ khối và bảng biến hoạt động!',
        tone: 'info',
      };
    }
    if (customValidation?.logicNote && clampedStepIndex === simulation.trace.length - 1) {
      return {
        badge: 'Quan sát kết quả biểu thức điều kiện',
        title: 'Gợi ý đối chiếu đề bài',
        message: customValidation.logicNote,
        tone: 'warning',
      };
    }
    return null;
  }, [
    isCustomMode,
    customValidation,
    customHasRun,
    customSlots,
    customSubMeta.midKind,
    clampedStepIndex,
    simulation.trace.length,
  ]);

  const showCustomLockedPanels = isCustomMode && !customHasRun;

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden overflow-x-hidden flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopNav
        scenarioId={scenarioId}
        onSelectScenario={handleSelectScenario}
        showComparator={showComparator}
        onToggleComparator={() => setShowComparator((prev) => !prev)}
      />

      <main className="flex-1 min-h-0 max-w-[1600px] w-full mx-auto px-2.5 sm:px-4 lg:px-5 py-2 sm:py-2.5 flex flex-col gap-2 sm:gap-2.5">
        {showComparator ? (
          <PitfallComparator onClose={() => setShowComparator(false)} />
        ) : (
          <>
            {/* Tier 1: Step Explanation Banner */}
            <StepExplanationBanner
              currentStep={currentStep}
              customBannerNotice={customBannerNotice}
            />

            {/* Tier 2: Problem Statement + Variable Inputs + Playback Toolbar */}
            <VariableControls
              key={`${scenario.id}-${logicalSubId}-${customSubId}`}
              scenario={scenario}
              logicalSubId={logicalSubId}
              onSelectLogicalSub={handleSelectLogicalSub}
              customSubId={customSubId}
              onSelectCustomSub={handleSelectCustomSub}
              values={values}
              conditions={conditions}
              logicCombinator={logicCombinator}
              onChangeValue={handleChangeValue}
              onApplyPreset={handleApplyPreset}
              onChangeCondition={handleChangeCondition}
              onChangeCombinator={handleChangeCombinator}
              onResetScenario={handleResetScenario}
              stepIndex={showCustomLockedPanels ? -1 : clampedStepIndex}
              totalSteps={simulation.trace.length}
              isPlaying={isPlaying}
              playbackSpeed={playbackSpeed}
              onTogglePlay={handleTogglePlay}
              onNextStep={handleNextStep}
              onRestartSteps={handleRestartSteps}
              onChangeSpeed={setPlaybackSpeed}
            />

            {/* Tier 3: 3 Side-by-Side Columns (extra horizontal room for Flowchart) */}
            <section
              aria-label="Không gian mô phỏng trực quan"
              className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)_minmax(0,1fr)] gap-3 flex-1 min-h-0"
            >
              <div className="min-w-0 min-h-0 flex flex-col">
                {isCustomMode ? (
                  <DragDropCodePanel
                    scenarioBadge={`${scenario.stageNumber}. ${scenario.shortTitle}`}
                    customSubMeta={customSubMeta}
                    lines={simulation.lines}
                    conditions={conditions}
                    slots={customSlots}
                    customHasRun={customHasRun}
                    validationError={customValidation}
                    currentStep={currentStep}
                    hoveredNodeId={hoveredNodeId}
                    onHoverNode={setHoveredNodeId}
                    onUpdateSlot={handleUpdateCustomSlot}
                    onClearAllSlots={handleClearCustomSlots}
                    onFillExample={handleFillCustomExample}
                    onRunCustom={() => runCustomValidation(true, true)}
                  />
                ) : (
                  <CodeTracePanel
                    scenarioBadge={`${scenario.stageNumber}. ${scenario.shortTitle}`}
                    lines={simulation.lines}
                    currentStep={currentStep}
                    allSteps={simulation.trace}
                    hoveredNodeId={hoveredNodeId}
                    onHoverNode={setHoveredNodeId}
                    onJumpToLine={handleJumpToLine}
                  />
                )}
              </div>

              <div className="min-w-0 min-h-0 flex flex-col">
                {showCustomLockedPanels ? (
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs">
                    <div className="px-3.5 py-2.5 border-b border-slate-200 bg-sky-50/80 flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <Compass className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                        <h3 className="text-xs sm:text-sm font-bold text-sky-950 truncate">
                          Sơ đồ khối luồng thực thi
                        </h3>
                      </div>
                      <span className="text-[11px] font-semibold text-sky-700">
                        Đang chờ chạy
                      </span>
                    </div>
                    <div className="flex-1 p-6 bg-[#F8FAFC]/70 flex flex-col items-center justify-center text-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
                        <Play className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="max-w-xs space-y-1">
                        <p className="text-sm font-bold text-slate-800">
                          Hoàn thiện câu lệnh để mở sơ đồ khối
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Hãy kéo thả 3 mảnh ghép vào các ô trống bên cột Mã nguồn Python rồi bấm{' '}
                          <strong className="text-emerald-700">Bấm chạy quan sát</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <FlowchartCanvas
                    nodes={simulation.flowNodes}
                    edges={simulation.flowEdges}
                    svgWidth={simulation.svgWidth}
                    svgHeight={simulation.svgHeight}
                    currentStep={currentStep}
                    hoveredNodeId={hoveredNodeId}
                    onHoverNode={setHoveredNodeId}
                    onSelectNode={handleSelectFlowNode}
                  />
                )}
              </div>

              <div className="min-w-0 min-h-0 flex flex-col">
                {showCustomLockedPanels ? (
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col flex-1 sm:h-full min-h-0 shadow-xs">
                    <div className="px-3.5 py-2.5 border-b border-slate-200 bg-amber-50/75 flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <Table2 className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                        <h3 className="text-xs sm:text-sm font-bold text-amber-950 truncate">
                          Bảng theo dõi biến (Trace Table)
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold">
                        Chờ chạy
                      </span>
                    </div>
                    <div className="flex-1 p-6 bg-[#F8FAFC]/70 flex flex-col items-center justify-center text-center gap-2">
                      <p className="text-sm font-bold text-slate-800">
                        Ô nhớ và lịch sử biến thiên
                      </p>
                      <p className="text-xs text-slate-600 max-w-[240px] leading-relaxed">
                        Sau khi kéo thả xong và bấm Chạy, giá trị biến{' '}
                        <code className="font-mono font-semibold text-slate-800">
                          {customSubMeta.variableName}
                        </code>
                        {customSubMeta.secondVariableName && (
                          <>
                            {', '}
                            <code className="font-mono font-semibold text-slate-800">
                              {customSubMeta.secondVariableName}
                            </code>
                          </>
                        )}{' '}
                        và{' '}
                        <code className="font-mono font-semibold text-slate-800">
                          {customSubMeta.resultVarName}
                        </code>{' '}
                        sẽ được theo dõi từng bước tại đây.
                      </p>
                    </div>
                  </div>
                ) : (
                  <TraceTablePanel
                    trace={simulation.trace}
                    currentStepIndex={clampedStepIndex}
                    finalBranchLabel={simulation.finalBranchLabel}
                    evaluatedConditionsCount={simulation.evaluatedConditionsCount}
                    skippedBranchesCount={simulation.skippedBranchesCount}
                    onSelectStep={(idx) => {
                      setIsPlaying(false);
                      setStepIndex(idx);
                    }}
                  />
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
