"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronUp, CircleAlert, ExternalLink, Logs, PlayCircle, Sparkles, TerminalSquare } from "lucide-react";

import { InputComposer } from "@/components/shared/input-composer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { WorkflowInputProfile } from "@/lib/workflow/input-profile";
import type { WorkflowRunInput } from "@/types/phase2";
import type { BuilderFlowNode } from "@/types/workflow";

type BuilderExecutionLog = {
  label: string;
  value: string;
  detail: string;
};

type ExecutionDrawerProps = {
  open: boolean;
  height: number;
  logs: BuilderExecutionLog[];
  nodes: BuilderFlowNode[];
  validationWarnings: string[];
  inputDraft: WorkflowRunInput;
  inputProfile: WorkflowInputProfile;
  validationMessage: string | null;
  previewSummary: {
    title: string;
    score: string;
    summary: string;
  };
  onComposerChange: (patch: Partial<WorkflowRunInput>) => void;
  onComposerFileSelected: (file: File) => void;
  onComposerRemoveFile: () => void;
  onComposerRun: () => boolean;
  onComposerClear: () => void;
  onSaveTestCase: () => void;
  onToggle: () => void;
  onResizeStart: () => void;
};

const tabs = ["Input", "Trace", "Output Preview", "Warnings", "Logs"] as const;

export function ExecutionDrawer({
  open,
  height,
  logs,
  nodes,
  validationWarnings,
  inputDraft,
  inputProfile,
  validationMessage,
  previewSummary,
  onComposerChange,
  onComposerFileSelected,
  onComposerRemoveFile,
  onComposerRun,
  onComposerClear,
  onSaveTestCase,
  onToggle,
  onResizeStart,
}: ExecutionDrawerProps) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Input");

  return (
    <div
      className={`builder-drawer overflow-hidden rounded-[32px] transition-all duration-300 ${
        open ? "border border-white/10 opacity-100" : "border border-white/5 opacity-95"
      }`}
      style={{ height: open ? height : 104 }}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-left"
      >
        <div>
          <div className="section-kicker mb-2 hidden sm:inline-flex">Preview Surface</div>
          <p className="text-sm font-semibold text-white">Execution preview</p>
          <p className="mt-1 text-sm text-slate-400">
            Trace, output preview, warnings, and builder logs live below the studio so the canvas stays primary.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{logs.length} trace items</Badge>
          <ChevronUp className={`h-4 w-4 text-slate-400 transition ${open ? "" : "rotate-180"}`} />
        </div>
      </button>

      {open ? (
        <>
          <div
            className="mx-auto mt-1 h-1.5 w-24 cursor-row-resize rounded-full bg-white/10 transition hover:bg-sky-400/40"
            onMouseDown={onResizeStart}
          />
          <div className="flex items-center gap-2 px-5 pt-3">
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
            <div className="ml-auto hidden xl:block">
              <Button asChild variant="outline" size="sm">
                <Link href="/workbench">
                  <ExternalLink className="h-4 w-4" />
                  Open full runtime
                </Link>
              </Button>
            </div>
          </div>

          <div className="builder-scroll grid h-[calc(100%-132px)] min-h-[340px] gap-4 px-5 pb-5 pt-4 xl:grid-cols-[1.1fr_0.9fr]">
            {activeTab === "Input" ? (
              <div className="xl:col-span-2">
                <InputComposer
                  title="Builder test-run input"
                  description="Attach a sample file, add run instructions, and validate the current workflow before leaving the builder."
                  draft={inputDraft}
                  profile={inputProfile}
                  validationMessage={validationMessage}
                  runLabel="Run test flow"
                  saveTestCaseLabel="Save test case"
                  onFileSelected={onComposerFileSelected}
                  onRemoveFile={onComposerRemoveFile}
                  onChange={onComposerChange}
                  onRun={() => {
                    const success = onComposerRun();
                    if (success) {
                      setActiveTab("Trace");
                    }
                  }}
                  onClear={onComposerClear}
                  onSaveTestCase={onSaveTestCase}
                />
              </div>
            ) : null}

            {activeTab === "Trace" ? (
              <>
                <div className="space-y-3">
                  {logs.map((log, index) => (
                    <div key={log.label} className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Stage {String(index + 1).padStart(2, "0")}</p>
                          <p className="mt-2 text-sm font-medium text-white">{log.label}</p>
                        </div>
                        <Badge variant="outline">{log.value}</Badge>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-400">{log.detail}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="rounded-[22px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-4">
                    <div className="flex items-center gap-2 text-sm text-white">
                      <PlayCircle className="h-4 w-4 text-sky-200" />
                      Simulated run package
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      The builder preview uses the current canvas graph to assemble a staged evaluation trace before a full runtime execution.
                    </p>
                  </div>
                  <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Current graph</p>
                    <p className="mt-3 text-sm text-slate-300">{nodes.length} nodes participate in the active path.</p>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "Output Preview" ? (
              <>
                <div className="rounded-[22px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-5">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Preview package</p>
                  <h3 className="mt-3 text-xl font-semibold text-white">{previewSummary.title}</h3>
                  <p className="mt-4 text-4xl font-semibold text-white">{previewSummary.score}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{previewSummary.summary}</p>
                </div>
                <div className="space-y-3">
                  <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Included stages</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {nodes.map((node) => (
                        <Badge key={node.id} variant="outline">
                          {node.data.title}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Release posture</p>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      Preview output is grounded, rubric-backed, and ready to route into the runtime workbench for deeper inspection.
                    </p>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "Warnings" ? (
              <>
                <div className="space-y-3">
                  {(validationWarnings.length > 0 ? validationWarnings : ["No structural warnings are blocking this draft right now."]).map((warning) => (
                    <div key={warning} className="rounded-[22px] border border-amber-400/20 bg-amber-500/10 p-4 text-sm text-amber-50">
                      <div className="flex items-start gap-2">
                        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{warning}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Audit note</p>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    Warnings here are structural builder signals, not runtime failures. They help keep the workflow auditable before execution.
                  </p>
                </div>
              </>
            ) : null}

            {activeTab === "Logs" ? (
              <>
                <div className="space-y-3">
                  {logs.map((log) => (
                    <div key={log.label} className="rounded-[22px] border border-white/10 bg-slate-950/55 p-4">
                      <div className="flex items-center gap-2 text-sm text-white">
                        <Logs className="h-4 w-4 text-sky-200" />
                        {log.label}
                      </div>
                      <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">{log.value}</p>
                      <p className="mt-3 text-sm leading-6 text-slate-400">{log.detail}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-[22px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-4">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <TerminalSquare className="h-4 w-4 text-violet-200" />
                    Studio logging
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    These logs reflect builder-side test preparation. Full runtime execution remains available in the workbench.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                    <Sparkles className="h-3.5 w-3.5 text-sky-200" />
                    Premium builder preview mode
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
