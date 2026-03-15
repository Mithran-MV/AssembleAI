"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { nodeCatalog } from "@/data/mock-data";
import type { BuilderNodeData } from "@/types/workflow";

export function WorkflowNode({ data, selected }: NodeProps<BuilderNodeData>) {
  const meta = nodeCatalog[data.type];
  const Icon = meta.icon;
  const configCount = Object.values(data.config).filter((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return value !== undefined && value !== "";
  }).length;
  const statusLabel = configCount === 0 ? "Empty" : configCount >= 2 ? "Configured" : "Partial";
  const statusTone =
    configCount === 0
      ? "border-amber-400/20 bg-amber-500/10 text-amber-100"
      : "border-emerald-400/20 bg-emerald-500/10 text-emerald-100";

  return (
    <div
      className={`builder-node-shell w-[296px] rounded-[28px] border border-white/10 bg-slate-950/95 p-3 shadow-[0_24px_55px_-34px_rgba(40,160,255,0.8)] transition duration-200 ${
        selected
          ? "scale-[1.01] border-sky-400/35 shadow-[0_30px_75px_-26px_rgba(59,174,255,0.82)]"
          : "hover:-translate-y-0.5 hover:border-white/15"
      }`}
    >
      <Handle type="target" position={Position.Left} className="!left-[-7px]" />
      <div className={`rounded-[24px] bg-gradient-to-br ${meta.accentStrong} p-[1px]`}>
        <div className="rounded-[23px] bg-[linear-gradient(180deg,rgba(4,10,21,0.99),rgba(4,9,18,0.95))] p-4">
          <div className="flex items-center justify-between gap-3">
            <Badge variant="outline" className="bg-white/[0.03] text-[10px] text-slate-300">
              {data.stageLabel}
            </Badge>
            <div className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${meta.chipClass}`}>
              {data.category}
            </div>
          </div>

          <div className="mt-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] border border-white/10 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${meta.iconClass}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{meta.label}</p>
                <p className="mt-1 truncate text-base font-semibold text-white">{data.title}</p>
              </div>
            </div>
            <Badge variant="outline" className={`text-[10px] ${statusTone}`}>
              {statusLabel}
            </Badge>
          </div>

          <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-400">{data.description}</p>

          <div className="mt-4 rounded-[20px] border border-white/10 bg-white/[0.03] px-3 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Runtime snapshot</p>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                {configCount === 0 ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                )}
                {data.stats}
              </div>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-300">{data.preview}</p>
          </div>

          <div className="mt-3 grid grid-cols-[1fr_auto] items-center gap-3 rounded-[18px] border border-white/10 bg-slate-950/55 px-3 py-2.5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Live config</span>
              <p className="mt-1 text-[11px] text-slate-500">
                {selected ? "Selected for inspection" : "Ready for wiring"}
              </p>
            </div>
            <span className="text-xs font-medium text-slate-200">{data.stats}</span>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!right-[-7px]" />
    </div>
  );
}
