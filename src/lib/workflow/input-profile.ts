import type { BuilderNodeType } from "@/types/workflow";

type InputProfileOptions = {
  workflowId?: string;
  nodeTypes?: BuilderNodeType[];
};

export type WorkflowInputProfile = {
  prefersFile: boolean;
  prefersText: boolean;
  showReferenceAnswer: boolean;
  showConstraints: boolean;
  showInstructions: boolean;
  title: string;
  description: string;
  sourceLabel: string;
};

export function inferWorkflowInputProfile({
  workflowId,
  nodeTypes = [],
}: InputProfileOptions): WorkflowInputProfile {
  const lowerId = workflowId?.toLowerCase() ?? "";
  const hasFileInput = nodeTypes.includes("file_input") || lowerId.includes("paper") || lowerId.includes("invoice") || lowerId.includes("admissions");
  const hasTextInput = nodeTypes.includes("text_input") || lowerId.includes("helpdesk") || lowerId.includes("assistant");
  const hasRules = nodeTypes.includes("rules") || lowerId.includes("paper") || lowerId.includes("admissions");
  const hasRubric = nodeTypes.includes("rubric") || lowerId.includes("paper");
  const hasLLM = nodeTypes.includes("llm") || true;

  if (lowerId.includes("paper")) {
    return {
      prefersFile: true,
      prefersText: false,
      showReferenceAnswer: true,
      showConstraints: true,
      showInstructions: true,
      title: "Paper evaluation input composer",
      description:
        "Upload the answer sheet, add evaluator guidance, and optionally include reference-answer context before running the workflow.",
      sourceLabel: "Answer sheet source",
    };
  }

  if (hasTextInput && !hasFileInput) {
    return {
      prefersFile: false,
      prefersText: true,
      showReferenceAnswer: hasRubric,
      showConstraints: hasRules,
      showInstructions: hasLLM,
      title: "Text-first input composer",
      description:
        "Provide the source text, instruction, and any supporting notes needed to run the workflow.",
      sourceLabel: "Source text",
    };
  }

  return {
    prefersFile: hasFileInput || !hasTextInput,
    prefersText: hasTextInput,
    showReferenceAnswer: hasRubric,
    showConstraints: hasRules,
    showInstructions: hasLLM,
    title: "Workflow input composer",
    description:
      "Combine source material, task instructions, and optional context into a single run-ready input package.",
    sourceLabel: hasFileInput ? "Source document or text substitute" : "Source text",
  };
}
