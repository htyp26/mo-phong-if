export type VariableType = 'int' | 'float' | 'bool';

export type ComparisonOp = '>' | '>=' | '<' | '<=' | '==' | '!=';

export type LogicCombinator = 'and' | 'or';

export type LogicalSubLessonId = 'logic_and' | 'logic_or' | 'logic_not';

export type CustomSubLessonId = 'custom_score' | 'custom_and_or' | 'custom_not';

export type VariableValue = number | boolean;

export type VariableValuesMap = Record<string, VariableValue>;

export interface VariableDefinition {
  name: string;
  label: string;
  type: VariableType;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  defaultValue: VariableValue;
  description: string;
}

export interface ConditionOverride {
  id: string;
  label: string;
  variable: string;
  op: ComparisonOp;
  threshold: number;
  minThreshold: number;
  maxThreshold: number;
  stepThreshold: number;
  unit?: string;
}

export interface ScenarioPreset {
  id: string;
  label: string;
  note: string;
  values: VariableValuesMap;
}

export type ScenarioId =
  | 'single_if'
  | 'if_else'
  | 'if_elif_else'
  | 'nested_if'
  | 'logical_ops'
  | 'custom_builder';

export interface ScenarioDefinition {
  id: ScenarioId;
  stageNumber: string;
  shortTitle: string;
  title: string;
  problemStatement: string;
  conceptFocus: string;
  summary: string;
  variables: VariableDefinition[];
  defaultConditions: ConditionOverride[];
  presets: ScenarioPreset[];
  supportsLogicToggle?: boolean;
  isExtension?: boolean;
}

export type TokenKind =
  | 'keyword'
  | 'var'
  | 'operator'
  | 'number'
  | 'string'
  | 'bool'
  | 'func'
  | 'punct'
  | 'comment';

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

export interface CodeLine {
  lineNumber: number;
  indent: number;
  tokens: CodeToken[];
  rawText: string;
  nodeId?: string;
  branchId?: string;
  isConditionLine?: boolean;
  isElseLine?: boolean;
}

export type FlowNodeKind = 'start' | 'assign' | 'decision' | 'action' | 'end';

export interface FlowNode {
  id: string;
  kind: FlowNodeKind;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  lineIndex?: number;
  branchId?: string;
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  edgeType: 'true' | 'false' | 'next';
  /** SVG path `d` string in the diagram coordinate space */
  pathD: string;
  labelPos?: { x: number; y: number };
}

export interface SubExpressionResult {
  id: string;
  expression: string;
  substituted: string;
  result: boolean;
}

export interface MemoryVarSnapshot {
  name: string;
  pyType: string;
  displayValue: string;
  rawValue: string | number | boolean;
}

export type BranchVisualState = 'idle' | 'evaluating' | 'taken' | 'false' | 'skipped';

export interface TraceStep {
  stepIndex: number;
  kind: 'start' | 'assign' | 'eval_cond' | 'enter_else' | 'exec_stmt' | 'finish';
  lineIndex: number;
  nodeId: string;
  edgeIdFromPrev?: string;
  title: string;
  explanation: string;
  expression?: string;
  substituted?: string;
  condResult?: boolean;
  subEvaluations?: SubExpressionResult[];
  variablesSnapshot: MemoryVarSnapshot[];
  changedVar?: string;
  consoleSnapshot: string[];
  lineEvaluationBadges: Record<number, { text: string; result: boolean }>;
  nodeStates: Record<string, BranchVisualState>;
  edgeStates: Record<string, 'idle' | 'taken' | 'untaken'>;
  skippedLines: number[];
  executedLines: number[];
}

export interface CompiledProgramSimulation {
  scenario: ScenarioDefinition;
  lines: CodeLine[];
  flowNodes: FlowNode[];
  flowEdges: FlowEdge[];
  svgWidth: number;
  svgHeight: number;
  trace: TraceStep[];
  finalConsole: string[];
  finalBranchLabel: string;
  evaluatedConditionsCount: number;
  skippedBranchesCount: number;
}

export interface SavedTraceRecord {
  id: string;
  scenarioId: ScenarioId;
  scenarioTitle: string;
  inputsSummary: string;
  branchTaken: string;
  outputSummary: string;
  timestamp: string;
}
