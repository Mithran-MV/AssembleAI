import { seedRuns } from "@/data/phase2";
import { getLiveReviewItemByRunId, getLiveReviewQueue } from "@/lib/review/actions";

export function getReviewQueue(status?: string) {
  const items = getLiveReviewQueue();

  if (!status || status === "all") {
    return items;
  }

  return items.filter((item) => item.status === status);
}

export function getReviewItemByRunId(runId: string) {
  return getLiveReviewItemByRunId(runId);
}

export function getRunForReview(runId: string) {
  return seedRuns.find((run) => run.id === runId) ?? null;
}
