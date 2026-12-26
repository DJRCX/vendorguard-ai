import type {
  ContractDoc,
  DataAccess,
  PortfolioMetrics,
  QuestionnaireItem,
  RenewalAlert,
  RiskTier,
  Vendor,
} from "./types";

export function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

export function dataSensitivityRisk(tier: DataAccess): number {
  switch (tier) {
    case "Public":
      return 10;
    case "Internal":
      return 30;
    case "Confidential":
      return 60;
    case "Restricted PII/Financial":
      return 90;
  }
}

export function securityPostureRisk(vendor: Vendor): number {
  let score = 20;
  if (vendor.soc2Status === "Expiring") score = 55;
  if (vendor.soc2Status === "Missing") score = 80;
  if (vendor.iso27001Status === "Missing") score += 8;
  if (vendor.iso27001Status === "Expiring") score += 4;
  if (!vendor.dpaSigned) score += 25;
  if (vendor.soc2Status === "Missing" || !vendor.dpaSigned) {
    score = Math.max(score, 70);
  }
  return clamp(score);
}

export function contractClauseRisk(contracts: ContractDoc[]): number {
  if (!contracts.length) return 50;
  let score = 15;
  for (const c of contracts) {
    if (c.breachNoticeHours > 72) score += 25;
    if (!c.aiTrainingOptOut) score += 25;
    if (c.autoRenewDays > 0 && c.autoRenewDays < 60) score += 15;
    if (/uncapped|no cap|unlimited/i.test(c.liabilityCap)) score += 20;
    score += Math.min(20, c.flaggedClauses.filter((f) => f.severity === "High" || f.severity === "Critical").length * 8);
  }
  return clamp(score);
}

export function concentrationRisk(vendor: Vendor, portfolioSpend: number): number {
  if (portfolioSpend <= 0) return 0;
  const share = vendor.annualSpendUSD / portfolioSpend;
  return clamp(Math.round(share * 400));
}

export function questionnaireGapRisk(items: QuestionnaireItem[]): number {
  if (!items.length) return 55;
  const fail = items.filter((i) => i.riskFlag === "Fail").length;
  const warn = items.filter((i) => i.riskFlag === "Warning").length;
  const pending = items.filter((i) => i.status === "Pending").length;
  return clamp(Math.round(fail * 12 + warn * 6 + pending * 2));
}

export function compositeScore(parts: {
  security: number;
  data: number;
  contract: number;
  concentration: number;
  questionnaire: number;
}): number {
  return Math.round(
    parts.security * 0.35 +
      parts.data * 0.25 +
      parts.contract * 0.2 +
      parts.concentration * 0.1 +
      parts.questionnaire * 0.1,
  );
}

export function tierFromScore(score: number): RiskTier {
  if (score >= 75) return "Critical";
  if (score >= 55) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

export function renewalAlert(noticeDeadlineDays: number): RenewalAlert {
  if (noticeDeadlineDays <= 30) return "Urgent";
  if (noticeDeadlineDays <= 60) return "Upcoming";
  return "Healthy";
}

export function hasRemediationBlocker(vendor: Vendor): boolean {
  return vendor.soc2Status === "Missing" || !vendor.dpaSigned;
}

export function scoreVendor(
  vendor: Vendor,
  contracts: ContractDoc[],
  items: QuestionnaireItem[],
  portfolioSpend: number,
): { score: number; tier: RiskTier; breakdown: Record<string, number> } {
  const vendorContracts = contracts.filter((c) => c.vendorId === vendor.id);
  const vendorItems = items.filter((q) => q.vendorId === vendor.id);
  const breakdown = {
    security: securityPostureRisk(vendor),
    data: dataSensitivityRisk(vendor.dataAccess),
    contract: contractClauseRisk(vendorContracts),
    concentration: concentrationRisk(vendor, portfolioSpend),
    questionnaire: questionnaireGapRisk(vendorItems),
  };
  const score = compositeScore(breakdown);
  return { score, tier: tierFromScore(score), breakdown };
}

export function rescoreAll(
  vendors: Vendor[],
  contracts: ContractDoc[],
  items: QuestionnaireItem[],
): Vendor[] {
  const spend = vendors.reduce((s, v) => s + v.annualSpendUSD, 0);
  return vendors.map((v) => {
    const { score, tier } = scoreVendor(v, contracts, items, spend);
    return { ...v, riskScore: score, tier };
  });
}

export function portfolioMetrics(vendors: Vendor[]): PortfolioMetrics {
  const active = vendors.filter((v) => v.status !== "Blocked");
  const annualSpendUSD = vendors.reduce((s, v) => s + v.annualSpendUSD, 0);
  const weighted =
    active.reduce((s, v) => s + v.riskScore * Math.max(v.annualSpendUSD, 1), 0) /
    Math.max(
      active.reduce((s, v) => s + Math.max(v.annualSpendUSD, 1), 0),
      1,
    );
  const spendAtRiskUSD = vendors
    .filter((v) => v.tier === "Critical" || v.tier === "High" || v.status === "At Risk")
    .reduce((s, v) => s + v.annualSpendUSD, 0);
  const tierCounts: Record<RiskTier, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  for (const v of vendors) tierCounts[v.tier] += 1;
  return {
    portfolioRiskIndex: Math.round(weighted),
    spendAtRiskUSD,
    annualSpendUSD,
    tierCounts,
    vendorCount: vendors.length,
    urgentRenewals: vendors.filter((v) => renewalAlert(v.noticeDeadlineDays) === "Urgent").length,
    blockers: vendors.filter(hasRemediationBlocker).length,
  };
}

export function canApproveVendor(role: string, vendor: Vendor, hitlRequired: boolean): boolean {
  const privileged = role === "Owner" || role === "CISO/Procurement Admin";
  if (!hitlRequired) return privileged || role === "Vendor Manager";
  if (vendor.tier === "Critical" || vendor.tier === "High") return privileged;
  return privileged || role === "Vendor Manager";
}

export function canChangeGuardrails(role: string): boolean {
  return role === "Owner" || role === "CISO/Procurement Admin";
}

export const CATEGORY_BENCHMARK: Record<string, number> = {
  Cloud: 72000,
  "AI/LLM": 48000,
  Payments: 36000,
  "HR/Payroll": 28000,
  CRM: 24000,
  Logistics: 30000,
  Security: 40000,
};
