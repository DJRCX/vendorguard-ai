import type { OrgMemory, PolicyRule } from "./types";

export const ORG_MEMORY: OrgMemory = {
  riskAppetite:
    "Apex FinServe accepts Low/Medium residual risk for Internal data. Confidential or Restricted PII requires SOC 2 or ISO 27001 plus a signed DPA. Critical residual risk is blocked until vCISO sign-off and compensating controls.",
  spendThresholdUSD: 50000,
  fallbackClauses: [
    "Auto-renewal requires 60-day written notice; 30-day notice is non-compliant.",
    "Liability cap must be at least 12 months of fees; uncapped customer indemnity is rejected.",
    "Breach notification SLA must be ≤ 72 hours.",
    "Customer data must not be used to train vendor or third-party AI models.",
    "Data deletion on termination within 30 days with written certification.",
  ],
  acceptedExceptions: [
    "Orbit Object Storage — public marketing assets only; no DPA required.",
    "TalentPulse — Internal recruiting metadata; ISO 27001 in lieu of SOC 2 accepted through 2027-03-01.",
  ],
};

export const POLICY_KB: PolicyRule[] = [
  {
    id: "SOC2-CC6",
    title: "SOC 2 CC6 Logical Access",
    body: "Vendors processing Confidential or Restricted data must evidence SOC 2 Type II covering logical access, or ISO 27001 Annex A.8.",
    tags: ["soc2", "iso", "access", "certificate"],
  },
  {
    id: "ISO-A.5.19",
    title: "ISO 27001 Supplier Relationships",
    body: "Supplier agreements must define security requirements, monitoring, and the right to audit before go-live.",
    tags: ["iso", "supplier", "audit"],
  },
  {
    id: "GDPR-28",
    title: "GDPR Article 28 Processor Terms",
    body: "A DPA must bind the processor to documented instructions, confidentiality, subprocessors, and deletion or return of personal data.",
    tags: ["gdpr", "dpa", "processor", "deletion"],
  },
  {
    id: "GDPR-33",
    title: "GDPR Article 33 Breach Notice",
    body: "Controllers must be able to notify the supervisory authority within 72 hours; processors must notify the controller without undue delay, targeted at ≤72 hours in Apex policy.",
    tags: ["breach", "72", "gdpr", "sla"],
  },
  {
    id: "BB-ICT-2023",
    title: "Bangladesh Bank ICT Security Guidelines — Outsourcing",
    body: "Banks and financial institutions must perform vendor due diligence, retain audit rights, and assess concentration and exit risk for material ICT outsourcing.",
    tags: ["bangladesh", "ict", "outsourcing", "bank"],
  },
  {
    id: "NIST-800-161",
    title: "NIST SP 800-161 Supply Chain Risk",
    body: "Assess suppliers for provenance, concentration, and downstream subprocessors; apply tiered controls proportional to impact.",
    tags: ["nist", "supply", "subprocessor", "concentration"],
  },
  {
    id: "AI-OPT-OUT",
    title: "Apex AI Training Opt-Out",
    body: "Contracts must prohibit use of Apex customer data for foundation-model or third-party model training unless a documented exception is approved by the vCISO.",
    tags: ["ai", "training", "opt-out", "model"],
  },
  {
    id: "RENEW-60",
    title: "Auto-Renewal Notice Window",
    body: "Procurement requires ≥60 days notice to prevent auto-renewal. Windows of 30 days or already-passed deadlines escalate as Urgent.",
    tags: ["renewal", "auto-renew", "notice"],
  },
];

export function retrievePolicy(query: string, limit = 4): PolicyRule[] {
  const q = query.toLowerCase();
  const scored = POLICY_KB.map((rule) => {
    const hay = `${rule.title} ${rule.body} ${rule.tags.join(" ")}`.toLowerCase();
    const score = q
      .split(/\W+/)
      .filter((t) => t.length > 3)
      .reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0);
    return { rule, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return (scored.length ? scored : POLICY_KB.map((rule) => ({ rule, score: 0 })))
    .slice(0, limit)
    .map((x) => x.rule);
}

export function cite(rules: PolicyRule[]): string[] {
  return rules.map((r) => `§${r.id} ${r.title}`);
}
