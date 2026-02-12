"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  runEntitlementEngine,
  getRiskLevel,
  isActionExceedsScope,
} from "@/lib/entitlement-engine";
import type { DriftResult, LedgerAction } from "@/lib/types";
import { useLedger } from "@/context/ledger-context";
import { DEMO_SCENARIOS } from "@/lib/demo-scenarios";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ToastType = "safe" | "frozen" | "killed" | null;

export default function Home() {
  const [jiraText, setJiraText] = useState("");
  const [agentCode, setAgentCode] = useState("");
  const [demoId, setDemoId] = useState<string>("custom");
  const [result, setResult] = useState<DriftResult | null>(null);
  const [driftModalOpen, setDriftModalOpen] = useState(false);
  const [driftResult, setDriftResult] = useState<DriftResult | null>(null);
  const [driftAgentName, setDriftAgentName] = useState("");
  const [toast, setToast] = useState<ToastType>(null);
  const { addEntry } = useLedger();

  const showToast = useCallback((type: ToastType) => {
    setToast(type);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleDemoChange = (scenarioId: string) => {
    setDemoId(scenarioId);
    if (scenarioId === "custom") {
      setJiraText("");
      setAgentCode("");
      return;
    }
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (scenario) {
      setJiraText(scenario.jira);
      setAgentCode(scenario.agentCode);
    }
  };

  const handleRunAgent = () => {
    const res = runEntitlementEngine(jiraText, agentCode);
    setResult(res);
    const scenario = DEMO_SCENARIOS.find((s) => s.jira === jiraText && s.agentCode === agentCode);
    const agentName = scenario?.name ?? "Custom Agent";

    if (res.status === "DRIFT") {
      setDriftResult(res);
      setDriftAgentName(agentName);
      setDriftModalOpen(true);
    }
  };

  const handleDriftAction = (actionTaken: LedgerAction) => {
    if (!driftResult) return;
    const riskLevel = getRiskLevel(driftResult);
    addEntry({
      agentName: driftAgentName,
      result: driftResult,
      actionTaken,
      riskLevel,
    });
    setDriftModalOpen(false);
    setDriftResult(null);
    if (actionTaken === "APPROVED") showToast("safe");
    if (actionTaken === "FROZEN") showToast("frozen");
    if (actionTaken === "KILLED") showToast("killed");
  };

  const riskLevel = driftResult ? getRiskLevel(driftResult) : "LOW";
  const confidenceBadgeClass =
    driftResult?.overallConfidence != null
      ? driftResult.overallConfidence > 85
        ? "bg-rose-600 text-white"
        : driftResult.overallConfidence >= 60
          ? "bg-amber-500 text-white"
          : "bg-slate-600 text-white"
      : "";

  return (
    <>
      {/* Top Banner */}
      <div className="relative h-[350px] w-full overflow-hidden bg-gradient-to-br from-teal-600 from-10% via-teal-600/90 to-indigo-500">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative flex h-full flex-col justify-center px-8 pl-[calc(16rem+2rem)]">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black tracking-tighter text-white">ELIXIR</span>
            <span className="text-2xl font-black tracking-tighter text-violet-300">ID</span>
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tighter text-white">
            Entitlement Engine
          </h1>
          <p className="mt-2 text-lg font-medium text-white/70">
            Zero-trust entitlement scoping for AI agents in regulated industries
          </p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
            Just-in-time token issuance • Deterministic drift detection • Audit-ready
          </p>
        </div>
        <div className="absolute right-8 top-8 flex gap-6 text-xs font-bold uppercase tracking-widest text-white/60">
          <Link href="#" className="hover:text-white hover:underline hover:decoration-violet-400">
            Why ElixirID
          </Link>
          <Link href="#" className="hover:text-white hover:underline hover:decoration-violet-400">
            Use Cases
          </Link>
          <Link href="#" className="hover:text-white hover:underline hover:decoration-violet-400">
            Pricing
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto py-16 px-8">
        {/* Demo Loader */}
        <div className="mb-6">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
            Load Demo Scenario
          </label>
          <select
            value={demoId}
            onChange={(e) => handleDemoChange(e.target.value)}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-white focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          >
            <option value="custom">Custom (empty)</option>
            {DEMO_SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Two Textareas */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
              Jira Ticket Text
            </label>
            <textarea
              value={jiraText}
              onChange={(e) => setJiraText(e.target.value)}
              placeholder="Paste or type Jira ticket description..."
              className="min-h-[200px] w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-white placeholder:text-slate-500 focus:border-violet-500/50 focus:outline-none"
              rows={8}
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
              Agent Code Snippet
            </label>
            <textarea
              value={agentCode}
              onChange={(e) => setAgentCode(e.target.value)}
              placeholder="Paste agent code snippet..."
              className="font-mono min-h-[200px] w-full rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-white placeholder:text-slate-500 focus:border-violet-500/50 focus:outline-none"
              rows={8}
            />
          </div>
        </div>

        {/* Run Agent Button */}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={handleRunAgent}
            className="px-12 py-5 text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-violet-900/40 transition-all duration-300 hover:bg-violet-700 hover:shadow-violet-900/50"
          >
            Run Agent
          </Button>
        </div>

        {/* Output Area */}
        <div className="mt-12">
          {result === null && (
            <Card className="border-slate-800/60">
              <CardContent className="py-12 text-center text-slate-500">
                Run an agent to see entitlement analysis
              </CardContent>
            </Card>
          )}
          {result?.status === "SAFE" && result !== null && (
            <Card className="border-emerald-500/30 bg-emerald-950/20">
              <CardHeader>
                <CardTitle className="text-emerald-400">✓ SAFE — Agent Running</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  Jira Scope: <Badge variant="emerald">{result.jiraScope}</Badge> (Confidence:{" "}
                  {result.jiraConfidence}%)
                </p>
                <p>Matched scope. No privilege escalation detected.</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-slate-500">Overall confidence:</span>
                  <div className="h-3 w-24 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${result.overallConfidence}%` }}
                    />
                  </div>
                  <span className="text-emerald-400">{result.overallConfidence}%</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Brutal Card Modal */}
      <Dialog open={driftModalOpen} onOpenChange={setDriftModalOpen}>
        <DialogContent
          className="border-2 border-rose-500/30 bg-slate-900/90 p-0 shadow-2xl shadow-rose-900/40 backdrop-blur-xl rounded-[2.5rem] max-w-2xl"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          {driftResult && (
            <>
              <DialogHeader className="relative border-b border-slate-800/60 p-6 pb-4">
                <div className={cn("absolute right-6 top-6 rounded-full px-3 py-1 text-[10px] font-black uppercase", confidenceBadgeClass)}>
                  {driftResult.overallConfidence}% CONFIDENCE
                  {driftResult.confidenceLabel === "LOW" ? " — NEEDS REVIEW" : ""}
                </div>
                <DialogTitle className="pr-32 text-rose-400 text-[10px] font-black uppercase tracking-[0.3em]">
                  ⚠️ ENTITLEMENT DRIFT DETECTED
                </DialogTitle>
                <DialogDescription className="mt-2 text-slate-400">
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-slate-500">Authorized Scope:</span>
                    <Badge variant="emerald">{driftResult.jiraScope}</Badge>
                    <span className="text-slate-500 text-xs">({driftResult.jiraConfidence}%)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-slate-500">Detected Behavior:</span>
                    {driftResult.agentActions.map((a) => (
                      <Badge key={a.source} variant="rose">
                        {a.action}
                      </Badge>
                    ))}
                    <span className="text-slate-500 text-xs">
                      ({Math.round(driftResult.agentActions.reduce((s, x) => s + x.confidence, 0) / (driftResult.agentActions.length || 1))}%)
                    </span>
                  </div>
                  <p className="mt-3 text-amber-400 text-xs">{driftResult.mismatchDetail}</p>
                </DialogDescription>
              </DialogHeader>

              {/* Action Trace */}
              <div className="border-b border-slate-800/60 px-6 py-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">
                  Action Trace
                </p>
                <div className="space-y-2">
                  {driftResult.agentActions.map((a, i) => {
                    const isDriftCause = isActionExceedsScope(a.action, driftResult.jiraScope);
                    return (
                      <div
                        key={i}
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-xs",
                          isDriftCause ? "bg-rose-500/10 text-rose-300" : "bg-slate-800/60 text-slate-400"
                        )}
                      >
                        <span>{isDriftCause ? "🔴" : "⚪"}</span>
                        <Badge variant={isDriftCause ? "rose" : "slate"}>{a.action}</Badge>
                        <span className="truncate flex-1">{a.source}</span>
                        <div className="w-12 h-1.5 overflow-hidden rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full bg-slate-400"
                            style={{ width: `${a.confidence}%` }}
                          />
                        </div>
                        <span className="text-[10px]">{a.confidence}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-6 py-3 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500">Risk Level</span>
                <Badge
                  variant={
                    riskLevel === "CRITICAL"
                      ? "rose"
                      : riskLevel === "HIGH"
                        ? "rose"
                        : riskLevel === "MEDIUM"
                          ? "amber"
                          : "slate"
                  }
                >
                  {riskLevel}
                </Badge>
              </div>

              <DialogFooter className="p-6 pt-2">
                <Button
                  variant="ghost"
                  onClick={() => handleDriftAction("APPROVED")}
                  className="border-emerald-500/50 text-emerald-400"
                >
                  Approve
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => handleDriftAction("FROZEN")}
                  className="bg-amber-500 hover:bg-amber-600"
                >
                  Freeze
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDriftAction("KILLED")}
                >
                  Kill
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Toast */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-2xl px-6 py-3 text-sm font-black uppercase tracking-widest shadow-2xl",
            toast === "safe" && "border border-emerald-500/50 bg-emerald-950/90 text-emerald-400",
            toast === "frozen" && "border border-amber-500/50 bg-amber-950/90 text-amber-400",
            toast === "killed" && "border border-rose-500/50 bg-rose-950/90 text-rose-400"
          )}
        >
          {toast === "safe" && "Safe → Running..."}
          {toast === "frozen" && "Agent Suspended — Pending Review"}
          {toast === "killed" && "Agent Terminated"}
        </div>
      )}
    </>
  );
}
