import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { reviseReview } from "@/lib/review/actions";
import { reviewActionRequestSchema } from "@/types/phase2";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const json = await request.json();
    const payload = reviewActionRequestSchema.parse(json);
    const result = reviseReview(id, payload.note, payload.summary);

    return NextResponse.json({
      ok: true,
      data: {
        result,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error instanceof ZodError ? "invalid_request" : "review_revise_failed",
          message:
            error instanceof ZodError
              ? "Reviewer note is required."
              : error instanceof Error
                ? error.message
                : "Failed to revise review item.",
          retryable: !(error instanceof ZodError),
        },
      },
      { status: error instanceof ZodError ? 400 : 500 },
    );
  }
}
