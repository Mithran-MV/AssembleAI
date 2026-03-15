import { Download, FlaskConical, RefreshCcw } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { WorkbenchRunner } from "@/components/workbench/workbench-runner";
import { getAISetupState } from "@/lib/ai/client";

export default function WorkbenchPage() {
  const setup = getAISetupState();

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Runtime Workspace"
          title="Evaluation workbench"
          description="Run backend evaluations, inspect staged evidence, and keep follow-up answers constrained to the current run context."
          breadcrumbs={["Workspace", "Workbench"]}
          pills={[
            { label: setup.configured ? "OpenAI configured" : "Fallback mode", tone: setup.configured ? "success" : "warning" },
            { label: setup.model },
          ]}
          meta="Grounded evaluator workspace for document evidence, stage outputs, and follow-up analysis"
          actions={
            <>
              <Button variant="outline" size="sm">
                <RefreshCcw className="h-4 w-4" />
                Re-run
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button size="sm">
                <FlaskConical className="h-4 w-4" />
                Send to review
              </Button>
            </>
          }
        />
      }
    >
      <WorkbenchRunner aiReady={setup.configured} setupMessage={setup.message} aiModel={setup.model} />
    </SiteChrome>
  );
}
