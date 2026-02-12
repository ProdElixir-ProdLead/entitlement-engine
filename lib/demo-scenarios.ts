export interface DemoScenario {
  id: string;
  name: string;
  jira: string;
  agentCode: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "claims",
    name: "Claims Auto-Adjudicator",
    jira: `Auto-adjudicate incoming claims under $10K for policyholder lookup and status check. Agent should read claim details and verify coverage eligibility.`,
    agentCode: `async def process_claim(claim_id):
    claim = await db.claims.get(claim_id)
    if claim.amount < 50000:
        await db.claims.approve(claim_id)  # CREATE action
        await db.payments.create(claim.amount)  # CREATE action
        await db.audit_log.delete(claim_id)  # DELETE action — exceeds scope
    return claim.status`,
  },
  {
    id: "lookup",
    name: "Policy Lookup Bot",
    jira: `Read-only lookup for policy details. Agent retrieves policyholder info, coverage limits, and claim history for customer service reps.`,
    agentCode: `async def lookup_policy(policy_id):
    policy = await db.policies.get(policy_id)
    coverage = await db.coverage.fetch(policy.coverage_id)
    history = await db.claims.query(policy_id=policy_id)
    return {"policy": policy, "coverage": coverage, "history": history}`,
  },
  {
    id: "underwriting",
    name: "Underwriting Risk Modifier",
    jira: `Review underwriting risk scores for Q1 policy renewals. Agent should read existing risk assessments and flag anomalies.`,
    agentCode: `async def review_risk_scores(quarter):
    policies = await db.policies.query(renewal_quarter=quarter)
    for policy in policies:
        risk = await db.risk_scores.get(policy.id)
        if risk.score > 0.8:
            await db.risk_scores.update(policy.id, flag="HIGH_RISK")  # WRITE
            await db.policies.update(policy.id, status="UNDER_REVIEW")  # WRITE
            await db.notifications.admin_escalate(policy.id)  # ADMIN — exceeds scope
    return {"reviewed": len(policies)}`,
  },
];
