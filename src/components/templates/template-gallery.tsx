import { CopyPlus, History, Layers3, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkflowTemplateRecord, WorkflowVersionSnapshot } from "@/types/phase2";

type TemplateGalleryProps = {
  templates: WorkflowTemplateRecord[];
  versions: WorkflowVersionSnapshot[];
};

export function TemplateGallery({ templates, versions }: TemplateGalleryProps) {
  const liveVersion = versions.find((version) => version.status === "live") ?? versions[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: "Saved templates", value: `${templates.length}` },
          { label: "Paper Eval versions", value: `${versions.length}` },
          { label: "Latest live version", value: liveVersion?.label ?? "v2.4" },
        ].map((item) => (
          <div key={item.label} className="metric-strip">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
            <p className="mt-2 text-xl font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,rgba(56,189,248,0.12),rgba(17,24,39,0.24),rgba(99,102,241,0.12))] p-5">
        <div className="flex items-center gap-2 text-sm text-slate-200">
          <History className="h-4 w-4 text-sky-200" />
          Version history stays visible so operators can compare, restore, and duplicate workflow revisions with confidence.
        </div>
      </div>

      {templates[0] ? (
        <Card className="glass-panel rounded-[30px] overflow-hidden">
          <CardContent className="grid gap-0 p-0 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <Badge variant="success">Featured template</Badge>
                <Badge variant="outline">{templates[0].version}</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-white">{templates[0].name}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">{templates[0].description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {templates[0].highlights.map((highlight) => (
                  <span key={highlight} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">
                    {highlight}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button size="sm">
                  <CopyPlus className="h-4 w-4" />
                  Create from template
                </Button>
                <Button variant="outline" size="sm">
                  <Layers3 className="h-4 w-4" />
                  Duplicate
                </Button>
              </div>
            </div>
            <div className="border-t border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-6 sm:p-7 xl:border-l xl:border-t-0">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Current live version</p>
              <p className="mt-3 text-3xl font-semibold text-white">{liveVersion?.label ?? "v2.4"}</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{liveVersion?.note}</p>
              <div className="mt-5 space-y-2">
                {liveVersion?.deltaSummary.map((delta) => (
                  <div key={delta} className="flex gap-2 text-sm leading-6 text-slate-300">
                    <Sparkles className="mt-1 h-4 w-4 shrink-0 text-sky-200" />
                    <span>{delta}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.16fr_0.84fr]">
        <Card className="glass-panel rounded-[30px]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Template gallery</CardTitle>
            <CardDescription>Curated workflow starters for education, ops, finance, and support.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-2">
            {templates.map((template) => (
              <div key={template.id} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{template.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{template.category}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{template.version}</Badge>
                    <Badge variant="outline">{template.versionCount} versions</Badge>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-400">{template.description}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Audience</p>
                    <p className="mt-2 text-sm text-white">{template.audience}</p>
                  </div>
                  <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Latest change</p>
                    <p className="mt-2 text-sm text-white">{template.latestChangeNote}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {template.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm">
                    <CopyPlus className="h-4 w-4" />
                    Create from template
                  </Button>
                  <Button variant="outline" size="sm">
                    <Layers3 className="h-4 w-4" />
                    Duplicate
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Sparkles className="h-4 w-4" />
                    View versions
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-panel rounded-[30px]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Paper Evaluation AI version history</CardTitle>
            <CardDescription>Recent version notes, live status, restore actions, and change summaries.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {versions.map((version) => (
              <div key={version.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{version.label}</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(version.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={version.status === "live" ? "success" : "outline"}>{version.status}</Badge>
                    {liveVersion?.id !== version.id ? <Badge variant="outline">Compare to live</Badge> : null}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{version.note}</p>
                <div className="mt-3 space-y-2">
                  {version.deltaSummary.map((delta) => (
                    <div key={delta} className="flex gap-2 text-sm leading-6 text-slate-300">
                      <Sparkles className="mt-1 h-4 w-4 shrink-0 text-sky-200" />
                      <span>{delta}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">Author: {version.author}</p>
                  <Button variant="outline" size="sm">
                    Restore version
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
