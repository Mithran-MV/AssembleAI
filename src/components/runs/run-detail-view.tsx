import Link from "next/link";
import {
  ArrowLeft,
  Download,
  FileWarning,
  GaugeCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowRunRecord } from "@/types/phase2";

type RunDetailViewProps = {
  run: WorkflowRunRecord;
};

export function RunDetailView({ run }: RunDetailViewProps) {
  return (
    <div className="space-y-4">
      <div className="page-section overflow-hidden">
        <div className="space-y-4">
          <div className="section-kicker">Run Detail</div>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <h1 className="page-headline">{run.id}</h1>
              <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-400">
                Audit the execution trace, compare extracted evidence with the final score, and
                inspect the exact confidence and review logic that determined the release posture.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/runs">
                  <ArrowLeft className="h-4 w-4" />
                  Back to runs
                </Link>
              </Button>
              <Button variant="outline" disabled>
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
              <Button variant="outline" disabled>
                <FileWarning className="h-4 w-4" />
                Reviewer packet
              </Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            {[
              { label: "Workflow", value: run.workflowName, note: run.workflowVersion },
              { label: "Source", value: run.source === "openai" ? "OpenAI-backed" : "Fallback", note: "server-side only" },
              { label: "Duration", value: `${(run.durationMs / 1000).toFixed(1)}s`, note: "full trace duration" },
              { label: "Created", value: new Date(run.createdAt).toLocaleString(), note: "runtime timestamp" },
              { label: "Confidence", value: `${Math.round(run.confidenceScore * 100)}%`, note: run.result.confidence.label },
              { label: "Review state", value: run.reviewStatus, note: run.result.reviewRecommendation },
            ].map((item) => (
              <div key={item.label} className="metric-strip">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                <p className="mt-2 text-sm font-semibold capitalize text-white">{item.value}</p>
                <p className="mt-2 text-xs text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="glass-panel rounded-[30px]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Execution timeline</CardTitle>
            <CardDescription>Stage-by-stage trace for debugging, audits, and reviewer trust.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {run.trace.map((stage, index) => (
              <div key={stage.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Stage {String(index + 1).padStart(2, "0")}</p>
                    <p className="mt-2 text-sm font-medium text-white">{stage.label}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={stage.status === "warning" ? "warning" : "outline"}>{stage.status}</Badge>
                    <span className="text-xs text-slate-500">{(stage.durationMs / 1000).toFixed(1)}s</span>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{stage.summary}</p>
                <div className="mt-3 rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{stage.outputTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{stage.outputPreview}</p>
                </div>
                {stage.warnings.length > 0 ? (
                  <div className="mt-3 rounded-[18px] border border-amber-400/20 bg-amber-500/10 px-3 py-3 text-xs text-amber-50">
                    {stage.warnings.join(" ")}
                  </div>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="glass-panel rounded-[30px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl text-white">
                <Sparkles className="h-5 w-5 text-sky-200" />
                Evidence inspector
              </CardTitle>
              <CardDescription>Compare the extracted text and the expected answer summary.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Extracted text</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{run.result.extractedText}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Expected-answer summary</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{run.result.expectedAnswerSummary}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Evidence anchors</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {run.result.evidenceAnchors.map((anchor) => (
                    <span
                      key={anchor.id}
                      className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100"
                    >
                      {anchor.label}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel rounded-[30px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl text-white">
                <GaugeCircle className="h-5 w-5 text-sky-200" />
                Scoring and confidence
              </CardTitle>
              <CardDescription>Criterion-level evidence, score rationale, and release posture.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[24px] border border-sky-400/20 bg-sky-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-sky-100/70">Overall score</p>
                <p className="mt-3 text-4xl font-semibold text-white">
                  {run.result.scoring.overallScore}/{run.result.scoring.maxMarks}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-300">{run.result.evaluatorSummary}</p>
              </div>
              {run.result.scoring.criterionScores.map((item) => (
                <div key={item.criterionId} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <Badge variant="outline">
                      {item.score}/{item.maxScore}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{item.rationale}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
            </CardContent>
          </Card>

          <Card className="glass-panel rounded-[30px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl text-white">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                Confidence and review logic
              </CardTitle>
              <CardDescription>Why this run was or was not routed to human review.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Confidence rationale</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{run.result.confidence.rationale}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant={run.result.needsHumanReview ? "warning" : "success"}>
                    {run.result.needsHumanReview ? "Needs review" : "Release-ready"}
                  </Badge>
                  <Badge variant="outline">{run.result.confidence.label}</Badge>
                </div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Confidence factors</p>
                <div className="mt-3 space-y-2">
                  {run.result.confidence.factors.map((factor) => (
                    <div key={factor.factor} className="rounded-[18px] border border-white/10 bg-slate-950/45 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm capitalize text-white">{factor.factor.replaceAll("_", " ")}</p>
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
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Review signals</p>
                <div className="mt-3 space-y-2">
                  {run.result.reviewSignals.map((signal) => (
                    <div key={signal.id} className="rounded-[18px] border border-white/10 bg-slate-950/45 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-white">{signal.label}</p>
                        <Badge
                          variant={
                            signal.severity === "critical"
                              ? "warning"
                              : signal.severity === "warning"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {signal.severity}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs leading-6 text-slate-400">{signal.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Reviewer packet preview</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{run.result.reviewRecommendation}</p>
                <div className="mt-3 space-y-2 text-sm text-slate-300">
                  {run.result.reviewReadyDecision.reviewerChecklist.map((item) => (
                    <div key={item} className="flex gap-2">
                      <Sparkles className="mt-1 h-4 w-4 shrink-0 text-sky-200" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
