import { SiteChrome } from "@/components/layout/site-chrome";
import { BuilderStudio } from "@/components/builder/builder-studio";

export default function BuilderPage() {
  return (
    <SiteChrome width="full">
      <BuilderStudio />
    </SiteChrome>
  );
}
