import { notFound } from "next/navigation";
import { Download, RefreshCcw } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { RunDetailView } from "@/components/runs/run-detail-view";
import { getRunById } from "@/lib/runs/query";

export default async function RunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRunById(id);

  if (!run) {
    notFound();
  }

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Run Detail"
          title={run.id}
          description={`Audit trace for ${run.workflowName} with confidence, review posture, and stage-level evidence.`}
          breadcrumbs={["Workspace", "Runs", run.id]}
          pills={[
            { label: run.workflowVersion },
            { label: `${Math.round(run.confidenceScore * 100)}% confidence`, tone: run.reviewStatus === "pending" ? "warning" : "success" },
          ]}
          actions={
            <>
              <Button variant="outline" size="sm">
                <RefreshCcw className="h-4 w-4" />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </>
          }
        />
      }
    >
      <RunDetailView run={run} />
    </SiteChrome>
  );
}
