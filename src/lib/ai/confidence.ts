import type {
  ConfidenceLabel,
  ConfidenceFactor,
  CriterionScore,
  ReviewSignal,
} from "@/types/phase2";

type ConfidenceInput = {
  criterionScores: CriterionScore[];
  maxMarks: number;
  extractionAmbiguity: boolean;
  ruleWarnings: number;
  outputComplete: boolean;
  source: "openai" | "fallback";
  summaryScoreMismatch: boolean;
};

function coverageRatio(criterionScores: CriterionScore[]) {
  const max = criterionScores.reduce((total, item) => total + item.maxScore, 0);
  const scored = criterionScores.reduce((total, item) => total + item.score, 0);

  if (max === 0) {
    return 0;
  }

  return scored / max;
}

export function deriveConfidence(input: ConfidenceInput) {
  const factors: ConfidenceFactor[] = [];
  let score = 0.9;
  const coverage = coverageRatio(input.criterionScores);
  const missingHeavyCriteria = input.criterionScores.filter(
    (item) => item.missingEvidence.length >= 2 && item.maxScore >= 3,
  ).length;

  factors.push({
    factor: "rubric_coverage",
    effect: coverage >= 0.7 ? "positive" : coverage >= 0.5 ? "neutral" : "negative",
    detail: `Criterion coverage landed at ${Math.round(coverage * 100)}% of the available score.`,
  });

  if (coverage < 0.7) {
    score -= 0.12;
  }

  if (input.extractionAmbiguity) {
    score -= 0.12;
    factors.push({
      factor: "extraction_ambiguity",
      effect: "negative",
      detail: "Extraction ambiguity could affect whether all required evidence was recovered.",
    });
  }

  if (input.ruleWarnings > 0) {
    score -= 0.08;
    factors.push({
      factor: "rule_warnings",
      effect: "negative",
      detail: `${input.ruleWarnings} rule warning(s) materially influenced the score.`,
    });
  }

  if (!input.outputComplete) {
    score -= 0.1;
    factors.push({
      factor: "output_completeness",
      effect: "negative",
      detail: "The result package is missing one or more required review sections.",
    });
  } else {
    factors.push({
      factor: "output_completeness",
      effect: "positive",
      detail: "The result package includes scoring, evidence, feedback, and review guidance.",
    });
  }

  if (input.source === "fallback") {
    score -= 0.05;
    factors.push({
      factor: "runtime_source",
      effect: "neutral",
      detail: "The run used the fallback evaluator rather than the OpenAI-backed evaluation path.",
    });
  } else {
    factors.push({
      factor: "runtime_source",
      effect: "positive",
      detail: "The run used the OpenAI-backed evaluation path with structured validation.",
    });
  }

  if (missingHeavyCriteria > 0) {
    score -= 0.1;
    factors.push({
      factor: "high_weight_gaps",
      effect: "negative",
      detail: `${missingHeavyCriteria} high-weight rubric area(s) still have missing evidence.`,
    });
  }

  if (input.summaryScoreMismatch) {
    score -= 0.08;
    factors.push({
      factor: "score_consistency",
      effect: "negative",
      detail: "The score summary and the criterion scoring required normalization before release.",
    });
  } else {
    factors.push({
      factor: "score_consistency",
      effect: "positive",
      detail: "The overall score and criterion totals are internally consistent.",
    });
  }

  const bounded = Math.max(0.2, Math.min(0.98, Number(score.toFixed(2))));
  const label: ConfidenceLabel =
    bounded < 0.72 ? "needs_review" : bounded < 0.8 ? "low" : bounded < 0.9 ? "medium" : "high";

  return {
    score: bounded,
    label,
    rationale:
      label === "needs_review"
        ? "The run still carries enough ambiguity or evidence gaps that a reviewer should confirm the result."
        : label === "low"
          ? "The result is directionally useful, but multiple weak signals reduce auto-release confidence."
          : label === "medium"
            ? "The result is broadly stable, with a few caveats that should be visible to operators."
            : "The result is well-supported by rubric evidence and does not show material conflicts.",
    factors,
  };
}

export function deriveReviewSignals(input: {
  criterionScores: CriterionScore[];
  extractionAmbiguity: boolean;
  outputComplete: boolean;
  confidenceScore: number;
  ruleWarnings: number;
}): ReviewSignal[] {
  const signals: ReviewSignal[] = [];

  if (input.extractionAmbiguity) {
    signals.push({
      id: "signal-ocr-ambiguity",
      label: "Extraction ambiguity",
      severity: "warning",
      reason: "OCR ambiguity could affect whether a high-weight rubric concept was present.",
    });
  }

  if (input.ruleWarnings > 0) {
    signals.push({
      id: "signal-rule-impact",
      label: "Rule impact",
      severity: "warning",
      reason: "One or more rule checks materially changed the scoring outcome.",
    });
  }

  const weakCriteria = input.criterionScores.filter((item) => item.missingEvidence.length >= 2);
  if (weakCriteria.length > 0) {
    signals.push({
      id: "signal-rubric-gaps",
      label: "Rubric evidence gap",
      severity: weakCriteria.some((item) => item.maxScore >= 3) ? "critical" : "warning",
      reason: `Missing evidence remains in ${weakCriteria.map((item) => item.title).join(", ")}.`,
    });
  }

  if (!input.outputComplete) {
    signals.push({
      id: "signal-output-incomplete",
      label: "Incomplete output",
      severity: "critical",
      reason: "The output package is missing sections required for automated release.",
    });
  }

  if (input.confidenceScore < 0.82) {
    signals.push({
      id: "signal-confidence-threshold",
      label: "Confidence threshold",
      severity: "critical",
      reason: "The run confidence fell below the configured auto-release threshold.",
    });
  }

  if (signals.length === 0) {
    signals.push({
      id: "signal-release-clear",
      label: "Release posture",
      severity: "info",
      reason: "No major review signals were detected for this run.",
    });
  }

  return signals;
}

export function deriveReviewDecision(signals: ReviewSignal[]) {
  const hasCritical = signals.some((signal) => signal.severity === "critical");
  const hasWarning = signals.some((signal) => signal.severity === "warning");

  if (hasCritical) {
    return {
      needsHumanReview: true,
      reviewReason: signals.find((signal) => signal.severity === "critical")?.reason ?? null,
      reviewRecommendation: "Send this result to the HITL queue before it is released.",
      proposedAction: "revise" as const,
      reviewerChecklist: [
        "Confirm extracted evidence against the original submission.",
        "Check whether high-weight rubric criteria were under-scored.",
        "Approve or revise the evaluator summary before release.",
      ],
    };
  }

  if (hasWarning) {
    return {
      needsHumanReview: false,
      reviewReason: null,
      reviewRecommendation: "Auto-release is possible, but moderation can spot-check this run.",
      proposedAction: "approve" as const,
      reviewerChecklist: [
        "Review the top rule impact and verify the score cap is justified.",
        "Check whether the feedback is clear for the student.",
      ],
    };
  }

  return {
    needsHumanReview: false,
    reviewReason: null,
    reviewRecommendation: "This result is suitable for automated release.",
    proposedAction: "approve" as const,
    reviewerChecklist: ["No mandatory reviewer action is required."],
  };
}
