"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { verifyChain } from "@/lib/hash";
import { useStore } from "@/lib/store";

export default function DemoAdminPage() {
  const { setRole, state, updateSettings } = useStore();
  const [chain, setChain] = useState("");
  useEffect(() => {
    setRole("CISO/Procurement Admin", "Tariq Hasan", "admin");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const queue = state.vendors.filter((v) => v.tier === "Critical" || v.tier === "High");

  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-8">
      <h1 className="text-3xl font-semibold">Tariq Hasan · Head of Security & Procurement Governance</h1>
      <p className="text-slate-300">High-risk approval queue, live guardrail toggles, residency lock, and chain verification.</p>
      <div className="card p-4">
        <h2 className="font-semibold">Approval queue</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {queue.map((v) => (
            <li key={v.id}>
              {v.name} · {v.tier} · {v.riskScore} · {v.status}
            </li>
          ))}
        </ul>
        <Link className="btn btn-primary mt-3" href="/app?tab=vendors">
          Open vendor approvals
        </Link>
      </div>
      <div className="card grid gap-3 p-4 md:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={state.settings.promptInjectionShield}
            onChange={(e) => updateSettings({ promptInjectionShield: e.target.checked })}
          />
          Prompt injection shield
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={state.settings.piiRedaction} onChange={(e) => updateSettings({ piiRedaction: e.target.checked })} />
          PII redaction
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={state.settings.hitlRequired} onChange={(e) => updateSettings({ hitlRequired: e.target.checked })} />
          HITL required
        </label>
        <p className="text-sm">Residency lock: {state.settings.residency}</p>
      </div>
      <button
        className="btn btn-ghost"
        type="button"
        onClick={() => {
          const result = verifyChain(state.audit);
          setChain(result.valid ? "Hash chain intact" : result.reason);
        }}
      >
        Verify chain
      </button>
      {chain && <p>{chain}</p>}
    </main>
  );
}
