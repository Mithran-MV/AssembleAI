"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Filter, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import type { ReviewQueueItemRecord, ReviewStatus } from "@/types/phase2";

type ReviewQueueProps = {
  items: ReviewQueueItemRecord[];
};

type ReviewAction = "approve" | "revise" | "reject";

async function submitReviewAction(runId: string, action: ReviewAction, note: string) {
  const response = await fetch(`/api/reviews/${runId}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      note,
      summary: action === "revise" ? "Reviewer requested a revised decision summary before release." : undefined,
    }),
  });

  return response.json();
}

export function ReviewQueue({ items }: ReviewQueueProps) {
  const [priority, setPriority] = useState("all");
  const [flagCategory, setFlagCategory] = useState("all");
  const [recommendedAction, setRecommendedAction] = useState("all");
  const [confidenceBand, setConfidenceBand] = useState("all");
  const [queueItems, setQueueItems] = useState(items);

  const filteredItems = useMemo(
    () =>
      queueItems.filter((item) => {
        const matchesPriority = priority === "all" || item.priority === priority;
        const matchesFlag = flagCategory === "all" || item.flagCategory === flagCategory;
        const matchesAction = recommendedAction === "all" || item.recommendedAction === recommendedAction;
        const matchesConfidence =
          confidenceBand === "all" ||
          (confidenceBand === "low" && item.confidenceScore < 0.82) ||
          (confidenceBand === "medium" && item.confidenceScore >= 0.82 && item.confidenceScore < 0.9) ||
          (confidenceBand === "high" && item.confidenceScore >= 0.9);

        return matchesPriority && matchesFlag && matchesAction && matchesConfidence;
      }),
    [confidenceBand, flagCategory, priority, queueItems, recommendedAction],
  );

  const updateItemStatus = (runId: string, status: ReviewStatus) =>
    setQueueItems((state) =>
      state.map((item) => (item.runId === runId ? { ...item, status, lastUpdatedAt: new Date().toISOString() } : item)),
    );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: "Pending", value: `${queueItems.filter((item) => item.status === "pending").length}` },
          { label: "High priority", value: `${queueItems.filter((item) => item.priority === "high").length}` },
          {
            label: "Avg confidence",
            value: `${Math.round((queueItems.reduce((sum, item) => sum + item.confidenceScore, 0) / Math.max(queueItems.length, 1)) * 100)}%`,
          },
        ].map((item) => (
          <div key={item.label} className="metric-strip">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
            <p className="mt-2 text-xl font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,rgba(245,158,11,0.10),rgba(17,24,39,0.24),rgba(56,189,248,0.10))] p-5">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <ShieldAlert className="h-4 w-4 text-amber-200" />
          Review routing is triggered by confidence, rubric ambiguity, rule conflicts, or manual escalation.
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="glass-panel rounded-[30px] xl:sticky xl:top-[190px] xl:self-start">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <CardTitle className="text-lg text-white">Queue filters</CardTitle>
            </div>
            <CardDescription>Refine the case list by severity, category, and confidence posture.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
            <Select value={flagCategory} onChange={(event) => setFlagCategory(event.target.value)}>
              <option value="all">All flag categories</option>
              <option value="low_confidence">Low confidence</option>
              <option value="rule_conflict">Rule conflict</option>
              <option value="rubric_ambiguity">Rubric ambiguity</option>
              <option value="incomplete_output">Incomplete output</option>
            </Select>
            <Select value={recommendedAction} onChange={(event) => setRecommendedAction(event.target.value)}>
              <option value="all">All actions</option>
              <option value="approve">Approve</option>
              <option value="revise">Revise</option>
              <option value="reject">Reject</option>
            </Select>
            <Select value={confidenceBand} onChange={(event) => setConfidenceBand(event.target.value)}>
              <option value="all">All confidence bands</option>
              <option value="low">Low / review</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
            <div className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Visible cases</p>
              <p className="mt-2 text-2xl font-semibold text-white">{filteredItems.length}</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                High-priority reviewer work stays anchored to confidence, rule impact, and rubric ambiguity signals.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel rounded-[30px]">
          <CardHeader className="border-b border-white/10 pb-4">
            <div className="flex flex-col gap-2">
              <CardTitle className="text-xl text-white">Pending review cases</CardTitle>
              <CardDescription>Quick actions are available directly in the queue while full case detail remains one click away.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 pt-6 lg:grid-cols-2">
            {filteredItems.map((item) => (
              <div key={item.id} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{item.workflowName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.workflowVersion} · {item.studentLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={item.priority === "high" ? "warning" : "outline"}>{item.priority}</Badge>
                    <Badge variant={item.status === "pending" ? "secondary" : "success"}>{item.status}</Badge>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="outline">{item.flagCategory.replaceAll("_", " ")}</Badge>
                  <Badge variant="outline">Recommended: {item.recommendedAction}</Badge>
                  <Badge variant="outline">{Math.round(item.confidenceScore * 100)}% confidence</Badge>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-400">{item.reason}</p>
                <div className="mt-4 rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Extracted preview</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.extractedPreview}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    {item.scoreLabel} · Updated {new Date(item.lastUpdatedAt).toLocaleString()}
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/reviews/${item.runId}`}>
                      Open case
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void submitReviewAction(item.runId, "approve", "Approved from queue quick action.").then(() => updateItemStatus(item.runId, "approved"))}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void submitReviewAction(item.runId, "revise", "Revision requested from queue quick action.").then(() => updateItemStatus(item.runId, "revise"))}
                  >
                    Revise
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void submitReviewAction(item.runId, "reject", "Rejected from queue quick action.").then(() => updateItemStatus(item.runId, "rejected"))}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
