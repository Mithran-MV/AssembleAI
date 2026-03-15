import { SiteChrome } from "@/components/layout/site-chrome";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SiteChrome>
      <div className="space-y-4">
        <Skeleton className="h-56 rounded-[30px]" />
        <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)_380px]">
          <Skeleton className="h-[760px] rounded-[30px]" />
          <div className="space-y-4">
            <Skeleton className="h-[360px] rounded-[30px]" />
            <Skeleton className="h-[396px] rounded-[30px]" />
          </div>
          <Skeleton className="h-[760px] rounded-[30px]" />
        </div>
      </div>
    </SiteChrome>
  );
}
