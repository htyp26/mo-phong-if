import {
  BranchVisualState,
  CodeLine,
  CodeToken,
  ComparisonOp,
  CompiledProgramSimulation,
  ConditionOverride,
  FlowEdge,
  FlowNode,
  LogicCombinator,
  MemoryVarSnapshot,
  ScenarioDefinition,
  ScenarioId,
  SubExpressionResult,
  TraceStep,
  VariableValue,
  VariableValuesMap,
} from '../types/simulation';

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'single_if',
    stageNumber: '01',
    shortTitle: 'if đơn',
    title: 'Câu lệnh if đơn — Cảnh báo nhiệt độ',
    problemStatement:
      'Cho biến nhiệt độ phòng (nhiet_do). Nếu nhiet_do >= 35°C thì cập nhật trạng thái và in cảnh báo "Bật làm mát!", sau đó luôn in trạng thái phòng.',
    conceptFocus: 'Rẽ nhánh một chiều: Chỉ thực thi khối lệnh thụt lề khi điều kiện đúng',
    summary:
      'Nếu điều kiện sau từ khóa if có giá trị True, Python thực hiện khối lệnh bên trong. Nếu False, Python bỏ qua khối đó và chạy tiếp câu lệnh bên ngoài.',
    variables: [
      {
        name: 'nhiet_do',
        label: 'Nhiệt độ phòng (nhiet_do)',
        type: 'int',
        min: 10,
        max: 45,
        step: 1,
        unit: '°C',
        defaultValue: 37,
        description: 'Giá trị nhiệt độ đo được tính theo độ C.',
      },
    ],
    defaultConditions: [
      {
        id: 'c1',
        label: 'Ngưỡng cảnh báo nóng',
        variable: 'nhiet_do',
        op: '>=',
        threshold: 35,
        minThreshold: 20,
        maxThreshold: 42,
        stepThreshold: 1,
        unit: '°C',
      },
    ],
    presets: [
      {
        id: 'cool',
        label: 'Mát mẻ (26°C)',
        note: 'Điều kiện Sai → bỏ qua khối if',
        values: { nhiet_do: 26 },
      },
      {
        id: 'boundary',
        label: 'Đúng ngưỡng (35°C)',
        note: 'Kiểm tra dấu >= tại biên 35',
        values: { nhiet_do: 35 },
      },
      {
        id: 'hot',
        label: 'Nắng nóng (39°C)',
        note: 'Điều kiện Đúng → chạy cảnh báo',
        values: { nhiet_do: 39 },
      },
    ],
  },
  {
    id: 'if_else',
    stageNumber: '02',
    shortTitle: 'if - else',
    title: 'Rẽ nhánh hai chiều if - else — Giá vé vào cổng',
    problemStatement:
      'Cho tuổi khách tham quan (tuoi). Nếu tuoi < 18 thì áp dụng giá vé ưu đãi 50.000đ, ngược lại áp dụng vé tiêu chuẩn 120.000đ và in giá vé.',
    conceptFocus: 'Chọn 1 trong 2 nhánh loại trừ nhau: hoặc vào if, hoặc vào else',
    summary:
      'Cấu trúc if - else đảm bảo chương trình luôn đi theo đúng một trong hai con đường, không bao giờ chạy cả hai và cũng không bỏ qua cả hai.',
    variables: [
      {
        name: 'tuoi',
        label: 'Tuổi khách tham quan (tuoi)',
        type: 'int',
        min: 1,
        max: 75,
        step: 1,
        unit: 'tuổi',
        defaultValue: 15,
        description: 'Tuổi của người mua vé vào khu vui chơi.',
      },
    ],
    defaultConditions: [
      {
        id: 'c1',
        label: 'Điều kiện vé trẻ em',
        variable: 'tuoi',
        op: '<',
        threshold: 18,
        minThreshold: 6,
        maxThreshold: 25,
        stepThreshold: 1,
        unit: 'tuổi',
      },
    ],
    presets: [
      {
        id: 'child',
        label: 'Thiếu niên (12 tuổi)',
        note: 'Nhánh if Đúng → Giá vé ưu đãi',
        values: { tuoi: 12 },
      },
      {
        id: 'border_18',
        label: 'Đúng 18 tuổi',
        note: '18 < 18 là Sai → sang nhánh else',
        values: { tuoi: 18 },
      },
      {
        id: 'adult',
        label: 'Người lớn (30 tuổi)',
        note: 'Nhánh else được thực thi',
        values: { tuoi: 30 },
      },
    ],
  },
  {
    id: 'if_elif_else',
    stageNumber: '03',
    shortTitle: 'if - elif - else',
    title: 'Chuỗi rẽ nhánh nhiều bậc — Xếp loại học lực',
    problemStatement:
      'Cho điểm trung bình (diem). Xếp loại học lực từ cao xuống thấp: từ 8.5 trở lên đạt "Giỏi", từ 6.5 đạt "Khá", từ 5.0 đạt "Trung bình", dưới mức đó là "Chưa đạt".',
    conceptFocus: 'Kiểm tra tuần tự từ trên xuống và dừng ngay tại nhánh Đúng đầu tiên',
    summary:
      'Python đánh giá từng điều kiện từ trên xuống dưới. Ngay khi gặp điều kiện đầu tiên cho kết quả True, nhánh đó chạy và toàn bộ các elif/else còn lại bị bỏ qua.',
    variables: [
      {
        name: 'diem',
        label: 'Điểm trung bình (diem)',
        type: 'float',
        min: 0,
        max: 10,
        step: 0.5,
        unit: 'điểm',
        defaultValue: 7.5,
        description: 'Điểm tổng kết môn học từ 0.0 đến 10.0.',
      },
    ],
    defaultConditions: [
      {
        id: 'c_gioi',
        label: 'Ngưỡng Giỏi',
        variable: 'diem',
        op: '>=',
        threshold: 8.5,
        minThreshold: 7.5,
        maxThreshold: 9.5,
        stepThreshold: 0.5,
        unit: 'đ',
      },
      {
        id: 'c_kha',
        label: 'Ngưỡng Khá',
        variable: 'diem',
        op: '>=',
        threshold: 6.5,
        minThreshold: 5.5,
        maxThreshold: 8.0,
        stepThreshold: 0.5,
        unit: 'đ',
      },
      {
        id: 'c_tb',
        label: 'Ngưỡng Trung bình',
        variable: 'diem',
        op: '>=',
        threshold: 5.0,
        minThreshold: 3.5,
        maxThreshold: 6.0,
        stepThreshold: 0.5,
        unit: 'đ',
      },
    ],
    presets: [
      {
        id: 'gioi',
        label: '9.0 điểm (Giỏi)',
        note: 'Dừng ngay tại if đầu, bỏ qua elif sau',
        values: { diem: 9.0 },
      },
      {
        id: 'kha',
        label: '7.5 điểm (Khá)',
        note: 'if Sai → kiểm tra elif 1 Đúng',
        values: { diem: 7.5 },
      },
      {
        id: 'tb',
        label: '5.0 điểm (Trung bình)',
        note: 'Kiểm tra 2 điều kiện Sai mới tới Đúng',
        values: { diem: 5.0 },
      },
      {
        id: 'yeu',
        label: '4.0 điểm (Chưa đạt)',
        note: 'Tất cả điều kiện Sai → vào else',
        values: { diem: 4.0 },
      },
    ],
  },
  {
    id: 'nested_if',
    stageNumber: '04',
    shortTitle: 'if lồng nhau',
    title: 'Rẽ nhánh lồng nhau (Nested if) — Miễn phí giao hàng',
    problemStatement:
      'Cho đơn hàng (don_hang) và thẻ thành viên (la_thanh_vien). Nếu đơn từ 300k trở lên: có thẻ thành viên được miễn phí ship (0đ), không có thẻ phí 15k; đơn dưới 300k phí 30k.',
    conceptFocus: 'Thụt lề nhiều cấp: Điều kiện bên trong chỉ được xét khi nhánh ngoài Đúng',
    summary:
      'Một câu lệnh if có thể nằm bên trong khối if hoặc else khác. Độ sâu thụt lề (4 hoặc 8 dấu cách) quyết định khối lệnh thuộc về nhánh nào.',
    variables: [
      {
        name: 'don_hang',
        label: 'Giá trị đơn hàng (don_hang)',
        type: 'int',
        min: 50,
        max: 600,
        step: 50,
        unit: 'k',
        defaultValue: 350,
        description: 'Tổng tiền đơn hàng (nghìn đồng).',
      },
      {
        name: 'la_thanh_vien',
        label: 'Thẻ thành viên VIP (la_thanh_vien)',
        type: 'bool',
        defaultValue: true,
        description: 'Khách hàng có đăng ký gói thành viên hay không.',
      },
    ],
    defaultConditions: [
      {
        id: 'c_order',
        label: 'Đơn tối thiểu xét ưu đãi',
        variable: 'don_hang',
        op: '>=',
        threshold: 300,
        minThreshold: 100,
        maxThreshold: 500,
        stepThreshold: 50,
        unit: 'k',
      },
    ],
    presets: [
      {
        id: 'vip_high',
        label: 'Đơn 400k + Thành viên',
        note: 'Qua cả 2 cửa if → Miễn phí ship 0đ',
        values: { don_hang: 400, la_thanh_vien: true },
      },
      {
        id: 'normal_high',
        label: 'Đơn 400k + Không thẻ',
        note: 'if ngoài Đúng, if trong Sai → Giảm 50%',
        values: { don_hang: 400, la_thanh_vien: false },
      },
      {
        id: 'low_order',
        label: 'Đơn 150k + Thành viên',
        note: 'if ngoài Sai → bỏ qua toàn bộ khối trong',
        values: { don_hang: 150, la_thanh_vien: true },
      },
    ],
  },
  {
    id: 'logical_ops',
    stageNumber: '05',
    shortTitle: 'and / or / not',
    title: 'Điều kiện kết hợp (and / or) — Kiểm tra vào rạp phim',
    problemStatement:
      'Kiểm tra quyền vào rạp phim: Khách bắt buộc phải đã mua vé (co_ve = True) VÀ thỏa điều kiện (tuổi >= 18 hoặc đi cùng người lớn).',
    conceptFocus: 'Phân tích từng vế biểu thức logic trước khi gộp thành True / False cuối cùng',
    summary:
      'Kết hợp nhiều phép so sánh bằng and (đúng khi cả hai cùng đúng) hoặc or (đúng khi ít nhất một vế đúng). Bạn có thể đổi toán tử giữa and và or để xem sự khác biệt.',
    supportsLogicToggle: true,
    variables: [
      {
        name: 'tuoi',
        label: 'Độ tuổi (tuoi)',
        type: 'int',
        min: 10,
        max: 25,
        step: 1,
        unit: 'tuổi',
        defaultValue: 16,
        description: 'Tuổi của khán giả xem phim 18+.',
      },
      {
        name: 'di_cung_nguoi_lon',
        label: 'Có người lớn đi cùng (di_cung_nguoi_lon)',
        type: 'bool',
        defaultValue: true,
        description: 'Phụ huynh hoặc người giám hộ đi kèm.',
      },
      {
        name: 'co_ve',
        label: 'Đã mua vé (co_ve)',
        type: 'bool',
        defaultValue: true,
        description: 'Trạng thái sở hữu vé hợp lệ.',
      },
    ],
    defaultConditions: [
      {
        id: 'c_age',
        label: 'Độ tuổi quy định',
        variable: 'tuoi',
        op: '>=',
        threshold: 18,
        minThreshold: 13,
        maxThreshold: 21,
        stepThreshold: 1,
        unit: 'tuổi',
      },
    ],
    presets: [
      {
        id: 'teen_with_parent',
        label: '16 tuổi + Người lớn + Có vé',
        note: 'Vế (tuoi >= 18 or di_cung) Đúng nhờ or',
        values: { tuoi: 16, di_cung_nguoi_lon: true, co_ve: true },
      },
      {
        id: 'adult_no_ticket',
        label: '20 tuổi + Không có vé',
        note: 'Đủ tuổi nhưng and co_ve bị Sai',
        values: { tuoi: 20, di_cung_nguoi_lon: false, co_ve: false },
      },
      {
        id: 'teen_alone',
        label: '15 tuổi + Đi một mình + Có vé',
        note: 'Cả 2 vế trong ngoặc đều Sai',
        values: { tuoi: 15, di_cung_nguoi_lon: false, co_ve: true },
      },
    ],
  },
  {
    id: 'custom_builder',
    stageNumber: '06',
    shortTitle: 'Tự tùy chỉnh',
    title: 'Phòng thí nghiệm tự do — Hai biến số x và y',
    problemStatement:
      'Cho hai số nguyên x, y. Kiểm tra điều kiện kết hợp (and/or) ở nhánh if, sau đó xét tiếp nhánh elif và nhánh else mặc định để xem đường đi thuật toán.',
    conceptFocus: 'Tự đặt giá trị x, y và thay đổi cả phép so sánh lẫn toán tử logic',
    summary:
      'Thử nghiệm tự do với hai biến x, y: tùy chỉnh đồng thời giá trị đầu vào, toán tử so sánh (>, >=, <, <=, ==, !=) và ngưỡng kiểm tra để quan sát mọi trường hợp rẽ nhánh.',
    supportsLogicToggle: true,
    variables: [
      {
        name: 'x',
        label: 'Biến số x',
        type: 'int',
        min: -20,
        max: 50,
        step: 1,
        unit: '',
        defaultValue: 15,
        description: 'Giá trị nguyên bất kỳ cho biến x.',
      },
      {
        name: 'y',
        label: 'Biến số y',
        type: 'int',
        min: -20,
        max: 50,
        step: 1,
        unit: '',
        defaultValue: 10,
        description: 'Giá trị nguyên bất kỳ cho biến y.',
      },
    ],
    defaultConditions: [
      {
        id: 'c_x',
        label: 'Điều kiện cho x (trong if)',
        variable: 'x',
        op: '>',
        threshold: 10,
        minThreshold: -15,
        maxThreshold: 40,
        stepThreshold: 1,
      },
      {
        id: 'c_y',
        label: 'Điều kiện cho y (trong if)',
        variable: 'y',
        op: '>=',
        threshold: 10,
        minThreshold: -15,
        maxThreshold: 40,
        stepThreshold: 1,
      },
      {
        id: 'c_elif',
        label: 'Điều kiện elif (x)',
        variable: 'x',
        op: '==',
        threshold: 0,
        minThreshold: -15,
        maxThreshold: 40,
        stepThreshold: 1,
      },
    ],
    presets: [
      {
        id: 'both_ok',
        label: 'x = 15, y = 10',
        note: 'Thử nghiệm cả hai điều kiện thỏa mãn',
        values: { x: 15, y: 10 },
      },
      {
        id: 'x_zero',
        label: 'x = 0, y = 25',
        note: 'Kiểm tra nhánh elif x == 0',
        values: { x: 0, y: 25 },
      },
      {
        id: 'neg',
        label: 'x = -5, y = 4',
        note: 'Cả if và elif đều Sai → xuống else',
        values: { x: -5, y: 4 },
      },
    ],
  },
];

export function getScenarioById(id: ScenarioId): ScenarioDefinition {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export function compareNumbers(a: number, op: ComparisonOp, b: number): boolean {
  switch (op) {
    case '>':
      return a > b;
    case '>=':
      return a >= b;
    case '<':
      return a < b;
    case '<=':
      return a <= b;
    case '==':
      return a === b;
    case '!=':
      return a !== b;
  }
}

export function formatPyValue(val: VariableValue): string {
  if (typeof val === 'boolean') {
    return val ? 'True' : 'False';
  }
  return String(val);
}

export function getPyType(val: VariableValue | string): string {
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'string') return 'str';
  return Number.isInteger(val) ? 'int' : 'float';
}

function makeLine(
  lineNumber: number,
  indent: number,
  tokens: CodeToken[],
  options?: {
    nodeId?: string;
    branchId?: string;
    isConditionLine?: boolean;
    isElseLine?: boolean;
  }
): CodeLine {
  const indentSpaces = '    '.repeat(indent);
  const rawText = indentSpaces + tokens.map((t) => t.text).join('');
  return {
    lineNumber,
    indent,
    tokens,
    rawText,
    ...options,
  };
}

function cloneSnapshots(mem: Record<string, string | number | boolean>): MemoryVarSnapshot[] {
  return Object.entries(mem).map(([name, val]) => ({
    name,
    pyType: getPyType(val),
    displayValue: typeof val === 'string' ? `"${val}"` : formatPyValue(val),
    rawValue: val,
  }));
}

export function compileScenarioSimulation(
  scenario: ScenarioDefinition,
  rawValues: VariableValuesMap,
  conditionOverrides: ConditionOverride[],
  logicCombinator: LogicCombinator = 'and'
): CompiledProgramSimulation {
  // Normalize values with defaults
  const values: VariableValuesMap = {};
  for (const v of scenario.variables) {
    values[v.name] = rawValues[v.name] !== undefined ? rawValues[v.name] : v.defaultValue;
  }

  const conds = conditionOverrides.length ? conditionOverrides : scenario.defaultConditions;

  if (scenario.id === 'single_if') {
    return buildSingleIf(scenario, values, conds[0]);
  }
  if (scenario.id === 'if_else') {
    return buildIfElse(scenario, values, conds[0]);
  }
  if (scenario.id === 'if_elif_else') {
    return buildIfElifElse(scenario, values, conds);
  }
  if (scenario.id === 'nested_if') {
    return buildNestedIf(scenario, values, conds[0]);
  }
  if (scenario.id === 'logical_ops') {
    return buildLogicalOps(scenario, values, conds[0], logicCombinator);
  }
  return buildCustomBuilder(scenario, values, conds, logicCombinator);
}

// Helper to advance trace steps cleanly
class TraceRecorder {
  steps: TraceStep[] = [];
  mem: Record<string, string | number | boolean> = {};
  consoleOut: string[] = [];
  badges: Record<number, { text: string; result: boolean }> = {};
  nodeStates: Record<string, BranchVisualState> = {};
  edgeStates: Record<string, 'idle' | 'taken' | 'untaken'> = {};
  executedLines = new Set<number>();
  skippedLines = new Set<number>();
  evaluatedCount = 0;

  constructor(nodeIds: string[], edgeIds: string[]) {
    nodeIds.forEach((id) => (this.nodeStates[id] = 'idle'));
    edgeIds.forEach((id) => (this.edgeStates[id] = 'idle'));
  }

  markSkippedNodes(nodeIds: string[], lineIndices: number[], edgeIds: string[] = []) {
    nodeIds.forEach((id) => {
      if (this.nodeStates[id] === 'idle') this.nodeStates[id] = 'skipped';
    });
    lineIndices.forEach((idx) => this.skippedLines.add(idx));
    edgeIds.forEach((id) => {
      if (this.edgeStates[id] === 'idle') this.edgeStates[id] = 'untaken';
    });
  }

  pushStep(
    partial: Omit<
      TraceStep,
      | 'stepIndex'
      | 'variablesSnapshot'
      | 'consoleSnapshot'
      | 'lineEvaluationBadges'
      | 'nodeStates'
      | 'edgeStates'
      | 'skippedLines'
      | 'executedLines'
    >
  ) {
    this.executedLines.add(partial.lineIndex);
    this.steps.push({
      ...partial,
      stepIndex: this.steps.length,
      variablesSnapshot: cloneSnapshots(this.mem),
      consoleSnapshot: [...this.consoleOut],
      lineEvaluationBadges: { ...this.badges },
      nodeStates: { ...this.nodeStates },
      edgeStates: { ...this.edgeStates },
      skippedLines: Array.from(this.skippedLines),
      executedLines: Array.from(this.executedLines),
    });
  }
}

/* ============================================================
   1. SINGLE IF
   ============================================================ */
function buildSingleIf(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  c1: ConditionOverride
): CompiledProgramSimulation {
  const temp = Number(values.nhiet_do);
  const condPass = compareNumbers(temp, c1.op, c1.threshold);

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'nhiet_do', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(temp), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'trang_thai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Bình thường"', kind: 'string' },
    ], { nodeId: 'assign' }),
    makeLine(3, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: 'nhiet_do', kind: 'var' },
      { text: ` ${c1.op} `, kind: 'operator' },
      { text: String(c1.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_1', isConditionLine: true }),
    makeLine(4, 1, [
      { text: 'trang_thai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Cảnh báo nóng"', kind: 'string' },
    ], { nodeId: 'act_true' }),
    makeLine(5, 1, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Cảnh báo: Bật làm mát!"', kind: 'string' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_true' }),
    makeLine(6, 0, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Trạng thái:"', kind: 'string' },
      { text: ', ', kind: 'punct' },
      { text: 'trang_thai', kind: 'var' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_after' }),
  ];

  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 215, y: 12, width: 130, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `nhiet_do = ${temp}`,
      sublabel: 'trang_thai = "Bình thường"',
      x: 150,
      y: 74,
      width: 260,
      height: 48,
      lineIndex: 0,
    },
    {
      id: 'cond_1',
      kind: 'decision',
      label: `nhiet_do ${c1.op} ${c1.threshold}?`,
      sublabel: `${temp} ${c1.op} ${c1.threshold}`,
      x: 160,
      y: 154,
      width: 240,
      height: 78,
      lineIndex: 2,
    },
    {
      id: 'act_true',
      kind: 'action',
      label: 'Cảnh báo nóng',
      sublabel: 'In: "Cảnh báo: Bật làm mát!"',
      x: 335,
      y: 266,
      width: 220,
      height: 56,
      lineIndex: 3,
    },
    {
      id: 'act_after',
      kind: 'action',
      label: 'Lệnh sau khối if',
      sublabel: 'print("Trạng thái:", trang_thai)',
      x: 155,
      y: 356,
      width: 250,
      height: 52,
      lineIndex: 5,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 215, y: 438, width: 130, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 280 46 L 280 74' },
    { id: 'e_assign', from: 'assign', to: 'cond_1', edgeType: 'next', pathD: 'M 280 122 L 280 154' },
    {
      id: 'e_true',
      from: 'cond_1',
      to: 'act_true',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 400 193 L 445 193 L 445 266',
      labelPos: { x: 424, y: 179 },
    },
    {
      id: 'e_false',
      from: 'cond_1',
      to: 'act_after',
      label: 'Sai (bỏ qua)',
      edgeType: 'false',
      pathD: 'M 160 193 L 88 193 L 88 382 L 155 382',
      labelPos: { x: 118, y: 179 },
    },
    {
      id: 'e_true_after',
      from: 'act_true',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 445 322 L 445 382 L 405 382',
    },
    { id: 'e_end', from: 'act_after', to: 'end', edgeType: 'next', pathD: 'M 280 408 L 280 438' },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';

  rec.mem.nhiet_do = temp;
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';
  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Khởi tạo biến nhiet_do',
    explanation: `Gán giá trị ${temp} cho biến nhiet_do trong bộ nhớ.`,
    changedVar: 'nhiet_do',
  });

  rec.mem.trang_thai = 'Bình thường';
  rec.pushStep({
    kind: 'assign',
    lineIndex: 1,
    nodeId: 'assign',
    title: 'Khởi tạo biến trang_thai',
    explanation: 'Gán giá trị mặc định "Bình thường" cho trang_thai trước khi kiểm tra if.',
    changedVar: 'trang_thai',
  });

  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_1 = condPass ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[2] = { text: `${temp} ${c1.op} ${c1.threshold} → ${condPass ? 'Đúng' : 'Sai'}`, result: condPass };
  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 2,
    nodeId: 'cond_1',
    edgeIdFromPrev: 'e_assign',
    title: `Kiểm tra điều kiện if`,
    explanation: condPass
      ? `Vì ${temp} ${c1.op} ${c1.threshold} là Đúng (True), Python đi vào khối lệnh thụt lề bên dưới if.`
      : `Vì ${temp} ${c1.op} ${c1.threshold} là Sai (False), Python bỏ qua dòng 4–5 và nhảy thẳng đến dòng 6.`,
    expression: `nhiet_do ${c1.op} ${c1.threshold}`,
    substituted: `${temp} ${c1.op} ${c1.threshold}`,
    condResult: condPass,
  });

  if (condPass) {
    rec.edgeStates.e_true = 'taken';
    rec.edgeStates.e_false = 'untaken';
    rec.nodeStates.act_true = 'taken';
    rec.mem.trang_thai = 'Cảnh báo nóng';
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 3,
      nodeId: 'act_true',
      edgeIdFromPrev: 'e_true',
      title: 'Cập nhật trang_thai trong nhánh if',
      explanation: 'Biến trang_thai được ghi đè thành "Cảnh báo nóng".',
      changedVar: 'trang_thai',
    });

    rec.consoleOut.push('Cảnh báo: Bật làm mát!');
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 4,
      nodeId: 'act_true',
      title: 'In thông báo cảnh báo',
      explanation: 'Thực thi lệnh print() bên trong khối if.',
    });
    rec.edgeStates.e_true_after = 'taken';
  } else {
    rec.edgeStates.e_false = 'taken';
    rec.edgeStates.e_true = 'untaken';
    rec.edgeStates.e_true_after = 'untaken';
    rec.markSkippedNodes(['act_true'], [3, 4]);
  }

  rec.nodeStates.act_after = 'taken';
  rec.consoleOut.push(`Trạng thái: ${rec.mem.trang_thai}`);
  rec.pushStep({
    kind: 'exec_stmt',
    lineIndex: 5,
    nodeId: 'act_after',
    edgeIdFromPrev: condPass ? 'e_true_after' : 'e_false',
    title: 'Thực thi lệnh bên ngoài khối if',
    explanation:
      'Dòng 6 không thụt lề nên không thuộc khối if. Lệnh này LUÔN được chạy dù điều kiện Đúng hay Sai.',
  });

  rec.edgeStates.e_end = 'taken';
  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 570,
    svgHeight: 486,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: condPass ? 'Vào khối if (Đúng)' : 'Bỏ qua khối if (Sai)',
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount: condPass ? 0 : 1,
  };
}

/* ============================================================
   2. IF - ELSE
   ============================================================ */
function buildIfElse(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  c1: ConditionOverride
): CompiledProgramSimulation {
  const tuoi = Number(values.tuoi);
  const condPass = compareNumbers(tuoi, c1.op, c1.threshold);

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'tuoi', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(tuoi), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: 'tuoi', kind: 'var' },
      { text: ` ${c1.op} `, kind: 'operator' },
      { text: String(c1.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_1', isConditionLine: true }),
    makeLine(3, 1, [
      { text: 'gia_ve', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '50000', kind: 'number' },
    ], { nodeId: 'act_true' }),
    makeLine(4, 1, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Áp dụng vé ưu đãi"', kind: 'string' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_true' }),
    makeLine(5, 0, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_else', isElseLine: true }),
    makeLine(6, 1, [
      { text: 'gia_ve', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '120000', kind: 'number' },
    ], { nodeId: 'act_else' }),
    makeLine(7, 1, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Áp dụng vé tiêu chuẩn"', kind: 'string' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_else' }),
    makeLine(8, 0, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Giá vé:"', kind: 'string' },
      { text: ', ', kind: 'punct' },
      { text: 'gia_ve', kind: 'var' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_after' }),
  ];

  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 215, y: 12, width: 130, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `tuoi = ${tuoi}`,
      x: 180,
      y: 74,
      width: 200,
      height: 42,
      lineIndex: 0,
    },
    {
      id: 'cond_1',
      kind: 'decision',
      label: `tuoi ${c1.op} ${c1.threshold}?`,
      sublabel: `${tuoi} ${c1.op} ${c1.threshold}`,
      x: 165,
      y: 148,
      width: 230,
      height: 78,
      lineIndex: 1,
    },
    {
      id: 'act_true',
      kind: 'action',
      label: 'Nhánh if: gia_ve = 50000',
      sublabel: 'In: "Áp dụng vé ưu đãi"',
      x: 326,
      y: 260,
      width: 228,
      height: 56,
      lineIndex: 2,
    },
    {
      id: 'act_else',
      kind: 'action',
      label: 'Nhánh else: gia_ve = 120000',
      sublabel: 'In: "Áp dụng vé tiêu chuẩn"',
      x: 16,
      y: 260,
      width: 228,
      height: 56,
      lineIndex: 5,
    },
    {
      id: 'act_after',
      kind: 'action',
      label: 'In giá vé cuối cùng',
      sublabel: 'print("Giá vé:", gia_ve)',
      x: 165,
      y: 350,
      width: 230,
      height: 50,
      lineIndex: 7,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 215, y: 430, width: 130, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 280 46 L 280 74' },
    { id: 'e_assign', from: 'assign', to: 'cond_1', edgeType: 'next', pathD: 'M 280 116 L 280 148' },
    {
      id: 'e_true',
      from: 'cond_1',
      to: 'act_true',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 395 187 L 440 187 L 440 260',
      labelPos: { x: 420, y: 173 },
    },
    {
      id: 'e_false',
      from: 'cond_1',
      to: 'act_else',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 165 187 L 130 187 L 130 260',
      labelPos: { x: 145, y: 173 },
    },
    {
      id: 'e_true_after',
      from: 'act_true',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 440 316 L 440 375 L 395 375',
    },
    {
      id: 'e_else_after',
      from: 'act_else',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 130 316 L 130 375 L 165 375',
    },
    { id: 'e_end', from: 'act_after', to: 'end', edgeType: 'next', pathD: 'M 280 400 L 280 430' },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';
  rec.mem.tuoi = tuoi;
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';

  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Khởi tạo biến tuoi',
    explanation: `Gán tuổi = ${tuoi} vào bộ nhớ.`,
    changedVar: 'tuoi',
  });

  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_1 = condPass ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[1] = { text: `${tuoi} ${c1.op} ${c1.threshold} → ${condPass ? 'Đúng' : 'Sai'}`, result: condPass };

  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 1,
    nodeId: 'cond_1',
    edgeIdFromPrev: 'e_assign',
    title: 'Đánh giá điều kiện if',
    explanation: condPass
      ? `${tuoi} ${c1.op} ${c1.threshold} là Đúng (True) → Thực thi nhánh if (dòng 3–4) và bỏ qua nhánh else.`
      : `${tuoi} ${c1.op} ${c1.threshold} là Sai (False) → Bỏ qua nhánh if và chuyển sang nhánh else (dòng 5–7).`,
    expression: `tuoi ${c1.op} ${c1.threshold}`,
    substituted: `${tuoi} ${c1.op} ${c1.threshold}`,
    condResult: condPass,
  });

  if (condPass) {
    rec.edgeStates.e_true = 'taken';
    rec.edgeStates.e_false = 'untaken';
    rec.edgeStates.e_else_after = 'untaken';
    rec.nodeStates.act_true = 'taken';
    rec.markSkippedNodes(['act_else'], [4, 5, 6]);

    rec.mem.gia_ve = 50000;
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 2,
      nodeId: 'act_true',
      edgeIdFromPrev: 'e_true',
      title: 'Gán giá vé ưu đãi',
      explanation: 'Tạo biến gia_ve = 50000 trong nhánh if.',
      changedVar: 'gia_ve',
    });

    rec.consoleOut.push('Áp dụng vé ưu đãi');
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 3,
      nodeId: 'act_true',
      title: 'In thông báo nhánh if',
      explanation: 'Thực hiện print("Áp dụng vé ưu đãi").',
    });
    rec.edgeStates.e_true_after = 'taken';
  } else {
    rec.edgeStates.e_false = 'taken';
    rec.edgeStates.e_true = 'untaken';
    rec.edgeStates.e_true_after = 'untaken';
    rec.nodeStates.act_else = 'taken';
    rec.markSkippedNodes(['act_true'], [2, 3]);

    rec.pushStep({
      kind: 'enter_else',
      lineIndex: 4,
      nodeId: 'act_else',
      edgeIdFromPrev: 'e_false',
      title: 'Đi vào nhánh else',
      explanation: 'Vì điều kiện if bị Sai, nhánh else mặc định được kích hoạt.',
    });

    rec.mem.gia_ve = 120000;
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 5,
      nodeId: 'act_else',
      title: 'Gán giá vé tiêu chuẩn',
      explanation: 'Tạo biến gia_ve = 120000 trong nhánh else.',
      changedVar: 'gia_ve',
    });

    rec.consoleOut.push('Áp dụng vé tiêu chuẩn');
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 6,
      nodeId: 'act_else',
      title: 'In thông báo nhánh else',
      explanation: 'Thực hiện print("Áp dụng vé tiêu chuẩn").',
    });
    rec.edgeStates.e_else_after = 'taken';
  }

  rec.nodeStates.act_after = 'taken';
  rec.consoleOut.push(`Giá vé: ${rec.mem.gia_ve}`);
  rec.pushStep({
    kind: 'exec_stmt',
    lineIndex: 7,
    nodeId: 'act_after',
    edgeIdFromPrev: condPass ? 'e_true_after' : 'e_else_after',
    title: 'Hội tụ sau rẽ nhánh',
    explanation: 'Hai nhánh hợp nhất tại dòng 8 và in ra gia_ve đã chọn.',
  });

  rec.edgeStates.e_end = 'taken';
  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 570,
    svgHeight: 476,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: condPass ? 'Nhánh if (Vé ưu đãi 50.000đ)' : 'Nhánh else (Vé tiêu chuẩn 120.000đ)',
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount: 1,
  };
}

/* ============================================================
   3. IF - ELIF - ELSE
   ============================================================ */
function buildIfElifElse(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  conds: ConditionOverride[]
): CompiledProgramSimulation {
  const diem = Number(values.diem);
  const [c1, c2, c3] = conds;

  const r1 = compareNumbers(diem, c1.op, c1.threshold);
  const r2 = compareNumbers(diem, c2.op, c2.threshold);
  const r3 = compareNumbers(diem, c3.op, c3.threshold);

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'diem', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(diem), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: 'diem', kind: 'var' },
      { text: ` ${c1.op} `, kind: 'operator' },
      { text: String(c1.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_1', isConditionLine: true }),
    makeLine(3, 1, [
      { text: 'xep_loai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Giỏi"', kind: 'string' },
    ], { nodeId: 'act_1' }),
    makeLine(4, 0, [
      { text: 'elif ', kind: 'keyword' },
      { text: 'diem', kind: 'var' },
      { text: ` ${c2.op} `, kind: 'operator' },
      { text: String(c2.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_2', isConditionLine: true }),
    makeLine(5, 1, [
      { text: 'xep_loai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Khá"', kind: 'string' },
    ], { nodeId: 'act_2' }),
    makeLine(6, 0, [
      { text: 'elif ', kind: 'keyword' },
      { text: 'diem', kind: 'var' },
      { text: ` ${c3.op} `, kind: 'operator' },
      { text: String(c3.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_3', isConditionLine: true }),
    makeLine(7, 1, [
      { text: 'xep_loai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Trung bình"', kind: 'string' },
    ], { nodeId: 'act_3' }),
    makeLine(8, 0, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_else', isElseLine: true }),
    makeLine(9, 1, [
      { text: 'xep_loai', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Chưa đạt"', kind: 'string' },
    ], { nodeId: 'act_else' }),
    makeLine(10, 0, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Học lực:"', kind: 'string' },
      { text: ', ', kind: 'punct' },
      { text: 'xep_loai', kind: 'var' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_after' }),
  ];

  // Landscape-friendly ladder flowchart layout
  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 65, y: 12, width: 120, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `diem = ${diem}`,
      x: 40,
      y: 72,
      width: 170,
      height: 40,
      lineIndex: 0,
    },
    {
      id: 'cond_1',
      kind: 'decision',
      label: `diem ${c1.op} ${c1.threshold}?`,
      sublabel: `${diem} ${c1.op} ${c1.threshold}`,
      x: 20,
      y: 142,
      width: 210,
      height: 68,
      lineIndex: 1,
    },
    {
      id: 'act_1',
      kind: 'action',
      label: 'xep_loai = "Giỏi"',
      x: 320,
      y: 150,
      width: 220,
      height: 52,
      lineIndex: 2,
    },
    {
      id: 'cond_2',
      kind: 'decision',
      label: `diem ${c2.op} ${c2.threshold}?`,
      sublabel: `${diem} ${c2.op} ${c2.threshold}`,
      x: 20,
      y: 252,
      width: 210,
      height: 68,
      lineIndex: 3,
    },
    {
      id: 'act_2',
      kind: 'action',
      label: 'xep_loai = "Khá"',
      x: 320,
      y: 260,
      width: 220,
      height: 52,
      lineIndex: 4,
    },
    {
      id: 'cond_3',
      kind: 'decision',
      label: `diem ${c3.op} ${c3.threshold}?`,
      sublabel: `${diem} ${c3.op} ${c3.threshold}`,
      x: 20,
      y: 362,
      width: 210,
      height: 68,
      lineIndex: 5,
    },
    {
      id: 'act_3',
      kind: 'action',
      label: 'xep_loai = "Trung bình"',
      x: 320,
      y: 370,
      width: 220,
      height: 52,
      lineIndex: 6,
    },
    {
      id: 'act_else',
      kind: 'action',
      label: 'else: "Chưa đạt"',
      x: 22,
      y: 472,
      width: 206,
      height: 46,
      lineIndex: 8,
    },
    {
      id: 'act_after',
      kind: 'action',
      label: 'print("Học lực:", xep_loai)',
      x: 305,
      y: 472,
      width: 250,
      height: 46,
      lineIndex: 9,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 370, y: 546, width: 120, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 125 46 L 125 72' },
    { id: 'e_assign', from: 'assign', to: 'cond_1', edgeType: 'next', pathD: 'M 125 112 L 125 142' },
    {
      id: 'e_1_t',
      from: 'cond_1',
      to: 'act_1',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 230 176 L 320 176',
      labelPos: { x: 275, y: 162 },
    },
    {
      id: 'e_1_f',
      from: 'cond_1',
      to: 'cond_2',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 125 210 L 125 252',
      labelPos: { x: 158, y: 231 },
    },
    {
      id: 'e_2_t',
      from: 'cond_2',
      to: 'act_2',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 230 286 L 320 286',
      labelPos: { x: 275, y: 272 },
    },
    {
      id: 'e_2_f',
      from: 'cond_2',
      to: 'cond_3',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 125 320 L 125 362',
      labelPos: { x: 158, y: 341 },
    },
    {
      id: 'e_3_t',
      from: 'cond_3',
      to: 'act_3',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 230 396 L 320 396',
      labelPos: { x: 275, y: 382 },
    },
    {
      id: 'e_3_f',
      from: 'cond_3',
      to: 'act_else',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 125 430 L 125 472',
      labelPos: { x: 158, y: 451 },
    },
    {
      id: 'e_1_after',
      from: 'act_1',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 540 176 L 578 176 L 578 495 L 555 495',
    },
    {
      id: 'e_2_after',
      from: 'act_2',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 540 286 L 578 286 L 578 495 L 555 495',
    },
    {
      id: 'e_3_after',
      from: 'act_3',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 540 396 L 578 396 L 578 495 L 555 495',
    },
    {
      id: 'e_else_after',
      from: 'act_else',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 228 495 L 305 495',
    },
    { id: 'e_end', from: 'act_after', to: 'end', edgeType: 'next', pathD: 'M 430 518 L 430 546' },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';
  rec.mem.diem = diem;
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';

  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Khởi tạo điểm số',
    explanation: `Gán diem = ${diem} vào bộ nhớ.`,
    changedVar: 'diem',
  });

  // Condition 1
  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_1 = r1 ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[1] = { text: `${diem} ${c1.op} ${c1.threshold} → ${r1 ? 'Đúng' : 'Sai'}`, result: r1 };
  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 1,
    nodeId: 'cond_1',
    edgeIdFromPrev: 'e_assign',
    title: 'Kiểm tra điều kiện 1 (if)',
    explanation: r1
      ? `${diem} ${c1.op} ${c1.threshold} là Đúng! Python chọn nhánh Giỏi và bỏ qua toàn bộ các elif/else phía dưới.`
      : `${diem} ${c1.op} ${c1.threshold} là Sai → Bỏ qua dòng 3 và kiểm tra điều kiện elif tiếp theo.`,
    expression: `diem ${c1.op} ${c1.threshold}`,
    substituted: `${diem} ${c1.op} ${c1.threshold}`,
    condResult: r1,
  });

  let takenEdgeToAfter = 'e_1_after';
  let takenBranchLabel = 'if (Giỏi)';
  let skippedBranchesCount = 0;

  if (r1) {
    rec.edgeStates.e_1_t = 'taken';
    rec.nodeStates.act_1 = 'taken';
    rec.markSkippedNodes(
      ['cond_2', 'act_2', 'cond_3', 'act_3', 'act_else'],
      [3, 4, 5, 6, 7, 8],
      ['e_1_f', 'e_2_t', 'e_2_f', 'e_3_t', 'e_3_f', 'e_2_after', 'e_3_after', 'e_else_after']
    );
    rec.mem.xep_loai = 'Giỏi';
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 2,
      nodeId: 'act_1',
      edgeIdFromPrev: 'e_1_t',
      title: 'Gán kết quả "Giỏi"',
      explanation: 'Thực hiện nhánh if đầu tiên. Các điều kiện còn lại không cần đánh giá nữa.',
      changedVar: 'xep_loai',
    });
    rec.edgeStates.e_1_after = 'taken';
    skippedBranchesCount = 3;
  } else {
    rec.edgeStates.e_1_f = 'taken';
    rec.edgeStates.e_1_t = 'untaken';
    rec.markSkippedNodes(['act_1'], [2], ['e_1_after']);

    // Condition 2
    rec.nodeStates.cond_2 = r2 ? 'taken' : 'false';
    rec.evaluatedCount += 1;
    rec.badges[3] = { text: `${diem} ${c2.op} ${c2.threshold} → ${r2 ? 'Đúng' : 'Sai'}`, result: r2 };
    rec.pushStep({
      kind: 'eval_cond',
      lineIndex: 3,
      nodeId: 'cond_2',
      edgeIdFromPrev: 'e_1_f',
      title: 'Kiểm tra điều kiện 2 (elif)',
      explanation: r2
        ? `${diem} ${c2.op} ${c2.threshold} là Đúng! Chọn nhánh Khá và dừng chuỗi kiểm tra.`
        : `${diem} ${c2.op} ${c2.threshold} là Sai → Tiếp tục kiểm tra elif thứ hai.`,
      expression: `diem ${c2.op} ${c2.threshold}`,
      substituted: `${diem} ${c2.op} ${c2.threshold}`,
      condResult: r2,
    });

    if (r2) {
      rec.edgeStates.e_2_t = 'taken';
      rec.nodeStates.act_2 = 'taken';
      rec.markSkippedNodes(
        ['cond_3', 'act_3', 'act_else'],
        [5, 6, 7, 8],
        ['e_2_f', 'e_3_t', 'e_3_f', 'e_3_after', 'e_else_after']
      );
      rec.mem.xep_loai = 'Khá';
      rec.pushStep({
        kind: 'exec_stmt',
        lineIndex: 4,
        nodeId: 'act_2',
        edgeIdFromPrev: 'e_2_t',
        title: 'Gán kết quả "Khá"',
        explanation: 'Nhánh elif đầu tiên khớp. Bỏ qua các nhánh bên dưới.',
        changedVar: 'xep_loai',
      });
      rec.edgeStates.e_2_after = 'taken';
      takenEdgeToAfter = 'e_2_after';
      takenBranchLabel = 'elif 1 (Khá)';
      skippedBranchesCount = 3;
    } else {
      rec.edgeStates.e_2_f = 'taken';
      rec.edgeStates.e_2_t = 'untaken';
      rec.markSkippedNodes(['act_2'], [4], ['e_2_after']);

      // Condition 3
      rec.nodeStates.cond_3 = r3 ? 'taken' : 'false';
      rec.evaluatedCount += 1;
      rec.badges[5] = { text: `${diem} ${c3.op} ${c3.threshold} → ${r3 ? 'Đúng' : 'Sai'}`, result: r3 };
      rec.pushStep({
        kind: 'eval_cond',
        lineIndex: 5,
        nodeId: 'cond_3',
        edgeIdFromPrev: 'e_2_f',
        title: 'Kiểm tra điều kiện 3 (elif)',
        explanation: r3
          ? `${diem} ${c3.op} ${c3.threshold} là Đúng! Chọn nhánh Trung bình.`
          : `${diem} ${c3.op} ${c3.threshold} là Sai → Mọi điều kiện đều Sai, rơi vào nhánh else.`,
        expression: `diem ${c3.op} ${c3.threshold}`,
        substituted: `${diem} ${c3.op} ${c3.threshold}`,
        condResult: r3,
      });

      if (r3) {
        rec.edgeStates.e_3_t = 'taken';
        rec.nodeStates.act_3 = 'taken';
        rec.markSkippedNodes(['act_else'], [7, 8], ['e_3_f', 'e_else_after']);
        rec.mem.xep_loai = 'Trung bình';
        rec.pushStep({
          kind: 'exec_stmt',
          lineIndex: 6,
          nodeId: 'act_3',
          edgeIdFromPrev: 'e_3_t',
          title: 'Gán kết quả "Trung bình"',
          explanation: 'Nhánh elif thứ hai khớp. Nhánh else bị bỏ qua.',
          changedVar: 'xep_loai',
        });
        rec.edgeStates.e_3_after = 'taken';
        takenEdgeToAfter = 'e_3_after';
        takenBranchLabel = 'elif 2 (Trung bình)';
        skippedBranchesCount = 3;
      } else {
        rec.edgeStates.e_3_f = 'taken';
        rec.edgeStates.e_3_t = 'untaken';
        rec.markSkippedNodes(['act_3'], [6], ['e_3_after']);
        rec.nodeStates.act_else = 'taken';
        rec.pushStep({
          kind: 'enter_else',
          lineIndex: 7,
          nodeId: 'act_else',
          edgeIdFromPrev: 'e_3_f',
          title: 'Vào nhánh else mặc định',
          explanation: 'Không có điều kiện if/elif nào thỏa mãn, Python chạy khối else.',
        });

        rec.mem.xep_loai = 'Chưa đạt';
        rec.pushStep({
          kind: 'exec_stmt',
          lineIndex: 8,
          nodeId: 'act_else',
          title: 'Gán kết quả "Chưa đạt"',
          explanation: 'Gán xep_loai = "Chưa đạt" bên trong else.',
          changedVar: 'xep_loai',
        });
        rec.edgeStates.e_else_after = 'taken';
        takenEdgeToAfter = 'e_else_after';
        takenBranchLabel = 'else (Chưa đạt)';
        skippedBranchesCount = 3;
      }
    }
  }

  rec.nodeStates.act_after = 'taken';
  rec.consoleOut.push(`Học lực: ${rec.mem.xep_loai}`);
  rec.pushStep({
    kind: 'exec_stmt',
    lineIndex: 9,
    nodeId: 'act_after',
    edgeIdFromPrev: takenEdgeToAfter,
    title: 'In kết quả xếp loại',
    explanation: `Lệnh ngoài cấu trúc rẽ nhánh in ra: Học lực: ${rec.mem.xep_loai}.`,
  });

  rec.edgeStates.e_end = 'taken';
  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 600,
    svgHeight: 592,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: takenBranchLabel,
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount,
  };
}

/* ============================================================
   4. NESTED IF
   ============================================================ */
function buildNestedIf(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  c1: ConditionOverride
): CompiledProgramSimulation {
  const donHang = Number(values.don_hang);
  const laThanhVien = Boolean(values.la_thanh_vien);
  const outerPass = compareNumbers(donHang, c1.op, c1.threshold);
  const innerPass = laThanhVien === true;

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'don_hang', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(donHang), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'la_thanh_vien', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: formatPyValue(laThanhVien), kind: 'bool' },
    ], { nodeId: 'assign' }),
    makeLine(3, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: 'don_hang', kind: 'var' },
      { text: ` ${c1.op} `, kind: 'operator' },
      { text: String(c1.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_outer', isConditionLine: true }),
    makeLine(4, 1, [
      { text: 'if ', kind: 'keyword' },
      { text: 'la_thanh_vien', kind: 'var' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_inner', isConditionLine: true }),
    makeLine(5, 2, [
      { text: 'phi_ship', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '0', kind: 'number' },
    ], { nodeId: 'act_vip' }),
    makeLine(6, 1, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_normal_high', isElseLine: true }),
    makeLine(7, 2, [
      { text: 'phi_ship', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '15000', kind: 'number' },
    ], { nodeId: 'act_normal_high' }),
    makeLine(8, 0, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_outer_else', isElseLine: true }),
    makeLine(9, 1, [
      { text: 'phi_ship', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '30000', kind: 'number' },
    ], { nodeId: 'act_outer_else' }),
    makeLine(10, 0, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Phí giao hàng:"', kind: 'string' },
      { text: ', ', kind: 'punct' },
      { text: 'phi_ship', kind: 'var' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_after' }),
  ];

  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 215, y: 12, width: 130, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `don_hang = ${donHang}`,
      sublabel: `la_thanh_vien = ${formatPyValue(laThanhVien)}`,
      x: 165,
      y: 72,
      width: 230,
      height: 46,
      lineIndex: 0,
    },
    {
      id: 'cond_outer',
      kind: 'decision',
      label: `don_hang ${c1.op} ${c1.threshold}?`,
      sublabel: `${donHang} ${c1.op} ${c1.threshold}`,
      x: 165,
      y: 148,
      width: 230,
      height: 70,
      lineIndex: 2,
    },
    {
      id: 'act_outer_else',
      kind: 'action',
      label: 'Nhánh ngoài else',
      sublabel: 'phi_ship = 30000',
      x: 14,
      y: 262,
      width: 176,
      height: 52,
      lineIndex: 8,
    },
    {
      id: 'cond_inner',
      kind: 'decision',
      label: 'la_thanh_vien?',
      sublabel: `Giá trị: ${formatPyValue(laThanhVien)}`,
      x: 315,
      y: 254,
      width: 210,
      height: 70,
      lineIndex: 3,
    },
    {
      id: 'act_vip',
      kind: 'action',
      label: 'VIP: phi_ship = 0',
      x: 422,
      y: 368,
      width: 164,
      height: 48,
      lineIndex: 4,
    },
    {
      id: 'act_normal_high',
      kind: 'action',
      label: 'Thường: 15000',
      x: 216,
      y: 368,
      width: 172,
      height: 48,
      lineIndex: 6,
    },
    {
      id: 'act_after',
      kind: 'action',
      label: 'print("Phí giao hàng:", phi_ship)',
      x: 160,
      y: 452,
      width: 260,
      height: 46,
      lineIndex: 9,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 225, y: 524, width: 130, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 280 46 L 280 72' },
    { id: 'e_assign', from: 'assign', to: 'cond_outer', edgeType: 'next', pathD: 'M 280 118 L 280 148' },
    {
      id: 'e_out_t',
      from: 'cond_outer',
      to: 'cond_inner',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 395 183 L 420 183 L 420 254',
      labelPos: { x: 424, y: 169 },
    },
    {
      id: 'e_out_f',
      from: 'cond_outer',
      to: 'act_outer_else',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 165 183 L 102 183 L 102 262',
      labelPos: { x: 135, y: 169 },
    },
    {
      id: 'e_in_t',
      from: 'cond_inner',
      to: 'act_vip',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 525 289 L 552 289 L 552 346 L 504 346 L 504 368',
      labelPos: { x: 552, y: 320 },
    },
    {
      id: 'e_in_f',
      from: 'cond_inner',
      to: 'act_normal_high',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 315 289 L 302 289 L 302 368',
      labelPos: { x: 274, y: 320 },
    },
    {
      id: 'e_vip_after',
      from: 'act_vip',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 504 416 L 504 475 L 420 475',
    },
    {
      id: 'e_norm_after',
      from: 'act_normal_high',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 302 416 L 302 452',
    },
    {
      id: 'e_else_after',
      from: 'act_outer_else',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 102 314 L 102 475 L 160 475',
    },
    { id: 'e_end', from: 'act_after', to: 'end', edgeType: 'next', pathD: 'M 290 498 L 290 524' },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';
  rec.mem.don_hang = donHang;
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';

  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Khởi tạo don_hang',
    explanation: `Gán giá trị đơn hàng = ${donHang}k.`,
    changedVar: 'don_hang',
  });

  rec.mem.la_thanh_vien = laThanhVien;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 1,
    nodeId: 'assign',
    title: 'Khởi tạo la_thanh_vien',
    explanation: `Gán trạng thái thành viên = ${formatPyValue(laThanhVien)}.`,
    changedVar: 'la_thanh_vien',
  });

  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_outer = outerPass ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[2] = { text: `${donHang} ${c1.op} ${c1.threshold} → ${outerPass ? 'Đúng' : 'Sai'}`, result: outerPass };
  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 2,
    nodeId: 'cond_outer',
    edgeIdFromPrev: 'e_assign',
    title: 'Kiểm tra if lớp ngoài',
    explanation: outerPass
      ? `${donHang} ${c1.op} ${c1.threshold} là Đúng → Đi vào khối thụt lề bên trong để kiểm tra tiếp điều kiện thành viên.`
      : `${donHang} ${c1.op} ${c1.threshold} là Sai → Bỏ qua toàn bộ khối if lồng bên trong (dòng 4–7) và nhảy sang else ngoài.`,
    expression: `don_hang ${c1.op} ${c1.threshold}`,
    substituted: `${donHang} ${c1.op} ${c1.threshold}`,
    condResult: outerPass,
  });

  let edgeToAfter = 'e_else_after';
  let branchTaken = '';

  if (outerPass) {
    rec.edgeStates.e_out_t = 'taken';
    rec.edgeStates.e_out_f = 'untaken';
    rec.markSkippedNodes(['act_outer_else'], [7, 8], ['e_else_after']);

    rec.nodeStates.cond_inner = innerPass ? 'taken' : 'false';
    rec.evaluatedCount += 1;
    rec.badges[3] = { text: `${formatPyValue(laThanhVien)} → ${innerPass ? 'Đúng' : 'Sai'}`, result: innerPass };
    rec.pushStep({
      kind: 'eval_cond',
      lineIndex: 3,
      nodeId: 'cond_inner',
      edgeIdFromPrev: 'e_out_t',
      title: 'Kiểm tra if lớp trong (8 dấu cách)',
      explanation: innerPass
        ? 'la_thanh_vien là True → Áp dụng phí ship 0đ cho thành viên VIP.'
        : 'la_thanh_vien là False → Đi vào else lớp trong, phí ship 15000đ.',
      expression: 'la_thanh_vien',
      substituted: formatPyValue(laThanhVien),
      condResult: innerPass,
    });

    if (innerPass) {
      rec.edgeStates.e_in_t = 'taken';
      rec.edgeStates.e_in_f = 'untaken';
      rec.markSkippedNodes(['act_normal_high'], [5, 6], ['e_norm_after']);
      rec.nodeStates.act_vip = 'taken';
      rec.mem.phi_ship = 0;
      rec.pushStep({
        kind: 'exec_stmt',
        lineIndex: 4,
        nodeId: 'act_vip',
        edgeIdFromPrev: 'e_in_t',
        title: 'Gán phí giao hàng 0đ',
        explanation: 'Thỏa mãn cả 2 lớp if → miễn phí giao hàng.',
        changedVar: 'phi_ship',
      });
      rec.edgeStates.e_vip_after = 'taken';
      edgeToAfter = 'e_vip_after';
      branchTaken = 'if ngoài → if trong (0đ)';
    } else {
      rec.edgeStates.e_in_f = 'taken';
      rec.edgeStates.e_in_t = 'untaken';
      rec.markSkippedNodes(['act_vip'], [4], ['e_vip_after']);
      rec.nodeStates.act_normal_high = 'taken';
      rec.pushStep({
        kind: 'enter_else',
        lineIndex: 5,
        nodeId: 'act_normal_high',
        edgeIdFromPrev: 'e_in_f',
        title: 'Vào nhánh else lớp trong',
        explanation: 'Đủ điều kiện đơn hàng nhưng chưa là thành viên.',
      });
      rec.mem.phi_ship = 15000;
      rec.pushStep({
        kind: 'exec_stmt',
        lineIndex: 6,
        nodeId: 'act_normal_high',
        title: 'Gán phí giao hàng 15000đ',
        explanation: 'Đặt phi_ship = 15000.',
        changedVar: 'phi_ship',
      });
      rec.edgeStates.e_norm_after = 'taken';
      edgeToAfter = 'e_norm_after';
      branchTaken = 'if ngoài → else trong (15.000đ)';
    }
  } else {
    rec.edgeStates.e_out_f = 'taken';
    rec.edgeStates.e_out_t = 'untaken';
    rec.markSkippedNodes(
      ['cond_inner', 'act_vip', 'act_normal_high'],
      [3, 4, 5, 6],
      ['e_in_t', 'e_in_f', 'e_vip_after', 'e_norm_after']
    );
    rec.nodeStates.act_outer_else = 'taken';
    rec.pushStep({
      kind: 'enter_else',
      lineIndex: 7,
      nodeId: 'act_outer_else',
      edgeIdFromPrev: 'e_out_f',
      title: 'Vào nhánh else lớp ngoài',
      explanation: 'Vì if ngoài Sai, Python không bao giờ kiểm tra if lớp trong.',
    });
    rec.mem.phi_ship = 30000;
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 8,
      nodeId: 'act_outer_else',
      title: 'Gán phí giao hàng 30000đ',
      explanation: 'Đặt phi_ship = 30000.',
      changedVar: 'phi_ship',
    });
    rec.edgeStates.e_else_after = 'taken';
    edgeToAfter = 'e_else_after';
    branchTaken = 'else ngoài (30.000đ)';
  }

  rec.nodeStates.act_after = 'taken';
  rec.consoleOut.push(`Phí giao hàng: ${rec.mem.phi_ship}`);
  rec.pushStep({
    kind: 'exec_stmt',
    lineIndex: 9,
    nodeId: 'act_after',
    edgeIdFromPrev: edgeToAfter,
    title: 'In kết quả phí giao hàng',
    explanation: `In ra màn hình: Phí giao hàng: ${rec.mem.phi_ship}.`,
  });

  rec.edgeStates.e_end = 'taken';
  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 600,
    svgHeight: 570,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: branchTaken,
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount: outerPass ? 2 : 2,
  };
}

/* ============================================================
   5. LOGICAL OPERATORS (and / or / not)
   ============================================================ */
function buildLogicalOps(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  c1: ConditionOverride,
  combinator: LogicCombinator
): CompiledProgramSimulation {
  const tuoi = Number(values.tuoi);
  const diCung = Boolean(values.di_cung_nguoi_lon);
  const coVe = Boolean(values.co_ve);

  const subAge = compareNumbers(tuoi, c1.op, c1.threshold);
  const subGroup = combinator === 'or' ? subAge || diCung : subAge && diCung;
  const finalCond = subGroup && coVe;

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'tuoi', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(tuoi), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'di_cung_nguoi_lon', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: formatPyValue(diCung), kind: 'bool' },
    ], { nodeId: 'assign' }),
    makeLine(3, 0, [
      { text: 'co_ve', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: formatPyValue(coVe), kind: 'bool' },
    ], { nodeId: 'assign' }),
    makeLine(4, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: '(', kind: 'punct' },
      { text: 'tuoi', kind: 'var' },
      { text: ` ${c1.op} `, kind: 'operator' },
      { text: String(c1.threshold), kind: 'number' },
      { text: ` ${combinator} `, kind: 'keyword' },
      { text: 'di_cung_nguoi_lon', kind: 'var' },
      { text: ')', kind: 'punct' },
      { text: ' and ', kind: 'keyword' },
      { text: 'co_ve', kind: 'var' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_1', isConditionLine: true }),
    makeLine(5, 1, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Mời vào phòng chiếu"', kind: 'string' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_true' }),
    makeLine(6, 0, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_else', isElseLine: true }),
    makeLine(7, 1, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Chưa đủ điều kiện vào rạp"', kind: 'string' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_else' }),
  ];

  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 215, y: 12, width: 130, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `tuoi=${tuoi}, di_cung=${formatPyValue(diCung)}`,
      sublabel: `co_ve=${formatPyValue(coVe)}`,
      x: 135,
      y: 72,
      width: 290,
      height: 48,
      lineIndex: 0,
    },
    {
      id: 'cond_1',
      kind: 'decision',
      label: `(tuoi ${c1.op} ${c1.threshold} ${combinator} di_cung) and co_ve?`,
      sublabel: `${formatPyValue(subGroup)} and ${formatPyValue(coVe)} → ${formatPyValue(finalCond)}`,
      x: 105,
      y: 152,
      width: 350,
      height: 78,
      lineIndex: 3,
    },
    {
      id: 'act_true',
      kind: 'action',
      label: 'Nhánh if (Đúng)',
      sublabel: 'In: "Mời vào phòng chiếu"',
      x: 332,
      y: 266,
      width: 236,
      height: 54,
      lineIndex: 4,
    },
    {
      id: 'act_else',
      kind: 'action',
      label: 'Nhánh else (Sai)',
      sublabel: 'In: "Chưa đủ điều kiện vào rạp"',
      x: 16,
      y: 266,
      width: 236,
      height: 54,
      lineIndex: 6,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 215, y: 356, width: 130, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 280 46 L 280 72' },
    { id: 'e_assign', from: 'assign', to: 'cond_1', edgeType: 'next', pathD: 'M 280 120 L 280 152' },
    {
      id: 'e_true',
      from: 'cond_1',
      to: 'act_true',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 455 191 L 482 191 L 482 266',
      labelPos: { x: 482, y: 224 },
    },
    {
      id: 'e_false',
      from: 'cond_1',
      to: 'act_else',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 105 191 L 96 191 L 96 266',
      labelPos: { x: 96, y: 224 },
    },
    {
      id: 'e_t_end',
      from: 'act_true',
      to: 'end',
      edgeType: 'next',
      pathD: 'M 450 320 L 450 373 L 345 373',
    },
    {
      id: 'e_f_end',
      from: 'act_else',
      to: 'end',
      edgeType: 'next',
      pathD: 'M 134 320 L 134 373 L 215 373',
    },
  ];

  const subEvaluations: SubExpressionResult[] = [
    {
      id: 'sub1',
      expression: `tuoi ${c1.op} ${c1.threshold}`,
      substituted: `${tuoi} ${c1.op} ${c1.threshold}`,
      result: subAge,
    },
    {
      id: 'sub2',
      expression: `(tuoi ${c1.op} ${c1.threshold}) ${combinator} di_cung_nguoi_lon`,
      substituted: `${formatPyValue(subAge)} ${combinator} ${formatPyValue(diCung)}`,
      result: subGroup,
    },
    {
      id: 'sub3',
      expression: `(...) and co_ve`,
      substituted: `${formatPyValue(subGroup)} and ${formatPyValue(coVe)}`,
      result: finalCond,
    },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';

  rec.mem.tuoi = tuoi;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Gán biến tuoi',
    explanation: `Đặt tuoi = ${tuoi}.`,
    changedVar: 'tuoi',
  });

  rec.mem.di_cung_nguoi_lon = diCung;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 1,
    nodeId: 'assign',
    title: 'Gán biến di_cung_nguoi_lon',
    explanation: `Đặt di_cung_nguoi_lon = ${formatPyValue(diCung)}.`,
    changedVar: 'di_cung_nguoi_lon',
  });

  rec.mem.co_ve = coVe;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 2,
    nodeId: 'assign',
    title: 'Gán biến co_ve',
    explanation: `Đặt co_ve = ${formatPyValue(coVe)}.`,
    changedVar: 'co_ve',
  });

  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_1 = finalCond ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[3] = {
    text: `${formatPyValue(subGroup)} and ${formatPyValue(coVe)} → ${finalCond ? 'Đúng' : 'Sai'}`,
    result: finalCond,
  };
  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 3,
    nodeId: 'cond_1',
    edgeIdFromPrev: 'e_assign',
    title: 'Phân tích biểu thức logic kết hợp',
    explanation: finalCond
      ? `Biểu thức trong ngoặc cho ${formatPyValue(subGroup)} và co_ve là True → Kết quả cuối cùng True.`
      : `Kết quả cuối cùng là False (${formatPyValue(subGroup)} and ${formatPyValue(coVe)} = False) → Nhảy sang nhánh else.`,
    expression: `(tuoi ${c1.op} ${c1.threshold} ${combinator} di_cung_nguoi_lon) and co_ve`,
    substituted: `(${tuoi} ${c1.op} ${c1.threshold} ${combinator} ${formatPyValue(diCung)}) and ${formatPyValue(coVe)}`,
    condResult: finalCond,
    subEvaluations,
  });

  if (finalCond) {
    rec.edgeStates.e_true = 'taken';
    rec.edgeStates.e_false = 'untaken';
    rec.edgeStates.e_f_end = 'untaken';
    rec.markSkippedNodes(['act_else'], [5, 6]);
    rec.nodeStates.act_true = 'taken';
    rec.consoleOut.push('Mời vào phòng chiếu');
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 4,
      nodeId: 'act_true',
      edgeIdFromPrev: 'e_true',
      title: 'Cho phép vào rạp',
      explanation: 'Điều kiện gộp đạt True, in thông báo mời vào phòng chiếu.',
    });
    rec.edgeStates.e_t_end = 'taken';
  } else {
    rec.edgeStates.e_false = 'taken';
    rec.edgeStates.e_true = 'untaken';
    rec.edgeStates.e_t_end = 'untaken';
    rec.markSkippedNodes(['act_true'], [4]);
    rec.nodeStates.act_else = 'taken';
    rec.pushStep({
      kind: 'enter_else',
      lineIndex: 5,
      nodeId: 'act_else',
      edgeIdFromPrev: 'e_false',
      title: 'Vào nhánh else',
      explanation: 'Biểu thức logic tổng thể cho giá trị False.',
    });
    rec.consoleOut.push('Chưa đủ điều kiện vào rạp');
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 6,
      nodeId: 'act_else',
      title: 'Từ chối vào rạp',
      explanation: 'In thông báo chưa đủ điều kiện vào rạp.',
    });
    rec.edgeStates.e_f_end = 'taken';
  }

  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 580,
    svgHeight: 404,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: finalCond ? 'Nhánh if (Đủ điều kiện)' : 'Nhánh else (Không đủ điều kiện)',
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount: 1,
  };
}

/* ============================================================
   6. CUSTOM BUILDER (x and y)
   ============================================================ */
function buildCustomBuilder(
  scenario: ScenarioDefinition,
  values: VariableValuesMap,
  conds: ConditionOverride[],
  combinator: LogicCombinator
): CompiledProgramSimulation {
  const x = Number(values.x);
  const y = Number(values.y);
  const [cx, cy, celif] = conds;

  const rx = compareNumbers(x, cx.op, cx.threshold);
  const ry = compareNumbers(y, cy.op, cy.threshold);
  const rIf = combinator === 'and' ? rx && ry : rx || ry;
  const rElif = compareNumbers(x, celif.op, celif.threshold);

  const lines: CodeLine[] = [
    makeLine(1, 0, [
      { text: 'x', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(x), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(2, 0, [
      { text: 'y', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: String(y), kind: 'number' },
    ], { nodeId: 'assign' }),
    makeLine(3, 0, [
      { text: 'if ', kind: 'keyword' },
      { text: 'x', kind: 'var' },
      { text: ` ${cx.op} `, kind: 'operator' },
      { text: String(cx.threshold), kind: 'number' },
      { text: ` ${combinator} `, kind: 'keyword' },
      { text: 'y', kind: 'var' },
      { text: ` ${cy.op} `, kind: 'operator' },
      { text: String(cy.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_1', isConditionLine: true }),
    makeLine(4, 1, [
      { text: 'ket_qua', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Nhánh 1 (if)"', kind: 'string' },
    ], { nodeId: 'act_1' }),
    makeLine(5, 0, [
      { text: 'elif ', kind: 'keyword' },
      { text: 'x', kind: 'var' },
      { text: ` ${celif.op} `, kind: 'operator' },
      { text: String(celif.threshold), kind: 'number' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'cond_2', isConditionLine: true }),
    makeLine(6, 1, [
      { text: 'ket_qua', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Nhánh 2 (elif)"', kind: 'string' },
    ], { nodeId: 'act_2' }),
    makeLine(7, 0, [
      { text: 'else', kind: 'keyword' },
      { text: ':', kind: 'punct' },
    ], { nodeId: 'act_else', isElseLine: true }),
    makeLine(8, 1, [
      { text: 'ket_qua', kind: 'var' },
      { text: ' = ', kind: 'operator' },
      { text: '"Nhánh 3 (else)"', kind: 'string' },
    ], { nodeId: 'act_else' }),
    makeLine(9, 0, [
      { text: 'print', kind: 'func' },
      { text: '(', kind: 'punct' },
      { text: '"Kết quả:"', kind: 'string' },
      { text: ', ', kind: 'punct' },
      { text: 'ket_qua', kind: 'var' },
      { text: ')', kind: 'punct' },
    ], { nodeId: 'act_after' }),
  ];

  const flowNodes: FlowNode[] = [
    { id: 'start', kind: 'start', label: 'Bắt đầu', x: 70, y: 12, width: 120, height: 34 },
    {
      id: 'assign',
      kind: 'assign',
      label: `x = ${x}, y = ${y}`,
      x: 35,
      y: 72,
      width: 190,
      height: 42,
      lineIndex: 0,
    },
    {
      id: 'cond_1',
      kind: 'decision',
      label: `x ${cx.op} ${cx.threshold} ${combinator} y ${cy.op} ${cy.threshold}?`,
      sublabel: `${formatPyValue(rx)} ${combinator} ${formatPyValue(ry)}`,
      x: 12,
      y: 146,
      width: 236,
      height: 70,
      lineIndex: 2,
    },
    {
      id: 'act_1',
      kind: 'action',
      label: 'ket_qua = "Nhánh 1 (if)"',
      x: 324,
      y: 155,
      width: 216,
      height: 52,
      lineIndex: 3,
    },
    {
      id: 'cond_2',
      kind: 'decision',
      label: `x ${celif.op} ${celif.threshold}?`,
      sublabel: `${x} ${celif.op} ${celif.threshold}`,
      x: 25,
      y: 258,
      width: 210,
      height: 68,
      lineIndex: 4,
    },
    {
      id: 'act_2',
      kind: 'action',
      label: 'ket_qua = "Nhánh 2 (elif)"',
      x: 324,
      y: 266,
      width: 216,
      height: 52,
      lineIndex: 5,
    },
    {
      id: 'act_else',
      kind: 'action',
      label: 'else: "Nhánh 3 (else)"',
      x: 25,
      y: 368,
      width: 210,
      height: 48,
      lineIndex: 7,
    },
    {
      id: 'act_after',
      kind: 'action',
      label: 'print("Kết quả:", ket_qua)',
      x: 310,
      y: 368,
      width: 244,
      height: 48,
      lineIndex: 8,
    },
    { id: 'end', kind: 'end', label: 'Kết thúc', x: 372, y: 444, width: 120, height: 34 },
  ];

  const flowEdges: FlowEdge[] = [
    { id: 'e_start', from: 'start', to: 'assign', edgeType: 'next', pathD: 'M 130 46 L 130 72' },
    { id: 'e_assign', from: 'assign', to: 'cond_1', edgeType: 'next', pathD: 'M 130 114 L 130 146' },
    {
      id: 'e_1_t',
      from: 'cond_1',
      to: 'act_1',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 248 181 L 324 181',
      labelPos: { x: 286, y: 167 },
    },
    {
      id: 'e_1_f',
      from: 'cond_1',
      to: 'cond_2',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 130 216 L 130 258',
      labelPos: { x: 162, y: 237 },
    },
    {
      id: 'e_2_t',
      from: 'cond_2',
      to: 'act_2',
      label: 'Đúng',
      edgeType: 'true',
      pathD: 'M 235 292 L 324 292',
      labelPos: { x: 280, y: 278 },
    },
    {
      id: 'e_2_f',
      from: 'cond_2',
      to: 'act_else',
      label: 'Sai',
      edgeType: 'false',
      pathD: 'M 130 326 L 130 368',
      labelPos: { x: 162, y: 347 },
    },
    {
      id: 'e_1_after',
      from: 'act_1',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 540 181 L 574 181 L 574 392 L 554 392',
    },
    {
      id: 'e_2_after',
      from: 'act_2',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 540 292 L 574 292 L 574 392 L 554 392',
    },
    {
      id: 'e_else_after',
      from: 'act_else',
      to: 'act_after',
      edgeType: 'next',
      pathD: 'M 235 392 L 310 392',
    },
    { id: 'e_end', from: 'act_after', to: 'end', edgeType: 'next', pathD: 'M 432 416 L 432 444' },
  ];

  const subIf: SubExpressionResult[] = [
    { id: 'sx', expression: `x ${cx.op} ${cx.threshold}`, substituted: `${x} ${cx.op} ${cx.threshold}`, result: rx },
    { id: 'sy', expression: `y ${cy.op} ${cy.threshold}`, substituted: `${y} ${cy.op} ${cy.threshold}`, result: ry },
    {
      id: 'scomb',
      expression: `(x...) ${combinator} (y...)`,
      substituted: `${formatPyValue(rx)} ${combinator} ${formatPyValue(ry)}`,
      result: rIf,
    },
  ];

  const rec = new TraceRecorder(flowNodes.map((n) => n.id), flowEdges.map((e) => e.id));
  rec.nodeStates.start = 'taken';
  rec.edgeStates.e_start = 'taken';
  rec.nodeStates.assign = 'taken';

  rec.mem.x = x;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 0,
    nodeId: 'assign',
    edgeIdFromPrev: 'e_start',
    title: 'Gán giá trị x',
    explanation: `Đặt x = ${x}.`,
    changedVar: 'x',
  });

  rec.mem.y = y;
  rec.pushStep({
    kind: 'assign',
    lineIndex: 1,
    nodeId: 'assign',
    title: 'Gán giá trị y',
    explanation: `Đặt y = ${y}.`,
    changedVar: 'y',
  });

  rec.edgeStates.e_assign = 'taken';
  rec.nodeStates.cond_1 = rIf ? 'taken' : 'false';
  rec.evaluatedCount += 1;
  rec.badges[2] = { text: `${formatPyValue(rx)} ${combinator} ${formatPyValue(ry)} → ${rIf ? 'Đúng' : 'Sai'}`, result: rIf };
  rec.pushStep({
    kind: 'eval_cond',
    lineIndex: 2,
    nodeId: 'cond_1',
    edgeIdFromPrev: 'e_assign',
    title: 'Kiểm tra biểu thức if tùy chỉnh',
    explanation: rIf
      ? `Cả biểu thức trả về True → Vào Nhánh 1 (if).`
      : `Biểu thức trả về False → Chuyển xuống kiểm tra elif.`,
    expression: `x ${cx.op} ${cx.threshold} ${combinator} y ${cy.op} ${cy.threshold}`,
    substituted: `${x} ${cx.op} ${cx.threshold} ${combinator} ${y} ${cy.op} ${cy.threshold}`,
    condResult: rIf,
    subEvaluations: subIf,
  });

  let edgeToAfter = 'e_1_after';
  let branchLabel = 'Nhánh 1 (if)';

  if (rIf) {
    rec.edgeStates.e_1_t = 'taken';
    rec.edgeStates.e_1_f = 'untaken';
    rec.nodeStates.act_1 = 'taken';
    rec.markSkippedNodes(['cond_2', 'act_2', 'act_else'], [4, 5, 6, 7], ['e_2_t', 'e_2_f', 'e_2_after', 'e_else_after']);
    rec.mem.ket_qua = 'Nhánh 1 (if)';
    rec.pushStep({
      kind: 'exec_stmt',
      lineIndex: 3,
      nodeId: 'act_1',
      edgeIdFromPrev: 'e_1_t',
      title: 'Thực thi Nhánh 1 (if)',
      explanation: 'Gán ket_qua = "Nhánh 1 (if)".',
      changedVar: 'ket_qua',
    });
    rec.edgeStates.e_1_after = 'taken';
  } else {
    rec.edgeStates.e_1_f = 'taken';
    rec.edgeStates.e_1_t = 'untaken';
    rec.markSkippedNodes(['act_1'], [3], ['e_1_after']);

    rec.nodeStates.cond_2 = rElif ? 'taken' : 'false';
    rec.evaluatedCount += 1;
    rec.badges[4] = { text: `${x} ${celif.op} ${celif.threshold} → ${rElif ? 'Đúng' : 'Sai'}`, result: rElif };
    rec.pushStep({
      kind: 'eval_cond',
      lineIndex: 4,
      nodeId: 'cond_2',
      edgeIdFromPrev: 'e_1_f',
      title: 'Kiểm tra biểu thức elif',
      explanation: rElif
        ? `${x} ${celif.op} ${celif.threshold} là Đúng → Vào Nhánh 2 (elif).`
        : `${x} ${celif.op} ${celif.threshold} là Sai → Rơi vào Nhánh 3 (else).`,
      expression: `x ${celif.op} ${celif.threshold}`,
      substituted: `${x} ${celif.op} ${celif.threshold}`,
      condResult: rElif,
    });

    if (rElif) {
      rec.edgeStates.e_2_t = 'taken';
      rec.edgeStates.e_2_f = 'untaken';
      rec.markSkippedNodes(['act_else'], [6, 7], ['e_else_after']);
      rec.nodeStates.act_2 = 'taken';
      rec.mem.ket_qua = 'Nhánh 2 (elif)';
      rec.pushStep({
        kind: 'exec_stmt',
        lineIndex: 5,
        nodeId: 'act_2',
        edgeIdFromPrev: 'e_2_t',
        title: 'Thực thi Nhánh 2 (elif)',
        explanation: 'Gán ket_qua = "Nhánh 2 (elif)".',
        changedVar: 'ket_qua',
      });
      rec.edgeStates.e_2_after = 'taken';
      edgeToAfter = 'e_2_after';
      branchLabel = 'Nhánh 2 (elif)';
    } else {
      rec.edgeStates.e_2_f = 'taken';
      rec.edgeStates.e_2_t = 'untaken';
      rec.markSkippedNodes(['act_2'], [5], ['e_2_after']);
      rec.nodeStates.act_else = 'taken';
      rec.pushStep({
        kind: 'enter_else',
        lineIndex: 6,
        nodeId: 'act_else',
        edgeIdFromPrev: 'e_2_f',
        title: 'Vào nhánh else',
        explanation: 'Cả if và elif đều Sai.',
      });
      rec.mem.ket_qua = 'Nhánh 3 (else)';
      rec.pushStep({
        kind: 'exec_stmt',
        lineIndex: 7,
        nodeId: 'act_else',
        title: 'Thực thi Nhánh 3 (else)',
        explanation: 'Gán ket_qua = "Nhánh 3 (else)".',
        changedVar: 'ket_qua',
      });
      rec.edgeStates.e_else_after = 'taken';
      edgeToAfter = 'e_else_after';
      branchLabel = 'Nhánh 3 (else)';
    }
  }

  rec.nodeStates.act_after = 'taken';
  rec.consoleOut.push(`Kết quả: ${rec.mem.ket_qua}`);
  rec.pushStep({
    kind: 'exec_stmt',
    lineIndex: 8,
    nodeId: 'act_after',
    edgeIdFromPrev: edgeToAfter,
    title: 'In kết quả cuối cùng',
    explanation: `In ra màn hình: Kết quả: ${rec.mem.ket_qua}.`,
  });

  rec.edgeStates.e_end = 'taken';
  rec.nodeStates.end = 'taken';

  return {
    scenario,
    lines,
    flowNodes,
    flowEdges,
    svgWidth: 590,
    svgHeight: 492,
    trace: rec.steps,
    finalConsole: [...rec.consoleOut],
    finalBranchLabel: branchLabel,
    evaluatedConditionsCount: rec.evaluatedCount,
    skippedBranchesCount: 2,
  };
}
