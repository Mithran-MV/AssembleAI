"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { BuilderNodeConfig, BuilderFlowNode } from "@/types/workflow";
import { nodeCatalog } from "@/data/mock-data";

const tabs = ["Properties", "Data / Prompt", "Validation", "Runtime Preview"] as const;

type InspectorPanelProps = {
  selectedNode: BuilderFlowNode | null;
  workflowId: string;
  workflowVersion: string;
  workflowDescription: string;
  selectedConfigCount: number;
  inboundConnections: number;
  outboundConnections: number;
  validationWarnings: string[];
  onUpdateNodeConfig: (patch: Partial<BuilderNodeConfig>) => void;
  onResetNodeConfig: () => void;
  onSaveWorkflow: () => void;
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-[24px] border border-white/10 bg-white/[0.025] p-4">
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        {description ? <p className="mt-1 text-xs leading-6 text-slate-400">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function InspectorPanel({
  selectedNode,
  workflowId,
  workflowVersion,
  workflowDescription,
  selectedConfigCount,
  inboundConnections,
  outboundConnections,
  validationWarnings,
  onUpdateNodeConfig,
  onResetNodeConfig,
  onSaveWorkflow,
}: InspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Properties");
  const selectedMeta = selectedNode ? nodeCatalog[selectedNode.data.type] : null;

  const status = useMemo(() => {
    if (!selectedNode) {
      return "Idle";
    }

    if (selectedConfigCount === 0) {
      return "Needs setup";
    }

    if (validationWarnings.length > 0) {
      return "Attention";
    }

    return "Configured";
  }, [selectedConfigCount, selectedNode, validationWarnings.length]);

  const updateArrayField = (key: "acceptedTypes" | "criteria", value: string) => {
    onUpdateNodeConfig({
      [key]: value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
  };

  const config = selectedNode?.data.config ?? {};

  const renderPropertiesTab = () => {
    if (!selectedNode) {
      return null;
    }

    switch (selectedNode.data.type) {
      case "file_input":
        return (
          <Section title="Input handling" description="Control accepted asset types and upload mode for this stage.">
            <div className="space-y-2">
              <Label>Accepted file types</Label>
              <Input
                value={config.acceptedTypes?.join(", ") ?? ""}
                onChange={(event) => updateArrayField("acceptedTypes", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Upload mode</Label>
              <Select
                value={config.allowMultiple ? "multiple" : "single"}
                onChange={(event) => onUpdateNodeConfig({ allowMultiple: event.target.value === "multiple" })}
              >
                <option value="single">Single submission</option>
                <option value="multiple">Allow multiple files</option>
              </Select>
            </div>
          </Section>
        );
      case "text_input":
        return (
          <Section title="Input handling" description="Set the prompt framing and operator hint for manual text runs.">
            <div className="space-y-2">
              <Label>Prompt hint</Label>
              <Textarea
                rows={6}
                value={config.promptHint ?? ""}
                onChange={(event) => onUpdateNodeConfig({ promptHint: event.target.value })}
              />
            </div>
          </Section>
        );
      case "ocr":
        return (
          <Section title="OCR properties" description="Tune how extraction should read and structure the incoming paper.">
            <div className="space-y-2">
              <Label>Language</Label>
              <Select
                value={config.language ?? "English"}
                onChange={(event) => onUpdateNodeConfig({ language: event.target.value })}
              >
                <option>English</option>
                <option>Tamil</option>
                <option>Spanish</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Extraction mode</Label>
              <Select
                value={config.extractionMode ?? "Structured"}
                onChange={(event) => onUpdateNodeConfig({ extractionMode: event.target.value })}
              >
                <option>Structured</option>
                <option>Fast text</option>
                <option>Layout aware</option>
              </Select>
            </div>
          </Section>
        );
      case "nlp":
        return (
          <Section title="Processing properties" description="Define how the answer should be segmented before scoring.">
            <div className="space-y-2">
              <Label>Task type</Label>
              <Input
                value={config.taskType ?? ""}
                onChange={(event) => onUpdateNodeConfig({ taskType: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Context instructions</Label>
              <Textarea
                rows={6}
                value={config.contextInstructions ?? ""}
                onChange={(event) => onUpdateNodeConfig({ contextInstructions: event.target.value })}
              />
            </div>
          </Section>
        );
      case "rules":
        return (
          <Section title="Policy properties" description="Define the hard guardrails that must be applied before evaluation.">
            <div className="space-y-2">
              <Label>Rule set</Label>
              <Textarea
                rows={7}
                value={config.ruleText ?? ""}
                onChange={(event) => onUpdateNodeConfig({ ruleText: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Strictness</Label>
              <Select
                value={config.strictMode ? "strict" : "advisory"}
                onChange={(event) => onUpdateNodeConfig({ strictMode: event.target.value === "strict" })}
              >
                <option value="strict">Strict enforcement</option>
                <option value="advisory">Advisory warnings</option>
              </Select>
            </div>
          </Section>
        );
      case "rubric":
        return (
          <Section title="Scoring properties" description="Configure rubric criteria, marks, and weighting.">
            <div className="space-y-2">
              <Label>Maximum marks</Label>
              <Input
                type="number"
                value={config.maxMarks ?? 10}
                onChange={(event) => onUpdateNodeConfig({ maxMarks: Number(event.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Criteria list</Label>
              <Textarea
                rows={5}
                value={config.criteria?.join(", ") ?? ""}
                onChange={(event) => updateArrayField("criteria", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Weightings</Label>
              <Input
                value={config.weightings ?? ""}
                onChange={(event) => onUpdateNodeConfig({ weightings: event.target.value })}
              />
            </div>
          </Section>
        );
      case "llm":
        return (
          <Section title="Model properties" description="Set the evaluator prompt, output style, and response mode.">
            <div className="space-y-2">
              <Label>System instruction</Label>
              <Textarea
                rows={7}
                value={config.systemInstruction ?? ""}
                onChange={(event) => onUpdateNodeConfig({ systemInstruction: event.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Output style</Label>
                <Input
                  value={config.outputStyle ?? ""}
                  onChange={(event) => onUpdateNodeConfig({ outputStyle: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Response mode</Label>
                <Input
                  value={config.responseMode ?? ""}
                  onChange={(event) => onUpdateNodeConfig({ responseMode: event.target.value })}
                />
              </div>
            </div>
          </Section>
        );
      case "output":
        return (
          <Section title="Output properties" description="Choose how the evaluation package should be surfaced to the operator.">
            <div className="space-y-2">
              <Label>Result format</Label>
              <Input
                value={config.resultFormat ?? ""}
                onChange={(event) => onUpdateNodeConfig({ resultFormat: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Show explanation</Label>
              <Select
                value={config.showExplanation ? "yes" : "no"}
                onChange={(event) => onUpdateNodeConfig({ showExplanation: event.target.value === "yes" })}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </Select>
            </div>
          </Section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="builder-panel flex h-full flex-col rounded-[30px] p-5">
      {!selectedNode ? (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-white">Inspector</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Select a node from the canvas to edit configuration, validation posture, and runtime preview.
              </p>
            </div>
            <div className="rounded-[28px] border border-dashed border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                <Sparkles className="h-5 w-5 text-sky-200" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">No node selected</h3>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                Click a node to inspect prompt data, rubric behavior, policy validation, or the stage output preview.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Section title="Workflow metadata" description="Current workflow draft context.">
              <div className="grid gap-3">
                <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Workflow ID</p>
                  <p className="mt-2 text-sm text-white">{workflowId}</p>
                </div>
                <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Version</p>
                  <p className="mt-2 text-sm text-white">{workflowVersion}</p>
                </div>
                <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Description</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{workflowDescription}</p>
                </div>
              </div>
            </Section>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{selectedNode.data.stageLabel}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 ${selectedMeta?.iconClass ?? "text-slate-200"}`}>
                    {selectedMeta ? <selectedMeta.icon className="h-5 w-5" /> : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-white">{selectedNode.data.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{selectedNode.data.description}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-right">
                <Badge variant="outline" className={selectedMeta?.chipClass}>
                  {selectedNode.data.category}
                </Badge>
                <Badge variant={status === "Configured" ? "success" : status === "Attention" ? "warning" : "secondary"}>
                  {status}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Config fields</p>
                <p className="mt-2 text-sm font-medium text-white">{selectedConfigCount}</p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Inbound</p>
                <p className="mt-2 text-sm font-medium text-white">{inboundConnections}</p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Outbound</p>
                <p className="mt-2 text-sm font-medium text-white">{outboundConnections}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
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
          </div>

          <div className="builder-scroll mt-5 flex-1 space-y-4 pr-1">
            {activeTab === "Properties" ? renderPropertiesTab() : null}

            {activeTab === "Data / Prompt" ? (
              <Section title="Data contract" description="Ground the stage output in a clear, operator-friendly contract.">
                <div className="space-y-2">
                  <Label>Runtime preview</Label>
                  <Textarea
                    rows={6}
                    value={selectedNode.data.preview}
                    onChange={() => undefined}
                    readOnly
                    className="cursor-default opacity-90"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Live config snapshot</Label>
                  <Textarea rows={8} readOnly value={JSON.stringify(config, null, 2)} className="font-mono text-xs" />
                </div>
              </Section>
            ) : null}

            {activeTab === "Validation" ? (
              <Section title="Validation posture" description="Check completeness, dependencies, and the stage role in the flow.">
                <div className="space-y-3">
                  <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-4">
                    <div className="flex items-center gap-2">
                      {validationWarnings.length === 0 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-300" />
                      )}
                      <p className="text-sm text-white">
                        {validationWarnings.length === 0
                          ? "No global workflow warnings are blocking this node."
                          : validationWarnings[0]}
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Dependency check</p>
                      <p className="mt-2 text-sm text-slate-300">
                        {inboundConnections > 0
                          ? "Inbound data is connected for this block."
                          : "No upstream dependency is attached yet."}
                      </p>
                    </div>
                    <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Readiness</p>
                      <p className="mt-2 text-sm text-slate-300">
                        {selectedConfigCount > 0 ? "Config is materially populated." : "Configuration is still minimal."}
                      </p>
                    </div>
                  </div>
                </div>
              </Section>
            ) : null}

            {activeTab === "Runtime Preview" ? (
              <Section title="Runtime preview" description="Preview what this stage contributes to the end-to-end evaluation run.">
                <div className="rounded-[20px] border border-white/10 bg-[linear-gradient(145deg,rgba(12,20,38,0.82),rgba(7,12,24,0.72))] p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Expected stage output</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{selectedNode.data.preview}</p>
                </div>
                <div className="rounded-[20px] border border-white/10 bg-slate-950/45 p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Operator note</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    This block is part of the default paper-evaluation chain and contributes to the audited end-to-end output package.
                  </p>
                </div>
              </Section>
            ) : null}
          </div>

          <div className="sticky bottom-0 mt-5 flex gap-2 border-t border-white/10 bg-[linear-gradient(180deg,rgba(7,12,24,0),rgba(7,12,24,0.96)_24%,rgba(7,12,24,0.98))] pt-4">
            <Button className="flex-1" onClick={onSaveWorkflow}>
              <Save className="h-4 w-4" />
              Save node config
            </Button>
            <Button variant="outline" className="flex-1" onClick={onResetNodeConfig}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
