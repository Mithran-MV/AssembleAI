import type { BuilderFlowEdge, BuilderFlowNode } from "@/types/workflow";

export function getWorkflowValidationWarnings(nodes: BuilderFlowNode[], edges: BuilderFlowEdge[]) {
  const warnings: string[] = [];
  const hasOutput = nodes.some((node) => node.data.type === "output");
  const hasLLM = nodes.some((node) => node.data.type === "llm");
  const hasRubric = nodes.some((node) => node.data.type === "rubric");
  const connectedTargets = new Set(edges.map((edge) => edge.target));
  const disconnected = nodes.filter(
    (node) => node.data.type !== "file_input" && node.data.type !== "text_input" && !connectedTargets.has(node.id),
  );

  if (!hasOutput) {
    warnings.push("No output node is connected. Final run packaging will be incomplete.");
  }

  if (hasLLM && !hasRubric) {
    warnings.push("The GPT stage is present without rubric scoring. Output quality may become less auditable.");
  }

  if (disconnected.length > 0) {
    warnings.push(`${disconnected.length} node${disconnected.length > 1 ? "s are" : " is"} disconnected from the main path.`);
  }

  return warnings;
}
