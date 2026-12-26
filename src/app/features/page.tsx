"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";

const FEATURES = [
  {
    id: "F1",
    title: "Vendor Risk Portfolio Control Tower",
    where: "/app?tab=overview",
    do: 'Inspect Portfolio Risk Index, spend at risk, and click "Simulate Mitigate Critical Vendors (Demo)"',
    see: "Portfolio risk score, tier distribution, and spend-at-risk metrics recalculate live and persist after refresh.",
  },
  {
    id: "F2",
    title: "Vendor Directory & Interactive Onboarding",
    where: "/app?tab=vendors",
    do: 'Filter by "Critical" or click "Onboard Vendor", submit a new vendor with data tier & annual spend, then click any vendor row',
    see: "New vendor appears with live calculated risk score and detail drawer to update status, owner, or run AI Risk Analyst.",
  },
  {
    id: "F3",
    title: "TPRM Compliance Questionnaire Evaluator",
    where: "/app?tab=questionnaires",
    do: 'Select a vendor and click "Auto-Evaluate with AI + Policy KB", approve a response, and click "Export CSV"',
    see: "All 10 third-party risk questions scored with citations, confidence %, and real CSV/JSON download.",
  },
  {
    id: "F4",
    title: "Contract & Clause Intelligence Studio",
    where: "/app?tab=contracts",
    do: 'Select a vendor contract (MSA/DPA), click "Analyze Clauses with AI", review flagged auto-renewal/AI-training/breach-SLA risks, and click "Approve Redline"',
    see: "Structured clause risk breakdown, HITL approval status change, and Markdown/PDF print export.",
  },
  {
    id: "F5",
    title: "Multi-Agent Procurement & Risk Copilot",
    where: "/app?tab=copilot",
    do: "Switch between the 4 specialized sub-agents (Vendor Intake, Contract Analyst, TPRM Evaluator, Renewal & Spend) and run a quick prompt",
    see: "Step-by-step reasoning trace, cited policy clauses (§), confidence score, and engine mode badge.",
  },
  {
    id: "F6",
    title: "Renewal Calendar & Spend Analytics",
    where: "/app?tab=renewals",
    do: 'Inspect upcoming auto-renewal deadlines, click "Flag for Renegotiation" on an Urgent vendor, and export the renewal register',
    see: "Renegotiation status updates, savings projection recalculates, and CSV downloads.",
  },
  {
    id: "F7",
    title: "Automated Procurement Playbooks",
    where: "/app?tab=workflows",
    do: 'Toggle a playbook switch and click "Run Playbook Now"',
    see: "Execution count increments, live log updates, and a PLAYBOOK_EXECUTED record appears on /audit.",
  },
  {
    id: "F8",
    title: "One-Click Executive Vendor Risk Pack Export",
    where: "/app?tab=export",
    do: 'Inspect the manifest preview and click "Download JSON Pack" or "Download Markdown Report"',
    see: "Complete procurement governance bundle downloaded with vendor register, contract flags, scores, and latest audit hash.",
  },
  {
    id: "F9",
    title: "Live PII/Secret Redaction & Prompt-Injection Shield",
    where: "/security",
    do: 'Click "PII / Secret Sample" and then "Prompt Injection Attack"',
    see: "SSN/email/API key replaced with [REDACTED_*] tokens and injection payload blocked as Critical Risk.",
  },
  {
    id: "F10",
    title: "Hash-Chained Audit Ledger, Tamper Test & AI Self-Eval",
    where: "/audit",
    do: 'Click "Verify Hash Chain Integrity", "Simulate Tamper Test", and "Run AI Self-Eval (10 Cases)"',
    see: "Real chain passes, simulated tamper is caught red, and all 10 AI evaluation test cases display pass/fail results.",
  },
];

export default function FeaturesPage() {
  const { state, setFeatureCheck } = useStore();
  const [sample, setSample] = useState<string[]>([]);
  const random3 = useMemo(() => {
    const copy = [...FEATURES];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(((i + 3) * 7) % (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 3);
  }, []);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Feature claims F1–F10</h1>
          <p className="text-slate-400">Where | Do | See, with direct links and pass checkboxes.</p>
        </div>
        <button className="btn btn-ghost" type="button" onClick={() => setSample(random3.map((f) => f.id))}>
          Random-3 sampler
        </button>
      </div>
      {sample.length > 0 && <p className="text-sm text-teal-300">Sampled: {sample.join(", ")}</p>}
      <div className="space-y-4">
        {FEATURES.map((f) => (
          <article key={f.id} className={`card p-5 ${sample.includes(f.id) ? "border-teal-400" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">
                {f.id}. {f.title}
              </h2>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(state.featureChecks[f.id])}
                  onChange={(e) => setFeatureCheck(f.id, e.target.checked)}
                />
                Pass
              </label>
            </div>
            <p className="mt-2 text-sm">
              <strong>Where:</strong> <Link className="text-teal-300 underline" href={f.where}>{f.where}</Link>
            </p>
            <p className="text-sm">
              <strong>Do:</strong> {f.do}
            </p>
            <p className="text-sm">
              <strong>See:</strong> {f.see}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
