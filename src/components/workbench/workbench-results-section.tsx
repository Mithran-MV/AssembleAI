"use client";

import { ChevronRight, LoaderCircle, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowRunRecord } from "@/types/phase2";

type WorkbenchResultsSectionProps = {
  currentRun: WorkflowRunRecord | null;
  isRunning: boolean;
  runtimePhase: "idle" | "preparing" | "evaluating" | "fallback" | "complete";
  isFallbackMode: boolean;
};

export function WorkbenchResultsSection({
  currentRun,
  isRunning,
  runtimePhase,
  isFallbackMode,
}: WorkbenchResultsSectionProps) {
  return (
    <Card className="glass-panel rounded-[30px] overflow-hidden">
      <CardHeader className="border-b border-white/10 pb-5">
        <div className="section-kicker">Evaluation Output</div>
        <CardTitle className="flex items-center gap-2 text-lg text-white">
          <Sparkles className="h-5 w-5 text-sky-200" />
          Execution result
        </CardTitle>
        <CardDescription className="max-w-3xl leading-7">
          Structured scorecard, rubric reasoning, and review routing for the active run.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-5 sm:p-6">
        {!currentRun ? (
          <div className="rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400">
            {isRunning ? (
              <div className="flex flex-col items-center gap-3">
                <LoaderCircle className="h-7 w-7 animate-spin text-sky-200" />
                <span>
                  {runtimePhase === "preparing"
                    ? "Preparing the document, rubric, and rule context for evaluation."
                    : isFallbackMode
                      ? "Assembling evidence package in fallback mode."
                      : "Waiting for the server-side evaluator to assemble the evidence package."}
                </span>
              </div>
            ) : (
              "Start a run to generate extracted evidence, rubric reasoning, confidence factors, and review routing."
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Extracted answer text</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{currentRun.result.extractedText}</p>
              </div>
              <div className="rounded-[24px] border border-sky-400/20 bg-sky-400/10 p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-sky-100/70">Overall score</p>
                <p className="mt-3 text-4xl font-semibold text-white">
                  {currentRun.result.scoring.overallScore} / {currentRun.result.scoring.maxMarks}
                </p>
                <p className="mt-2 text-sm text-slate-200">
                  {currentRun.result.confidence.label} · {Math.round(currentRun.result.confidence.score * 100)}%
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-300">{currentRun.result.finalSummary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant={currentRun.result.needsHumanReview ? "warning" : "success"}>
                    {currentRun.result.needsHumanReview ? "Needs HITL review" : "Auto-release ready"}
                  </Badge>
                  <Badge variant={isFallbackMode ? "warning" : "outline"}>
                    {isFallbackMode ? "Fallback evaluation" : "OpenAI-backed"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Rubric breakdown</p>
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  {currentRun.result.scoring.criterionScores.map((item) => (
                    <div key={item.criterionId} className="rounded-[18px] border border-white/10 bg-slate-950/60 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <span className="text-sm text-sky-100">
                          {item.score}/{item.maxScore}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-6 text-slate-400">{item.rationale}</p>
                      <div className="mt-3 grid gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Matched evidence</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {item.matchedEvidence.map((evidence) => (
                              <span
                                key={evidence}
                                className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-100"
                              >
                                {evidence}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Missing evidence</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {item.missingEvidence.map((evidence) => (
                              <span
                                key={evidence}
                                className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-100"
                              >
                                {evidence}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Expected answer summary</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{currentRun.result.expectedAnswerSummary}</p>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Confidence factors</p>
                  <div className="mt-3 space-y-2">
                    {currentRun.result.confidence.factors.map((factor) => (
                      <div key={factor.factor} className="rounded-[18px] border border-white/10 bg-slate-950/45 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm text-white">{factor.factor.replaceAll("_", " ")}</p>
                          <Badge
                            variant={
                              factor.effect === "positive"
                                ? "success"
                                : factor.effect === "negative"
                                  ? "warning"
                                  : "outline"
                            }
                          >
                            {factor.effect}
                          </Badge>
                        </div>
                        <p className="mt-2 text-xs leading-6 text-slate-400">{factor.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Review posture</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{currentRun.result.reviewRecommendation}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {currentRun.result.reviewSignals.map((signal) => (
                      <Badge
                        key={signal.id}
                        variant={
                          signal.severity === "critical"
                            ? "warning"
                            : signal.severity === "warning"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {signal.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {[
                { title: "Strengths", values: currentRun.result.feedback.strengths },
                { title: "Weaknesses", values: currentRun.result.feedback.weaknesses },
                { title: "Improvement suggestions", values: currentRun.result.feedback.improvementSuggestions },
              ].map((group) => (
                <div key={group.title} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{group.title}</p>
                  <div className="mt-3 space-y-2">
                    {group.values.map((value) => (
                      <div key={value} className="flex gap-2 text-sm leading-6 text-slate-300">
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-sky-200" />
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
