"use client";

import Link from "next/link";
import {
  Bell,
  ChevronDown,
  Command,
  CreditCard,
  LayoutGrid,
  Menu,
  PlusCircle,
  Search,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type GlobalTopbarProps = {
  onOpenSidebar: () => void;
};

export function GlobalTopbar({ onOpenSidebar }: GlobalTopbarProps) {
  return (
    <div className="app-utility-bar sticky top-0 z-40">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-2xl border border-white/10 lg:hidden" onClick={onOpenSidebar}>
            <Menu className="h-4 w-4" />
          </Button>
          <button
            type="button"
            className="utility-cluster hidden text-left text-sm text-slate-200 sm:flex"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-sky-200">
              <LayoutGrid className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-slate-500">Workspace</div>
              <div className="font-medium text-white">Assessment Ops</div>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="hidden min-w-0 flex-1 items-center gap-3 rounded-[20px] border border-white/10 bg-white/[0.03] px-3 py-2 md:flex">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              aria-label="Global search"
              placeholder="Search workflows, runs, templates, and reviews"
              className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500"
            />
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-400">
              <Command className="h-3 w-3" />
              K
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="utility-cluster hidden xl:flex">
            <Sparkles className="h-4 w-4 text-sky-200" />
            <span className="text-xs text-slate-300">Production demo</span>
          </div>
          <div className="utility-cluster hidden lg:flex">
            <CreditCard className="h-4 w-4 text-emerald-300" />
            <span className="text-xs text-slate-300">Pro workspace</span>
          </div>
          <Button asChild size="sm" className="rounded-2xl">
            <Link href="/builder">
              <PlusCircle className="h-4 w-4" />
              Create
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="relative rounded-2xl border border-white/10">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-sky-300" />
          </Button>
          <button
            type="button"
            className="utility-cluster"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-semibold text-slate-950">
              AM
            </div>
            <div className="hidden text-left sm:block">
              <div className="text-sm font-medium text-white">Arun Menon</div>
              <div className="text-[11px] text-slate-500">Workspace admin</div>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" />
          </button>
        </div>
      </div>
    </div>
  );
}
