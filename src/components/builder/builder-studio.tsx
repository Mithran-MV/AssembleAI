"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  ScanSearch,
  Sparkles,
  X,
} from "lucide-react";
import type { Connection, EdgeChange, NodeChange, NodeTypes } from "reactflow";

import { BuilderHeader } from "@/components/builder/builder-header";
import { BuilderAssistantSection } from "@/components/builder/builder-assistant-section";
import { ExecutionDrawer } from "@/components/builder/execution-drawer";
import { InspectorPanel } from "@/components/builder/inspector-panel";
import { NodeLibraryPanel } from "@/components/builder/node-library-panel";
import { WorkflowCanvasPanel } from "@/components/builder/workflow-canvas-panel";
import { WorkflowNode } from "@/components/builder/workflow-node";
import { ProcessingStagesRow } from "@/components/shared/processing-stages-row";
import type { StageInsightItem } from "@/components/shared/processing-stages-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { paperEvaluationVersions } from "@/data/phase2";
import { flagshipExpectedAnswer, flagshipRules } from "@/data/phase2";
import { inferWorkflowInputProfile } from "@/lib/workflow/input-profile";
import { getWorkflowValidationWarnings } from "@/lib/validation/workflow";
import { useBuilderStore, useSelectedBuilderNode } from "@/store/builder-store";
import type { WorkflowRunInput } from "@/types/phase2";
import type { BuilderNodeType } from "@/types/workflow";

const nodeTypes: NodeTypes = {
  workflowNode: WorkflowNode,
};

type ResizeTarget = "left" | "right" | "bottom" | null;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createBuilderTestInput(workflowId: string): WorkflowRunInput {
  return {
    workflowId,
    uploadedFile: null,
    sourceText: "",
    instructionText:
      "Run this workflow against the attached sample and show where marks were lost.",
    additionalContext: "",
    referenceAnswer: flagshipExpectedAnswer,
    evaluatorNotes: "",
    constraints: flagshipRules[0],
    expectedOutputFormat:
      "Return stage trace, rubric score, missing concepts, and a short evaluator summary.",
    submittedAt: null,
  };
}

export function BuilderStudio() {
  const studioRef = useRef<HTMLDivElement | null>(null);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [leftWidth, setLeftWidth] = useState(304);
  const [rightWidth, setRightWidth] = useState(348);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"library" | "inspector" | null>(null);
  const [drawerHeight, setDrawerHeight] = useState(420);
  const [activeResize, setActiveResize] = useState<ResizeTarget>(null);
  const [drawerResetKey, setDrawerResetKey] = useState(0);
  const [testInput, setTestInput] = useState<WorkflowRunInput>(() => createBuilderTestInput("wf-paper-eval"));
  const [testValidationMessage, setTestValidationMessage] = useState<string | null>(null);
  const [previewSummary, setPreviewSummary] = useState({
    title: "Paper Evaluation Output Package",
    score: "6.5 / 10",
    summary:
      "The answer is scientifically directionally correct, but the balanced equation and glucose formation detail are missing, so the rubric limits the final band.",
  });

  const {
    workflowId,
    workflowName,
    workflowDescription,
    workflowVersion,
    nodes,
    edges,
    logs,
    lastSavedAt,
    lastTemplateSavedAt,
    lastVersionSavedAt,
    hasChanges,
    past,
    future,
    updateWorkflowMeta,
    selectNode,
    applyNodeChanges,
    applyEdgeChanges,
    connectNodes,
    addNode,
    updateNodeConfig,
    resetSelectedNodeConfig,
    resetExample,
    saveWorkflow,
    saveAsTemplate,
    saveNewVersion,
    restoreVersion,
    undo,
    redo,
  } = useBuilderStore();

  const selectedNode = useSelectedBuilderNode();
  const validationWarnings = useMemo(() => getWorkflowValidationWarnings(nodes, edges), [nodes, edges]);
  const builderInputProfile = useMemo(
    () =>
      inferWorkflowInputProfile({
        workflowId,
        nodeTypes: nodes.map((node) => node.data.type),
      }),
    [nodes, workflowId],
  );

  const selectedConfigCount = useMemo(() => {
    if (!selectedNode) {
      return 0;
    }

    return Object.values(selectedNode.data.config).filter((value) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }

      return value !== undefined && value !== "";
    }).length;
  }, [selectedNode]);

  const inboundConnections = useMemo(() => {
    if (!selectedNode) {
      return 0;
    }

    return edges.filter((edge) => edge.target === selectedNode.id).length;
  }, [edges, selectedNode]);

  const outboundConnections = useMemo(() => {
    if (!selectedNode) {
      return 0;
    }

    return edges.filter((edge) => edge.source === selectedNode.id).length;
  }, [edges, selectedNode]);

  const builderStageItems = useMemo<StageInsightItem[]>(() => {
    const inboundMap = new Map<string, number>();
    const outboundMap = new Map<string, number>();

    edges.forEach((edge) => {
      outboundMap.set(edge.source, (outboundMap.get(edge.source) ?? 0) + 1);
      inboundMap.set(edge.target, (inboundMap.get(edge.target) ?? 0) + 1);
    });

    return [...nodes]
      .sort((first, second) => first.position.x - second.position.x)
      .map((node) => {
        const configCount = Object.values(node.data.config).filter((value) => {
          if (Array.isArray(value)) {
            return value.length > 0;
          }

          return value !== undefined && value !== "";
        }).length;

        const missingInbound = node.data.category !== "input" && (inboundMap.get(node.id) ?? 0) === 0;
        const missingOutbound = node.data.category !== "output" && (outboundMap.get(node.id) ?? 0) === 0;
        const hasWarning = missingInbound || missingOutbound || configCount === 0;

        return {
          id: node.id,
          title: node.data.title,
          summary: node.data.preview,
          meta: node.data.stats,
          status:
            selectedNode?.id === node.id
              ? "active"
              : hasWarning
                ? "needs attention"
                : "configured",
          tone:
            selectedNode?.id === node.id
              ? "progress"
              : hasWarning
                ? "warning"
                : "success",
          warning: missingInbound
            ? "Missing upstream connection"
            : missingOutbound
              ? "Missing downstream connection"
              : configCount === 0
                ? "Configuration incomplete"
                : undefined,
          icon:
            node.data.type === "ocr"
              ? ScanSearch
              : node.data.type === "llm"
                ? Sparkles
                : node.data.type === "rules" || node.data.type === "rubric"
                  ? AlertTriangle
                  : node.data.type === "output"
                    ? CheckCircle2
                    : FileArchive,
        };
      });
  }, [edges, nodes, selectedNode]);

  useEffect(() => {
    if (!activeResize) {
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      const bounds = studioRef.current?.getBoundingClientRect();
      if (!bounds) {
        return;
      }

      if (activeResize === "left") {
        setLeftWidth(clamp(event.clientX - bounds.left, 280, 320));
      }

      if (activeResize === "right") {
        setRightWidth(clamp(bounds.right - event.clientX, 320, 380));
      }

      if (activeResize === "bottom") {
        setDrawerHeight(clamp(bounds.bottom - event.clientY + 60, 320, 620));
      }
    };

    const onMouseUp = () => setActiveResize(null);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [activeResize]);

  const desktopColumns = `${leftCollapsed ? 0 : leftWidth}px 10px minmax(0, 1fr) 10px ${rightCollapsed ? 0 : rightWidth}px`;

  const handleRunPreview = () => {
    setTestInput((state) => ({
      ...state,
      workflowId,
    }));
    setDrawerOpen(true);
    setDrawerResetKey((value) => value + 1);
  };

  const handleBuilderFileSelected = (file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    const kind =
      extension === "pdf"
        ? "pdf"
        : extension === "docx"
          ? "docx"
          : extension === "txt"
            ? "text"
            : "image";

    setTestInput((state) => ({
      ...state,
      uploadedFile: {
        id: crypto.randomUUID(),
        name: file.name,
        kind,
        sizeLabel: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(file.size / 1024)} KB`,
        uploadedAt: "Just now",
        mimeType: file.type || undefined,
        sizeBytes: file.size,
      },
    }));
    setTestValidationMessage(null);
  };

  const handleBuilderRun = () => {
    if (!testInput.uploadedFile && testInput.sourceText.trim().length === 0) {
      setTestValidationMessage("Attach a sample file or paste source text before running the test flow.");
      return false;
    }

    if (testInput.instructionText.trim().length === 0) {
      setTestValidationMessage("Add test instructions so the workflow knows how to process this sample.");
      return false;
    }

    setTestValidationMessage(null);
    setPreviewSummary({
      title: "Builder test output package",
      score: nodes.some((node) => node.data.type === "rubric") ? "7.2 / 10" : "Preview ready",
      summary:
        testInput.uploadedFile
          ? `Simulated test run prepared for ${testInput.uploadedFile.name}. ${testInput.instructionText.trim()}`
          : `Simulated test run prepared from pasted source text. ${testInput.instructionText.trim()}`,
    });
    return true;
  };

  const libraryPanel = (
    <NodeLibraryPanel
      nodes={nodes}
      onAddNode={(type) => addNode(type)}
      onResetExample={resetExample}
    />
  );

  const inspectorPanel = (
    <InspectorPanel
      selectedNode={selectedNode}
      workflowId={workflowId}
      workflowVersion={workflowVersion}
      workflowDescription={workflowDescription}
      selectedConfigCount={selectedConfigCount}
      inboundConnections={inboundConnections}
      outboundConnections={outboundConnections}
      validationWarnings={validationWarnings}
      onUpdateNodeConfig={updateNodeConfig}
      onResetNodeConfig={resetSelectedNodeConfig}
      onSaveWorkflow={saveWorkflow}
    />
  );

  return (
    <div ref={studioRef} className="space-y-6">
      <BuilderHeader
        workflowName={workflowName}
        workflowDescription={workflowDescription}
        workflowVersion={workflowVersion}
        configuredBlocks={nodes.length}
        hasChanges={hasChanges}
        lastSavedAt={lastSavedAt}
        validationWarnings={validationWarnings}
        leftCollapsed={leftCollapsed}
        rightCollapsed={rightCollapsed}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onWorkflowNameChange={(value) => updateWorkflowMeta({ workflowName: value })}
        onWorkflowDescriptionChange={(value) => updateWorkflowMeta({ workflowDescription: value })}
        onToggleLeftPanel={() => setLeftCollapsed((value) => !value)}
        onToggleRightPanel={() => setRightCollapsed((value) => !value)}
        onUndo={undo}
        onRedo={redo}
        onSave={saveWorkflow}
        onRunTest={handleRunPreview}
        onSaveTemplate={saveAsTemplate}
        onSaveVersion={saveNewVersion}
        onOpenVersionHistory={() => setShowVersionHistory(true)}
        onOpenMobileLibrary={() => setMobilePanel("library")}
        onOpenMobileInspector={() => setMobilePanel("inspector")}
      />

      <div
        className="hidden min-h-[760px] items-stretch gap-0 xl:grid"
        style={{ gridTemplateColumns: desktopColumns }}
      >
        {!leftCollapsed ? libraryPanel : <div className="rounded-[30px] border border-dashed border-white/10 bg-white/[0.02]" />}

        <div
          className={`cursor-col-resize ${leftCollapsed ? "pointer-events-none opacity-0" : "opacity-100"}`}
          onMouseDown={() => setActiveResize("left")}
        >
          <div className="mx-auto h-full w-[2px] rounded-full bg-white/10 transition hover:bg-sky-400/40" />
        </div>

        <WorkflowCanvasPanel
          workflowId={workflowId}
          workflowVersion={workflowVersion}
          nodes={nodes}
          edges={edges}
          validationWarnings={validationWarnings}
          nodeTypes={nodeTypes}
          onNodesChange={(changes: NodeChange[]) => applyNodeChanges(changes)}
          onEdgesChange={(changes: EdgeChange[]) => applyEdgeChanges(changes)}
          onConnect={(connection: Connection) => connectNodes(connection)}
          onNodeClick={(nodeId) => selectNode(nodeId)}
          onPaneClick={() => selectNode(null)}
          onAddNode={(type: BuilderNodeType, position) => addNode(type, position)}
          onToggleDrawer={handleRunPreview}
        />

        <div
          className={`cursor-col-resize ${rightCollapsed ? "pointer-events-none opacity-0" : "opacity-100"}`}
          onMouseDown={() => setActiveResize("right")}
        >
          <div className="mx-auto h-full w-[2px] rounded-full bg-white/10 transition hover:bg-sky-400/40" />
        </div>

        {!rightCollapsed ? inspectorPanel : <div className="rounded-[30px] border border-dashed border-white/10 bg-white/[0.02]" />}
      </div>

      <div className="space-y-4 xl:hidden">
        <WorkflowCanvasPanel
          workflowId={workflowId}
          workflowVersion={workflowVersion}
          nodes={nodes}
          edges={edges}
          validationWarnings={validationWarnings}
          nodeTypes={nodeTypes}
          onNodesChange={(changes: NodeChange[]) => applyNodeChanges(changes)}
          onEdgesChange={(changes: EdgeChange[]) => applyEdgeChanges(changes)}
          onConnect={(connection: Connection) => connectNodes(connection)}
          onNodeClick={(nodeId) => selectNode(nodeId)}
          onPaneClick={() => selectNode(null)}
          onAddNode={(type: BuilderNodeType, position) => addNode(type, position)}
          onToggleDrawer={handleRunPreview}
        />
      </div>

      <ProcessingStagesRow
        eyebrow="Pipeline Insight"
        title="Processing stages"
        description="A full-width view of the active pipeline path, stage readiness, and connection quality across the current workflow draft."
        badgeLabel={`${builderStageItems.length} stages`}
        items={builderStageItems}
      />

      <ExecutionDrawer
        key={drawerResetKey}
        open={drawerOpen}
        height={drawerHeight}
        logs={logs}
        nodes={nodes}
        validationWarnings={validationWarnings}
        inputDraft={testInput}
        inputProfile={builderInputProfile}
        validationMessage={testValidationMessage}
        previewSummary={previewSummary}
        onComposerChange={(patch) =>
          setTestInput((state) => ({
            ...state,
            ...patch,
            workflowId,
          }))
        }
        onComposerFileSelected={handleBuilderFileSelected}
        onComposerRemoveFile={() =>
          setTestInput((state) => ({
            ...state,
            uploadedFile: null,
          }))
        }
        onComposerRun={handleBuilderRun}
        onComposerClear={() => {
          setTestInput(createBuilderTestInput(workflowId));
          setTestValidationMessage(null);
        }}
        onSaveTestCase={() => {
          setPreviewSummary((state) => ({
            ...state,
            summary: "Test case saved locally as a builder preview placeholder. Open the workbench for full runtime execution.",
          }));
        }}
        onToggle={() => setDrawerOpen((value) => !value)}
        onResizeStart={() => setActiveResize("bottom")}
      />

      <BuilderAssistantSection
        workflowName={workflowName}
        workflowVersion={workflowVersion}
        nodes={nodes}
        validationWarnings={validationWarnings}
        previewSummary={previewSummary}
      />

      {mobilePanel ? (
        <div className="fixed inset-0 z-50 xl:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setMobilePanel(null)}
          />
          <div className="absolute inset-y-0 right-0 w-full max-w-[420px] p-3 sm:p-4">
            <div className="relative h-full">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {mobilePanel === "library" ? "Node library" : "Inspector"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {mobilePanel === "library"
                      ? "Add and browse workflow blocks."
                      : "Inspect the selected node and runtime contract."}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setMobilePanel(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="h-[calc(100%-64px)] overflow-hidden">
                {mobilePanel === "library" ? libraryPanel : inspectorPanel}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showVersionHistory ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/72 backdrop-blur-sm">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Close version history"
            onClick={() => setShowVersionHistory(false)}
          />
          <div className="relative h-full w-full max-w-[430px] border-l border-white/10 bg-[linear-gradient(180deg,rgba(10,14,28,0.96),rgba(7,10,20,0.98))] p-5 shadow-[0_44px_120px_-58px_rgba(15,23,42,0.95)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-white">Version history</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Restore previous workflow snapshots or inspect what changed across saved versions.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowVersionHistory(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="builder-scroll mt-6 space-y-3 pr-1">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Current draft state</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="outline">{workflowVersion}</Badge>
                  <Badge variant={hasChanges ? "warning" : "success"}>
                    {hasChanges ? "Unsaved changes" : "Synced draft"}
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  Template saved {lastTemplateSavedAt} · Version saved {lastVersionSavedAt}
                </p>
              </div>

              {paperEvaluationVersions.map((version) => (
                <div key={version.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white">{version.label}</p>
                        <Badge
                          variant={
                            version.status === "live"
                              ? "success"
                              : version.status === "draft"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {version.status}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {version.createdAt} · {version.author}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        restoreVersion(version.id);
                        setShowVersionHistory(false);
                      }}
                    >
                      Restore
                    </Button>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{version.note}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {version.deltaSummary.map((item) => (
                      <Badge key={item} variant="outline">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
