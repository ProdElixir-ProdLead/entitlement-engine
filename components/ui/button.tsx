"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "ghost" | "secondary";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "bg-violet-600 text-white shadow-lg shadow-violet-900/40 hover:bg-violet-700",
      destructive: "bg-rose-600 text-white shadow-lg shadow-rose-900/40 hover:bg-rose-700",
      outline: "border border-slate-600 bg-transparent hover:bg-slate-800/60",
      ghost: "border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10",
      secondary: "bg-amber-500 text-white hover:bg-amber-600",
    };
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-2xl px-5 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
export { Button };
