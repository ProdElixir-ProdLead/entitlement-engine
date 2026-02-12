export type Scope = "READ" | "CREATE" | "WRITE" | "DELETE" | "ADMIN";

export type ConfidenceLabel = "HIGH" | "MEDIUM" | "LOW" | "AMBIGUOUS";

export interface DetectedAction {
  action: Scope;
  source: string;
  confidence: number;
}

export interface JiraScopeResult {
  scope: Scope;
  confidence: number;
  label: ConfidenceLabel;
  matchCounts: Record<Scope, number>;
}

export interface AgentParseResult {
  actions: DetectedAction[];
  overallConfidence: number;
}

export interface DriftResult {
  status: "DRIFT" | "SAFE";
  jiraScope: Scope;
  jiraConfidence: number;
  jiraLabel: ConfidenceLabel;
  agentActions: DetectedAction[];
  overallConfidence: number;
  confidenceLabel: "HIGH" | "MEDIUM" | "LOW";
  mismatchDetail: string;
}

export type LedgerAction = "APPROVED" | "FROZEN" | "KILLED";

export interface LedgerEntry {
  id: string;
  timestamp: string;
  agentName: string;
  jiraScope: Scope;
  jiraConfidence: number;
  detectedAction: string; // e.g. "DELETE, WRITE"
  detectedConfidence: number;
  overallConfidence: number;
  confidenceLabel: "HIGH" | "MEDIUM" | "LOW";
  driftStatus: "DRIFT" | "SAFE";
  actionTaken: LedgerAction;
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
}
