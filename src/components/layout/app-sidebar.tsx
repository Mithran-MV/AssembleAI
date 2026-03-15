"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartNoAxesColumn,
  ChevronLeft,
  Compass,
  FlaskConical,
  LayoutTemplate,
  ListChecks,
  ListTree,
  PanelsTopLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: ChartNoAxesColumn, note: "Metrics and activity" },
  { href: "/builder", label: "Workflow Builder", icon: PanelsTopLeft, note: "Canvas and configuration" },
  { href: "/workbench", label: "Runtime Workbench", icon: FlaskConical, note: "Evidence and output" },
  { href: "/runs", label: "Runs", icon: ListTree, note: "Execution history" },
  { href: "/reviews", label: "Reviews", icon: ListChecks, note: "Human review queue" },
  { href: "/templates", label: "Templates", icon: LayoutTemplate, note: "Reusable workflow starters" },
];

type AppSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  mobile?: boolean;
};

export function AppSidebar({ collapsed, onToggle, mobile = false }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "glass-panel-strong sticky top-4 flex h-[calc(100vh-2rem)] flex-col rounded-[32px] border border-white/10 p-4",
        mobile ? "w-[280px]" : "hidden lg:flex",
        collapsed ? "w-[92px]" : "w-[280px]",
      )}
    >
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-6">
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-indigo-500 text-slate-950 shadow-[0_18px_35px_-18px_rgba(79,209,255,0.8)]">
                <Sparkles className="h-5 w-5" />
              </div>
              {!collapsed ? (
                <div>
                  <p className="text-sm font-semibold tracking-wide text-white">AssembleAI</p>
                  <p className="text-xs text-slate-400">Workflow platform</p>
                </div>
              ) : null}
            </Link>
            {!collapsed ? (
              <Button variant="ghost" size="icon" className="ml-auto rounded-2xl border border-white/10" onClick={onToggle}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            ) : null}
          </div>

          {collapsed ? (
            <div className="flex justify-center">
              <Button variant="ghost" size="icon" className="rounded-2xl border border-white/10" onClick={onToggle}>
                <ChevronLeft className="h-4 w-4 rotate-180" />
              </Button>
            </div>
          ) : (
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Workspace</p>
              <p className="mt-2 text-sm font-semibold text-white">Assessment Ops</p>
              <p className="mt-1 text-xs text-slate-500">Paper evaluation and review automation</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <Badge variant="success">Production demo</Badge>
                <span className="text-xs text-slate-500">3 live flows</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {!collapsed ? (
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                Workspace navigation
              </p>
            ) : null}
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-[22px] border px-3 py-3 text-sm text-slate-300 transition duration-200 hover:border-white/10 hover:bg-white/[0.05] hover:text-white",
                    isActive
                      ? "border-sky-400/30 bg-[linear-gradient(135deg,rgba(56,189,248,0.14),rgba(99,102,241,0.14))] text-white shadow-[0_16px_30px_-24px_rgba(79,209,255,0.9)]"
                      : "border-transparent bg-transparent",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] transition",
                      isActive ? "text-sky-100" : "text-slate-400 group-hover:text-sky-100",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                  </div>
                  {!collapsed ? (
                    <div>
                      <div>{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.note}</div>
                    </div>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>

        <div
          className={cn(
            "rounded-[24px] border border-white/10 bg-[linear-gradient(145deg,rgba(56,189,248,0.12),rgba(255,255,255,0.03),rgba(99,102,241,0.1))] p-4",
            collapsed && "p-3",
          )}
        >
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] text-sky-200">
              <Compass className="h-4 w-4" />
            </div>
            {!collapsed ? (
              <div>
                <p className="text-sm font-medium text-white">Premium preview mode</p>
                <p className="text-xs text-slate-400">Typed execution and review-ready UX</p>
              </div>
            ) : null}
          </div>
          {!collapsed ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Server-only AI integration and audit-focused runtime surfaces.
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
