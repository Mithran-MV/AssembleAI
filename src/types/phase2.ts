import { z } from "zod";

import type { BuilderFlowEdge, BuilderFlowNode } from "@/types/workflow";

export const runStatusSchema = z.enum(["completed", "running", "needs_review", "failed"]);
export const reviewStatusSchema = z.enum(["not_requested", "pending", "approved", "revise", "rejected"]);
export const stageStatusSchema = z.enum(["pending", "running", "completed", "warning", "failed"]);
export const prioritySchema = z.enum(["critical", "high", "medium", "low"]);
export const confidenceLabelSchema = z.enum(["high", "medium", "low", "needs_review"]);
export const reviewSignalSeveritySchema = z.enum(["info", "warning", "critical"]);
export const reviewActionSchema = z.enum(["approve", "revise", "reject"]);
export const flagCategorySchema = z.enum([
  "low_confidence",
  "rule_conflict",
  "rubric_ambiguity",
  "incomplete_output",
  "manual",
]);
export const answerStyleSchema = z.enum(["direct", "comparison", "explanation", "review_guidance"]);

export const workflowAssetSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["pdf", "docx", "image", "text"]),
  sizeLabel: z.string(),
  uploadedAt: z.string(),
  pageCount: z.number().optional(),
  preview: z.string(),
});

export const runInputFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["pdf", "docx", "image", "text"]),
  sizeLabel: z.string(),
  uploadedAt: z.string(),
  mimeType: z.string().optional(),
  sizeBytes: z.number().optional(),
});

export const rubricCriterionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  maxScore: z.number(),
  weight: z.number(),
  expectedSignals: z.array(z.string()),
});

export const structuredAnswerSchema = z.object({
  section: z.string(),
  summary: z.string(),
  evidence: z.array(z.string()),
});

export const appliedRuleSchema = z.object({
  id: z.string(),
  rule: z.string(),
  outcome: z.enum(["applied", "warning", "clear"]),
  impact: z.string(),
});

export const evidenceAnchorSchema = z.object({
  id: z.string(),
  label: z.string(),
  sourceText: z.string(),
  stageId: z.string(),
});

export const criterionScoreSchema = z.object({
  criterionId: z.string(),
  title: z.string(),
  score: z.number(),
  maxScore: z.number(),
  rationale: z.string(),
  matchedEvidence: z.array(z.string()),
  missingEvidence: z.array(z.string()),
  reasoningSteps: z.array(z.string()),
});

export const improvementPlanItemSchema = z.object({
  step: z.string(),
  whyItMatters: z.string(),
});

export const evaluationFeedbackSchema = z.object({
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  missingConcepts: z.array(z.string()),
  ruleViolations: z.array(z.string()),
  improvementSuggestions: z.array(z.string()),
  improvementPlan: z.array(improvementPlanItemSchema),
  teacherFacingNotes: z.array(z.string()),
});

export const confidenceFactorSchema = z.object({
  factor: z.string(),
  effect: z.enum(["positive", "negative", "neutral"]),
  detail: z.string(),
});

export const evaluationConfidenceSchema = z.object({
  score: z.number().min(0).max(1),
  label: confidenceLabelSchema,
  rationale: z.string(),
  factors: z.array(confidenceFactorSchema),
});

export const reviewSignalSchema = z.object({
  id: z.string(),
  label: z.string(),
  severity: reviewSignalSeveritySchema,
  reason: z.string(),
});

export const reviewReadyDecisionSchema = z.object({
  proposedAction: reviewActionSchema,
  reviewerChecklist: z.array(z.string()),
});

export const evaluationScoringSchema = z.object({
  overallScore: z.number(),
  maxMarks: z.number(),
  criterionScores: z.array(criterionScoreSchema),
});

export const evaluationResultSchema = z.object({
  runId: z.string(),
  workflowId: z.string(),
  workflowVersion: z.string(),
  inputSummary: z.string(),
  extractedText: z.string(),
  expectedAnswerSummary: z.string(),
  structuredAnswers: z.array(structuredAnswerSchema),
  appliedRules: z.array(appliedRuleSchema),
  evidenceAnchors: z.array(evidenceAnchorSchema),
  rubric: z.object({
    maxMarks: z.number(),
    criteria: z.array(rubricCriterionSchema),
  }),
  scoring: evaluationScoringSchema,
  feedback: evaluationFeedbackSchema,
  finalSummary: z.string(),
  evaluatorSummary: z.string(),
  confidence: evaluationConfidenceSchema,
  reviewSignals: z.array(reviewSignalSchema),
  reviewRecommendation: z.string(),
  reviewReadyDecision: reviewReadyDecisionSchema,
  needsHumanReview: z.boolean(),
  reviewReason: z.string().nullable(),
  timestamps: z.object({
    startedAt: z.string(),
    completedAt: z.string(),
  }),
});

export const executionTraceStageSchema = z.object({
  id: z.string(),
  label: z.string(),
  status: stageStatusSchema,
  summary: z.string(),
  outputTitle: z.string(),
  outputPreview: z.string(),
  startedAt: z.string(),
  completedAt: z.string(),
  durationMs: z.number(),
  warnings: z.array(z.string()),
});

export const workflowRunRecordSchema = z.object({
  id: z.string(),
  workflowId: z.string(),
  workflowName: z.string(),
  workflowVersion: z.string(),
  status: runStatusSchema,
  reviewStatus: reviewStatusSchema,
  createdAt: z.string(),
  durationMs: z.number(),
  confidenceScore: z.number(),
  source: z.enum(["openai", "fallback"]),
  asset: workflowAssetSchema,
  inputText: z.string(),
  trace: z.array(executionTraceStageSchema),
  result: evaluationResultSchema,
});

export const runChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

export const chatResponseSchema = z.object({
  answer: z.string(),
  answerStyle: answerStyleSchema,
  groundedToRunId: z.string(),
  citationsToRunSections: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  suggestedNextQuestions: z.array(z.string()),
});

export const evaluationRequestSchema = z.object({
  workflowId: z.string(),
  workflowName: z.string(),
  workflowVersion: z.string(),
  inputText: z.string(),
  fileName: z.string().optional(),
  assetKind: z.enum(["pdf", "docx", "image", "text"]),
  expectedAnswer: z.string().optional(),
  teacherInstructions: z.string().optional(),
  rules: z.array(z.string()),
  rubric: z.object({
    maxMarks: z.number(),
    criteria: z.array(rubricCriterionSchema),
  }),
});

export const chatRequestSchema = z.object({
  runId: z.string(),
  question: z.string(),
  messages: z.array(runChatMessageSchema),
  run: workflowRunRecordSchema,
});

export const workflowRunInputSchema = z.object({
  workflowId: z.string(),
  uploadedFile: runInputFileSchema.nullable(),
  sourceText: z.string(),
  instructionText: z.string(),
  additionalContext: z.string(),
  referenceAnswer: z.string(),
  evaluatorNotes: z.string(),
  constraints: z.string(),
  expectedOutputFormat: z.string(),
  submittedAt: z.string().nullable(),
});

export const workflowTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  version: z.string(),
  versionCount: z.number(),
  audience: z.string(),
  tags: z.array(z.string()),
  highlights: z.array(z.string()),
  latestChangeNote: z.string(),
});

export const workflowVersionSchema = z.object({
  id: z.string(),
  label: z.string(),
  createdAt: z.string(),
  author: z.string(),
  note: z.string(),
  deltaSummary: z.array(z.string()),
  status: z.enum(["live", "draft", "archived"]),
});

export const reviewQueueItemSchema = z.object({
  id: z.string(),
  runId: z.string(),
  workflowName: z.string(),
  workflowVersion: z.string(),
  studentLabel: z.string(),
  submittedAt: z.string(),
  priority: prioritySchema,
  confidenceScore: z.number(),
  scoreLabel: z.string(),
  reason: z.string(),
  extractedPreview: z.string(),
  flagCategory: flagCategorySchema,
  recommendedAction: reviewActionSchema,
  lastUpdatedAt: z.string(),
  status: reviewStatusSchema,
});

export const reviewActionRequestSchema = z.object({
  note: z.string().min(1),
  summary: z.string().optional(),
});

export const reviewActionResultSchema = z.object({
  runId: z.string(),
  status: reviewStatusSchema,
  note: z.string(),
  summary: z.string().nullable(),
  decidedAt: z.string(),
});

export const setupStateSchema = z.object({
  configured: z.boolean(),
  model: z.string(),
  message: z.string(),
});

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  retryable: z.boolean(),
});

export const evaluationApiSuccessSchema = z.object({
  ok: z.literal(true),
  source: z.enum(["openai", "fallback"]),
  setup: setupStateSchema,
  data: z.object({
    run: workflowRunRecordSchema,
  }),
});

export const chatApiSuccessSchema = z.object({
  ok: z.literal(true),
  source: z.enum(["openai", "fallback"]),
  setup: setupStateSchema,
  data: z.object({
    response: chatResponseSchema,
  }),
});

export const setupApiSuccessSchema = z.object({
  ok: z.literal(true),
  data: setupStateSchema,
});

export const apiFailureResponseSchema = z.object({
  ok: z.literal(false),
  error: apiErrorSchema,
});

export type WorkflowAsset = z.infer<typeof workflowAssetSchema>;
export type RunInputFile = z.infer<typeof runInputFileSchema>;
export type RunStatus = z.infer<typeof runStatusSchema>;
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export type StageStatus = z.infer<typeof stageStatusSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type ConfidenceLabel = z.infer<typeof confidenceLabelSchema>;
export type ReviewSignalSeverity = z.infer<typeof reviewSignalSeveritySchema>;
export type ReviewAction = z.infer<typeof reviewActionSchema>;
export type FlagCategory = z.infer<typeof flagCategorySchema>;
export type AnswerStyle = z.infer<typeof answerStyleSchema>;
export type RubricCriterion = z.infer<typeof rubricCriterionSchema>;
export type StructuredAnswer = z.infer<typeof structuredAnswerSchema>;
export type AppliedRule = z.infer<typeof appliedRuleSchema>;
export type EvidenceAnchor = z.infer<typeof evidenceAnchorSchema>;
export type CriterionScore = z.infer<typeof criterionScoreSchema>;
export type ImprovementPlanItem = z.infer<typeof improvementPlanItemSchema>;
export type ConfidenceFactor = z.infer<typeof confidenceFactorSchema>;
export type ReviewSignal = z.infer<typeof reviewSignalSchema>;
export type ReviewReadyDecision = z.infer<typeof reviewReadyDecisionSchema>;
export type EvaluationResult = z.infer<typeof evaluationResultSchema>;
export type ExecutionTraceStage = z.infer<typeof executionTraceStageSchema>;
export type WorkflowRunRecord = z.infer<typeof workflowRunRecordSchema>;
export type RunChatMessage = z.infer<typeof runChatMessageSchema>;
export type ChatResponse = z.infer<typeof chatResponseSchema>;
export type EvaluationRequest = z.infer<typeof evaluationRequestSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type WorkflowRunInput = z.infer<typeof workflowRunInputSchema>;
export type WorkflowTemplateRecord = z.infer<typeof workflowTemplateSchema>;
export type WorkflowVersionRecord = z.infer<typeof workflowVersionSchema>;
export type ReviewQueueItemRecord = z.infer<typeof reviewQueueItemSchema>;
export type ReviewActionResult = z.infer<typeof reviewActionResultSchema>;
export type SetupState = z.infer<typeof setupStateSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
export type EvaluationApiSuccessResponse = z.infer<typeof evaluationApiSuccessSchema>;
export type ChatApiSuccessResponse = z.infer<typeof chatApiSuccessSchema>;
export type SetupApiSuccessResponse = z.infer<typeof setupApiSuccessSchema>;
export type ApiFailureResponseRecord = z.infer<typeof apiFailureResponseSchema>;

export type WorkflowVersionSnapshot = WorkflowVersionRecord & {
  snapshot: {
    nodes: BuilderFlowNode[];
    edges: BuilderFlowEdge[];
  };
};

export type ApiSuccessResponse<T> = {
  ok: true;
  data: T;
  source?: "openai" | "fallback";
  setup?: SetupState;
};

export type ApiFailureResponse = {
  ok: false;
  error: ApiError;
};
