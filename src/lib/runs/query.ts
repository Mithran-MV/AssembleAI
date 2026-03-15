import { seedRuns } from "@/data/phase2";

export function getRuns() {
  return seedRuns;
}

export function getRunById(runId: string) {
  return seedRuns.find((run) => run.id === runId) ?? null;
}
