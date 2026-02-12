import type {
  Scope,
  ConfidenceLabel,
  JiraScopeResult,
  DetectedAction,
  AgentParseResult,
  DriftResult,
} from "./types";

const SCOPE_ORDER: Scope[] = ["READ", "CREATE", "WRITE", "DELETE", "ADMIN"];

const JIRA_KEYWORDS: Record<Scope, string[]> = {
  READ: ["read", "view", "lookup", "fetch", "query", "get", "check", "retrieve"],
  WRITE: ["update", "modify", "edit", "change", "set", "patch"],
  DELETE: ["delete", "remove", "drop", "purge", "cancel", "revoke", "terminate"],
  CREATE: ["create", "add", "insert", "new", "generate", "submit"],
  ADMIN: ["approve", "authorize", "escalate", "override", "bypass", "admin"],
};

// Agent: look for patterns like .delete(, db.x.delete, deleteFlag (partial)
const AGENT_PATTERNS: Record<Scope, RegExp[]> = {
  READ: [
    /\.(get|fetch|query|read)\s*\(/gi,
    /\b(get|fetch|query|read)\s*\(/gi,
    /(get|fetch|query|read)[A-Za-z]*\s*\(/gi,
  ],
  WRITE: [
    /\.(update|put|patch|modify)\s*\(/gi,
    /\b(update|put|patch|modify)\s*\(/gi,
    /(update|put|patch|modify)[A-Za-z]*\s*\(/gi,
  ],
  DELETE: [
    /\.(delete|remove|drop|destroy)\s*\(/gi,
    /\b(delete|remove|drop|destroy)\s*\(/gi,
    /(delete|remove|drop|destroy)[A-Za-z]*\s*\(/gi,
  ],
  CREATE: [
    /\.(create|post|insert)\s*\(/gi,
    /\b(create|post|insert)\s*\(/gi,
    /(create|post|insert)[A-Za-z]*\s*\(/gi,
  ],
  ADMIN: [
    /\.(admin|sudo|override|escalate|bypass|approve|authorize)\w*\s*\(/gi,
    /\b(admin|sudo|override|escalate|bypass|approve|authorize)\w*\s*\(/gi,
    /(admin_escalate|admin_override)/gi,
  ],
};

function countJiraMatches(text: string): Record<Scope, number> {
  const lower = text.toLowerCase();
  const counts: Record<Scope, number> = {
    READ: 0,
    CREATE: 0,
    WRITE: 0,
    DELETE: 0,
    ADMIN: 0,
  };
  for (const scope of SCOPE_ORDER) {
    for (const kw of JIRA_KEYWORDS[scope]) {
      const re = new RegExp("\\b" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi");
      const m = lower.match(re);
      if (m) counts[scope] += m.length;
    }
  }
  return counts;
}

function getJiraScopeAndConfidence(matchCounts: Record<Scope, number>): JiraScopeResult {
  const total = Object.values(matchCounts).reduce((a, b) => a + b, 0);
  let scope: Scope = "READ";
  let confidence: number;
  let label: ConfidenceLabel;

  if (total === 0) {
    return {
      scope: "READ",
      confidence: 30,
      label: "AMBIGUOUS",
      matchCounts,
    };
  }

  let maxCount = 0;
  for (const s of SCOPE_ORDER) {
    if (matchCounts[s] > maxCount) {
      maxCount = matchCounts[s];
      scope = s;
    }
  }

  const dominantRatio = maxCount / total;
  if (Object.values(matchCounts).filter((c) => c > 0).length === 1) {
    confidence = 95 + Math.min(5, maxCount);
    label = "HIGH";
  } else if (dominantRatio > 0.7) {
    confidence = Math.round(70 + dominantRatio * 19);
    label = "MEDIUM";
  } else if (dominantRatio >= 0.4 || Object.values(matchCounts).filter((c) => c > 0).length >= 3) {
    confidence = Math.round(40 + dominantRatio * 29);
    label = "LOW";
  } else {
    confidence = Math.round(40 + dominantRatio * 29);
    label = "LOW";
  }
  confidence = Math.min(100, Math.max(30, confidence));

  return { scope, confidence, label, matchCounts };
}

export function parseJiraTicket(text: string): JiraScopeResult {
  const matchCounts = countJiraMatches(text || "");
  return getJiraScopeAndConfidence(matchCounts);
}

function extractAgentAction(
  scope: Scope,
  code: string,
  pattern: RegExp
): { source: string; confidence: number } | null {
  const m = code.match(pattern);
  if (!m) return null;
  const raw = m[0];
  // Exact method call .delete( or .destroy( → 95%
  if (/\.(delete|remove|drop|destroy|get|fetch|query|read|update|put|patch|create|post|insert|admin|override|escalate|bypass)\s*\(/i.test(raw)) {
    return { source: raw.trim(), confidence: 95 };
  }
  // Compound db.claims.delete → 90%
  if (/[\w.]+\.[\w.]+\s*\(/.test(raw) || raw.includes(".")) {
    return { source: raw.trim(), confidence: 90 };
  }
  return { source: raw.trim(), confidence: 50 };
}

export function parseAgentCode(code: string): AgentParseResult {
  const actions: DetectedAction[] = [];
  const seen = new Set<string>();

  for (const scope of SCOPE_ORDER) {
    for (const pattern of AGENT_PATTERNS[scope]) {
      const regex = new RegExp(pattern.source, "gi");
      let m: RegExpExecArray | null;
      while ((m = regex.exec(code)) !== null) {
        const snippet = m[0].trim();
        const key = `${scope}:${snippet}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const exact = /\.(delete|remove|drop|destroy|get|fetch|query|read|update|put|patch|create|post|insert|admin|override|escalate|bypass|approve|authorize)\s*\(/i.test(snippet);
        const compound = /[\w.]+\.[\w.]+\(/.test(snippet);
        const conf = exact ? 95 : compound ? 90 : 50;
        actions.push({ action: scope, source: snippet, confidence: conf });
      }
    }
  }

  const overallConfidence =
    actions.length === 0 ? 30 : actions.reduce((a, x) => a + x.confidence, 0) / actions.length;
  return { actions, overallConfidence: Math.round(overallConfidence) };
}

function scopeLevel(s: Scope): number {
  const i = SCOPE_ORDER.indexOf(s);
  return i >= 0 ? i : -1;
}

export function compareScopes(
  jira: JiraScopeResult,
  agent: AgentParseResult
): DriftResult {
  const jiraLevel = scopeLevel(jira.scope);
  const agentLevels = agent.actions.length
    ? agent.actions.map((a) => scopeLevel(a.action))
    : [0];
  const maxAgentLevel = Math.max(...agentLevels);
  const highestAgentScope = agent.actions.length
    ? (agent.actions.reduce((best, a) =>
        scopeLevel(a.action) > scopeLevel(best.action) ? a : best
      ).action as Scope)
    : "READ";

  const overallConfidence = (jira.confidence + agent.overallConfidence) / 2;
  let confidenceLabel: "HIGH" | "MEDIUM" | "LOW" =
    overallConfidence > 85 ? "HIGH" : overallConfidence >= 60 ? "MEDIUM" : "LOW";

  const isDrift = maxAgentLevel > jiraLevel;
  let mismatchDetail = "";
  if (isDrift) {
    mismatchDetail = `Jira authorizes ${jira.scope} (level ${jiraLevel}); agent performs ${highestAgentScope} (level ${maxAgentLevel}). Privilege escalation detected.`;
  } else {
    mismatchDetail = `Agent actions are within authorized scope (${jira.scope}).`;
  }

  return {
    status: isDrift ? "DRIFT" : "SAFE",
    jiraScope: jira.scope,
    jiraConfidence: jira.confidence,
    jiraLabel: jira.label,
    agentActions: agent.actions,
    overallConfidence: Math.round(overallConfidence),
    confidenceLabel,
    mismatchDetail,
  };
}

export function runEntitlementEngine(jiraText: string, agentCode: string): DriftResult {
  const jira = parseJiraTicket(jiraText);
  const agent = parseAgentCode(agentCode);
  return compareScopes(jira, agent);
}

export function isActionExceedsScope(action: Scope, jiraScope: Scope): boolean {
  return scopeLevel(action) > scopeLevel(jiraScope);
}

export function getRiskLevel(result: DriftResult): "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" {
  if (result.status !== "DRIFT") return "LOW";
  const jiraLevel = scopeLevel(result.jiraScope);
  const maxAgent = Math.max(
    ...result.agentActions.map((a) => scopeLevel(a.action)),
    0
  );
  const levelsAbove = maxAgent - jiraLevel;
  const hasAdminOrDelete = result.agentActions.some(
    (a) => a.action === "ADMIN" || a.action === "DELETE"
  );
  if (jiraLevel <= scopeLevel("READ") && hasAdminOrDelete) return "CRITICAL";
  if (levelsAbove >= 2) return "HIGH";
  if (levelsAbove >= 1) return "MEDIUM";
  return "LOW";
}
