import { Download, RefreshCcw } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { RunsConsole } from "@/components/runs/runs-console";
import { getRuns } from "@/lib/runs/query";

export default function RunsPage() {
  const runs = getRuns();

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Execution Registry"
          title="Workflow runs"
          description="Search execution history, inspect confidence and review state, and jump directly into detailed trace views."
          breadcrumbs={["Workspace", "Runs"]}
          pills={[
            { label: `${runs.length} total runs` },
            { label: `${runs.filter((run) => run.reviewStatus === "pending").length} pending review`, tone: "warning" },
          ]}
          meta="Search execution history by workflow, review state, and confidence posture"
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
      <RunsConsole runs={runs} />
    </SiteChrome>
  );
}
