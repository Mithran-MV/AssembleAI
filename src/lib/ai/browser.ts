"use client";

import {
  apiFailureResponseSchema,
  chatApiSuccessSchema,
  evaluationApiSuccessSchema,
  type ChatApiSuccessResponse,
  type ChatRequest,
  type EvaluationApiSuccessResponse,
  type EvaluationRequest,
} from "@/types/phase2";

export class AIRequestError extends Error {
  code: string;
  retryable: boolean;

  constructor(message: string, options?: { code?: string; retryable?: boolean }) {
    super(message);
    this.name = "AIRequestError";
    this.code = options?.code ?? "request_failed";
    this.retryable = options?.retryable ?? true;
  }
}

async function postJSON<T>(path: string, payload: unknown, schema: { parse: (value: unknown) => T }) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = await response.json();

  if (!response.ok) {
    const failure = apiFailureResponseSchema.safeParse(json);
    if (failure.success) {
      throw new AIRequestError(failure.data.error.message, {
        code: failure.data.error.code,
        retryable: failure.data.error.retryable,
      });
    }

    throw new AIRequestError("The server returned an invalid error payload.", {
      code: "invalid_error_payload",
      retryable: true,
    });
  }

  const success = schema.parse(json);
  return success;
}

export async function requestWorkflowEvaluation(
  payload: EvaluationRequest,
): Promise<EvaluationApiSuccessResponse> {
  return postJSON("/api/evaluate", payload, evaluationApiSuccessSchema);
}

export async function requestGroundedChat(payload: ChatRequest): Promise<ChatApiSuccessResponse> {
  return postJSON("/api/chat", payload, chatApiSuccessSchema);
}
