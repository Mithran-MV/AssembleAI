import {
  AudioLines,
  Binary,
  Bot,
  BrainCircuit,
  FileInput,
  FileOutput,
  FileSearch,
  Scale,
  ScanText,
  Sparkles,
  TextCursorInput,
} from "lucide-react";

import type {
  BuilderFlowEdge,
  BuilderFlowNode,
  BuilderNodeCategory,
  BuilderNodeConfig,
  BuilderNodeType,
  ChatMessage,
  DashboardRun,
  ReviewItem,
  StatCard,
  TemplateCard,
  WorkbenchResult,
  WorkbenchStep,
  WorkflowSummary,
} from "@/types/workflow";

type NodeMeta = {
  label: string;
  description: string;
  category: BuilderNodeCategory;
  accent: string;
  accentStrong: string;
  chipClass: string;
  iconClass: string;
  icon: typeof FileInput;
  stats: string;
  preview: string;
  defaultConfig: BuilderNodeConfig;
};

export const nodeCatalog: Record<BuilderNodeType, NodeMeta> = {
  file_input: {
    label: "File Input",
    description: "Accept PDF, DOCX, or image submissions from students.",
    category: "input",
    accent: "from-sky-500/30 via-blue-500/20 to-indigo-500/10",
    accentStrong: "from-sky-400/30 via-blue-400/18 to-sky-500/8",
    chipClass: "border-sky-400/20 bg-sky-400/10 text-sky-100",
    iconClass: "text-sky-200",
    icon: FileInput,
    stats: "PDF · DOCX · JPG",
    preview: "Scanned paper packet with handwriting and diagrams.",
    defaultConfig: { acceptedTypes: ["pdf", "docx", "jpg"], allowMultiple: false },
  },
  text_input: {
    label: "Text Input",
    description: "Capture pasted answers, prompts, or manual notes.",
    category: "input",
    accent: "from-cyan-500/30 via-sky-500/15 to-transparent",
    accentStrong: "from-cyan-400/28 via-sky-400/16 to-cyan-500/6",
    chipClass: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
    iconClass: "text-cyan-200",
    icon: TextCursorInput,
    stats: "Short + long form",
    preview: "Paste expected answer, examiner note, or prompt context.",
    defaultConfig: { promptHint: "Paste expected answer or context notes." },
  },
  ocr: {
    label: "OCR",
    description: "Extract clean text from answer sheets and scans.",
    category: "processing",
    accent: "from-violet-500/30 via-fuchsia-500/15 to-transparent",
    accentStrong: "from-violet-400/28 via-fuchsia-400/16 to-violet-500/6",
    chipClass: "border-violet-400/20 bg-violet-400/10 text-violet-100",
    iconClass: "text-violet-200",
    icon: ScanText,
    stats: "98.2% field capture",
    preview: "Detected headings, answer blocks, and margin annotations.",
    defaultConfig: { language: "English", extractionMode: "Structured" },
  },
  nlp: {
    label: "NLP",
    description: "Normalize, segment, and label answer structure.",
    category: "processing",
    accent: "from-indigo-500/30 via-blue-500/15 to-transparent",
    accentStrong: "from-indigo-400/28 via-blue-400/16 to-indigo-500/6",
    chipClass: "border-indigo-400/20 bg-indigo-400/10 text-indigo-100",
    iconClass: "text-indigo-200",
    icon: BrainCircuit,
    stats: "Entities · concepts",
    preview: "Terminology mapped to curriculum concepts and answer structure.",
    defaultConfig: {
      taskType: "Answer understanding",
      contextInstructions: "Identify scientific terminology and core reasoning steps.",
    },
  },
  llm: {
    label: "GPT / LLM",
    description: "Generate feedback, summaries, and grounded explanations.",
    category: "processing",
    accent: "from-fuchsia-500/30 via-violet-500/20 to-transparent",
    accentStrong: "from-fuchsia-400/28 via-violet-400/18 to-fuchsia-500/6",
    chipClass: "border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-100",
    iconClass: "text-fuchsia-200",
    icon: Bot,
    stats: "Grounded response",
    preview: "Drafting evidence-backed feedback with rubric references only.",
    defaultConfig: {
      systemInstruction:
        "Generate concise examiner feedback grounded only in rubric evidence and extracted answer text.",
      outputStyle: "Supportive evaluator",
      responseMode: "Structured summary",
    },
  },
  rules: {
    label: "Rules / Constraints",
    description: "Enforce hard constraints before scoring or feedback.",
    category: "control",
    accent: "from-amber-400/30 via-orange-500/15 to-transparent",
    accentStrong: "from-amber-300/30 via-orange-400/18 to-amber-500/6",
    chipClass: "border-amber-400/20 bg-amber-400/10 text-amber-100",
    iconClass: "text-amber-200",
    icon: Scale,
    stats: "Guardrails active",
    preview: "Score caps and curriculum constraints applied before final grading.",
    defaultConfig: {
      ruleText:
        "Do not award full marks if the answer omits the definition of photosynthesis or misses the balanced equation.",
      strictMode: true,
    },
  },
  rubric: {
    label: "Rubric Scoring",
    description: "Assign marks using weighted evaluation criteria.",
    category: "control",
    accent: "from-emerald-500/30 via-lime-400/10 to-transparent",
    accentStrong: "from-emerald-400/30 via-lime-300/14 to-emerald-500/6",
    chipClass: "border-emerald-400/20 bg-emerald-400/10 text-emerald-100",
    iconClass: "text-emerald-200",
    icon: Binary,
    stats: "Weighted grading",
    preview: "Criterion scores weighted across completeness and terminology.",
    defaultConfig: {
      maxMarks: 10,
      criteria: ["Concept accuracy", "Use of terminology", "Completeness", "Clarity"],
      weightings: "3,3,2,2",
    },
  },
  output: {
    label: "Result Output",
    description: "Package the final score, rationale, and summary.",
    category: "output",
    accent: "from-cyan-400/30 via-emerald-400/15 to-transparent",
    accentStrong: "from-teal-300/30 via-cyan-300/16 to-emerald-400/6",
    chipClass: "border-teal-300/20 bg-teal-300/10 text-teal-100",
    iconClass: "text-teal-200",
    icon: FileOutput,
    stats: "JSON + report",
    preview: "Final scorecard, notes, and reviewer-ready summary package.",
    defaultConfig: { resultFormat: "Evaluation card", showExplanation: true },
  },
};

export const heroWorkflowHighlights = [
  "Design with drag-and-drop blocks instead of glue code.",
  "Audit every stage from OCR extraction to rubric-backed scoring.",
  "Ship review-ready outputs with grounded evaluator feedback.",
];

export const dashboardStats: StatCard[] = [
  {
    label: "Active workflows",
    value: "12",
    change: "+3 this month",
    tone: "primary",
    detail: "Education, finance, admissions, and support templates currently in circulation.",
  },
  {
    label: "Avg. grading time",
    value: "2m 14s",
    change: "41% faster",
    tone: "success",
    detail: "Measured from upload through rubric output across the paper-evaluation workspace.",
  },
  {
    label: "Needs review",
    value: "08",
    change: "2 urgent",
    tone: "warning",
    detail: "Runs with policy conflicts, low-confidence extraction, or rubric disagreement.",
  },
];

export const workflowTemplates: TemplateCard[] = [
  {
    id: "paper-eval",
    name: "Paper Evaluation AI",
    category: "Education",
    description: "Evaluate answer sheets with OCR, rubric scoring, and grounded feedback.",
    metric: "Cuts review time by 52%",
    nodes: ["File Input", "OCR", "NLP", "Rules", "Rubric", "GPT", "Output"],
    audience: "Assessment teams",
  },
  {
    id: "admissions",
    name: "Admissions Document Processor",
    category: "Operations",
    description: "Extract structured data, validate completeness, and summarize applicant files.",
    metric: "Review pack in 90 seconds",
    nodes: ["File Input", "OCR", "NLP", "Rules", "Output"],
    audience: "Admissions officers",
  },
  {
    id: "invoice",
    name: "Invoice Extraction Flow",
    category: "Finance",
    description: "Capture vendor, totals, due dates, and missing fields before ERP sync.",
    metric: "97% field accuracy",
    nodes: ["File Input", "OCR", "Rules", "Output"],
    audience: "Finance ops",
  },
  {
    id: "id-verification",
    name: "ID Verification Flow",
    category: "Trust",
    description: "Validate ID text fields and confidence thresholds before manual review.",
    metric: "Reduces review backlog 33%",
    nodes: ["File Input", "OCR", "Rules", "Output"],
    audience: "Risk and compliance",
  },
  {
    id: "helpdesk",
    name: "Helpdesk Assistant Workflow",
    category: "Support",
    description: "Classify tickets, apply rules, and generate reply drafts with escalation hints.",
    metric: "Triages in 12 seconds",
    nodes: ["Text Input", "NLP", "GPT", "Output"],
    audience: "Support operations",
  },
];

export const recentWorkflows: WorkflowSummary[] = [
  {
    id: "wf-paper-eval",
    name: "Semester 2 Paper Evaluation",
    description:
      "Scores biology answer sheets, applies curriculum rules, and drafts examiner-ready feedback.",
    status: "Published",
    owner: "Assessment Ops",
    updatedAt: "12 minutes ago",
    runCount: 148,
    reviewRate: "14% HITL",
    nodeCount: 7,
    successRate: "98.4%",
    liveSignal: "Healthy queue",
  },
  {
    id: "wf-admissions",
    name: "Admissions Intake Screening",
    description: "Extracts academic records and flags incomplete submissions for manual review.",
    status: "Draft",
    owner: "Admissions",
    updatedAt: "2 hours ago",
    runCount: 34,
    reviewRate: "21% escalation",
    nodeCount: 5,
    successRate: "93.2%",
    liveSignal: "Waiting on policy revision",
  },
  {
    id: "wf-invoice",
    name: "Invoice Exception Catcher",
    description: "Normalizes invoices, checks policy thresholds, and formats finance payloads.",
    status: "Reviewing",
    owner: "Finance Automation",
    updatedAt: "Yesterday",
    runCount: 402,
    reviewRate: "6% review",
    nodeCount: 4,
    successRate: "99.1%",
    liveSignal: "Live in finance pilot",
  },
];

export const recentRuns: DashboardRun[] = [
  {
    id: "RUN-2041",
    workflow: "Semester 2 Paper Evaluation",
    status: "Completed",
    duration: "01m 52s",
    summary: "Student response scored 6.5/10 with two rubric misses and one policy note.",
    createdAt: "Just now",
    operator: "Auto-run via demo workbench",
    output: "Feedback draft sent to reviewer queue with marked evidence.",
  },
  {
    id: "RUN-2039",
    workflow: "Admissions Intake Screening",
    status: "Needs review",
    duration: "00m 48s",
    summary: "Transcript missing official seal. Confidence threshold fell below 0.82.",
    createdAt: "18 minutes ago",
    operator: "Admissions intake batch",
    output: "Escalated to manual verification with extracted metadata attached.",
  },
  {
    id: "RUN-2034",
    workflow: "Invoice Exception Catcher",
    status: "Running",
    duration: "00m 21s",
    summary: "OCR complete. Awaiting rule evaluation for tax mismatch.",
    createdAt: "32 minutes ago",
    operator: "Finance exception watcher",
    output: "Pending output package while vendor tax code is re-checked.",
  },
];

export const pendingReviews: ReviewItem[] = [
  {
    id: "REV-311",
    workflow: "Semester 2 Paper Evaluation",
    student: "A. Krishnan",
    priority: "High",
    reason: "Rubric conflict between concept accuracy and completeness.",
    eta: "Review within 15m",
  },
  {
    id: "REV-308",
    workflow: "Admissions Intake Screening",
    student: "J. Morales",
    priority: "Medium",
    reason: "Signature confidence below acceptance threshold.",
    eta: "Review within 1h",
  },
];

export const builderPresetNodes: BuilderFlowNode[] = [
  {
    id: "file-input-1",
    type: "workflowNode",
    position: { x: 60, y: 160 },
    data: {
      type: "file_input",
      title: nodeCatalog.file_input.label,
      description: nodeCatalog.file_input.description,
      category: nodeCatalog.file_input.category,
      accent: nodeCatalog.file_input.accent,
      stats: nodeCatalog.file_input.stats,
      stageLabel: "Stage 01",
      preview: nodeCatalog.file_input.preview,
      config: nodeCatalog.file_input.defaultConfig,
    },
  },
  {
    id: "ocr-1",
    type: "workflowNode",
    position: { x: 310, y: 160 },
    data: {
      type: "ocr",
      title: nodeCatalog.ocr.label,
      description: nodeCatalog.ocr.description,
      category: nodeCatalog.ocr.category,
      accent: nodeCatalog.ocr.accent,
      stats: nodeCatalog.ocr.stats,
      stageLabel: "Stage 02",
      preview: nodeCatalog.ocr.preview,
      config: nodeCatalog.ocr.defaultConfig,
    },
  },
  {
    id: "nlp-1",
    type: "workflowNode",
    position: { x: 560, y: 160 },
    data: {
      type: "nlp",
      title: nodeCatalog.nlp.label,
      description: nodeCatalog.nlp.description,
      category: nodeCatalog.nlp.category,
      accent: nodeCatalog.nlp.accent,
      stats: nodeCatalog.nlp.stats,
      stageLabel: "Stage 03",
      preview: nodeCatalog.nlp.preview,
      config: nodeCatalog.nlp.defaultConfig,
    },
  },
  {
    id: "rules-1",
    type: "workflowNode",
    position: { x: 810, y: 160 },
    data: {
      type: "rules",
      title: nodeCatalog.rules.label,
      description: nodeCatalog.rules.description,
      category: nodeCatalog.rules.category,
      accent: nodeCatalog.rules.accent,
      stats: nodeCatalog.rules.stats,
      stageLabel: "Stage 04",
      preview: nodeCatalog.rules.preview,
      config: nodeCatalog.rules.defaultConfig,
    },
  },
  {
    id: "rubric-1",
    type: "workflowNode",
    position: { x: 1060, y: 160 },
    data: {
      type: "rubric",
      title: nodeCatalog.rubric.label,
      description: nodeCatalog.rubric.description,
      category: nodeCatalog.rubric.category,
      accent: nodeCatalog.rubric.accent,
      stats: nodeCatalog.rubric.stats,
      stageLabel: "Stage 05",
      preview: nodeCatalog.rubric.preview,
      config: nodeCatalog.rubric.defaultConfig,
    },
  },
  {
    id: "llm-1",
    type: "workflowNode",
    position: { x: 1310, y: 160 },
    data: {
      type: "llm",
      title: nodeCatalog.llm.label,
      description: nodeCatalog.llm.description,
      category: nodeCatalog.llm.category,
      accent: nodeCatalog.llm.accent,
      stats: nodeCatalog.llm.stats,
      stageLabel: "Stage 06",
      preview: nodeCatalog.llm.preview,
      config: nodeCatalog.llm.defaultConfig,
    },
  },
  {
    id: "output-1",
    type: "workflowNode",
    position: { x: 1560, y: 160 },
    data: {
      type: "output",
      title: nodeCatalog.output.label,
      description: nodeCatalog.output.description,
      category: nodeCatalog.output.category,
      accent: nodeCatalog.output.accent,
      stats: nodeCatalog.output.stats,
      stageLabel: "Stage 07",
      preview: nodeCatalog.output.preview,
      config: nodeCatalog.output.defaultConfig,
    },
  },
];

export const builderPresetEdges: BuilderFlowEdge[] = [
  ["file-input-1", "ocr-1"],
  ["ocr-1", "nlp-1"],
  ["nlp-1", "rules-1"],
  ["rules-1", "rubric-1"],
  ["rubric-1", "llm-1"],
  ["llm-1", "output-1"],
].map(([source, target], index) => ({
  id: `edge-${index + 1}`,
  source,
  target,
  animated: true,
  style: { stroke: "#4fd1ff", strokeWidth: 2.2 },
}));

export const builderExecutionFeed = [
  {
    label: "OCR extraction confidence",
    value: "94.7%",
    detail: "Detected 4 short-answer sections, 1 diagram caption, and reconstructed answer order correctly.",
  },
  {
    label: "Rule conflict scan",
    value: "1 policy note",
    detail: "Balanced equation missing in section B, so scoring policy caps the answer at 8/10 before LLM feedback.",
  },
  {
    label: "GPT feedback quality",
    value: "Grounded",
    detail: "Feedback references rubric evidence and extracted phrases only, without unsupported claims.",
  },
];

export const workbenchStepsBase: WorkbenchStep[] = [
  {
    id: "input",
    label: "Input received",
    detail: "Biology answer sheet uploaded for evaluation.",
    status: "idle",
    duration: "4s",
  },
  {
    id: "ocr",
    label: "OCR extracted text",
    detail: "Handwritten sections normalized and reading order reconstructed.",
    status: "idle",
    duration: "18s",
  },
  {
    id: "nlp",
    label: "NLP structured content",
    detail: "Key entities, definitions, and missing concepts identified.",
    status: "idle",
    duration: "14s",
  },
  {
    id: "rules",
    label: "Rules applied",
    detail: "Curriculum constraints and marking policy checks completed.",
    status: "idle",
    duration: "6s",
  },
  {
    id: "rubric",
    label: "Rubric scoring generated",
    detail: "Criterion-by-criterion grading finished with weighted totals.",
    status: "idle",
    duration: "9s",
  },
  {
    id: "llm",
    label: "GPT feedback drafted",
    detail: "Examiner-ready comments grounded to rubric evidence.",
    status: "idle",
    duration: "21s",
  },
  {
    id: "output",
    label: "Final output assembled",
    detail: "Scorecard, feedback, and recommended next actions prepared.",
    status: "idle",
    duration: "3s",
  },
];

export const demoWorkbenchResult: WorkbenchResult = {
  extractedText:
    "Photosynthesis is the process by which green plants use sunlight to prepare food from carbon dioxide and water. Chlorophyll traps sunlight. Oxygen is released during the process. The student identifies the right inputs and output conceptually but does not provide the balanced equation or explain glucose formation clearly.",
  score: "6 / 10",
  confidence: "0.91 grounded confidence",
  expectedAnswer:
    "Photosynthesis is the process by which chlorophyll-containing plants convert carbon dioxide and water into glucose using sunlight, releasing oxygen. Balanced equation: 6CO2 + 6H2O -> C6H12O6 + 6O2.",
  rubricBreakdown: [
    {
      criterion: "Concept accuracy",
      mark: "2.5 / 3",
      note: "Core idea is correct, but explanation of glucose formation is incomplete.",
    },
    {
      criterion: "Use of terminology",
      mark: "1.5 / 3",
      note: "Uses chlorophyll and sunlight correctly, but misses 'glucose' and 'carbon fixation'.",
    },
    {
      criterion: "Completeness",
      mark: "1 / 2",
      note: "Balanced equation and one required step are missing.",
    },
    {
      criterion: "Clarity",
      mark: "1 / 2",
      note: "Answer is understandable but would benefit from a structured explanation.",
    },
  ],
  policyFlags: [
    "Balanced equation missing, so the answer cannot receive full marks.",
    "Terminology threshold not met for glucose formation and carbon fixation.",
  ],
  strengths: [
    "Understands that sunlight and chlorophyll are central to the process.",
    "Correctly notes that oxygen is released during photosynthesis.",
  ],
  mistakes: [
    "Did not include the balanced chemical equation for photosynthesis.",
    "Missed how carbon dioxide is converted into glucose.",
    "Explanation lacks sequence and could be more structured.",
  ],
  suggestions: [
    "Memorize the balanced equation and include it whenever asked to define the process.",
    "Use a three-step structure: inputs, process, outputs.",
    "Mention glucose explicitly as the food produced by the plant.",
  ],
  finalSummary:
    "The answer demonstrates partial conceptual understanding but misses key rubric requirements, especially completeness and scientific terminology. Suitable for 6/10 with targeted feedback.",
};

export const workbenchSuggestedQuestions = [
  "Why was this answer given 6/10?",
  "Show rubric breakdown",
  "How can the student improve?",
  "Compare with expected answer",
];

export const workbenchChatSeed: ChatMessage[] = [
  {
    id: "assistant-1",
    role: "assistant",
    content:
      "I’m grounded to the current run only. Ask about rubric reasoning, extracted evidence, the expected answer, or how the student can improve.",
  },
];

export const landingFeatureCards = [
  {
    title: "Composable AI pipeline blocks",
    description:
      "Blend OCR, NLP, rules, rubric scoring, and LLM generation into one visual flow with typed node settings.",
    icon: Sparkles,
  },
  {
    title: "Auditable runtime visibility",
    description:
      "Trace every stage with execution previews, grounded outputs, and review-ready explanations for stakeholders.",
    icon: AudioLines,
  },
  {
    title: "Template-first delivery",
    description:
      "Start from production-shaped templates for education, finance, admissions, and support use cases.",
    icon: FileSearch,
  },
];
