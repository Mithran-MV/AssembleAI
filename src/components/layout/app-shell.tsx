"use client";

import { useState } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { GlobalTopbar } from "@/components/layout/global-topbar";
import { PageContainer } from "@/components/layout/page-container";

type AppShellProps = {
  children: React.ReactNode;
  contextBar?: React.ReactNode;
  width?: "default" | "wide" | "full";
};

export function AppShell({ children, contextBar, width = "default" }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="page-shell">
      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((value) => !value)}
        />

        <div className="min-w-0 overflow-hidden rounded-[34px] border border-white/10 bg-[linear-gradient(180deg,rgba(7,10,20,0.78),rgba(7,10,20,0.64))] shadow-[0_40px_120px_-56px_rgba(15,23,42,0.88)] backdrop-blur-2xl">
          <GlobalTopbar onOpenSidebar={() => setMobileSidebarOpen(true)} />
          {contextBar}
          <PageContainer width={width}>{children}</PageContainer>
        </div>
      </div>

      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/72 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 p-3 sm:p-4">
            <AppSidebar collapsed={false} mobile onToggle={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
