import { describe, expect, it } from 'vitest';
import { deriveConfidence } from '@/lib/ai/confidence';
import type { CriterionScore } from '@/types/phase2';

/**
 * Confidence is what decides whether a run is auto-released or held for a
 * human. Every penalty here is a claim about when a result should not be
 * trusted, so each one is tested in isolation rather than only in aggregate.
 */
function criterion(score: number, maxScore: number, missingEvidence: string[] = []): CriterionScore {
  return {
    criterionId: `c${score}-${maxScore}`,
    title: 'criterion',
    score,
    maxScore,
    rationale: 'fixture',
    matchedEvidence: [],
    missingEvidence,
    reasoningSteps: [],
  };
}

const clean = {
  criterionScores: [criterion(4, 5), criterion(4, 5)],
  maxMarks: 10,
  extractionAmbiguity: false,
  ruleWarnings: 0,
  outputComplete: true,
  source: 'openai' as const,
  summaryScoreMismatch: false,
};

describe('deriveConfidence', () => {
  it('rates a clean, well-covered run as high', () => {
    const result = deriveConfidence(clean);

    expect(result.label).toBe('high');
    expect(result.score).toBeGreaterThanOrEqual(0.9);
  });

  it('keeps the score inside its declared bounds however bad the run', () => {
    const worst = deriveConfidence({
      ...clean,
      criterionScores: [criterion(0, 5, ['a', 'b']), criterion(0, 5, ['a', 'b'])],
      extractionAmbiguity: true,
      ruleWarnings: 3,
      outputComplete: false,
      source: 'fallback',
      summaryScoreMismatch: true,
    });

    expect(worst.score).toBeGreaterThanOrEqual(0.2);
    expect(worst.score).toBeLessThanOrEqual(0.98);
    expect(worst.label).toBe('needs_review');
  });

  it('drops confidence when the rubric was barely covered', () => {
    const poor = deriveConfidence({ ...clean, criterionScores: [criterion(1, 5), criterion(1, 5)] });

    expect(poor.score).toBeLessThan(deriveConfidence(clean).score);
  });

  it('penalises ambiguous extraction, because the evidence may not all be there', () => {
    expect(deriveConfidence({ ...clean, extractionAmbiguity: true }).score).toBeLessThan(
      deriveConfidence(clean).score,
    );
  });

  it('penalises rule warnings that shaped the score', () => {
    expect(deriveConfidence({ ...clean, ruleWarnings: 2 }).score).toBeLessThan(
      deriveConfidence(clean).score,
    );
  });

  it('penalises an incomplete result package', () => {
    expect(deriveConfidence({ ...clean, outputComplete: false }).score).toBeLessThan(
      deriveConfidence(clean).score,
    );
  });

  it('marks the fallback evaluator down relative to the model path', () => {
    expect(deriveConfidence({ ...clean, source: 'fallback' }).score).toBeLessThan(
      deriveConfidence(clean).score,
    );
  });

  it('penalises gaps in high-weight criteria specifically', () => {
    // a 5-mark criterion missing two pieces of evidence matters more than a
    // 1-mark one missing the same
    const heavyGap = deriveConfidence({
      ...clean,
      criterionScores: [criterion(4, 5, ['x', 'y']), criterion(4, 5)],
    });

    const lightGap = deriveConfidence({
      ...clean,
      criterionScores: [criterion(1, 1, ['x', 'y']), criterion(4, 5)],
    });

    expect(heavyGap.score).toBeLessThan(lightGap.score);
  });

  it('penalises a score that had to be normalised to agree with itself', () => {
    expect(deriveConfidence({ ...clean, summaryScoreMismatch: true }).score).toBeLessThan(
      deriveConfidence(clean).score,
    );
  });

  it('explains itself with a factor for every signal it considered', () => {
    const result = deriveConfidence({ ...clean, extractionAmbiguity: true, ruleWarnings: 1 });
    const factors = result.factors.map((f) => f.factor);

    // a reviewer asking "why is this only medium?" has to be answerable
    expect(factors).toContain('rubric_coverage');
    expect(factors).toContain('extraction_ambiguity');
    expect(factors).toContain('rule_warnings');
    expect(result.rationale.length).toBeGreaterThan(0);
  });

  it('labels the bands consistently with the score', () => {
    const result = deriveConfidence(clean);

    const expected =
      result.score < 0.72 ? 'needs_review' : result.score < 0.8 ? 'low' : result.score < 0.9 ? 'medium' : 'high';

    expect(result.label).toBe(expected);
  });

  it('does not divide by zero when no criteria carry marks', () => {
    const result = deriveConfidence({ ...clean, criterionScores: [criterion(0, 0)] });

    expect(Number.isFinite(result.score)).toBe(true);
  });
});
