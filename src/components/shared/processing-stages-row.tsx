"use client";

import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type StageTone = "neutral" | "progress" | "success" | "warning";

export type StageInsightItem = {
  id: string;
  title: string;
  summary: string;
  meta?: string;
  status: string;
  tone?: StageTone;
  warning?: string;
  icon?: LucideIcon;
};

type ProcessingStagesRowProps = {
  eyebrow?: string;
  title: string;
  description: string;
  badgeLabel?: string;
  items: StageInsightItem[];
};

function toneClasses(tone: StageTone) {
  switch (tone) {
    case "progress":
      return "border-sky-400/20 bg-sky-400/10";
    case "success":
      return "border-emerald-400/20 bg-emerald-400/10";
    case "warning":
      return "border-amber-400/20 bg-amber-500/10";
    default:
      return "border-white/10 bg-white/[0.03]";
  }
}

export function ProcessingStagesRow({
  eyebrow,
  title,
  description,
  badgeLabel,
  items,
}: ProcessingStagesRowProps) {
  return (
    <Card className="glass-panel-strong rounded-[32px] overflow-hidden">
      <CardHeader className="border-b border-white/10 pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {eyebrow ? <div className="section-kicker">{eyebrow}</div> : null}
            <CardTitle className="mt-3 text-lg text-white">{title}</CardTitle>
            <CardDescription className="mt-2 max-w-3xl leading-7">{description}</CardDescription>
          </div>
          {badgeLabel ? <Badge variant="secondary">{badgeLabel}</Badge> : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400">Stage-by-stage insight stays separate from the main workspace so the pipeline remains readable at a glance.</p>
          <p className="hidden text-[11px] uppercase tracking-[0.18em] text-slate-500 lg:block">Horizontal pipeline view</p>
        </div>
        <div className="-mx-1 overflow-x-auto pb-2">
          <div className="flex min-w-full gap-4 px-1">
            {items.map((item, index) => {
              const Icon = item.icon ?? Clock3;
              return (
                <div
                  key={item.id}
                  className={`min-h-[210px] min-w-[280px] flex-1 rounded-[28px] border p-5 shadow-[0_20px_70px_-48px_rgba(15,23,42,0.85)] ${toneClasses(
                    item.tone ?? "neutral",
                  )}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/65 text-sky-200">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                          Stage {String(index + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-1 text-sm font-medium text-white">{item.title}</p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        item.tone === "success"
                          ? "success"
                          : item.tone === "warning"
                            ? "warning"
                            : item.tone === "progress"
                              ? "secondary"
                              : "outline"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-300">{item.summary}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {item.meta ? (
                      <span className="rounded-full border border-white/10 bg-slate-950/50 px-2.5 py-1">
                        {item.meta}
                      </span>
                    ) : null}
                    {item.warning ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-1 text-amber-100">
                        <AlertTriangle className="h-3 w-3" />
                        {item.warning}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/50 px-2.5 py-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                        Ready
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
