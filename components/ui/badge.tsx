"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "emerald" | "rose" | "amber" | "slate" | "violet";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "bg-slate-700 text-slate-200",
      emerald: "bg-emerald-600/80 text-white",
      rose: "bg-rose-600/80 text-white",
      amber: "bg-amber-500/80 text-white",
      slate: "bg-slate-600 text-white",
      violet: "bg-violet-600/80 text-white",
    };
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-xl px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";
export { Badge };
