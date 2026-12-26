"use client";

import { useStore } from "@/lib/store";
import type { Residency } from "@/lib/types";

const MATRIX = [
  ["Capability", "Owner", "CISO/Procurement Admin", "Vendor Manager", "External Auditor", "Read-Only"],
  ["View portfolio", "Yes", "Yes", "Yes", "Yes", "Yes"],
  ["Onboard vendor", "Yes", "Yes", "Yes", "No", "No"],
  ["Approve Critical/High", "Yes", "Yes", "No", "No", "No"],
  ["Approve contract redlines", "Yes", "Yes", "No", "No", "No"],
  ["Change guardrails/residency", "Yes", "Yes", "No", "No", "No"],
  ["Export audit", "Yes", "Yes", "Yes", "Yes", "No"],
];

export default function AdminPage() {
  const { state, updateSettings, metrics } = useStore();
  const s = state.settings;
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">Governance console</h1>
      <div className="card overflow-x-auto p-4">
        <h2 className="mb-3 font-semibold">RBAC matrix</h2>
        <table className="min-w-full text-sm">
          <tbody>
            {MATRIX.map((row) => (
              <tr key={row[0]} className="border-t border-[#1e3350]">
                {row.map((cell) => (
                  <td key={cell} className="px-2 py-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card grid gap-4 p-4 md:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.strictCitations} onChange={(e) => updateSettings({ strictCitations: e.target.checked })} />
          Strict citations
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.hitlRequired} onChange={(e) => updateSettings({ hitlRequired: e.target.checked })} />
          HITL required
        </label>
        <label className="text-sm">
          Temperature {s.temperature}
          <input
            className="mt-1 w-full"
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={s.temperature}
            onChange={(e) => updateSettings({ temperature: Number(e.target.value) })}
          />
        </label>
        <label className="text-sm">
          Rate limit / min {s.rateLimitPerMin}
          <input
            className="mt-1 w-full"
            type="range"
            min={5}
            max={120}
            value={s.rateLimitPerMin}
            onChange={(e) => updateSettings({ rateLimitPerMin: Number(e.target.value) })}
          />
        </label>
        <label className="text-sm">
          Residency
          <select
            className="select mt-1"
            value={s.residency}
            onChange={(e) => updateSettings({ residency: e.target.value as Residency })}
          >
            {["US-East", "EU-Central", "UK-London", "APAC-Singapore"].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        {Object.keys(s.featureFlags).map((flag) => (
          <label key={flag} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={s.featureFlags[flag]}
              onChange={(e) => updateSettings({ featureFlags: { [flag]: e.target.checked } })}
            />
            Feature flag: {flag}
          </label>
        ))}
      </div>
      <div className="card p-4 text-sm text-slate-300">
        <h2 className="font-semibold text-white">System telemetry</h2>
        <p>Vendors {metrics.vendorCount} · Portfolio Risk Index {metrics.portfolioRiskIndex}</p>
        <p>Audit entries {state.audit.length} · Retention {s.retentionDays} days</p>
        <p>Engine fallback: deterministic when OPENAI_API_KEY is absent</p>
        <p>Current role: {state.role}</p>
      </div>
    </main>
  );
}
