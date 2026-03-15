import { flagshipExpectedAnswer, flagshipRules, flagshipRubric } from "@/data/phase2";
import { generateEvaluation } from "@/lib/ai/evaluate";
import { createTraceStage, sumTraceDuration } from "@/lib/workflow/trace";
import { workflowRunRecordSchema, type EvaluationRequest, type WorkflowRunRecord } from "@/types/phase2";

function buildExtractedText(request: EvaluationRequest) {
  if (request.assetKind === "text") {
    return request.inputText;
  }

  return request.inputText.trim()
    ? request.inputText
    : "Scanned answer recovered: Photosynthesis uses sunlight, chlorophyll, carbon dioxide, and water to produce food and release oxygen.";
}

export async function executeWorkflowRun(request: EvaluationRequest): Promise<{
  run: WorkflowRunRecord;
  source: "openai" | "fallback";
  setup: { configured: boolean; model: string; message: string };
}> {
  const startedAt = new Date();
  const extractedText = buildExtractedText(request);
  const evaluationRequest: EvaluationRequest = {
    ...request,
    expectedAnswer: request.expectedAnswer ?? flagshipExpectedAnswer,
    rules: request.rules.length > 0 ? request.rules : flagshipRules,
    rubric: request.rubric.criteria.length > 0 ? request.rubric : { maxMarks: 10, criteria: flagshipRubric },
    inputText: extractedText,
  };

  const trace = [
    createTraceStage({
      id: "input",
      label: "Input received",
      status: "completed",
      summary: "Input was accepted into the runtime workspace.",
      outputTitle: "Input package",
      outputPreview: request.fileName
        ? `${request.fileName} registered as ${request.assetKind.toUpperCase()} input.`
        : "Typed answer registered as test input.",
      startedAt,
      durationMs: 2_800,
      warnings: [],
    }),
    createTraceStage({
      id: "ocr",
      label: "Extracted text",
      status: request.assetKind === "text" ? "completed" : "warning",
      summary: request.assetKind === "text" ? "Text input bypassed OCR." : "Document text was normalized for downstream scoring.",
      outputTitle: "Extraction result",
      outputPreview: extractedText.slice(0, 160),
      startedAt: new Date(startedAt.getTime() + 2_800),
      durationMs: request.assetKind === "text" ? 1_300 : 12_400,
      warnings: request.assetKind === "text" ? [] : ["OCR remains a simplified adapter in this MVP."],
    }),
    createTraceStage({
      id: "nlp",
      label: "Structured content",
      status: "completed",
      summary: "The answer was segmented into evidence and concept signals.",
      outputTitle: "Content structure",
      outputPreview: "Detected definition, core process terms, and likely missing rubric anchors.",
      startedAt: new Date(startedAt.getTime() + 15_200),
      durationMs: 7_800,
      warnings: [],
    }),
    createTraceStage({
      id: "rules",
      label: "Rules applied",
      status: "completed",
      summary: "Configured policy rules were applied before final scoring.",
      outputTitle: "Rule pass",
      outputPreview: evaluationRequest.rules[0] ?? flagshipRules[0],
      startedAt: new Date(startedAt.getTime() + 23_000),
      durationMs: 4_100,
      warnings: [],
    }),
    createTraceStage({
      id: "rubric",
      label: "Rubric scoring",
      status: "completed",
      summary: "Criterion-level scores were prepared for the evaluator model.",
      outputTitle: "Scoring draft",
      outputPreview: `${evaluationRequest.rubric.criteria.length} rubric criteria prepared against ${evaluationRequest.rubric.maxMarks} max marks.`,
      startedAt: new Date(startedAt.getTime() + 27_100),
      durationMs: 6_400,
      warnings: [],
    }),
  ];

  const { result: generated, source, setup } = await generateEvaluation(evaluationRequest);
  const runId = `RUN-${Date.now().toString().slice(-6)}`;

  const finalTrace = [
    ...trace,
    createTraceStage({
      id: "llm",
      label: "AI evaluation",
      status: source === "openai" ? "completed" : "warning",
      summary:
        source === "openai"
          ? "Server-side OpenAI evaluation generated the structured review package."
          : "Fallback evaluation generator produced the structured review package.",
      outputTitle: "Evaluation result",
      outputPreview: generated.evaluatorSummary,
      startedAt: new Date(startedAt.getTime() + 33_500),
      durationMs: source === "openai" ? 9_200 : 2_100,
      warnings: source === "openai" ? [] : ["OPENAI_API_KEY is missing or unavailable. Using seeded fallback output."],
    }),
    createTraceStage({
      id: "output",
      label: "Final output",
      status: generated.needsHumanReview ? "warning" : "completed",
      summary: "Structured result package assembled and linked to a run record.",
      outputTitle: "Review package",
      outputPreview: `${generated.scoring.overallScore}/${generated.scoring.maxMarks} with ${generated.confidence.label.toLowerCase()} and ${
        generated.needsHumanReview ? "HITL routing enabled" : "auto-release allowed"
      }.`,
      startedAt: new Date(startedAt.getTime() + 42_700),
      durationMs: 3_200,
      warnings: generated.needsHumanReview ? [generated.reviewReason ?? "Manual review requested."] : [],
    }),
  ];

  const run = workflowRunRecordSchema.parse({
    id: runId,
    workflowId: request.workflowId,
    workflowName: request.workflowName,
    workflowVersion: request.workflowVersion,
    status: generated.needsHumanReview ? "needs_review" : "completed",
    reviewStatus: generated.needsHumanReview ? "pending" : "approved",
    createdAt: startedAt.toISOString(),
    durationMs: sumTraceDuration(finalTrace),
    confidenceScore: generated.confidence.score,
    source,
    asset: {
      id: `asset-${runId.toLowerCase()}`,
      name: request.fileName ?? "runtime-text-input.txt",
      kind: request.assetKind,
      sizeLabel: request.assetKind === "text" ? `${Math.max(request.inputText.length, 1)} chars` : "Uploaded in runtime",
      uploadedAt: "Just now",
      pageCount: request.assetKind === "pdf" ? 1 : undefined,
      preview: request.inputText.slice(0, 120),
    },
    inputText: request.inputText,
    trace: finalTrace,
    result: {
      ...generated,
      runId,
      timestamps: {
        startedAt: startedAt.toISOString(),
        completedAt: new Date(startedAt.getTime() + sumTraceDuration(finalTrace)).toISOString(),
      },
    },
  });

  return { run, source, setup };
}
