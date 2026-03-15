"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Command,
  FileCode2,
  History,
  Layers3,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  Save,
  Search,
  Undo2,
  Redo2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type BuilderHeaderProps = {
  workflowName: string;
  workflowDescription: string;
  workflowVersion: string;
  configuredBlocks: number;
  hasChanges: boolean;
  lastSavedAt: string;
  validationWarnings: string[];
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onWorkflowNameChange: (value: string) => void;
  onWorkflowDescriptionChange: (value: string) => void;
  onToggleLeftPanel: () => void;
  onToggleRightPanel: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onRunTest: () => void;
  onSaveTemplate: () => void;
  onSaveVersion: () => void;
  onOpenVersionHistory: () => void;
  onOpenMobileLibrary: () => void;
  onOpenMobileInspector: () => void;
};

export function BuilderHeader({
  workflowName,
  workflowDescription,
  workflowVersion,
  configuredBlocks,
  hasChanges,
  lastSavedAt,
  validationWarnings,
  leftCollapsed,
  rightCollapsed,
  canUndo,
  canRedo,
  onWorkflowNameChange,
  onWorkflowDescriptionChange,
  onToggleLeftPanel,
  onToggleRightPanel,
  onUndo,
  onRedo,
  onSave,
  onRunTest,
  onSaveTemplate,
  onSaveVersion,
  onOpenVersionHistory,
  onOpenMobileLibrary,
  onOpenMobileInspector,
}: BuilderHeaderProps) {
  const validationHealthy = validationWarnings.length === 0;

  return (
    <div className="builder-shell sticky top-[73px] z-20 rounded-[32px] p-4 sm:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="section-kicker">Workflow Builder</span>
              <Badge variant="outline" className="hidden sm:inline-flex">
                Premium studio
              </Badge>
            </div>
            <div className="space-y-2">
              <Input
                value={workflowName}
                onChange={(event) => onWorkflowNameChange(event.target.value)}
                className="h-auto border-0 bg-transparent px-0 text-2xl font-semibold tracking-tight text-white shadow-none focus-visible:ring-0 sm:text-3xl"
              />
              <Input
                value={workflowDescription}
                onChange={(event) => onWorkflowDescriptionChange(event.target.value)}
                className="h-auto border-0 bg-transparent px-0 text-sm text-slate-400 shadow-none focus-visible:ring-0"
              />
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 xl:max-w-[560px]">
            <div className="builder-command-row">
              <div className="hidden items-center gap-2 xl:flex">
                <Button variant="outline" size="sm" onClick={onToggleLeftPanel}>
                  {leftCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={onToggleRightPanel}>
                  {rightCollapsed ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
                </Button>
              </div>

              <div className="builder-search">
                <Search className="h-4 w-4 text-slate-500" />
                <input
                  aria-label="Builder quick search"
                  placeholder="Search nodes, versions, and commands"
                  className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500"
                />
                <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-400 sm:flex">
                  <Command className="h-3 w-3" />
                  K
                </div>
              </div>

              <div className="flex items-center gap-2 xl:hidden">
                <Button variant="outline" size="sm" onClick={onOpenMobileLibrary}>
                  <PanelLeftOpen className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={onOpenMobileInspector}>
                  <PanelRightOpen className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={onUndo} disabled={!canUndo}>
                <Undo2 className="h-4 w-4" />
                Undo
              </Button>
              <Button variant="outline" size="sm" onClick={onRedo} disabled={!canRedo}>
                <Redo2 className="h-4 w-4" />
                Redo
              </Button>
              <Button variant="outline" size="sm" onClick={onSaveTemplate}>
                <FileCode2 className="h-4 w-4" />
                Save template
              </Button>
              <Button variant="outline" size="sm" onClick={onSaveVersion}>
                <History className="h-4 w-4" />
                New version
              </Button>
              <Button variant="secondary" size="sm" onClick={onRunTest}>
                <PlayCircle className="h-4 w-4" />
                Run test
              </Button>
              <Button size="sm" onClick={onSave}>
                <Save className="h-4 w-4" />
                {hasChanges ? "Save changes" : "Saved"}
              </Button>
            </div>
          </div>
        </div>

        <div className="builder-status-strip">
          <div className="builder-status-pill">
            <Layers3 className="h-4 w-4 text-sky-200" />
            <span>{configuredBlocks} configured blocks</span>
          </div>
          <div className="builder-status-pill">
            <History className="h-4 w-4 text-violet-200" />
            <span>{workflowVersion}</span>
            <button type="button" onClick={onOpenVersionHistory} className="text-slate-400 transition hover:text-white">
              history
            </button>
          </div>
          <div className="builder-status-pill">
            <Clock3 className="h-4 w-4 text-cyan-200" />
            <span>{hasChanges ? "Unsaved edits" : "Autosaved"}</span>
            <span className="text-slate-500">Last sync {lastSavedAt}</span>
          </div>
          <div className="builder-status-pill">
            {validationHealthy ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-200" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-200" />
            )}
            <span>{validationHealthy ? "Flow validated" : `${validationWarnings.length} validation warnings`}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
