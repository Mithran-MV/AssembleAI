import { cn } from "@/lib/utils";

type PageContainerProps = {
  children: React.ReactNode;
  width?: "default" | "wide" | "full";
  className?: string;
};

export function PageContainer({ children, width = "default", className }: PageContainerProps) {
  return (
    <div
      className={cn(
        "px-4 py-5 sm:px-6",
        width === "full"
          ? "max-w-none"
          : width === "wide"
            ? "mx-auto max-w-[1660px]"
            : "mx-auto max-w-[1520px]",
        className,
      )}
    >
      {children}
    </div>
  );
}
