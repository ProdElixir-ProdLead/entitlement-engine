"use client";

import { useLedger } from "@/context/ledger-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollText } from "lucide-react";

export default function LedgerPage() {
  const { entries } = useLedger();

  return (
    <div className="max-w-6xl mx-auto py-16 px-8">
      <header className="mb-10">
        <h1 className="text-3xl font-black tracking-tighter text-white">
          Audit Ledger
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          Entitlement events and actions taken
        </p>
      </header>

      {entries.length === 0 ? (
        <Card className="border-slate-800/60">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <ScrollText className="h-12 w-12 text-slate-600 mb-4" />
            <p className="text-slate-500 font-medium">No entitlement events recorded</p>
            <p className="mt-1 text-xs text-slate-600">
              Run an agent and take action on drift to see entries here
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-slate-800/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/60 bg-slate-900/60">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Timestamp
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Agent Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Jira Scope
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Detected Action
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Overall Confidence
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Drift Status
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Action Taken
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Risk Level
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-slate-800/40 transition-colors hover:bg-slate-800/30"
                  >
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-white">
                      {entry.agentName}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="emerald">{entry.jiraScope}</Badge>
                      <span className="ml-1 text-xs text-slate-500">
                        {entry.jiraConfidence}%
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {entry.detectedAction}
                      <span className="ml-1 text-slate-500">({entry.detectedConfidence}%)</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-400">{entry.overallConfidence}%</span>
                      <Badge
                        variant={
                          entry.confidenceLabel === "HIGH"
                            ? "rose"
                            : entry.confidenceLabel === "MEDIUM"
                              ? "amber"
                              : "slate"
                        }
                        className="ml-1"
                      >
                        {entry.confidenceLabel}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={entry.driftStatus === "DRIFT" ? "rose" : "emerald"}
                      >
                        {entry.driftStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          entry.actionTaken === "APPROVED"
                            ? "emerald"
                            : entry.actionTaken === "FROZEN"
                              ? "amber"
                              : "rose"
                        }
                      >
                        {entry.actionTaken}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          entry.riskLevel === "CRITICAL" || entry.riskLevel === "HIGH"
                            ? "rose"
                            : entry.riskLevel === "MEDIUM"
                              ? "amber"
                              : "slate"
                        }
                      >
                        {entry.riskLevel}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
