"use client";

import { downloadCSV, downloadJSON } from "@/lib/download";
import { useStore } from "@/lib/store";
import type { Residency } from "@/lib/types";

export default function DataPage() {
  const { state, updateSettings } = useStore();
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">Data model & residency</h1>
      <div className="card p-4 text-sm text-slate-300">
        <p>Classification: Public, Internal, Confidential, Restricted PII/Financial.</p>
        <p>Retention: {state.settings.retentionDays}-day immutable audit retention. Vendor offboarding tracks data-deletion clauses.</p>
        <p>Synthetic-only tenant data. Reset Demo Data in the navbar clears local persistence.</p>
      </div>
      <label className="block max-w-sm text-sm">
        Regional residency
        <select
          className="select mt-1"
          value={state.settings.residency}
          onChange={(e) => updateSettings({ residency: e.target.value as Residency })}
        >
          {["US-East", "EU-Central", "UK-London", "APAC-Singapore"].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <pre className="card overflow-x-auto p-4 text-xs">
        {JSON.stringify(
          {
            OrgProfile: state.org,
            Vendor: state.vendors[0],
            ContractDoc: state.contracts[0],
            QuestionnaireItem: state.questionnaires[0],
            WorkflowPlaybook: state.playbooks[0],
            AuditEntry: state.audit[0],
            GovernanceSettings: state.settings,
          },
          null,
          2,
        )}
      </pre>
      <div className="flex gap-2">
        <button className="btn btn-primary" type="button" onClick={() => downloadJSON("vendorguard-dataset.json", state)}>
          Export JSON dataset
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => downloadCSV("vendors.csv", state.vendors as unknown as Record<string, unknown>[])}
        >
          Export CSV vendors
        </button>
      </div>
    </main>
  );
}
