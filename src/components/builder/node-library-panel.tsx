"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  CopyPlus,
  GripVertical,
  Search,
  Sparkles,
  Wand2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nodeCatalog } from "@/data/mock-data";
import type { BuilderFlowNode, BuilderNodeType } from "@/types/workflow";

const categories: Array<{
  key: "all" | "input" | "processing" | "control" | "output";
  label: string;
  types: BuilderNodeType[];
}> = [
  { key: "all", label: "All", types: ["file_input", "text_input", "ocr", "nlp", "llm", "rules", "rubric", "output"] },
  { key: "input", label: "Inputs", types: ["file_input", "text_input"] },
  { key: "processing", label: "Processing", types: ["ocr", "nlp", "llm"] },
  { key: "control", label: "Control", types: ["rules", "rubric"] },
  { key: "output", label: "Output", types: ["output"] },
];

type NodeLibraryPanelProps = {
  nodes: BuilderFlowNode[];
  onAddNode: (type: BuilderNodeType) => void;
  onResetExample: () => void;
};

export function NodeLibraryPanel({ nodes, onAddNode, onResetExample }: NodeLibraryPanelProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]["key"]>("all");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({
    Inputs: false,
    Processing: false,
    Control: false,
    Output: false,
  });

  const recentTypes = useMemo(() => {
    const unique = Array.from(new Set(nodes.map((node) => node.data.type).reverse()));
    return unique.slice(0, 4);
  }, [nodes]);

  const filteredGroups = useMemo(() => {
    const category = categories.find((item) => item.key === activeCategory) ?? categories[0];
    const allowed = new Set(category.types);
    const query = search.trim().toLowerCase();

    return [
      { title: "Inputs", types: ["file_input", "text_input"] as BuilderNodeType[] },
      { title: "Processing", types: ["ocr", "nlp", "llm"] as BuilderNodeType[] },
      { title: "Control", types: ["rules", "rubric"] as BuilderNodeType[] },
      { title: "Output", types: ["output"] as BuilderNodeType[] },
    ]
      .map((group) => ({
        ...group,
        types: group.types.filter((type) => {
          const meta = nodeCatalog[type];
          if (!allowed.has(type)) {
            return false;
          }

          if (!query) {
            return true;
          }

          return [meta.label, meta.description, meta.preview].some((value) =>
            value.toLowerCase().includes(query),
          );
        }),
      }))
      .filter((group) => group.types.length > 0);
  }, [activeCategory, search]);

  return (
    <div className="builder-panel h-full rounded-[30px] p-5">
      <div className="flex h-full flex-col gap-5">
        <div className="space-y-4">
          <div className="space-y-3 rounded-[24px] border border-white/10 bg-[linear-gradient(145deg,rgba(14,25,48,0.88),rgba(10,16,30,0.76))] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Start point</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Use the recommended paper-evaluation chain or launch from a reusable template.
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-sky-200" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" className="flex-1 min-w-[150px]" onClick={onResetExample}>
                <Wand2 className="h-4 w-4" />
                Recommended flow
              </Button>
              <Button asChild size="sm" variant="outline" className="flex-1 min-w-[150px]">
                <Link href="/templates">
                  <CopyPlus className="h-4 w-4" />
                  Start with template
                </Link>
              </Button>
            </div>
          </div>

          <div className="builder-search">
            <Search className="h-4 w-4 text-slate-500" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search nodes"
              className="h-auto border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveCategory(category.key)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition ${
                  activeCategory === category.key
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          {recentTypes.length > 0 ? (
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Recently used</p>
              <div className="flex flex-wrap gap-2">
                {recentTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onAddNode(type)}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300 transition hover:border-sky-400/30 hover:bg-sky-400/10 hover:text-white"
                  >
                    {nodeCatalog[type].label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="builder-scroll flex-1 space-y-4 pr-1">
          {filteredGroups.map((group) => {
            const collapsed = collapsedGroups[group.title];
            return (
              <div key={group.title} className="space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((state) => ({
                      ...state,
                      [group.title]: !state[group.title],
                    }))
                  }
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{group.title}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {group.types.length} block{group.types.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  {collapsed ? (
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  )}
                </button>

                {!collapsed ? (
                  <div className="space-y-2">
                    {group.types.map((type) => {
                      const item = nodeCatalog[type];
                      const Icon = item.icon;

                      return (
                        <button
                          key={type}
                          type="button"
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.setData("application/reactflow", type);
                            event.dataTransfer.effectAllowed = "move";
                          }}
                          onClick={() => onAddNode(type)}
                          className="group flex w-full items-center gap-3 rounded-[22px] border border-white/10 bg-white/[0.025] px-3 py-3 text-left transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-[0_18px_44px_-28px_rgba(79,209,255,0.45)]"
                        >
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/80 ${item.iconClass}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium text-white">{item.label}</p>
                              <Badge variant="outline" className={`hidden text-[10px] sm:inline-flex ${item.chipClass}`}>
                                {item.category}
                              </Badge>
                            </div>
                            <p className="mt-1 truncate text-xs text-slate-400">{item.description}</p>
                          </div>
                          <GripVertical className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:text-sky-200" />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
