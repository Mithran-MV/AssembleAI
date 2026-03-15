import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-sky-400/20 bg-sky-400/10 text-sky-100 shadow",
        secondary:
          "border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.06]",
        destructive:
          "border-red-400/20 bg-red-500/10 text-red-200 shadow",
        outline: "border-white/10 bg-transparent text-slate-200",
        success: "border-emerald-400/20 bg-emerald-500/10 text-emerald-200",
        warning: "border-amber-400/20 bg-amber-500/10 text-amber-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
