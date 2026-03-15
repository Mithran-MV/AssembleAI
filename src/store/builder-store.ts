"use client";

import { create } from "zustand";
import { addEdge, applyEdgeChanges, applyNodeChanges } from "reactflow";
import type { Connection, EdgeChange, NodeChange } from "reactflow";

import {
  builderExecutionFeed,
  builderPresetEdges,
  builderPresetNodes,
  nodeCatalog,
} from "@/data/mock-data";
import { paperEvaluationVersions } from "@/data/phase2";
import type { BuilderFlowEdge, BuilderFlowNode, BuilderNodeConfig, BuilderNodeType } from "@/types/workflow";

type Snapshot = {
  nodes: BuilderFlowNode[];
  edges: BuilderFlowEdge[];
};

type BuilderStore = {
  workflowId: string;
  workflowName: string;
  workflowDescription: string;
  workflowVersion: string;
  nodes: BuilderFlowNode[];
  edges: BuilderFlowEdge[];
  selectedNodeId: string | null;
  logs: typeof builderExecutionFeed;
  lastSavedAt: string;
  lastTemplateSavedAt: string;
  lastVersionSavedAt: string;
  hasChanges: boolean;
  past: Snapshot[];
  future: Snapshot[];
  updateWorkflowMeta: (patch: { workflowName?: string; workflowDescription?: string }) => void;
  selectNode: (nodeId: string | null) => void;
  applyNodeChanges: (changes: NodeChange[]) => void;
  applyEdgeChanges: (changes: EdgeChange[]) => void;
  connectNodes: (connection: Connection) => void;
  addNode: (type: BuilderNodeType, position?: { x: number; y: number }) => void;
  updateNodeConfig: (patch: Partial<BuilderNodeConfig>) => void;
  resetSelectedNodeConfig: () => void;
  resetExample: () => void;
  saveWorkflow: () => void;
  saveAsTemplate: () => void;
  saveNewVersion: () => void;
  restoreVersion: (versionId: string) => void;
  undo: () => void;
  redo: () => void;
};

const cloneSnapshot = (nodes: BuilderFlowNode[], edges: BuilderFlowEdge[]): Snapshot => ({
  nodes: nodes.map((node) => ({ ...node, data: { ...node.data, config: { ...node.data.config } } })),
  edges: edges.map((edge) => ({ ...edge })),
});

export const useBuilderStore = create<BuilderStore>((set) => ({
  workflowId: "wf-paper-eval",
  workflowName: "Paper Evaluation AI",
  workflowDescription:
    "Evaluate scanned biology answer sheets with OCR, rubric scoring, policy checks, grounded GPT feedback, and review-ready output packaging.",
  workflowVersion: "v2.4",
  nodes: builderPresetNodes,
  edges: builderPresetEdges,
  selectedNodeId: "ocr-1",
  logs: builderExecutionFeed,
  lastSavedAt: "2 minutes ago",
  lastTemplateSavedAt: "Never",
  lastVersionSavedAt: "Never",
  hasChanges: false,
  past: [],
  future: [],
  updateWorkflowMeta: (patch) =>
    set((state) => ({
      workflowName: patch.workflowName ?? state.workflowName,
      workflowDescription: patch.workflowDescription ?? state.workflowDescription,
      hasChanges: true,
    })),
  selectNode: (selectedNodeId) => set({ selectedNodeId }),
  applyNodeChanges: (changes) =>
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
      hasChanges: true,
    })),
  applyEdgeChanges: (changes) =>
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
      hasChanges: true,
    })),
  connectNodes: (connection) =>
    set((state) => ({
      past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
      future: [],
      edges: addEdge(
        {
          ...connection,
          animated: true,
          style: { stroke: "#4fd1ff", strokeWidth: 2.2 },
        },
        state.edges,
      ),
      hasChanges: true,
    })),
  addNode: (type, position) =>
    set((state) => {
      const meta = nodeCatalog[type];
      const id = `${type}-${Date.now()}`;
      const offset = state.nodes.length * 24;
      const nextPosition = position ?? { x: 220 + offset, y: 360 + (offset % 80) };

      return {
        past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
        future: [],
        nodes: [
          ...state.nodes,
          {
            id,
            type: "workflowNode",
            position: nextPosition,
            data: {
              type,
              title: meta.label,
              description: meta.description,
              category: meta.category,
              accent: meta.accent,
              stats: meta.stats,
              stageLabel: `Stage ${String(state.nodes.length + 1).padStart(2, "0")}`,
              preview: meta.preview,
              config: meta.defaultConfig,
            },
          },
        ],
        selectedNodeId: id,
        hasChanges: true,
      };
    }),
  updateNodeConfig: (patch) =>
    set((state) => ({
      past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
      future: [],
      nodes: state.nodes.map((node) =>
        node.id === state.selectedNodeId
          ? { ...node, data: { ...node.data, config: { ...node.data.config, ...patch } } }
          : node,
      ),
      hasChanges: true,
    })),
  resetSelectedNodeConfig: () =>
    set((state) => ({
      past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
      future: [],
      nodes: state.nodes.map((node) =>
        node.id === state.selectedNodeId
          ? {
              ...node,
              data: {
                ...node.data,
                config: { ...nodeCatalog[node.data.type].defaultConfig },
              },
            }
          : node,
      ),
      hasChanges: true,
    })),
  resetExample: () =>
    set((state) => ({
      past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
      future: [],
      nodes: builderPresetNodes,
      edges: builderPresetEdges,
      selectedNodeId: "ocr-1",
      hasChanges: true,
    })),
  saveWorkflow: () =>
    set({
      hasChanges: false,
      lastSavedAt: "Just now",
    }),
  saveAsTemplate: () =>
    set({
      lastTemplateSavedAt: "Just now",
    }),
  saveNewVersion: () =>
    set((state) => ({
      workflowVersion: state.workflowVersion === "v2.4" ? "v2.5 draft" : state.workflowVersion,
      lastVersionSavedAt: "Just now",
      hasChanges: false,
    })),
  restoreVersion: (versionId) =>
    set((state) => {
      const version = paperEvaluationVersions.find((item) => item.id === versionId);
      if (!version) {
        return state;
      }

      return {
        past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
        future: [],
        workflowVersion: version.label,
        nodes: version.snapshot.nodes,
        edges: version.snapshot.edges,
        selectedNodeId: version.snapshot.nodes[1]?.id ?? version.snapshot.nodes[0]?.id ?? null,
        hasChanges: true,
      };
    }),
  undo: () =>
    set((state) => {
      const previous = state.past[state.past.length - 1];
      if (!previous) {
        return state;
      }

      return {
        ...state,
        past: state.past.slice(0, -1),
        future: [cloneSnapshot(state.nodes, state.edges), ...state.future].slice(0, 20),
        nodes: previous.nodes,
        edges: previous.edges,
        hasChanges: true,
      };
    }),
  redo: () =>
    set((state) => {
      const next = state.future[0];
      if (!next) {
        return state;
      }

      return {
        ...state,
        past: [...state.past, cloneSnapshot(state.nodes, state.edges)].slice(-20),
        future: state.future.slice(1),
        nodes: next.nodes,
        edges: next.edges,
        hasChanges: true,
      };
    }),
}));

export function useSelectedBuilderNode() {
  return useBuilderStore((state) =>
    state.nodes.find((node) => node.id === state.selectedNodeId) ?? null,
  );
}
