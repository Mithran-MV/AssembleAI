"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ChevronUp, FileText, Logs, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowRunRecord } from "@/types/phase2";

type WorkbenchExecutionPreviewProps = {
  currentRun: WorkflowRunRecord | null;
  trace: WorkflowRunRecord["trace"];
  isRunning: boolean;
  runtimePhase: "idle" | "preparing" | "evaluating" | "fallback" | "complete";
  isFallbackMode: boolean;
};

const tabs = ["Trace", "Output Preview", "Evidence", "Warnings", "Logs"] as const;

export function WorkbenchExecutionPreview({
  currentRun,
  trace,
  isRunning,
  runtimePhase,
  isFallbackMode,
}: WorkbenchExecutionPreviewProps) {
  const [open, setOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Output Preview");

  const traceWarnings = useMemo(
    () => trace.flatMap((stage) => stage.warnings.map((warning) => `${stage.label}: ${warning}`)),
    [trace],
  );

  return (
    <Card className="glass-panel-strong rounded-[32px] overflow-hidden">
      <CardHeader className="border-b border-white/10 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="section-kicker">Execution Preview</div>
            <CardTitle className="mt-3 text-lg text-white">Execution preview</CardTitle>
            <CardDescription className="mt-2 max-w-3xl leading-7">
              Trace, output preview, evidence, warnings, and execution logs are grouped here so the runtime package stays fully visible.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isRunning ? "secondary" : currentRun ? "success" : "outline"}>
              {isRunning ? runtimePhase : currentRun ? currentRun.id : "Idle"}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
              <ChevronUp className={`h-4 w-4 transition ${open ? "" : "rotate-180"}`} />
              {open ? "Collapse" : "Expand"}
            </Button>
          </div>
        </div>
      </CardHeader>

      {open ? (
        <CardContent className="space-y-6 p-6">
          <div className="flex flex-col gap-4 rounded-[24px] border border-white/10 bg-white/[0.03] p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm text-slate-300">Execution package</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Use tabs to inspect trace details, output posture, evidence, warnings, and runtime logs without leaving the workbench.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{trace.length} stage records</Badge>
              <Badge variant={traceWarnings.length > 0 ? "warning" : "success"}>
                {traceWarnings.length > 0 ? `${traceWarnings.length} warnings` : "No warnings"}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition ${
                  activeTab === tab
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="min-h-[500px] rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))] p-5">
            {activeTab === "Trace" ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {trace.map((stage, index) => (
                  <div key={stage.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                          Stage {String(index + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-2 text-sm font-medium text-white">{stage.label}</p>
                      </div>
                      <Badge
                        variant={
                          stage.status === "completed"
                            ? "success"
                            : stage.status === "warning"
                              ? "warning"
                              : stage.status === "running"
                                ? "secondary"
                                : "outline"
                        }
                      >
                        {stage.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{stage.summary}</p>
                    <div className="mt-4 rounded-[18px] border border-white/10 bg-slate-950/45 p-3 text-xs text-slate-300">
                      <p className="font-medium text-slate-100">{stage.outputTitle}</p>
                      <p className="mt-2 leading-6">{stage.outputPreview}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="rounded-full border border-white/10 bg-slate-950/45 px-2.5 py-1">
                        {(stage.durationMs / 1000).toFixed(1)}s
                      </span>
                      {stage.warnings[0] ? (
                        <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-1 text-amber-100">
                          {stage.warnings[0]}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {activeTab === "Output Preview" ? (
              currentRun ? (
                <div className="space-y-5">
                  <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                    <div className="rounded-[24px] border border-sky-400/20 bg-sky-400/10 p-5">
                      <p className="text-xs uppercase tracking-[0.18em] text-sky-100/70">Overall score</p>
                      <p className="mt-3 text-4xl font-semibold text-white">
                        {currentRun.result.scoring.overallScore} / {currentRun.result.scoring.maxMarks}
                      </p>
                      <p className="mt-2 text-sm text-slate-200">
                        {currentRun.result.confidence.label} · {Math.round(currentRun.result.confidence.score * 100)}%
                      </p>
                      <p className="mt-4 text-sm leading-7 text-slate-300">{currentRun.result.finalSummary}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Badge variant={currentRun.result.needsHumanReview ? "warning" : "success"}>
                          {currentRun.result.needsHumanReview ? "Needs HITL review" : "Auto-release ready"}
                        </Badge>
                        <Badge variant={isFallbackMode ? "warning" : "outline"}>
                          {isFallbackMode ? "Fallback evaluation" : "OpenAI-backed"}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      {[
                        { title: "Strengths", values: currentRun.result.feedback.strengths },
                        { title: "Weaknesses", values: currentRun.result.feedback.weaknesses },
                        { title: "Improvement suggestions", values: currentRun.result.feedback.improvementSuggestions },
                      ].map((group) => (
                        <div key={group.title} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{group.title}</p>
                          <div className="mt-3 space-y-2">
                            {group.values.map((value) => (
                              <div key={value} className="text-sm leading-6 text-slate-300">
                                {value}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Rubric breakdown</p>
                    <div className="mt-4 grid gap-3 xl:grid-cols-3">
                      {currentRun.result.scoring.criterionScores.map((item) => (
                        <div key={item.criterionId} className="rounded-[18px] border border-white/10 bg-slate-950/50 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-white">{item.title}</p>
                            <span className="text-sm text-sky-100">
                              {item.score}/{item.maxScore}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-6 text-slate-400">{item.rationale}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyPreviewState isRunning={isRunning} />
              )
            ) : null}

            {activeTab === "Evidence" ? (
              currentRun ? (
                <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Extracted answer text</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">{currentRun.result.extractedText}</p>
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
                  </div>
                </div>
              ) : (
                <EmptyPreviewState isRunning={isRunning} />
              )
            ) : null}

            {activeTab === "Warnings" ? (
              <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
                <div className="space-y-3">
                  {(currentRun?.result.reviewSignals.length ? currentRun.result.reviewSignals : []).map((signal) => (
                    <div key={signal.id} className="rounded-[22px] border border-amber-400/20 bg-amber-500/10 p-4">
                      <div className="flex items-start gap-2">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                        <div>
                          <p className="text-sm font-medium text-white">{signal.label}</p>
                          <p className="mt-1 text-sm leading-6 text-amber-50/90">{signal.reason}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {currentRun && currentRun.result.reviewSignals.length === 0 ? (
                    <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                      No review signals were raised for this run.
                    </div>
                  ) : null}
                </div>
                <div className="space-y-3">
                  {(traceWarnings.length > 0 ? traceWarnings : ["No stage warnings were recorded for this run."]).map((warning) => (
                    <div key={warning} className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                        <span>{warning}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === "Logs" ? (
              <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
                <div className="space-y-3">
                  {trace.map((stage) => (
                    <div key={stage.id} className="rounded-[22px] border border-white/10 bg-slate-950/55 p-4">
                      <div className="flex items-center gap-2 text-sm text-white">
                        <Logs className="h-4 w-4 text-sky-200" />
                        {stage.label}
                      </div>
                      <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                        {stage.startedAt} → {stage.completedAt}
                      </p>
                      <p className="mt-3 text-sm leading-6 text-slate-400">{stage.summary}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-[24px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-5">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <FileText className="h-4 w-4 text-violet-200" />
                    Runtime logging
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    This log is derived from the active run trace and is scoped to the current workflow execution package only.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="outline">{trace.length} stage events</Badge>
                    <Badge variant={isFallbackMode ? "warning" : "success"}>
                      {isFallbackMode ? "Fallback transport" : "OpenAI-backed transport"}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      ) : null}
    </Card>
  );
}

function EmptyPreviewState({ isRunning }: { isRunning: boolean }) {
  return (
    <div className="flex min-h-[420px] items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400">
      {isRunning ? "Execution data is being assembled for this run." : "Start a run to populate the execution preview."}
    </div>
  );
}
