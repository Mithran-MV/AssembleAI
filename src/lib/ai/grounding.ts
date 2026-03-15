import type {
  EvidenceAnchor,
  RubricCriterion,
} from "@/types/phase2";

function normalizeToken(token: string) {
  return token.trim().toLowerCase();
}

export function splitIntoSentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function buildEvidenceAnchors(extractedText: string, stageId = "ocr"): EvidenceAnchor[] {
  const sentences = splitIntoSentences(extractedText);

  return sentences.slice(0, 6).map((sentence, index) => ({
    id: `evidence-${index + 1}`,
    label: `Evidence ${String(index + 1).padStart(2, "0")}`,
    sourceText: sentence,
    stageId,
  }));
}

export function summarizeExpectedAnswer(expectedAnswer: string) {
  return splitIntoSentences(expectedAnswer).slice(0, 2).join(" ");
}

export function findMatchedSignals(text: string, criterion: RubricCriterion) {
  const normalizedText = text.toLowerCase();
  const matched = criterion.expectedSignals.filter((signal) =>
    normalizedText.includes(normalizeToken(signal).replace(/\s+/g, " ")),
  );
  const missing = criterion.expectedSignals.filter((signal) => !matched.includes(signal));

  return { matched, missing };
}

export function collectMatchingAnchors(anchors: EvidenceAnchor[], matchedSignals: string[]) {
  const normalizedSignals = matchedSignals.map((signal) => signal.toLowerCase());

  return anchors
    .filter((anchor) => normalizedSignals.some((signal) => anchor.sourceText.toLowerCase().includes(signal)))
    .map((anchor) => anchor.sourceText);
}

export function detectExtractionAmbiguity(extractedText: string, assetKind: string) {
  const normalized = extractedText.toLowerCase();
  const ambiguityHints = ["unclear", "illegible", "ambiguous", "crossed out", "?", "maybe"];
  const hasHint = ambiguityHints.some((hint) => normalized.includes(hint));

  return assetKind !== "text" && (hasHint || extractedText.length < 80);
}
