"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  History,
  Play,
  RefreshCcw,
  ScanSearch,
  Sparkles,
  Workflow,
} from "lucide-react";

import { WorkbenchContextualAssistant } from "@/components/workbench/workbench-contextual-assistant";
import { WorkbenchExecutionPreview } from "@/components/workbench/workbench-execution-preview";
import { ProcessingStagesRow } from "@/components/shared/processing-stages-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputComposer } from "@/components/shared/input-composer";
import { savedWorkflowOptions, workbenchAssets } from "@/data/phase2";
import { inferWorkflowInputProfile } from "@/lib/workflow/input-profile";
import { useWorkbenchStore } from "@/store/workbench-store";

type WorkbenchRunnerProps = {
  aiReady: boolean;
  setupMessage: string;
  aiModel: string;
};

function runtimeMessage(phase: "idle" | "preparing" | "evaluating" | "fallback" | "complete") {
  switch (phase) {
    case "preparing":
      return "Preparing runtime package";
    case "evaluating":
      return "Waiting for model evaluation";
    case "fallback":
      return "Fallback evaluation mode";
    case "complete":
      return "Run ready for review";
    default:
      return "Ready to run";
  }
}

export function WorkbenchRunner({ aiReady, setupMessage, aiModel }: WorkbenchRunnerProps) {
  const [questionInput, setQuestionInput] = useState("");
  const {
    activeWorkflowId,
    activeAssetId,
    selectedRunId,
    inputDraft,
    validationMessage,
    isRunning,
    isChatting,
    runtimePhase,
    source,
    trace,
    chat,
    suggestedQuestions,
    currentRun,
    error,
    setupConfigured,
    setupMessage: storeSetupMessage,
    setupModel,
    setWorkflow,
    setAsset,
    updateInputDraft,
    setUploadedFile,
    removeUploadedFile,
    runEvaluation,
    askQuestion,
    resetComposer,
    saveTestCase,
    selectRun,
    runs,
    clearError,
  } = useWorkbenchStore();

  const activeWorkflow = useMemo(
    () => savedWorkflowOptions.find((workflow) => workflow.id === activeWorkflowId) ?? savedWorkflowOptions[0],
    [activeWorkflowId],
  );
  const activeAsset = useMemo(
    () => (activeAssetId ? workbenchAssets.find((asset) => asset.id === activeAssetId) ?? null : null),
    [activeAssetId],
  );
  const workflowProfile = useMemo(
    () => inferWorkflowInputProfile({ workflowId: activeWorkflowId }),
    [activeWorkflowId],
  );

  const completedStages = trace.filter((stage) => stage.status === "completed" || stage.status === "warning").length;
  const displaySetupMessage = setupConfigured ? storeSetupMessage : setupMessage;
  const displayModel = setupConfigured ? setupModel : aiModel;
  const isFallbackMode = source === "fallback" || runtimePhase === "fallback";
  const stageItems = useMemo(
    () =>
      trace.map((stage) => ({
        id: stage.id,
        title: stage.label,
        summary: stage.outputPreview || stage.summary,
        meta: `${(stage.durationMs / 1000).toFixed(1)}s`,
        status: stage.status,
        tone:
          stage.status === "running"
            ? ("progress" as const)
            : stage.status === "completed"
              ? ("success" as const)
              : stage.status === "warning"
                ? ("warning" as const)
                : ("neutral" as const),
        warning: stage.warnings[0],
        icon:
          stage.id === "ocr"
            ? ScanSearch
            : stage.id === "rules"
              ? AlertTriangle
              : stage.id === "rubric"
                ? CheckCircle2
                : stage.id === "llm"
                  ? Sparkles
                  : stage.id === "output"
                    ? CheckCircle2
                    : stage.id === "input"
                      ? FileArchive
                      : Workflow,
      })),
    [trace],
  );

  return (
    <div className="space-y-10">
      <div className="builder-shell rounded-[30px] p-4 sm:p-5">
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Selected workflow", value: activeWorkflow.name, note: activeWorkflow.reviewPolicy },
              { label: "Run progress", value: `${completedStages}/${trace.length} stages`, note: runtimeMessage(runtimePhase) },
              {
                label: "Evaluation source",
                value: isFallbackMode ? "Fallback mode" : "OpenAI-backed",
                note: displaySetupMessage,
              },
            ].map((item) => (
              <div key={item.label} className="metric-strip">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                <p className="mt-2 text-base font-semibold text-white">{item.value}</p>
                <p className="mt-2 text-xs text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[24px] border border-white/10 bg-[linear-gradient(135deg,rgba(56,189,248,0.12),rgba(17,24,39,0.24),rgba(16,185,129,0.08))] p-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void runEvaluation()} disabled={isRunning}>
                <Play className="h-4 w-4" />
                {isRunning ? "Running..." : "Run workflow"}
              </Button>
              <Button variant="outline" onClick={resetComposer}>
                <RefreshCcw className="h-4 w-4" />
                Reset
              </Button>
              <Badge variant={aiReady ? "success" : "warning"} className="h-10 rounded-2xl px-4">
                {aiReady ? "AI configured" : "Fallback evaluation mode"}
              </Badge>
            </div>
            <div className="mt-3 rounded-[20px] border border-dashed border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                {aiReady ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                )}
                <span>{displaySetupMessage}</span>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Model target: {displayModel}. Requests stay server-side only and no API key is exposed to the client.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[248px_minmax(0,1fr)]">
        <Card className="glass-panel rounded-[30px] xl:sticky xl:top-[168px] xl:self-start">
          <CardHeader>
            <CardTitle className="text-lg text-white">Run context</CardTitle>
            <CardDescription>Select workflow, sample inputs, and prior runs without competing with the main execution area.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Selected workflow</p>
              <div className="space-y-2">
                {savedWorkflowOptions.map((workflow) => (
                  <button
                    key={workflow.id}
                    type="button"
                    onClick={() => setWorkflow(workflow.id)}
                    className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                      workflow.id === activeWorkflowId
                        ? "border-sky-400/30 bg-[linear-gradient(135deg,rgba(56,189,248,0.12),rgba(99,102,241,0.12))]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-sky-200">
                        <Workflow className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{workflow.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{workflow.summary}</p>
                        <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-slate-500">
                          {workflow.version} · {workflow.lastRunAt}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <FileArchive className="h-4 w-4 text-sky-200" />
                Sample inputs
              </div>
              <div className="mt-3 space-y-2">
                {workbenchAssets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setAsset(asset.id)}
                    className={`w-full rounded-[20px] border px-3 py-3 text-left transition ${
                      asset.id === activeAssetId
                        ? "border-sky-400/25 bg-sky-400/10"
                        : "border-white/10 bg-slate-950/45 hover:border-white/20 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-white">{asset.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{asset.preview}</p>
                      </div>
                      <div className="text-right text-[11px] uppercase tracking-[0.16em] text-slate-500">
                        <div>{asset.kind}</div>
                        <div className="mt-1">{asset.sizeLabel}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <History className="h-4 w-4 text-sky-200" />
                Run history
              </div>
              <div className="mt-3 space-y-2">
                {runs.map((run) => (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => selectRun(run.id)}
                    className={`w-full rounded-[18px] border px-3 py-3 text-left transition ${
                      run.id === selectedRunId
                        ? "border-emerald-400/25 bg-emerald-400/10"
                        : "border-white/10 bg-slate-950/45 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-white">{run.id}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {run.workflowVersion} · {run.result.scoring.overallScore}/{run.result.scoring.maxMarks}
                        </p>
                      </div>
                      <Badge variant={run.reviewStatus === "pending" ? "warning" : "success"}>
                        {run.reviewStatus === "pending" ? "Needs review" : "Approved"}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel-strong shine-border rounded-[36px] overflow-hidden shadow-[0_42px_120px_-54px_rgba(56,189,248,0.45)]">
          <CardContent className="p-6 sm:p-7">
            <div className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="section-kicker">Start Here</div>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Compose the run package first, then inspect stage outputs and the final evaluation below.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{inputDraft.uploadedFile ? "Source attached" : "Source pending"}</Badge>
                <Badge variant="outline">{inputDraft.instructionText.trim() ? "Instruction ready" : "Instruction needed"}</Badge>
              </div>
            </div>
            <InputComposer
              draft={inputDraft}
              profile={workflowProfile}
              isRunning={isRunning}
              validationMessage={validationMessage}
              title="Run input package"
              description={
                activeWorkflow.summary ??
                "Prepare the source file, task instructions, and optional context in one run-ready input surface."
              }
              onFileSelected={setUploadedFile}
              onRemoveFile={removeUploadedFile}
              onChange={updateInputDraft}
              onRun={() => void runEvaluation()}
              onClear={resetComposer}
              onSaveTestCase={saveTestCase}
            />
          </CardContent>
        </Card>
      </div>

      <ProcessingStagesRow
        eyebrow="Runtime Pipeline"
        title="Processing stages"
        description="A dedicated full-width timeline of the runtime pipeline, including stage outputs, durations, and warnings."
        badgeLabel={isRunning ? runtimeMessage(runtimePhase) : currentRun ? currentRun.id : "Ready"}
        items={stageItems}
      />

      <WorkbenchExecutionPreview
        currentRun={currentRun}
        trace={trace}
        isRunning={isRunning}
        runtimePhase={runtimePhase}
        isFallbackMode={isFallbackMode}
      />

      <WorkbenchContextualAssistant
        currentRun={currentRun}
        currentAssetName={inputDraft.uploadedFile?.name ?? activeAsset?.name ?? null}
        isFallbackMode={isFallbackMode}
        chat={chat}
        suggestedQuestions={suggestedQuestions}
        questionInput={questionInput}
        isChatting={isChatting}
        error={error}
        onQuestionInputChange={setQuestionInput}
        onSuggestedQuestion={(question) => void askQuestion(question)}
        onAsk={() => {
          if (!questionInput.trim()) return;
          void askQuestion(questionInput);
          setQuestionInput("");
        }}
        onDismissError={clearError}
      />
    </div>
  );
}
