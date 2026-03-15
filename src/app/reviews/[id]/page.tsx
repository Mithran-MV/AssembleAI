import { notFound } from "next/navigation";
import { CheckCircle2, MessageSquareWarning } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { ReviewDetail } from "@/components/reviews/review-detail";
import { getReviewItemByRunId, getRunForReview } from "@/lib/review/queue";

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getReviewItemByRunId(id);
  const run = getRunForReview(id);

  if (!item || !run) {
    notFound();
  }

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Review Detail"
          title={item.workflowName}
          description={`Reviewer surface for ${item.studentLabel} with trace evidence, rubric outputs, and final decision controls.`}
          breadcrumbs={["Workspace", "Reviews", item.runId]}
          pills={[
            { label: item.priority, tone: item.priority === "high" ? "warning" : "default" },
            { label: `${Math.round(item.confidenceScore * 100)}% confidence`, tone: item.status === "pending" ? "warning" : "success" },
          ]}
          actions={
            <>
              <Button variant="outline" size="sm">
                <MessageSquareWarning className="h-4 w-4" />
                Reviewer notes
              </Button>
              <Button size="sm">
                <CheckCircle2 className="h-4 w-4" />
                Finalize decision
              </Button>
            </>
          }
        />
      }
    >
      <ReviewDetail item={item} run={run} />
    </SiteChrome>
  );
}
