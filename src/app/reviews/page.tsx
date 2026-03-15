import { Filter, ListChecks } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { ReviewQueue } from "@/components/reviews/review-queue";
import { getReviewQueue } from "@/lib/review/queue";

export default function ReviewsPage() {
  const items = getReviewQueue();

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Human Review"
          title="Review queue"
          description="Resolve runs flagged for low confidence, rubric ambiguity, or policy conflicts before result release."
          breadcrumbs={["Workspace", "Reviews"]}
          pills={[
            { label: `${items.filter((item) => item.status === "pending").length} pending cases`, tone: "warning" },
            { label: `${items.filter((item) => item.priority === "high").length} high priority` },
          ]}
          meta="Reviewer SLA target: 15 minutes for high-priority cases"
          actions={
            <>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
              <Button size="sm">
                <ListChecks className="h-4 w-4" />
                Bulk review
              </Button>
            </>
          }
        />
      }
    >
      <ReviewQueue items={items} />
    </SiteChrome>
  );
}
