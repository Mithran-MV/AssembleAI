"use client";

import { AppShell } from "@/components/layout/app-shell";

type SiteChromeProps = {
  children: React.ReactNode;
  contextBar?: React.ReactNode;
  width?: "default" | "wide" | "full";
};

export function SiteChrome({ children, contextBar, width = "default" }: SiteChromeProps) {
  return (
    <AppShell contextBar={contextBar} width={width}>
      {children}
    </AppShell>
  );
}
