"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Bot, ScrollText, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAgents = pathname === "/";
  const isLedger = pathname === "/ledger";

  return (
    <div className="flex min-h-screen bg-slate-950">
      <aside className="fixed left-0 top-0 z-40 h-full w-64 border-r border-slate-800/60 bg-slate-950">
        <div className="flex flex-col gap-6 p-6">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black tracking-tighter text-white">ELIXIR</span>
              <span className="text-xl font-black tracking-tighter text-violet-400">ID</span>
            </div>
            <div className="mt-1 text-[8px] font-black uppercase tracking-[0.4em] text-violet-400/60">
              BETA SYSTEM
            </div>
          </div>
          <nav className="flex flex-col space-y-3">
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest transition-all duration-300",
                isAgents
                  ? "border border-violet-500/20 bg-violet-600/10 text-white"
                  : "text-slate-500 hover:bg-slate-800/60 hover:text-white"
              )}
            >
              <LayoutDashboard className="h-5 w-5 shrink-0" />
              Dashboard
            </Link>
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest transition-all duration-300",
                isAgents
                  ? "border border-violet-500/20 bg-violet-600/10 text-white"
                  : "text-slate-500 hover:bg-slate-800/60 hover:text-white"
              )}
            >
              <Bot className="h-5 w-5 shrink-0" />
              Agents
            </Link>
            <Link
              href="/ledger"
              className={cn(
                "flex items-center gap-3 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest transition-all duration-300",
                isLedger
                  ? "border border-violet-500/20 bg-violet-600/10 text-white"
                  : "text-slate-500 hover:bg-slate-800/60 hover:text-white"
              )}
            >
              <ScrollText className="h-5 w-5 shrink-0" />
              Ledger
            </Link>
            <Link
              href="/"
              className="flex items-center gap-3 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 transition-all duration-300 hover:bg-slate-800/60 hover:text-white"
            >
              <Settings className="h-5 w-5 shrink-0" />
              Settings
            </Link>
          </nav>
        </div>
      </aside>
      <main className="min-h-screen flex-1 pl-64">{children}</main>
    </div>
  );
}
