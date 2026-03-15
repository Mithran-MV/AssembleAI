import {
  demoWorkbenchResult,
  workbenchChatSeed,
  workbenchStepsBase,
} from "@/data/mock-data";
import type { ChatMessage, WorkbenchResult, WorkbenchStep } from "@/types/workflow";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runWorkbenchSimulation(
  onStep: (steps: WorkbenchStep[]) => void,
): Promise<WorkbenchResult> {
  const steps = workbenchStepsBase.map((step) => ({ ...step }));
  const stepOutputs = [
    "biology-answer-sheet-s2.pdf queued into the paper evaluation pipeline",
    "4 answer regions extracted, 132 words recovered, confidence 94.7%",
    "Core concepts identified: sunlight, chlorophyll, carbon dioxide, oxygen release",
    "Rule cap triggered because the balanced equation is missing",
    "Weighted rubric total computed at 6 / 10",
    "Feedback draft grounded to rubric evidence and extracted phrases",
    "Evaluation package ready for reviewer or student-facing export",
  ];

  for (let index = 0; index < steps.length; index += 1) {
    steps[index] = { ...steps[index], status: "running" };
    onStep([...steps]);
    await delay(index === 0 ? 350 : 600);
    steps[index] = {
      ...steps[index],
      status: "complete",
      output: stepOutputs[index],
    };
    onStep([...steps]);
  }

  return demoWorkbenchResult;
}

export function answerWorkbenchQuestion(question: string): ChatMessage {
  const normalized = question.toLowerCase();

  if (normalized.includes("rubric")) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "Rubric weighting favored concept accuracy and terminology. The student lost most marks on completeness because the balanced equation and glucose formation were missing.",
    };
  }

  if (normalized.includes("improve")) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "The fastest improvement is to answer in a predictable structure: definition, equation, and final products. That would likely move the response from 6/10 toward 8/10.",
    };
  }

  if (normalized.includes("compare")) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "Compared with the expected answer, this response captures the process at a high level but omits glucose creation and the balanced equation. Those are the two biggest gaps.",
    };
  }

  if (normalized.includes("expected")) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "The expected answer should define photosynthesis, name chlorophyll, and include the balanced equation. The current response is directionally correct but incomplete on those high-weight points.",
    };
  }

  return {
    id: crypto.randomUUID(),
    role: "assistant",
    content:
      "The current run stayed grounded to OCR text, rubric weights, and rule constraints. I can explain the score, compare against the expected answer, or highlight improvement areas.",
  };
}

export function resetWorkbenchChat(): ChatMessage[] {
  return workbenchChatSeed.map((message) => ({ ...message }));
}
