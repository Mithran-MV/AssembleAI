import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-background",
  {
    variants: {
      variant: {
        default:
          "border-sky-300/20 bg-[linear-gradient(135deg,rgba(104,211,255,0.94),rgba(93,135,255,0.94))] text-slate-950 shadow-[0_20px_40px_-20px_rgba(79,209,255,0.85)] hover:-translate-y-0.5 hover:brightness-105",
        destructive:
          "border-red-400/20 bg-destructive text-destructive-foreground shadow-[0_20px_40px_-22px_rgba(239,68,68,0.8)] hover:-translate-y-0.5 hover:bg-destructive/90",
        outline:
          "border-white/10 bg-white/[0.03] text-slate-100 shadow-[0_14px_34px_-26px_rgba(15,23,42,0.85)] hover:border-sky-400/25 hover:bg-white/[0.06] hover:text-white",
        secondary:
          "border-white/10 bg-white/[0.06] text-slate-100 shadow-[0_14px_34px_-26px_rgba(15,23,42,0.85)] hover:border-white/20 hover:bg-white/[0.09]",
        ghost: "border-transparent bg-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.04] hover:text-white",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-10 px-4",
        lg: "h-12 px-8 text-[15px]",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
