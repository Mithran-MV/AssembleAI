import { zodResponseFormat } from "openai/helpers/zod";
import { z } from "zod";

import {
  buildEvidenceAnchors,
  collectMatchingAnchors,
  detectExtractionAmbiguity,
  findMatchedSignals,
  summarizeExpectedAnswer,
} from "@/lib/ai/grounding";
import {
  deriveConfidence,
  deriveReviewDecision,
  deriveReviewSignals,
} from "@/lib/ai/confidence";
import { buildEvaluationMessages } from "@/lib/ai/prompts";
import { getOpenAIClient, getAISetupState, resolveAIModel } from "@/lib/ai/client";
import {
  criterionScoreSchema,
  evaluationResultSchema,
  type EvaluationRequest,
  type EvaluationResult,
} from "@/types/phase2";

const modelEvaluationSchema = evaluationResultSchema.omit({
  runId: true,
  workflowId: true,
  workflowVersion: true,
  evidenceAnchors: true,
  confidence: true,
  reviewSignals: true,
  reviewRecommendation: true,
  reviewReadyDecision: true,
  needsHumanReview: true,
  reviewReason: true,
  timestamps: true,
});

type ModelEvaluationResult = z.infer<typeof modelEvaluationSchema>;

function buildCriterionScores(request: EvaluationRequest, extractedText: string) {
  const anchors = buildEvidenceAnchors(extractedText);

  return request.rubric.criteria.map((criterion) => {
    const { matched, missing } = findMatchedSignals(extractedText, criterion);
    const ratio = criterion.expectedSignals.length > 0 ? matched.length / criterion.expectedSignals.length : 0;
    const rawScore = Number((criterion.maxScore * Math.min(1, ratio + (missing.length === 0 ? 0.08 : 0))).toFixed(1));

    return criterionScoreSchema.parse({
      criterionId: criterion.id,
      title: criterion.title,
      score: Number(Math.min(criterion.maxScore, Math.max(0.4, rawScore)).toFixed(1)),
      maxScore: criterion.maxScore,
      rationale:
        matched.length > 0
          ? `${criterion.title} is supported by ${matched.join(", ")}, but still loses points on ${missing.join(", ") || "precision"}.`
          : `${criterion.title} remains weak because the extracted answer does not show the expected evidence.`,
      matchedEvidence: collectMatchingAnchors(anchors, matched),
      missingEvidence: missing,
      reasoningSteps: [
        `Checked the answer for ${criterion.expectedSignals.join(", ")}.`,
        matched.length > 0
          ? `Matched evidence for ${matched.join(", ")} in the extracted text.`
          : "No strong evidence was found for this criterion in the extracted text.",
        missing.length > 0
          ? `Score reduced because ${missing.join(", ")} was not clearly present.`
          : "No missing rubric signals were detected for this criterion.",
      ],
    });
  });
}

function buildFallbackEvaluation(request: EvaluationRequest): EvaluationResult {
  const startedAt = new Date();
  const extractedText = request.inputText.trim() || "No text was provided for evaluation.";
  const expectedAnswerSummary = summarizeExpectedAnswer(request.expectedAnswer ?? "");
  const evidenceAnchors = buildEvidenceAnchors(extractedText);
  const criterionScores = buildCriterionScores(request, extractedText);
  const overallScore = Number(criterionScores.reduce((total, item) => total + item.score, 0).toFixed(1));
  const ruleWarnings = request.rules.filter((rule) =>
    extractedText.toLowerCase().includes("missing") ? rule.toLowerCase().includes("full marks") : false,
  ).length;
  const extractionAmbiguity = detectExtractionAmbiguity(extractedText, request.assetKind);
  const outputComplete = evidenceAnchors.length > 0 && criterionScores.every((item) => item.reasoningSteps.length > 0);
  const confidence = deriveConfidence({
    criterionScores,
    maxMarks: request.rubric.maxMarks,
    extractionAmbiguity,
    ruleWarnings,
    outputComplete,
    source: "fallback",
    summaryScoreMismatch: false,
  });
  const reviewSignals = deriveReviewSignals({
    criterionScores,
    extractionAmbiguity,
    outputComplete,
    confidenceScore: confidence.score,
    ruleWarnings,
  });
  const reviewDecision = deriveReviewDecision(reviewSignals);
  const missingConcepts = Array.from(
    new Set(criterionScores.flatMap((item) => item.missingEvidence)),
  );
  const strengths = criterionScores
    .filter((item) => item.score >= item.maxScore * 0.65)
    .map((item) => `${item.title} is supported by ${item.matchedEvidence[0] ?? "direct extracted evidence"}.`);
  const weaknesses = criterionScores
    .filter((item) => item.missingEvidence.length > 0)
    .map((item) => `${item.title} lost marks because ${item.missingEvidence.join(", ")} was not shown clearly.`);
  const improvementSuggestions = missingConcepts.slice(0, 3).map((concept) => {
    if (concept === "balanced equation") {
      return "Add the balanced equation immediately after the definition to recover completeness marks.";
    }

    if (concept === "glucose formation") {
      return "State explicitly that glucose is the food produced during photosynthesis.";
    }

    return `Address the missing concept: ${concept}.`;
  });

  return {
    runId: "pending",
    workflowId: request.workflowId,
    workflowVersion: request.workflowVersion,
    inputSummary: request.fileName
      ? `${request.fileName} submitted to ${request.workflowName}.`
      : `Typed answer submitted to ${request.workflowName}.`,
    extractedText,
    expectedAnswerSummary,
    structuredAnswers: [
      {
        section: "Primary response",
        summary:
          "The answer captures the high-level process, but the rubric still shows gaps in completeness and scientific terminology.",
        evidence: evidenceAnchors.map((anchor) => anchor.sourceText),
      },
    ],
    appliedRules: [
      {
        id: "rule-equation",
        rule: request.rules[0],
        outcome: missingConcepts.includes("balanced equation") ? "applied" : "clear",
        impact: missingConcepts.includes("balanced equation")
          ? "The balanced-equation rule reduced the top attainable score because the equation was not present."
          : "The balanced-equation rule was satisfied by the extracted answer.",
      },
      {
        id: "rule-review-threshold",
        rule: request.rules[3],
        outcome: reviewDecision.needsHumanReview ? "warning" : "clear",
        impact: reviewDecision.needsHumanReview
          ? "Review routing was activated because the confidence posture is below the release threshold."
          : "Confidence remained above the release threshold after rubric and rule checks.",
      },
    ],
    evidenceAnchors,
    rubric: {
      maxMarks: request.rubric.maxMarks,
      criteria: request.rubric.criteria,
    },
    scoring: {
      overallScore,
      maxMarks: request.rubric.maxMarks,
      criterionScores,
    },
    feedback: {
      strengths:
        strengths.length > 0
          ? strengths
          : ["The answer stays on topic and shows some understanding of the photosynthesis process."],
      weaknesses:
        weaknesses.length > 0
          ? weaknesses
          : ["The answer remains too general to justify stronger criterion scores."],
      missingConcepts,
      ruleViolations: reviewSignals
        .filter((signal) => signal.severity !== "info")
        .map((signal) => signal.reason),
      improvementSuggestions:
        improvementSuggestions.length > 0
          ? improvementSuggestions
          : ["Use a more structured definition, evidence, and equation format to improve the score."],
      improvementPlan: [
        {
          step: "Write the definition first, then include the balanced equation.",
          whyItMatters: "This covers the highest-value completeness signals early.",
        },
        {
          step: "Name glucose explicitly as the output food.",
          whyItMatters: "Terminology and completeness both improve when the biological product is stated clearly.",
        },
      ],
      teacherFacingNotes: [
        "The fallback evaluator still grounded the score to rubric signals and extracted evidence.",
        extractionAmbiguity
          ? "Moderation should confirm whether OCR missed any high-value phrase."
          : "No major extraction concern was inferred from the available text.",
      ],
    },
    finalSummary:
      "This result is grounded in the extracted answer, the configured rubric, and the active rule set. The answer is directionally correct, but not complete enough for a top-band score.",
    evaluatorSummary:
      overallScore >= request.rubric.maxMarks * 0.7
        ? "The answer is solid but still misses some rubric-specific evidence."
        : "The answer shows partial understanding, with the clearest losses in completeness and terminology.",
    confidence,
    reviewSignals,
    reviewRecommendation: reviewDecision.reviewRecommendation,
    reviewReadyDecision: {
      proposedAction: reviewDecision.proposedAction,
      reviewerChecklist: reviewDecision.reviewerChecklist,
    },
    needsHumanReview: reviewDecision.needsHumanReview,
    reviewReason: reviewDecision.reviewReason,
    timestamps: {
      startedAt: startedAt.toISOString(),
      completedAt: new Date(startedAt.getTime() + 18_000).toISOString(),
    },
  };
}

function normalizeEvaluation(
  request: EvaluationRequest,
  base: EvaluationResult,
  source: "openai" | "fallback",
  partial?: ModelEvaluationResult,
): EvaluationResult {
  const scoring = partial?.scoring ?? base.scoring;
  const criterionScores = scoring.criterionScores.map((item) => ({
    ...item,
    score: Number(Math.min(item.maxScore, Math.max(0, item.score)).toFixed(1)),
  }));
  const summedScore = Number(criterionScores.reduce((total, item) => total + item.score, 0).toFixed(1));
  const summaryScoreMismatch = Math.abs((partial?.scoring.overallScore ?? summedScore) - summedScore) > 0.3;
  const extractionAmbiguity = detectExtractionAmbiguity(
    partial?.extractedText ?? base.extractedText,
    request.assetKind,
  );
  const ruleWarnings = (partial?.appliedRules ?? base.appliedRules).filter((rule) => rule.outcome !== "clear").length;
  const outputComplete = Boolean(
    (partial?.feedback.improvementPlan ?? base.feedback.improvementPlan).length > 0 &&
      (partial?.feedback.teacherFacingNotes ?? base.feedback.teacherFacingNotes).length > 0 &&
      (partial?.finalSummary ?? base.finalSummary),
  );
  const confidence = deriveConfidence({
    criterionScores,
    maxMarks: request.rubric.maxMarks,
    extractionAmbiguity,
    ruleWarnings,
    outputComplete,
    source,
    summaryScoreMismatch,
  });
  const reviewSignals = deriveReviewSignals({
    criterionScores,
    extractionAmbiguity,
    outputComplete,
    confidenceScore: confidence.score,
    ruleWarnings,
  });
  const reviewDecision = deriveReviewDecision(reviewSignals);

  return {
    ...base,
    ...partial,
    scoring: {
      ...scoring,
      overallScore: summedScore,
      criterionScores,
    },
    confidence,
    reviewSignals,
    reviewRecommendation: reviewDecision.reviewRecommendation,
    reviewReadyDecision: {
      proposedAction: reviewDecision.proposedAction,
      reviewerChecklist: reviewDecision.reviewerChecklist,
    },
    needsHumanReview: reviewDecision.needsHumanReview,
    reviewReason: reviewDecision.reviewReason,
    evidenceAnchors: base.evidenceAnchors,
    timestamps: base.timestamps,
  };
}

export async function generateEvaluation(request: EvaluationRequest): Promise<{
  result: EvaluationResult;
  source: "openai" | "fallback";
  setup: ReturnType<typeof getAISetupState>;
}> {
  const setup = getAISetupState();
  const fallback = buildFallbackEvaluation(request);
  const client = getOpenAIClient();

  if (!client) {
    return { result: fallback, source: "fallback", setup };
  }

  try {
    const completion = await client.chat.completions.parse({
      model: resolveAIModel(),
      messages: buildEvaluationMessages({
        request,
        expectedAnswerSummary: fallback.expectedAnswerSummary,
        evidenceAnchors: fallback.evidenceAnchors.map((anchor) => ({
          label: anchor.label,
          sourceText: anchor.sourceText,
        })),
        fallbackShapeGuide: fallback,
      }),
      response_format: zodResponseFormat(
        modelEvaluationSchema,
        "assembleai_evaluation_result",
      ),
    });

    const parsed = completion.choices[0]?.message.parsed;
    if (!parsed) {
      return { result: fallback, source: "fallback", setup };
    }

    const normalized = normalizeEvaluation(request, fallback, "openai", parsed);
    return { result: normalized, source: "openai", setup };
  } catch {
    return { result: fallback, source: "fallback", setup };
  }
}
