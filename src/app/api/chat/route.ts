import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AIServiceError } from "@/lib/ai/client";
import { generateGroundedFollowUp } from "@/lib/ai/service";
import { chatRequestSchema } from "@/types/phase2";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = chatRequestSchema.parse(json);
    const response = await generateGroundedFollowUp(payload);

    return NextResponse.json({
      ok: true,
      source: response.source,
      setup: response.setup,
      data: {
        response: response.response,
      },
    });
  } catch (error) {
    const message =
      error instanceof ZodError
        ? "The follow-up chat payload is invalid."
        : error instanceof AIServiceError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to generate contextual chat response.";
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
                : "chat_failed",
          message,
          retryable: error instanceof ZodError ? false : error instanceof AIServiceError ? error.retryable : true,
        },
      },
      { status },
    );
  }
}
