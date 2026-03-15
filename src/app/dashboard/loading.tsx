import { SiteChrome } from "@/components/layout/site-chrome";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <SiteChrome>
      <div className="space-y-4">
        <Skeleton className="h-52 rounded-[30px]" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-48 rounded-[30px]" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Skeleton className="h-[460px] rounded-[30px]" />
          <div className="space-y-4">
            <Skeleton className="h-[220px] rounded-[30px]" />
            <Skeleton className="h-[220px] rounded-[30px]" />
          </div>
        </div>
        <div className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
          <Skeleton className="h-[420px] rounded-[30px]" />
          <Skeleton className="h-[420px] rounded-[30px]" />
        </div>
      </div>
    </SiteChrome>
  );
}
