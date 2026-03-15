import type { ChatRequest, EvaluationRequest, EvaluationResult } from "@/types/phase2";

export function buildEvaluationMessages(params: {
  request: EvaluationRequest;
  expectedAnswerSummary: string;
  evidenceAnchors: Array<{ label: string; sourceText: string }>;
  fallbackShapeGuide: EvaluationResult;
}) {
  const { request, expectedAnswerSummary, evidenceAnchors, fallbackShapeGuide } = params;

  return [
    {
      role: "developer" as const,
      content:
        "You are AssembleAI's evaluator for auditable academic assessment. Stay grounded to the supplied run context only. Produce evaluator-grade output, not generic tutoring. Cite missing concepts concretely, explain score losses criterion-by-criterion, separate rubric impact from rule impact, and recommend human review only when justified by the evidence.",
    },
    {
      role: "user" as const,
      content: JSON.stringify({
        task: "Evaluate the extracted answer against the supplied rubric and rules. Return only structured data.",
        workflow: {
          id: request.workflowId,
          name: request.workflowName,
          version: request.workflowVersion,
        },
        teacherInstructions:
          request.teacherInstructions ??
          "Keep the tone professional, specific, and grounded to the document and rubric.",
        expectedAnswer: request.expectedAnswer,
        expectedAnswerSummary,
        rules: request.rules,
        rubric: request.rubric,
        extractedText: request.inputText,
        evidenceAnchors,
        fallbackShapeGuide,
      }),
    },
  ];
}

export function buildChatMessages(params: {
  request: ChatRequest;
  compactContext: Record<string, unknown>;
  fallbackShapeGuide: Record<string, unknown>;
}) {
  const { request, compactContext, fallbackShapeGuide } = params;

  return [
    {
      role: "developer" as const,
      content:
        "You are AssembleAI's contextual evaluator assistant. Answer only from the current run context. Be direct, specific, and professional. Mention evidence or missing evidence explicitly. Never generalize beyond this run, and always cite exact run sections that support the answer.",
    },
    {
      role: "user" as const,
      content: JSON.stringify({
        runId: request.runId,
        question: request.question,
        compactContext,
        recentMessages: request.messages.slice(-6),
        fallbackShapeGuide,
      }),
    },
  ];
}
