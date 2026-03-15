"use client";

import { useMemo, useState } from "react";
import { Bot, Lightbulb, MessageSquareText, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BuilderFlowNode } from "@/types/workflow";

type BuilderAssistantSectionProps = {
  workflowName: string;
  workflowVersion: string;
  nodes: BuilderFlowNode[];
  validationWarnings: string[];
  previewSummary: {
    title: string;
    score: string;
    summary: string;
  };
};

const prompts = [
  "Explain the current workflow path",
  "What is missing before this flow is production-ready?",
  "How should I interpret the preview output?",
  "Which stage is most likely to need review?",
] as const;

export function BuilderAssistantSection({
  workflowName,
  workflowVersion,
  nodes,
  validationWarnings,
  previewSummary,
}: BuilderAssistantSectionProps) {
  const [activePrompt, setActivePrompt] = useState<(typeof prompts)[number]>(prompts[0]);

  const response = useMemo(() => {
    const orderedPath = [...nodes]
      .sort((first, second) => first.position.x - second.position.x)
      .map((node) => node.data.title)
      .join(" → ");

    switch (activePrompt) {
      case "Explain the current workflow path":
        return `The current ${workflowName} draft flows through ${orderedPath}. This sequence indicates a document-first evaluation path that extracts content, applies policy, scores by rubric, and packages the final output.`;
      case "What is missing before this flow is production-ready?":
        return validationWarnings.length > 0
          ? `The main blockers are: ${validationWarnings.join(" ")} Resolve those warnings before promoting the draft.`
          : "The draft is structurally healthy. The next step is to validate node prompts and run a few representative test cases before release.";
      case "How should I interpret the preview output?":
        return `${previewSummary.title} currently reads ${previewSummary.score}. Treat this as a builder-side readiness signal: it summarizes the likely output posture of the current graph, but the full runtime workbench should be used for final validation.`;
      case "Which stage is most likely to need review?":
        return validationWarnings.length > 0
          ? "The highest-risk stage is the one nearest the current validation warning, because disconnected or under-configured stages make downstream reasoning less trustworthy."
          : "The rubric and evaluator stages deserve the closest review because they determine the final justification, confidence, and escalation posture.";
      default:
        return "";
    }
  }, [activePrompt, nodes, previewSummary, validationWarnings, workflowName]);

  return (
    <Card className="glass-panel-strong rounded-[32px] overflow-hidden">
      <CardHeader className="border-b border-white/10 pb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="section-kicker">Studio Assistant</div>
            <CardTitle className="mt-3 flex items-center gap-2 text-lg text-white">
              <MessageSquareText className="h-5 w-5 text-sky-200" />
              Builder test assistant
            </CardTitle>
            <CardDescription className="mt-2 max-w-3xl leading-7">
              Use this assistant to explain the current workflow, spot structural gaps, and interpret the builder preview before switching to runtime.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{workflowVersion}</Badge>
            <Badge variant="outline">{nodes.length} nodes</Badge>
            <Badge variant={validationWarnings.length > 0 ? "warning" : "success"}>
              {validationWarnings.length > 0 ? `${validationWarnings.length} warnings` : "Flow healthy"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-5 p-6 xl:grid-cols-[1.1fr_320px]">
        <div className="space-y-4">
          <div className="rounded-[26px] border border-white/10 bg-slate-950/45 p-5">
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-200">
              <Bot className="h-4 w-4 text-sky-200" />
              Current guidance
            </div>
            <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{activePrompt}</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{response}</p>
            </div>
            <div className="mt-4 rounded-[22px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Preview posture</p>
              <p className="mt-3 text-sm font-medium text-white">{previewSummary.title}</p>
              <p className="mt-2 text-2xl font-semibold text-white">{previewSummary.score}</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{previewSummary.summary}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Suggested prompts</p>
            <div className="mt-3 flex flex-col gap-2">
              {prompts.map((prompt) => (
                <Button
                  key={prompt}
                  type="button"
                  variant={activePrompt === prompt ? "secondary" : "outline"}
                  onClick={() => setActivePrompt(prompt)}
                  className="h-auto justify-start whitespace-normal px-3 py-3 text-left text-xs"
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <Lightbulb className="h-4 w-4 text-amber-200" />
              Recommended next action
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {validationWarnings.length > 0
                ? "Resolve structural warnings first, then rerun the builder preview with a representative sample input."
                : "Open the full runtime workbench after the next test flow to validate grounded scoring and follow-up assistant behavior."}
            </p>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 text-sky-200" />
              <span>
                This assistant is builder-scoped. It interprets the draft graph and preview package rather than answering from a completed runtime run.
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
