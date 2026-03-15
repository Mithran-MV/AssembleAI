import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  FileStack,
  FlaskConical,
  Layers3,
  Plus,
  ShieldAlert,
  Sparkles,
  TimerReset,
  Workflow,
} from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  dashboardStats,
  pendingReviews,
  recentRuns,
  recentWorkflows,
  workflowTemplates,
} from "@/data/mock-data";

export default function DashboardPage() {
  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Workspace Overview"
          title="Assessment Ops command center"
          description="Monitor workflow health, run throughput, template adoption, and the current review load across your AI evaluation workspace."
          breadcrumbs={["Workspace", "Dashboard"]}
          pills={[
            { label: "128 submissions in queue" },
            { label: "8 pending reviews", tone: "warning" },
            { label: "84% auto-resolution", tone: "success" },
          ]}
          meta="Semester 2 grading window · Updated 2 minutes ago"
          actions={
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/templates">Browse templates</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/builder">
                  <Plus className="h-4 w-4" />
                  Create workflow
                </Link>
              </Button>
            </>
          }
        />
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-4">
          {dashboardStats.map((stat) => (
            <Card key={stat.label} className="glass-panel rounded-[30px]">
              <CardHeader className="pb-4">
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-3xl text-white">{stat.value}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Badge
                  variant="secondary"
                  className={
                    stat.tone === "success"
                      ? "bg-emerald-500/15 text-emerald-200"
                      : stat.tone === "warning"
                        ? "bg-amber-500/15 text-amber-100"
                        : "bg-sky-400/10 text-sky-100"
                  }
                >
                  {stat.change}
                </Badge>
                <p className="text-sm leading-6 text-slate-400">{stat.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.18fr_0.82fr]">
          <Card className="glass-panel rounded-[32px]">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-xl text-white">Recent workflows</CardTitle>
                <CardDescription>Live production-shaped flows with health, ownership, and performance context.</CardDescription>
              </div>
              <Button asChild variant="outline">
                <Link href="/builder">Open builder</Link>
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              {recentWorkflows.map((workflow) => (
                <div key={workflow.id} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/15 hover:bg-white/[0.045]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/80 text-sky-200">
                        <Layers3 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{workflow.name}</p>
                        <p className="text-xs text-slate-500">{workflow.owner}</p>
                      </div>
                    </div>
                    <Badge variant="outline">{workflow.status}</Badge>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-400">{workflow.description}</p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-3">
                      <p className="text-slate-500">Success rate</p>
                      <p className="mt-2 text-sm text-white">{workflow.successRate}</p>
                    </div>
                    <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-3">
                      <p className="text-slate-500">Live signal</p>
                      <p className="mt-2 text-sm text-white">{workflow.liveSignal}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{workflow.nodeCount} nodes</span>
                    <span>{workflow.runCount} runs</span>
                    <span>{workflow.reviewRate}</span>
                    <span>{workflow.updatedAt}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="glass-panel rounded-[32px]">
              <CardHeader>
                <CardTitle className="text-xl text-white">Quick actions</CardTitle>
                <CardDescription>Move between building, testing, and audit review without jumping through generic dashboards.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    title: "Create workflow",
                    description: "Start a new no-code AI pipeline in the studio.",
                    href: "/builder",
                    icon: Plus,
                  },
                  {
                    title: "Open workbench",
                    description: "Run a document through the grounded runtime workspace.",
                    href: "/workbench",
                    icon: FlaskConical,
                  },
                  {
                    title: "Review flagged runs",
                    description: "Resolve confidence and rubric conflicts from the queue.",
                    href: "/reviews",
                    icon: ShieldAlert,
                  },
                  {
                    title: "Browse templates",
                    description: "Start from reusable education and ops workflows.",
                    href: "/templates",
                    icon: Workflow,
                  },
                ].map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group flex items-center justify-between rounded-[24px] border border-white/10 bg-white/[0.03] px-4 py-4 transition hover:border-sky-400/20 hover:bg-sky-400/10"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-sky-200">
                        <item.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-sky-100" />
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Card className="glass-panel rounded-[32px]">
              <CardHeader>
                <CardTitle className="text-xl text-white">Workspace snapshot</CardTitle>
                <CardDescription>Operational context for the current grading window.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                    <TimerReset className="h-3.5 w-3.5 text-sky-200" />
                    Throughput
                  </div>
                  <p className="mt-3 text-2xl font-semibold text-white">42 runs / hr</p>
                  <p className="mt-2 text-sm text-slate-400">Measured across the active evaluation workflows.</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-slate-950/45 p-4">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-violet-200" />
                    Model posture
                  </div>
                  <p className="mt-3 text-2xl font-semibold text-white">Grounded only</p>
                  <p className="mt-2 text-sm text-slate-400">Evaluation feedback stays anchored to OCR evidence and rubric logic.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.86fr_1.14fr]">
          <Card className="glass-panel rounded-[32px]">
            <CardHeader>
              <CardTitle className="text-xl text-white">Template suggestions</CardTitle>
              <CardDescription>Reusable starters so teams do not begin from a blank canvas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {workflowTemplates.slice(0, 4).map((template) => (
                <div key={template.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{template.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{template.audience}</p>
                    </div>
                    <Badge variant="outline">{template.category}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{template.description}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <FileStack className="h-3.5 w-3.5" />
                    {template.metric}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="glass-panel rounded-[32px]">
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-xl text-white">Recent runs</CardTitle>
                  <CardDescription>Execution history with workflow context, operator metadata, and output summaries.</CardDescription>
                </div>
                <Button asChild variant="outline">
                  <Link href="/runs">Open runs</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentRuns.map((run) => (
                  <div key={run.id} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">{run.workflow}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">{run.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={
                            run.status === "Completed"
                              ? "bg-emerald-500/15 text-emerald-200"
                              : run.status === "Running"
                                ? "bg-sky-400/10 text-sky-100"
                                : "bg-amber-500/15 text-amber-100"
                          }
                        >
                          {run.status}
                        </Badge>
                        <span className="text-xs text-slate-500">{run.duration}</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-400">{run.summary}</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-3">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Operator</p>
                        <p className="mt-2 text-sm text-white">{run.operator}</p>
                      </div>
                      <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-3">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Output</p>
                        <p className="mt-2 text-sm text-white">{run.output}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <Clock3 className="h-3.5 w-3.5" />
                      {run.createdAt}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="glass-panel rounded-[32px]">
              <CardHeader>
                <CardTitle className="text-xl text-white">Pending reviews</CardTitle>
                <CardDescription>Escalations that still need human review before release.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendingReviews.map((item) => (
                  <div key={item.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-white">{item.student}</p>
                      <Badge
                        variant="secondary"
                        className={
                          item.priority === "High"
                            ? "bg-red-500/15 text-red-200"
                            : item.priority === "Medium"
                              ? "bg-amber-500/15 text-amber-100"
                              : "bg-white/[0.05] text-slate-200"
                        }
                      >
                        {item.priority}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">{item.workflow}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{item.reason}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {item.eta}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
