import { NextResponse } from "next/server";

import { getAISetupState } from "@/lib/ai/client";

export async function GET() {
  return NextResponse.json({
    ok: true,
    data: getAISetupState(),
  });
}
