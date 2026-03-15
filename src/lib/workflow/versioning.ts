import { paperEvaluationVersions } from "@/data/phase2";

export function getWorkflowVersions(workflowId: string) {
  if (workflowId === "wf-paper-eval") {
    return paperEvaluationVersions;
  }

  return [];
}

export function getWorkflowVersion(versionId: string) {
  return paperEvaluationVersions.find((version) => version.id === versionId) ?? null;
}
