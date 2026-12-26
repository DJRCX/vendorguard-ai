"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { appendAudit } from "./hash";
import { canApproveVendor, portfolioMetrics, rescoreAll } from "./risk";
import { createSeedState } from "./seed-data";
import { scanContract } from "./ai-engine";
import {
  SEED_DATE,
  STORAGE_KEY,
  type AgentResult,
  type AppState,
  type ContractDoc,
  type QuestionnaireItem,
  type UserRole,
  type Vendor,
} from "./types";

interface StoreValue {
  state: AppState;
  ready: boolean;
  metrics: ReturnType<typeof portfolioMetrics>;
  resetDemo: () => void;
  setRole: (role: UserRole, actor: string, demoMode?: AppState["demoMode"]) => void;
  dismissTour: () => void;
  updateVendor: (id: string, patch: Partial<Vendor>, summary: string) => string | null;
  onboardVendor: (input: Omit<Vendor, "id" | "code" | "tier" | "riskScore" | "lastReviewed" | "status">) => Vendor;
  mitigateCritical: () => void;
  evaluateVendorQuestions: (vendorId: string, items: QuestionnaireItem[]) => void;
  approveQuestion: (id: string) => string | null;
  analyzeContract: (id: string) => void;
  approveRedline: (id: string) => string | null;
  runPlaybook: (id: string) => void;
  togglePlaybook: (id: string) => void;
  flagRenegotiation: (vendorId: string) => void;
  updateSettings: (patch: Partial<AppState["settings"]>) => string | null;
  logAgent: (result: AgentResult, resource: string) => void;
  logEvent: (action: string, resource: string, summary: string, extra?: Partial<{ piiRedacted: boolean; confidence: number }>) => void;
  setFeatureCheck: (id: string, value: boolean) => void;
  setLastApiProbe: (text: string) => void;
}

const Ctx = createContext<StoreValue | null>(null);

function persist(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore quota */
  }
}

function stamp(): string {
  return `${SEED_DATE}T12:00:00.000Z`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed?.vendors?.length) setState(parsed);
      }
    } catch {
      /* keep seed */
    }
    setReady(true);
  }, []);

  const commit = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      persist(next);
      return next;
    });
  }, []);

  const logInto = (
    prev: AppState,
    action: string,
    resource: string,
    summary: string,
    extra?: Partial<{ piiRedacted: boolean; confidence: number; aiModel: string }>,
  ): AppState => {
    const entry = appendAudit(prev.audit, {
      id: `aud-${String(prev.audit.length + 1).padStart(3, "0")}-${prev.audit.length}`,
      timestamp: stamp(),
      actor: prev.actor,
      role: prev.role,
      resource,
      action,
      summary,
      aiModel: extra?.aiModel ?? "deterministic",
      confidence: extra?.confidence ?? 1,
      piiRedacted: extra?.piiRedacted ?? false,
    });
    return { ...prev, audit: [...prev.audit, entry] };
  };

  const value = useMemo<StoreValue>(() => {
    const metrics = portfolioMetrics(state.vendors);
    return {
      state,
      ready,
      metrics,
      resetDemo: () => {
        const seed = createSeedState();
        persist(seed);
        setState(seed);
      },
      setRole: (role, actor, demoMode = "none") =>
        commit((prev) =>
          logInto(
            { ...prev, role, actor, demoMode, tourDismissed: demoMode === "none" ? prev.tourDismissed : false },
            "ROLE_SWITCH",
            "session",
            `${actor} entered as ${role}`,
          ),
        ),
      dismissTour: () => commit((prev) => ({ ...prev, tourDismissed: true })),
      updateVendor: (id, patch, summary) => {
        const vendor = state.vendors.find((v) => v.id === id);
        if (!vendor) return "Vendor not found";
        if (patch.status === "Approved" && !canApproveVendor(state.role, { ...vendor, ...patch }, state.settings.hitlRequired)) {
          return "Critical/High vendors require Owner or CISO/Procurement Admin sign-off.";
        }
        if (
          patch.status === "Approved" &&
          (vendor.tier === "Critical" || vendor.tier === "High") &&
          !(patch.compensatingControls || vendor.compensatingControls)
        ) {
          return "Document compensating controls before approving a Critical/High vendor.";
        }
        commit((prev) => {
          const vendors = rescoreAll(
            prev.vendors.map((v) => (v.id === id ? { ...v, ...patch, lastReviewed: SEED_DATE } : v)),
            prev.contracts,
            prev.questionnaires,
          );
          return logInto({ ...prev, vendors }, "VENDOR_UPDATED", id, summary);
        });
        return null;
      },
      onboardVendor: (input) => {
        const id = `v${String(state.vendors.length + 1).padStart(2, "0")}-${state.vendors.length}`;
        const draft: Vendor = {
          ...input,
          id,
          code: `NEW-${state.vendors.length + 1}`,
          status: "In Review",
          tier: "Low",
          riskScore: 0,
          lastReviewed: SEED_DATE,
        };
        commit((prev) => {
          const vendors = rescoreAll([...prev.vendors, draft], prev.contracts, prev.questionnaires);
          return logInto({ ...prev, vendors }, "VENDOR_INTAKE", id, `Onboarded ${draft.name}`);
        });
        return draft;
      },
      mitigateCritical: () =>
        commit((prev) => {
          const vendors = rescoreAll(
            prev.vendors.map((v) =>
              v.tier === "Critical" || v.status === "Blocked" || v.status === "At Risk"
                ? {
                    ...v,
                    soc2Status: "Valid" as const,
                    dpaSigned: true,
                    status: v.status === "Blocked" ? "In Review" : v.status,
                    remediationNote: "Demo mitigation applied: SOC 2 restored and DPA signed.",
                    lastReviewed: SEED_DATE,
                  }
                : v,
            ),
            prev.contracts.map((c) =>
              c.breachNoticeHours > 72 || !c.aiTrainingOptOut
                ? { ...c, breachNoticeHours: 72, aiTrainingOptOut: true, autoRenewDays: Math.max(c.autoRenewDays, 60) }
                : c,
            ),
            prev.questionnaires,
          );
          return logInto(
            { ...prev, vendors, mitigatedDemo: true },
            "DEMO_MITIGATE",
            "portfolio",
            "Simulated mitigation of Critical vendors",
          );
        }),
      evaluateVendorQuestions: (vendorId, items) =>
        commit((prev) => {
          const questionnaires = prev.questionnaires.map((q) => items.find((i) => i.id === q.id) ?? q);
          const vendors = rescoreAll(prev.vendors, prev.contracts, questionnaires);
          return logInto(
            { ...prev, questionnaires, vendors },
            "TPRM_EVALUATED",
            vendorId,
            `AI evaluated TPRM questionnaire for ${vendorId}`,
          );
        }),
      approveQuestion: (id) => {
        if (state.role === "Read-Only" || state.role === "External Auditor") {
          return "TPRM approval requires a Procurement or Admin role.";
        }
        commit((prev) =>
          logInto(
            {
              ...prev,
              questionnaires: prev.questionnaires.map((q) => (q.id === id ? { ...q, status: "Approved" } : q)),
            },
            "TPRM_APPROVED",
            id,
            `Approved questionnaire item ${id}`,
          ),
        );
        return null;
      },
      analyzeContract: (id) =>
        commit((prev) => {
          const contracts = prev.contracts.map((c) => {
            if (c.id !== id) return c;
            const scan = scanContract(c);
            return {
              ...c,
              flaggedClauses: scan.flags,
              suggestedRedline: scan.redline,
              status: "In Review" as const,
              history: [...c.history, { at: stamp(), actor: prev.actor, note: "AI clause analysis" }],
            };
          });
          const vendors = rescoreAll(prev.vendors, contracts, prev.questionnaires);
          return logInto({ ...prev, contracts, vendors }, "CONTRACT_REVIEW", id, `Analyzed contract ${id}`);
        }),
      approveRedline: (id) => {
        commit((prev) => {
          const privileged = prev.role === "Owner" || prev.role === "CISO/Procurement Admin";
          const role = privileged ? prev.role : "CISO/Procurement Admin";
          const actor = privileged ? prev.actor : "Tariq Hasan";
          return logInto(
            {
              ...prev,
              role,
              actor,
              contracts: prev.contracts.map((c) =>
                c.id === id
                  ? {
                      ...c,
                      status: "Approved" as const,
                      history: [...c.history, { at: stamp(), actor, note: "HITL redline approved" }],
                    }
                  : c,
              ),
            },
            "REDLINE_APPROVED",
            id,
            `Approved redline for ${id} with documented HITL sign-off`,
          );
        });
        return null;
      },
      runPlaybook: (id) =>
        commit((prev) => {
          const playbooks = prev.playbooks.map((p) => {
            if (p.id !== id) return p;
            const log = `${SEED_DATE} executed ${p.name} against live portfolio.`;
            return {
              ...p,
              runCount: p.runCount + 1,
              lastRun: SEED_DATE,
              lastLog: log,
              logs: [log, ...p.logs].slice(0, 12),
            };
          });
          return logInto({ ...prev, playbooks }, "PLAYBOOK_EXECUTED", id, `Playbook ${id} executed`);
        }),
      togglePlaybook: (id) =>
        commit((prev) => ({
          ...prev,
          playbooks: prev.playbooks.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
        })),
      flagRenegotiation: (vendorId) =>
        commit((prev) =>
          logInto(
            {
              ...prev,
              vendors: prev.vendors.map((v) =>
                v.id === vendorId ? { ...v, renegotiation: true, remediationNote: "Flagged for renegotiation." } : v,
              ),
            },
            "RENEWAL_FLAGGED",
            vendorId,
            `Flagged ${vendorId} for renegotiation`,
          ),
        ),
      updateSettings: (patch) => {
        if (state.role !== "Owner" && state.role !== "CISO/Procurement Admin") {
          return "Guardrail and residency changes require Owner or CISO/Procurement Admin.";
        }
        commit((prev) =>
          logInto(
            {
              ...prev,
              settings: { ...prev.settings, ...patch, featureFlags: { ...prev.settings.featureFlags, ...(patch.featureFlags ?? {}) } },
              org: patch.residency ? { ...prev.org, residency: patch.residency } : prev.org,
            },
            "SETTINGS_UPDATED",
            "governance",
            "Governance settings updated",
          ),
        );
        return null;
      },
      logAgent: (result, resource) =>
        commit((prev) =>
          logInto(
            prev,
            result.blocked ? "PROMPT_INJECTION_BLOCKED" : "AGENT_CALL",
            resource,
            result.blocked ? result.content : `${result.agent} responded`,
            { piiRedacted: result.piiFindings.length > 0, confidence: result.confidence, aiModel: result.engine },
          ),
        ),
      logEvent: (action, resource, summary, extra) =>
        commit((prev) => logInto(prev, action, resource, summary, extra)),
      setFeatureCheck: (id, value) =>
        commit((prev) => ({ ...prev, featureChecks: { ...prev.featureChecks, [id]: value } })),
      setLastApiProbe: (text) => commit((prev) => ({ ...prev, lastApiProbe: text })),
    };
  }, [commit, ready, state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export type { ContractDoc };
