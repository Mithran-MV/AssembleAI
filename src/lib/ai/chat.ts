import { zodResponseFormat } from "openai/helpers/zod";

import { followUpPromptSuggestions } from "@/data/phase2";
import { getAISetupState, getOpenAIClient, resolveAIModel } from "@/lib/ai/client";
import { buildChatMessages } from "@/lib/ai/prompts";
import { chatResponseSchema, type ChatRequest, type ChatResponse } from "@/types/phase2";

function detectIntent(question: string) {
  const normalized = question.toLowerCase();

  if (normalized.includes("rubric") || normalized.includes("breakdown")) {
    return "rubric";
  }

  if (normalized.includes("missing") || normalized.includes("concept")) {
    return "missing";
  }

  if (normalized.includes("rule")) {
    return "rule";
  }

  if (normalized.includes("review") || normalized.includes("human")) {
    return "review";
  }

  if (normalized.includes("compare") || normalized.includes("expected")) {
    return "comparison";
  }

  return "score";
}

function buildCompactRunContext(request: ChatRequest) {
  const { run } = request;

  return {
    runId: run.id,
    workflow: {
      id: run.workflowId,
      name: run.workflowName,
      version: run.workflowVersion,
    },
    extractedText: run.result.extractedText,
    scoring: {
      overallScore: run.result.scoring.overallScore,
      maxMarks: run.result.scoring.maxMarks,
      criterionScores: run.result.scoring.criterionScores.map((item) => ({
        title: item.title,
        score: item.score,
        maxScore: item.maxScore,
        rationale: item.rationale,
        matchedEvidence: item.matchedEvidence,
        missingEvidence: item.missingEvidence,
      })),
    },
    feedback: run.result.feedback,
    appliedRules: run.result.appliedRules,
    reviewSignals: run.result.reviewSignals,
    trace: run.trace.map((stage) => ({
      id: stage.id,
      label: stage.label,
      summary: stage.summary,
      warnings: stage.warnings,
    })),
  };
}

function buildFallbackChatAnswer(request: ChatRequest): ChatResponse {
  const intent = detectIntent(request.question);
  const { result } = request.run;
  const firstCriterion = result.scoring.criterionScores[0];

  if (intent === "rubric") {
    return {
      answer: `The rubric breakdown for ${request.run.id} is ${result.scoring.criterionScores
        .map((item) => `${item.title}: ${item.score}/${item.maxScore}`)
        .join(", ")}. The biggest losses came from ${result.scoring.criterionScores
        .filter((item) => item.missingEvidence.length > 0)
        .map((item) => `${item.title} because ${item.missingEvidence.join(", ")} was missing`)
        .join("; ")}.`,
      answerStyle: "explanation",
      groundedToRunId: request.run.id,
      citationsToRunSections: ["scoring.criterionScores", "feedback.missingConcepts"],
      confidence: result.confidence.score,
      suggestedNextQuestions: [
        "Which rule affected the score?",
        "How can the student improve?",
        "Should this go to review?",
      ],
    };
  }

  if (intent === "missing") {
    return {
      answer: `For ${request.run.id}, the missing concepts are ${result.feedback.missingConcepts.join(", ")}. The strongest rubric gap is ${firstCriterion.title}, where the answer did not show ${firstCriterion.missingEvidence.join(", ") || "enough direct evidence"}.`,
      answerStyle: "direct",
      groundedToRunId: request.run.id,
      citationsToRunSections: ["feedback.missingConcepts", "scoring.criterionScores"],
      confidence: result.confidence.score,
      suggestedNextQuestions: ["Show the rubric breakdown.", "Compare with the expected answer."],
    };
  }

  if (intent === "rule") {
    return {
      answer: `The score was affected by ${result.appliedRules
        .filter((rule) => rule.outcome !== "clear")
        .map((rule) => rule.impact)
        .join(" ")}.`,
      answerStyle: "explanation",
      groundedToRunId: request.run.id,
      citationsToRunSections: ["appliedRules", "reviewSignals"],
      confidence: result.confidence.score,
      suggestedNextQuestions: ["Why was this answer scored this way?", "Should this go to review?"],
    };
  }

  if (intent === "review") {
    return {
      answer: result.needsHumanReview
        ? `Yes. ${request.run.id} should go to review because ${result.reviewReason?.toLowerCase()}`
        : `No mandatory review is required for ${request.run.id}. ${result.reviewRecommendation}`,
      answerStyle: "review_guidance",
      groundedToRunId: request.run.id,
      citationsToRunSections: ["reviewSignals", "confidence", "reviewReason"],
      confidence: result.confidence.score,
      suggestedNextQuestions: ["Which rule affected the score?", "What evidence supports this score?"],
    };
  }

  if (intent === "comparison") {
    return {
      answer: `Compared with the expected answer summary, this run is missing ${result.feedback.missingConcepts.join(", ")}. The extracted response covers ${result.scoring.criterionScores
        .filter((item) => item.matchedEvidence.length > 0)
        .map((item) => item.title)
        .join(", ")}, but it does not fully satisfy the higher-weight completeness signals.`,
      answerStyle: "comparison",
      groundedToRunId: request.run.id,
      citationsToRunSections: ["expectedAnswerSummary", "feedback.missingConcepts", "scoring.criterionScores"],
      confidence: result.confidence.score,
      suggestedNextQuestions: ["Show the rubric breakdown.", "How can the student improve?"],
    };
  }

  return {
    answer: `${result.evaluatorSummary} The strongest supporting evidence comes from ${result.evidenceAnchors[0]?.sourceText ?? "the extracted text"}, and the largest gap remains ${result.feedback.missingConcepts[0] ?? "completeness"}.`,
    answerStyle: "direct",
    groundedToRunId: request.run.id,
    citationsToRunSections: ["evaluatorSummary", "evidenceAnchors", "feedback.missingConcepts"],
    confidence: result.confidence.score,
    suggestedNextQuestions: followUpPromptSuggestions.slice(0, 3),
  };
}

function isValidCitationPath(path: string, request: ChatRequest) {
  const validPrefixes = [
    "extractedText",
    "scoring",
    "feedback",
    "appliedRules",
    "reviewSignals",
    "confidence",
    "reviewReason",
    "expectedAnswerSummary",
    "evidenceAnchors",
  ];

  return validPrefixes.some((prefix) => path.startsWith(prefix)) || path.startsWith(`run:${request.run.id}`);
}

export async function generateContextualChat(request: ChatRequest): Promise<{
  response: ChatResponse;
  source: "openai" | "fallback";
  setup: ReturnType<typeof getAISetupState>;
}> {
  const setup = getAISetupState();
  const fallback = buildFallbackChatAnswer(request);
  const client = getOpenAIClient();

  if (!client) {
    return { response: fallback, source: "fallback", setup };
  }

  try {
    const completion = await client.chat.completions.parse({
      model: resolveAIModel(),
      messages: buildChatMessages({
        request,
        compactContext: buildCompactRunContext(request),
        fallbackShapeGuide: fallback,
      }),
      response_format: zodResponseFormat(chatResponseSchema, "assembleai_followup_response"),
    });

    const parsed = completion.choices[0]?.message.parsed;
    if (!parsed) {
      return { response: fallback, source: "fallback", setup };
    }

    const citations = parsed.citationsToRunSections.filter((path) => isValidCitationPath(path, request));
    return {
      response: {
        ...parsed,
        groundedToRunId: request.runId,
        citationsToRunSections: citations.length > 0 ? citations : fallback.citationsToRunSections,
      },
      source: "openai",
      setup,
    };
  } catch {
    return { response: fallback, source: "fallback", setup };
  }
}
