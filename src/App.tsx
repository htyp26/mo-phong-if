/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { TopNav } from './components/TopNav';
import { CodeTracePanel } from './components/CodeTracePanel';
import { FlowchartCanvas } from './components/FlowchartCanvas';
import { VariableControls } from './components/VariableControls';
import { StepExplanationBanner, TraceTablePanel } from './components/InspectorAndConsole';
import { PitfallComparator } from './components/PitfallComparator';
import { compileScenarioSimulation, getScenarioById } from './engine/pythonBranching';
import {
  ConditionOverride,
  LogicCombinator,
  ScenarioId,
  VariableValue,
  VariableValuesMap,
} from './types/simulation';

function buildDefaultValues(scenarioId: ScenarioId): VariableValuesMap {
  const sc = getScenarioById(scenarioId);
  const map: VariableValuesMap = {};
  for (const v of sc.variables) {
    map[v.name] = v.defaultValue;
  }
  return map;
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('if_elif_else');
  const scenario = useMemo(() => getScenarioById(scenarioId), [scenarioId]);

  const [values, setValues] = useState<VariableValuesMap>(() =>
    buildDefaultValues('if_elif_else')
  );
  const [conditions, setConditions] = useState<ConditionOverride[]>(() =>
    getScenarioById('if_elif_else').defaultConditions.map((c) => ({ ...c }))
  );
  const [logicCombinator, setLogicCombinator] = useState<LogicCombinator>('and');

  const [stepIndex, setStepIndex] = useState<number>(999);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [showComparator, setShowComparator] = useState<boolean>(false);

  const simulation = useMemo(
    () => compileScenarioSimulation(scenario, values, conditions, logicCombinator),
    [scenario, values, conditions, logicCombinator]
  );

  const clampedStepIndex = Math.max(0, Math.min(stepIndex, simulation.trace.length - 1));
  const currentStep = simulation.trace[clampedStepIndex] ?? simulation.trace[0];

  useEffect(() => {
    setStepIndex(simulation.trace.length - 1);
    setIsPlaying(false);
    setHoveredNodeId(null);
  }, [scenarioId, simulation.trace.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIndex >= simulation.trace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(900 / playbackSpeed);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, simulation.trace.length - 1));
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedStepIndex, simulation.trace.length, playbackSpeed]);

  const handleSelectScenario = (nextId: ScenarioId) => {
    const nextScenario = getScenarioById(nextId);
    setScenarioId(nextId);
    setValues(buildDefaultValues(nextId));
    setConditions(nextScenario.defaultConditions.map((c) => ({ ...c })));
    setLogicCombinator(nextId === 'logical_ops' ? 'or' : 'and');
    setIsPlaying(false);
  };

  const handleChangeValue = (name: string, val: VariableValue) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    setIsPlaying(false);
    setStepIndex(999);
  };

  const handleApplyPreset = (presetValues: VariableValuesMap) => {
    setValues({ ...presetValues });
    setIsPlaying(false);
    setStepIndex(999);
  };

  const handleChangeCondition = (id: string, patch: Partial<ConditionOverride>) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
    setIsPlaying(false);
    setStepIndex(999);
  };

  const handleChangeCombinator = (comb: LogicCombinator) => {
    setLogicCombinator(comb);
    setIsPlaying(false);
    setStepIndex(999);
  };

  const handleResetScenario = () => {
    setValues(buildDefaultValues(scenarioId));
    setConditions(scenario.defaultConditions.map((c) => ({ ...c })));
    setLogicCombinator(scenarioId === 'logical_ops' ? 'or' : 'and');
    setIsPlaying(false);
    setStepIndex(999);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (clampedStepIndex >= simulation.trace.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    if (clampedStepIndex >= simulation.trace.length - 1) {
      return;
    }
    setStepIndex((prev) => Math.min(simulation.trace.length - 1, prev + 1));
  };

  const handleRestartSteps = () => {
    setIsPlaying(false);
    setStepIndex(0);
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

  return (
    <div className="min-h-screen sm:h-screen sm:overflow-hidden flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopNav
        scenarioId={scenarioId}
        onSelectScenario={handleSelectScenario}
        showComparator={showComparator}
        onToggleComparator={() => setShowComparator((prev) => !prev)}
      />

      <main className="flex-1 min-h-0 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-2.5 flex flex-col gap-2.5">
        {showComparator ? (
          <PitfallComparator onClose={() => setShowComparator(false)} />
        ) : (
          <>
            {/* Tier 1: Step Explanation Banner */}
            <StepExplanationBanner currentStep={currentStep} />

            {/* Tier 2: Variable Inputs + Playback Toolbar */}
            <VariableControls
              key={scenario.id}
              scenario={scenario}
              values={values}
              conditions={conditions}
              logicCombinator={logicCombinator}
              onChangeValue={handleChangeValue}
              onApplyPreset={handleApplyPreset}
              onChangeCondition={handleChangeCondition}
              onChangeCombinator={handleChangeCombinator}
              onResetScenario={handleResetScenario}
              stepIndex={clampedStepIndex}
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
                <CodeTracePanel
                  scenarioBadge={`${scenario.stageNumber}. ${scenario.shortTitle}`}
                  lines={simulation.lines}
                  currentStep={currentStep}
                  allSteps={simulation.trace}
                  hoveredNodeId={hoveredNodeId}
                  onHoverNode={setHoveredNodeId}
                  onJumpToLine={handleJumpToLine}
                />
              </div>

              <div className="min-w-0 min-h-0 flex flex-col">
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
              </div>

              <div className="min-w-0 min-h-0 flex flex-col">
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
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
