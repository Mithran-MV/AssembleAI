import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AIServiceError } from "@/lib/ai/client";
import { evaluateWorkflow } from "@/lib/ai/service";
import { evaluationRequestSchema } from "@/types/phase2";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = evaluationRequestSchema.parse(json);
    const execution = await evaluateWorkflow(payload);

    return NextResponse.json({
      ok: true,
      source: execution.source,
      setup: execution.setup,
      data: {
        run: execution.run,
      },
    });
  } catch (error) {
    const message =
      error instanceof ZodError
        ? "The evaluation request payload is invalid."
        : error instanceof AIServiceError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to execute workflow run.";
    const status =
      error instanceof ZodError ? 400 : error instanceof AIServiceError ? error.status : 500;

    return NextResponse.json(
      {
        ok: false,
        error: {
          code:
            error instanceof ZodError
              ? "invalid_request"
              : error instanceof AIServiceError
                ? error.code
                : "execution_failed",
          message,
          retryable: error instanceof ZodError ? false : error instanceof AIServiceError ? error.retryable : true,
        },
      },
      { status },
    );
  }
}
