import { generateContextualChat } from "@/lib/ai/chat";
import { normalizeAIServiceError } from "@/lib/ai/client";
import { executeWorkflowRun } from "@/lib/workflow/execute";
import type {
  ChatRequest,
  ChatResponse,
  EvaluationRequest,
  SetupState,
  WorkflowRunRecord,
} from "@/types/phase2";

export async function evaluateWorkflow(request: EvaluationRequest): Promise<{
  run: WorkflowRunRecord;
  source: "openai" | "fallback";
  setup: SetupState;
}> {
  try {
    return await executeWorkflowRun(request);
  } catch (error) {
    throw normalizeAIServiceError(error, "Failed to execute workflow evaluation.", "evaluation_failed");
  }
}

export async function generateGroundedFollowUp(request: ChatRequest): Promise<{
  response: ChatResponse;
  source: "openai" | "fallback";
  setup: SetupState;
}> {
  try {
    return await generateContextualChat(request);
  } catch (error) {
    throw normalizeAIServiceError(error, "Failed to generate grounded follow-up.", "chat_failed");
  }
}
