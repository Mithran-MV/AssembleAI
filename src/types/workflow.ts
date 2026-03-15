import type { Edge, Node } from "reactflow";

export type BuilderNodeType =
  | "file_input"
  | "text_input"
  | "ocr"
  | "nlp"
  | "llm"
  | "rules"
  | "rubric"
  | "output";

export type BuilderNodeCategory = "input" | "processing" | "control" | "output";

export type BuilderNodeConfig = {
  acceptedTypes?: string[];
  allowMultiple?: boolean;
  promptHint?: string;
  language?: string;
  extractionMode?: string;
  taskType?: string;
  contextInstructions?: string;
  ruleText?: string;
  strictMode?: boolean;
  maxMarks?: number;
  criteria?: string[];
  weightings?: string;
  systemInstruction?: string;
  outputStyle?: string;
  responseMode?: string;
  resultFormat?: string;
  showExplanation?: boolean;
};

export type BuilderNodeData = {
  type: BuilderNodeType;
  title: string;
  description: string;
  category: BuilderNodeCategory;
  accent: string;
  stats: string;
  stageLabel: string;
  preview: string;
  config: BuilderNodeConfig;
};

export type BuilderFlowNode = Node<BuilderNodeData>;
export type BuilderFlowEdge = Edge;

export type WorkflowSummary = {
  id: string;
  name: string;
  description: string;
  status: "Draft" | "Published" | "Reviewing";
  owner: string;
  updatedAt: string;
  runCount: number;
  reviewRate: string;
  nodeCount: number;
  successRate: string;
  liveSignal: string;
};

export type TemplateCard = {
  id: string;
  name: string;
  category: string;
  description: string;
  metric: string;
  nodes: string[];
  audience: string;
};

export type DashboardRun = {
  id: string;
  workflow: string;
  status: "Completed" | "Running" | "Needs review";
  duration: string;
  summary: string;
  createdAt: string;
  operator: string;
  output: string;
};

export type ReviewItem = {
  id: string;
  workflow: string;
  student: string;
  priority: "High" | "Medium" | "Low";
  reason: string;
  eta: string;
};

export type StatCard = {
  label: string;
  value: string;
  change: string;
  tone: "primary" | "success" | "warning";
  detail: string;
};

export type WorkbenchStep = {
  id: string;
  label: string;
  detail: string;
  status: "idle" | "running" | "complete";
  output?: string;
  duration?: string;
};

export type WorkbenchResult = {
  extractedText: string;
  score: string;
  confidence: string;
  expectedAnswer: string;
  rubricBreakdown: Array<{ criterion: string; mark: string; note: string }>;
  policyFlags: string[];
  strengths: string[];
  mistakes: string[];
  suggestions: string[];
  finalSummary: string;
};

export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};
