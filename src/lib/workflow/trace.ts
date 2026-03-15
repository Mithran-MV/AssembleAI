import type { ExecutionTraceStage } from "@/types/phase2";

type StageInput = Pick<
  ExecutionTraceStage,
  "id" | "label" | "status" | "summary" | "outputTitle" | "outputPreview" | "warnings"
> & {
  durationMs: number;
  startedAt: Date;
};

export function createTraceStage(input: StageInput): ExecutionTraceStage {
  return {
    ...input,
    startedAt: input.startedAt.toISOString(),
    completedAt: new Date(input.startedAt.getTime() + input.durationMs).toISOString(),
  };
}

export function sumTraceDuration(trace: ExecutionTraceStage[]) {
  return trace.reduce((total, stage) => total + stage.durationMs, 0);
}
