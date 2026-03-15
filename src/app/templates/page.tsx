import { CopyPlus, Search } from "lucide-react";

import { ContextTopbar } from "@/components/layout/context-topbar";
import { SiteChrome } from "@/components/layout/site-chrome";
import { Button } from "@/components/ui/button";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { getTemplateGalleryData, getTemplateVersions } from "@/lib/templates/service";

export default function TemplatesPage() {
  const templates = getTemplateGalleryData();
  const versions = getTemplateVersions("paper-eval");

  return (
    <SiteChrome
      width="wide"
      contextBar={
        <ContextTopbar
          eyebrow="Reusable Workflows"
          title="Templates"
          description="Start from saved workflow patterns, review their version history, and create new drafts from production-shaped foundations."
          breadcrumbs={["Workspace", "Templates"]}
          pills={[
            { label: `${templates.length} saved templates` },
            { label: `${versions.length} paper-eval versions`, tone: "success" },
          ]}
          meta="Featured template: Paper Evaluation AI"
          actions={
            <>
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4" />
                Filter
              </Button>
              <Button size="sm">
                <CopyPlus className="h-4 w-4" />
                Create template
              </Button>
            </>
          }
        />
      }
    >
      <TemplateGallery templates={templates} versions={versions} />
    </SiteChrome>
  );
}
