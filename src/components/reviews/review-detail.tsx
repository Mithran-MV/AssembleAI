"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, PencilLine, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { ReviewQueueItemRecord, ReviewStatus, WorkflowRunRecord } from "@/types/phase2";

type ReviewDetailProps = {
  item: ReviewQueueItemRecord;
  run: WorkflowRunRecord;
};

async function submitReviewDecision(
  runId: string,
  action: "approve" | "revise" | "reject",
  note: string,
  summary?: string,
) {
  const response = await fetch(`/api/reviews/${runId}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note, summary }),
  });

  return response.json();
}

export function ReviewDetail({ item, run }: ReviewDetailProps) {
  const [status, setStatus] = useState<ReviewStatus>(item.status);
  const [note, setNote] = useState(
    "Confirm whether OCR missed any equation fragments before final release.",
  );
  const [summary, setSummary] = useState(
    "Reviewer should confirm whether the extracted answer omitted the balanced equation or whether OCR dropped it.",
  );
  const [decisionMessage, setDecisionMessage] = useState<string | null>(null);

  const handleDecision = async (action: "approve" | "revise" | "reject") => {
    const json = await submitReviewDecision(run.id, action, note, summary);
    if (json.ok) {
      setStatus(json.data.result.status);
      setDecisionMessage(
        action === "approve"
          ? "Result approved and marked ready for release."
          : action === "revise"
            ? "Revision requested. The review summary now requires operator follow-up."
            : "Result rejected and marked for manual handling or re-run.",
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="page-section overflow-hidden">
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <div className="section-kicker">Review Detail</div>
            <div>
              <h1 className="page-headline">{item.id}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">
                Inspect extracted evidence, compare it against scoring and review signals, and
                decide whether this run should be approved, revised, or rejected.
              </p>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,rgba(245,158,11,0.10),rgba(17,24,39,0.24),rgba(56,189,248,0.10))] p-5">
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/reviews">
                  <ArrowLeft className="h-4 w-4" />
                  Back to queue
                </Link>
              </Button>
              <Badge variant="warning">{item.priority} priority</Badge>
              <Badge variant="outline">{Math.round(item.confidenceScore * 100)}% confidence</Badge>
              <Badge variant={status === "pending" ? "secondary" : "success"}>{status}</Badge>
            </div>
            <div className="mt-4 rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Flag reason</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">{item.reason}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="glass-panel rounded-[30px]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Reviewer inspection</CardTitle>
            <CardDescription>Compare evidence, trace warnings, scoring logic, and reviewer guidance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Extracted text</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{run.result.extractedText}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Trace diagnostics</p>
              <div className="mt-3 space-y-2">
                {run.trace
                  .filter((stage) => stage.warnings.length > 0)
                  .map((stage) => (
                    <div key={stage.id} className="rounded-[18px] border border-amber-400/20 bg-amber-500/10 px-3 py-3 text-sm text-amber-50">
                      <p className="font-medium">{stage.label}</p>
                      <p className="mt-1 text-xs leading-6">{stage.warnings.join(" ")}</p>
                    </div>
                  ))}
              </div>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Criterion scoring</p>
              <div className="mt-3 space-y-3">
                {run.result.scoring.criterionScores.map((criterion) => (
                  <div key={criterion.criterionId} className="rounded-[18px] border border-white/10 bg-slate-950/45 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-white">{criterion.title}</p>
                      <Badge variant="outline">
                        {criterion.score}/{criterion.maxScore}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs leading-6 text-slate-400">{criterion.rationale}</p>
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
                      <Badge variant={signal.severity === "critical" ? "warning" : "outline"}>
                        {signal.severity}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs leading-6 text-slate-400">{signal.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel rounded-[30px]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Reviewer actions</CardTitle>
            <CardDescription>Route-backed moderation flow for approve, revise, or reject decisions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Current score</p>
              <p className="mt-3 text-4xl font-semibold text-white">
                {run.result.scoring.overallScore}/{run.result.scoring.maxMarks}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{run.result.reviewRecommendation}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Reviewer notes</p>
              <Textarea rows={6} value={note} onChange={(event) => setNote(event.target.value)} />
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Decision summary</p>
              <Textarea rows={5} value={summary} onChange={(event) => setSummary(event.target.value)} />
            </div>
            <div className="grid gap-3">
              <Button variant="default" onClick={() => void handleDecision("approve")}>
                <CheckCircle2 className="h-4 w-4" />
                Approve final result
              </Button>
              <Button variant="outline" onClick={() => void handleDecision("revise")}>
                <PencilLine className="h-4 w-4" />
                Revise decision summary
              </Button>
              <Button variant="outline" onClick={() => void handleDecision("reject")}>
                <XCircle className="h-4 w-4" />
                Reject and re-run
              </Button>
            </div>
            {decisionMessage ? (
              <div className="rounded-[20px] border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {decisionMessage}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
