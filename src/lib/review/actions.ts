import { seedReviewQueue } from "@/data/phase2";
import type { ReviewActionResult, ReviewQueueItemRecord } from "@/types/phase2";

const reviewState = new Map<string, ReviewActionResult>();

function getSeedReviewItem(runId: string) {
  return seedReviewQueue.find((item) => item.runId === runId) ?? null;
}

function buildResult(runId: string, status: ReviewActionResult["status"], note: string, summary?: string) {
  const decidedAt = new Date().toISOString();
  const result: ReviewActionResult = {
    runId,
    status,
    note,
    summary: summary ?? null,
    decidedAt,
  };

  reviewState.set(runId, result);
  return result;
}

export function approveReview(runId: string, note: string) {
  return buildResult(runId, "approved", note);
}

export function reviseReview(runId: string, note: string, summary?: string) {
  return buildResult(runId, "revise", note, summary);
}

export function rejectReview(runId: string, note: string) {
  return buildResult(runId, "rejected", note);
}

export function getReviewDecision(runId: string) {
  return reviewState.get(runId) ?? null;
}

export function applyReviewDecision(item: ReviewQueueItemRecord) {
  const decision = getReviewDecision(item.runId);
  if (!decision) {
    return item;
  }

  return {
    ...item,
    status: decision.status,
    lastUpdatedAt: decision.decidedAt,
  };
}

export function getLiveReviewQueue() {
  return seedReviewQueue.map(applyReviewDecision);
}

export function getLiveReviewItemByRunId(runId: string) {
  const item = getSeedReviewItem(runId);
  if (!item) {
    return null;
  }

  return applyReviewDecision(item);
}
