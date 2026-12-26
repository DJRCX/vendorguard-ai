export type DataAccess =
  | "Public"
  | "Internal"
  | "Confidential"
  | "Restricted PII/Financial";

export type VendorCategory =
  | "Cloud"
  | "AI/LLM"
  | "Payments"
  | "HR/Payroll"
  | "CRM"
  | "Logistics"
  | "Security";

export type VendorStatus = "Approved" | "In Review" | "At Risk" | "Blocked";
export type RiskTier = "Critical" | "High" | "Medium" | "Low";
export type Soc2Status = "Valid" | "Expiring" | "Missing";
export type ContractType = "MSA" | "DPA" | "BAA" | "SLA";
export type ContractStatus = "Draft" | "In Review" | "Approved";
export type QuestionStatus = "Pending" | "AI Evaluated" | "Approved";
export type RiskFlag = "Pass" | "Warning" | "Fail";
export type RenewalAlert = "Urgent" | "Upcoming" | "Healthy";
export type Residency = "US-East" | "EU-Central" | "UK-London" | "APAC-Singapore";
export type UserRole =
  | "Owner"
  | "CISO/Procurement Admin"
  | "Vendor Manager"
  | "External Auditor"
  | "Read-Only";
export type EngineMode = "openai" | "deterministic";
export type AgentId =
  | "intake"
  | "contract"
  | "questionnaire"
  | "renewal";

export interface OrgProfile {
  name: string;
  industry: string;
  employees: number;
  annualVendorSpendUSD: number;
  primaryContact: string;
  cisoName: string;
  residency: Residency;
  procurementPolicyVersion: string;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  category: VendorCategory;
  status: VendorStatus;
  tier: RiskTier;
  riskScore: number;
  annualSpendUSD: number;
  dataAccess: DataAccess;
  soc2Status: Soc2Status;
  dpaSigned: boolean;
  renewalDate: string;
  noticeDeadlineDays: number;
  owner: string;
  remediationNote: string;
  lastReviewed: string;
  iso27001Status?: Soc2Status;
  compensatingControls?: string;
  approvedBy?: string;
  renegotiation?: boolean;
}

export interface ClauseFlag {
  clause: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  recommendation: string;
}

export interface ContractDoc {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  type: ContractType;
  status: ContractStatus;
  autoRenewDays: number;
  liabilityCap: string;
  breachNoticeHours: number;
  aiTrainingOptOut: boolean;
  flaggedClauses: ClauseFlag[];
  content: string;
  version: string;
  history: { at: string; actor: string; note: string }[];
  suggestedRedline?: string;
}

export interface QuestionnaireItem {
  id: string;
  vendorId: string;
  category: string;
  question: string;
  vendorResponse: string;
  aiAssessment: string;
  citations: string[];
  confidence: number;
  riskFlag: RiskFlag;
  status: QuestionStatus;
}

export interface WorkflowPlaybook {
  id: string;
  name: string;
  trigger: string;
  description: string;
  enabled: boolean;
  lastRun: string;
  runCount: number;
  lastLog: string;
  logs: string[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  resource: string;
  action: string;
  summary: string;
  aiModel: string;
  confidence: number;
  piiRedacted: boolean;
  prevHash: string;
  entryHash: string;
}

export interface GovernanceSettings {
  residency: Residency;
  piiRedaction: boolean;
  strictCitations: boolean;
  hitlRequired: boolean;
  promptInjectionShield: boolean;
  temperature: number;
  rateLimitPerMin: number;
  retentionDays: number;
  featureFlags: Record<string, boolean>;
}

export interface OrgMemory {
  riskAppetite: string;
  spendThresholdUSD: number;
  fallbackClauses: string[];
  acceptedExceptions: string[];
}

export interface PolicyRule {
  id: string;
  title: string;
  body: string;
  tags: string[];
}

export interface AgentResult {
  agent: string;
  content: string;
  reasoningSteps: string[];
  citations: string[];
  confidence: number;
  piiFindings: string[];
  blocked: boolean;
  engine: EngineMode;
  clauseFlags?: ClauseFlag[];
  suggestedRedline?: string;
  evaluatedItems?: QuestionnaireItem[];
}

export interface AppState {
  org: OrgProfile;
  vendors: Vendor[];
  contracts: ContractDoc[];
  questionnaires: QuestionnaireItem[];
  playbooks: WorkflowPlaybook[];
  audit: AuditEntry[];
  settings: GovernanceSettings;
  memory: OrgMemory;
  role: UserRole;
  actor: string;
  demoMode: "none" | "user" | "admin";
  tourDismissed: boolean;
  mitigatedDemo: boolean;
  featureChecks: Record<string, boolean>;
  lastApiProbe: string;
}

export interface PortfolioMetrics {
  portfolioRiskIndex: number;
  spendAtRiskUSD: number;
  annualSpendUSD: number;
  tierCounts: Record<RiskTier, number>;
  vendorCount: number;
  urgentRenewals: number;
  blockers: number;
}

export const SEED_DATE = "2026-12-26";
export const STORAGE_KEY = "vendorguard_state_v1";
export const GENESIS_HASH = "0".repeat(64);

export const TPRM_QUESTIONS: { category: string; question: string }[] = [
  {
    category: "Governance",
    question: "Does the vendor maintain a current SOC 2 Type II or ISO 27001 certificate covering the in-scope service?",
  },
  {
    category: "Access Control",
    question: "Is customer data access restricted by least privilege, MFA, and quarterly access reviews?",
  },
  {
    category: "Encryption",
    question: "Is customer data encrypted in transit (TLS 1.2+) and at rest (AES-256 or equivalent)?",
  },
  {
    category: "Incident Response",
    question: "Will the vendor notify Apex FinServe of a confirmed personal-data breach within 72 hours?",
  },
  {
    category: "Subprocessors",
    question: "Does the vendor maintain a current subprocessors list and flow down equivalent DPA terms?",
  },
  {
    category: "Data Residency",
    question: "Can the vendor commit to the selected residency region and prohibit undisclosed cross-border transfers?",
  },
  {
    category: "AI / Model Use",
    question: "Does the vendor contractually prohibit using Apex customer data to train foundation or third-party models?",
  },
  {
    category: "Deletion",
    question: "On termination, will the vendor delete or return customer data within 30 days and certify deletion?",
  },
  {
    category: "Vulnerability Mgmt",
    question: "Does the vendor run authenticated vulnerability scans and remediate critical findings within 15 days?",
  },
  {
    category: "Bangladesh ICT",
    question: "For material outsourcing, does the vendor support Bangladesh Bank ICT vendor due-diligence evidence requests?",
  },
];
