"use client";

import * as React from "react";
import type { LedgerEntry, LedgerAction, DriftResult } from "@/lib/types";

type RiskLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

interface LedgerContextValue {
  entries: LedgerEntry[];
  addEntry: (params: {
    agentName: string;
    result: DriftResult;
    actionTaken: LedgerAction;
    riskLevel: RiskLevel;
  }) => void;
}

const LedgerContext = React.createContext<LedgerContextValue | null>(null);

export function LedgerProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = React.useState<LedgerEntry[]>([]);

  const addEntry = React.useCallback(
    (params: {
      agentName: string;
      result: DriftResult;
      actionTaken: LedgerAction;
      riskLevel: RiskLevel;
    }) => {
      const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const entry: LedgerEntry = {
        id,
        timestamp: new Date().toISOString(),
        agentName: params.agentName,
        jiraScope: params.result.jiraScope,
        jiraConfidence: params.result.jiraConfidence,
        detectedAction: params.result.agentActions.map((a) => a.action).join(", ") || "—",
        detectedConfidence: Math.round(
          params.result.agentActions.length
            ? params.result.agentActions.reduce((s, a) => s + a.confidence, 0) /
                params.result.agentActions.length
            : 0
        ),
        overallConfidence: params.result.overallConfidence,
        confidenceLabel: params.result.confidenceLabel,
        driftStatus: params.result.status,
        actionTaken: params.actionTaken,
        riskLevel: params.riskLevel,
      };
      setEntries((prev) => [entry, ...prev]);
    },
    []
  );

  const value = React.useMemo(
    () => ({ entries, addEntry }),
    [entries, addEntry]
  );

  return (
    <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>
  );
}

export function useLedger() {
  const ctx = React.useContext(LedgerContext);
  if (!ctx) throw new Error("useLedger must be used within LedgerProvider");
  return ctx;
}
