import { SiteChrome } from "@/components/layout/site-chrome";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SiteChrome>
      <div className="space-y-4">
        <Skeleton className="h-56 rounded-[30px]" />
        <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_380px]">
          <Skeleton className="h-[660px] rounded-[30px]" />
          <Skeleton className="h-[660px] rounded-[30px]" />
          <Skeleton className="h-[660px] rounded-[30px]" />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <Skeleton className="h-[280px] rounded-[30px]" />
          <Skeleton className="h-[280px] rounded-[30px]" />
        </div>
      </div>
    </SiteChrome>
  );
}
