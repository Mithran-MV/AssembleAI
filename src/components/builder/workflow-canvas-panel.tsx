"use client";

import { useMemo, useRef, useState } from "react";
import {
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type NodeTypes,
  type ReactFlowInstance,
} from "reactflow";
import {
  AlertTriangle,
  ArrowRight,
  Expand,
  Focus,
  Plus,
  PlayCircle,
  Radar,
} from "lucide-react";

import "reactflow/dist/style.css";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BuilderFlowEdge, BuilderFlowNode, BuilderNodeData, BuilderNodeType } from "@/types/workflow";

type WorkflowCanvasPanelProps = {
  workflowId: string;
  workflowVersion: string;
  nodes: BuilderFlowNode[];
  edges: BuilderFlowEdge[];
  validationWarnings: string[];
  nodeTypes: NodeTypes;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  onNodeClick: (nodeId: string) => void;
  onPaneClick: () => void;
  onAddNode: (type: BuilderNodeType, position?: { x: number; y: number }) => void;
  onToggleDrawer: () => void;
};

export function WorkflowCanvasPanel({
  workflowId,
  workflowVersion,
  nodes,
  edges,
  validationWarnings,
  nodeTypes,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onPaneClick,
  onAddNode,
  onToggleDrawer,
}: WorkflowCanvasPanelProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [instance, setInstance] = useState<ReactFlowInstance<BuilderNodeData, BuilderFlowEdge> | null>(null);

  const disconnectedWarnings = validationWarnings.filter((warning) => warning.toLowerCase().includes("disconnect"));
  const canvasStatus = useMemo(() => {
    if (validationWarnings.length === 0) {
      return "Flow healthy";
    }

    if (disconnectedWarnings.length > 0) {
      return "Needs connection cleanup";
    }

    return "Needs review";
  }, [disconnectedWarnings.length, validationWarnings.length]);

  return (
    <div className="builder-canvas-shell relative flex h-full min-h-[760px] flex-col overflow-hidden rounded-[34px]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-white">Workflow canvas</h2>
            <Badge variant="outline" className="border-sky-400/20 bg-sky-400/10 text-sky-100">
              Live React Flow
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            File Input → OCR → NLP → Rules → Rubric Scoring → GPT → Result Output
          </p>
        </div>
        <div className="hidden items-center gap-2 xl:flex">
          <Button variant="outline" size="sm" onClick={() => instance?.fitView({ padding: 0.18, duration: 500 })}>
            <Focus className="h-4 w-4" />
            Fit view
          </Button>
          <Button variant="outline" size="sm" onClick={() => onAddNode("llm")}>
            <Plus className="h-4 w-4" />
            Add node
          </Button>
          <Button size="sm" variant="secondary" onClick={onToggleDrawer}>
            <PlayCircle className="h-4 w-4" />
            Preview run
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3">
        <div className="builder-status-pill !bg-white/[0.025] !px-3 !py-2">
          <Radar className="h-4 w-4 text-sky-200" />
          <span>
            {nodes.length} nodes · {edges.length} connections
          </span>
        </div>
        <div className="builder-status-pill !bg-white/[0.025] !px-3 !py-2">
          <Expand className="h-4 w-4 text-violet-200" />
          <span>
            {workflowId} · {workflowVersion}
          </span>
        </div>
        <div className="builder-status-pill !bg-white/[0.025] !px-3 !py-2">
          {validationWarnings.length === 0 ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              <span>{canvasStatus}</span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4 text-amber-200" />
              <span>{canvasStatus}</span>
            </>
          )}
        </div>
      </div>

      <div
        ref={wrapperRef}
        className="builder-canvas-surface relative flex-1"
        onDrop={(event) => {
          event.preventDefault();
          const type = event.dataTransfer.getData("application/reactflow") as BuilderNodeType;

          if (!type || !instance) {
            return;
          }

          const position = instance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          });

          onAddNode(type, position);
        }}
        onDragOver={(event) => {
          event.preventDefault();
        }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-3 p-5">
          <div className="rounded-full border border-white/10 bg-slate-950/72 px-3 py-2 text-xs text-slate-300 shadow-[0_20px_45px_-26px_rgba(15,23,42,0.85)]">
            Drag blocks from the library or click a node to inspect its runtime contract.
          </div>
          {validationWarnings.length > 0 ? (
            <div className="max-w-[360px] rounded-[20px] border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-50 shadow-[0_20px_45px_-26px_rgba(217,119,6,0.45)]">
              {validationWarnings[0]}
            </div>
          ) : null}
        </div>

        <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2 xl:hidden">
          <Button variant="outline" size="sm" onClick={() => instance?.fitView({ padding: 0.18, duration: 500 })}>
            <Focus className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="secondary" onClick={onToggleDrawer}>
            <PlayCircle className="h-4 w-4" />
            Preview
          </Button>
        </div>

        {nodes.length === 0 ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
            <div className="max-w-xl rounded-[28px] border border-white/10 bg-slate-950/85 p-8 text-center shadow-[0_30px_80px_-36px_rgba(79,209,255,0.45)]">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Empty studio</p>
              <h3 className="mt-3 text-2xl font-semibold text-white">Start the pipeline where the product comes alive.</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Insert the recommended paper-evaluation flow or drop nodes into the canvas to compose a custom AI evaluation workflow.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button onClick={() => onAddNode("file_input", { x: 80, y: 180 })}>
                  <Plus className="h-4 w-4" />
                  Add File Input
                </Button>
                <Button variant="outline" onClick={() => onAddNode("ocr", { x: 360, y: 180 })}>
                  <ArrowRight className="h-4 w-4" />
                  Add OCR
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        <ReactFlow
          fitView
          fitViewOptions={{ padding: 0.18 }}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          snapToGrid
          snapGrid={[24, 24]}
          onInit={setInstance}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => onNodeClick(node.id)}
          onPaneClick={onPaneClick}
          deleteKeyCode={["Backspace", "Delete"]}
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: "#4fd1ff", strokeWidth: 2.4 },
          }}
          minZoom={0.5}
          maxZoom={1.5}
        >
          <Background id="grid-soft" gap={36} color="rgba(148,163,184,0.08)" />
          <Background id="grid-accent" gap={180} color="rgba(79,209,255,0.08)" />
          <MiniMap
            zoomable
            pannable
            maskColor="rgba(5,8,22,0.7)"
            style={{ width: 190, height: 120, borderRadius: 24 }}
          />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
