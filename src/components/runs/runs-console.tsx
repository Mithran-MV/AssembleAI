"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search, ShieldCheck, TimerReset } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WorkflowRunRecord } from "@/types/phase2";

type RunsConsoleProps = {
  runs: WorkflowRunRecord[];
};

export function RunsConsole({ runs }: RunsConsoleProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [reviewState, setReviewState] = useState("all");

  const filteredRuns = useMemo(
    () =>
      runs.filter((run) => {
        const matchesSearch =
          search.length === 0 ||
          run.id.toLowerCase().includes(search.toLowerCase()) ||
          run.workflowName.toLowerCase().includes(search.toLowerCase()) ||
          run.asset.name.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === "all" || run.status === status;
        const matchesReview = reviewState === "all" || run.reviewStatus === reviewState;

        return matchesSearch && matchesStatus && matchesReview;
      }),
    [reviewState, runs, search, status],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: "Total runs", value: `${runs.length}`, note: "active seeded registry" },
          { label: "Needs review", value: `${runs.filter((run) => run.reviewStatus === "pending").length}`, note: "pending reviewer action" },
          { label: "Avg confidence", value: `${Math.round((runs.reduce((total, run) => total + run.confidenceScore, 0) / runs.length) * 100)}%`, note: "current runtime quality band" },
        ].map((item) => (
          <div key={item.label} className="metric-strip">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
            <p className="mt-2 text-xl font-semibold text-white">{item.value}</p>
            <p className="mt-2 text-xs text-slate-500">{item.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.24fr_0.76fr]">
        <Card className="glass-panel rounded-[30px]">
          <CardHeader className="border-b border-white/10 pb-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <CardTitle className="text-xl text-white">Run registry</CardTitle>
                <CardDescription>Searchable execution table with workflow, duration, confidence, and review filters.</CardDescription>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search runs" />
                </div>
                <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="all">All statuses</option>
                  <option value="completed">Completed</option>
                  <option value="needs_review">Needs review</option>
                </Select>
                <Select value={reviewState} onChange={(event) => setReviewState(event.target.value)}>
                  <option value="all">All review states</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/45">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="px-4 py-4 text-slate-500">Run ID</TableHead>
                    <TableHead className="px-4 py-4 text-slate-500">Workflow</TableHead>
                    <TableHead className="px-4 py-4 text-slate-500">Created</TableHead>
                    <TableHead className="px-4 py-4 text-slate-500">Duration</TableHead>
                    <TableHead className="px-4 py-4 text-slate-500">Confidence</TableHead>
                    <TableHead className="px-4 py-4 text-slate-500">Status</TableHead>
                    <TableHead className="px-4 py-4 text-right text-slate-500">Trace</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRuns.map((run) => (
                    <TableRow key={run.id} className="border-white/10 hover:bg-white/[0.03]">
                      <TableCell className="px-4 py-4 text-white">{run.id}</TableCell>
                      <TableCell className="px-4 py-4">
                        <div>
                          <p className="text-sm text-white">{run.workflowName}</p>
                          <p className="mt-1 text-xs text-slate-500">{run.asset.name}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-4 text-slate-300">{new Date(run.createdAt).toLocaleString()}</TableCell>
                      <TableCell className="px-4 py-4 text-slate-300">{(run.durationMs / 1000).toFixed(1)}s</TableCell>
                      <TableCell className="px-4 py-4 text-slate-300">{Math.round(run.confidenceScore * 100)}%</TableCell>
                      <TableCell className="px-4 py-4">
                        <Badge variant={run.reviewStatus === "pending" ? "secondary" : "success"}>
                          {run.reviewStatus === "pending" ? "Needs review" : "Approved"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-4 text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/runs/${run.id}`}>
                            Open
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="glass-panel rounded-[30px]">
            <CardHeader>
              <CardTitle className="text-xl text-white">Registry posture</CardTitle>
              <CardDescription>Operational summary for the current seeded execution set.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                  <TimerReset className="h-3.5 w-3.5 text-sky-200" />
                  Avg duration
                </div>
                <p className="mt-3 text-2xl font-semibold text-white">
                  {(runs.reduce((total, run) => total + run.durationMs, 0) / runs.length / 1000).toFixed(1)}s
                </p>
                <p className="mt-2 text-sm text-slate-400">Measured across the current seeded history set.</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  Audit posture
                </div>
                <p className="mt-3 text-2xl font-semibold text-white">Trace complete</p>
                <p className="mt-2 text-sm text-slate-400">Every run includes stage outputs, confidence, and review metadata.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel rounded-[30px]">
            <CardHeader>
              <CardTitle className="text-xl text-white">Search summary</CardTitle>
              <CardDescription>Current filtered subset of execution history.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Visible runs</p>
                <p className="mt-2 text-2xl font-semibold text-white">{filteredRuns.length}</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm leading-7 text-slate-400">
                  Narrow the table by workflow, review state, or confidence-related status to move faster through the audit surface.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
