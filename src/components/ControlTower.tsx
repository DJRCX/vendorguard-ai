"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { APP_TABS, type AppTab } from "@/lib/routes";
import { downloadCSV, downloadJSON, downloadMarkdown, printMarkdown } from "@/lib/download";
import { evaluateQuestionnaires } from "@/lib/ai-engine";
import { CATEGORY_BENCHMARK, renewalAlert } from "@/lib/risk";
import { useStore } from "@/lib/store";
import type { AgentId, AgentResult, DataAccess, Vendor, VendorCategory } from "@/lib/types";

function tierClass(tier: string) {
  if (tier === "Critical") return "bg-rose-900 text-rose-100";
  if (tier === "High") return "bg-amber-900 text-amber-100";
  if (tier === "Medium") return "bg-sky-900 text-sky-100";
  return "bg-emerald-900 text-emerald-100";
}

export function ControlTower() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = (APP_TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview") as AppTab;
  const store = useStore();
  const { state, metrics } = store;

  const setTab = (id: AppTab) => router.replace(`/app?tab=${id}`);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 lg:flex-row">
      <aside className="card h-fit w-full p-3 lg:w-56">
        <p className="px-2 pb-2 text-xs uppercase tracking-wide text-slate-400">Control Tower</p>
        {APP_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm ${tab === t.id ? "bg-teal-500/20 text-teal-200" : "hover:bg-[#13243d]"}`}
          >
            {t.label}
          </button>
        ))}
      </aside>
      <section className="min-w-0 flex-1">
        {tab === "overview" && <Overview />}
        {tab === "vendors" && <Vendors />}
        {tab === "questionnaires" && <Questionnaires />}
        {tab === "contracts" && <Contracts />}
        {tab === "copilot" && <Copilot />}
        {tab === "renewals" && <Renewals />}
        {tab === "workflows" && <Workflows />}
        {tab === "export" && <ExportPack />}
        <p className="mt-4 text-xs text-slate-500">
          {state.org.name} · {metrics.vendorCount} vendors · residency {state.settings.residency}
        </p>
      </section>
    </div>
  );
}

function Overview() {
  const { state, metrics, mitigateCritical } = useStore();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Portfolio Control Tower</h1>
          <p className="text-sm text-slate-400">Live risk, spend, and renewal posture for Apex FinServe Ltd.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={mitigateCritical}>
          Simulate Mitigate Critical Vendors (Demo)
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Metric label="Portfolio Risk Index" value={String(metrics.portfolioRiskIndex)} />
        <Metric label="Spend at Risk" value={`US$${metrics.spendAtRiskUSD.toLocaleString()}`} />
        <Metric label="Annual Vendor Spend" value={`US$${metrics.annualSpendUSD.toLocaleString()}`} />
        <Metric label="Urgent Renewals" value={String(metrics.urgentRenewals)} />
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        {(["Critical", "High", "Medium", "Low"] as const).map((tier) => (
          <div key={tier} className="card p-4">
            <p className="text-sm text-slate-400">{tier}</p>
            <p className="text-2xl font-semibold">{metrics.tierCounts[tier]}</p>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h2 className="font-semibold">Organization Procurement Memory</h2>
        <p className="mt-2 text-sm text-slate-300">{state.memory.riskAppetite}</p>
        <p className="mt-2 text-sm text-slate-400">Spend threshold US${state.memory.spendThresholdUSD.toLocaleString()}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
          {state.memory.fallbackClauses.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-400">Accepted exceptions: {state.memory.acceptedExceptions.join(" · ")}</p>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Vendors() {
  const store = useStore();
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Vendor | null>(null);
  const [ai, setAi] = useState<AgentResult | null>(null);
  const [form, setForm] = useState({
    name: "DhakaPay Rails",
    category: "Payments" as VendorCategory,
    annualSpendUSD: 15000,
    dataAccess: "Confidential" as DataAccess,
    owner: "Nadia Rahman",
  });
  const rows = store.state.vendors.filter((v) => filter === "All" || v.tier === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Vendor Directory</h1>
        <div className="flex gap-2">
          <select className="select w-40" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {["All", "Critical", "High", "Medium", "Low"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
            Onboard Vendor
          </button>
        </div>
      </div>
      {open && (
        <form
          className="card grid gap-3 p-4 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            store.onboardVendor({
              ...form,
              soc2Status: "Missing",
              dpaSigned: false,
              renewalDate: "2027-06-26",
              noticeDeadlineDays: 90,
              remediationNote: "New intake — artifacts pending.",
            });
            setOpen(false);
          }}
        >
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as VendorCategory })}>
            {["Cloud", "AI/LLM", "Payments", "HR/Payroll", "CRM", "Logistics", "Security"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <input
            className="input"
            type="number"
            value={form.annualSpendUSD}
            onChange={(e) => setForm({ ...form, annualSpendUSD: Number(e.target.value) })}
          />
          <select className="select" value={form.dataAccess} onChange={(e) => setForm({ ...form, dataAccess: e.target.value as DataAccess })}>
            {["Public", "Internal", "Confidential", "Restricted PII/Financial"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <input className="input" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
          <button className="btn btn-primary" type="submit">
            Submit intake
          </button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr>
              {["Vendor", "Category", "Tier", "Score", "Spend", "Status", "Renewal"].map((h) => (
                <th key={h} className="px-3 py-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id} className="cursor-pointer border-t border-[#1e3350] hover:bg-[#13243d]" onClick={() => setSelected(v)}>
                <td className="px-3 py-2">{v.name}</td>
                <td className="px-3 py-2">{v.category}</td>
                <td className="px-3 py-2">
                  <span className={`badge ${tierClass(v.tier)}`}>{v.tier}</span>
                </td>
                <td className="px-3 py-2">{v.riskScore}</td>
                <td className="px-3 py-2">US${v.annualSpendUSD.toLocaleString()}</td>
                <td className="px-3 py-2">{v.status}</td>
                <td className="px-3 py-2">{v.noticeDeadlineDays}d</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="card space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{selected.name}</h2>
              <p className="text-sm text-slate-400">
                {selected.dataAccess} · SOC 2 {selected.soc2Status} · DPA {selected.dpaSigned ? "signed" : "missing"}
              </p>
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <p className="text-sm">{selected.remediationNote || "No open remediation note."}</p>
          <div className="grid gap-2 md:grid-cols-3">
            <select
              className="select"
              defaultValue={selected.status}
              onChange={(e) => {
                const err = store.updateVendor(
                  selected.id,
                  {
                    status: e.target.value as Vendor["status"],
                    compensatingControls: selected.compensatingControls || "MFA + DPA exception logged",
                    approvedBy: store.state.actor,
                  },
                  `Status set to ${e.target.value}`,
                );
                if (err) alert(err);
              }}
            >
              {["Approved", "In Review", "At Risk", "Blocked"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              className="input"
              defaultValue={selected.owner}
              onBlur={(e) => store.updateVendor(selected.id, { owner: e.target.value }, "Owner updated")}
            />
            <button
              className="btn btn-primary"
              type="button"
              onClick={async () => {
                const res = await fetch("/api/ai/copilot", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ prompt: `Score ${selected.name}`, agent: "intake", state: store.state }),
                });
                const data = (await res.json()) as AgentResult;
                setAi(data);
                store.logAgent(data, selected.id);
              }}
            >
              Run AI Risk Analyst
            </button>
          </div>
          {ai && <AgentPanel result={ai} />}
        </div>
      )}
    </div>
  );
}

function Questionnaires() {
  const store = useStore();
  const [vendorId, setVendorId] = useState(store.state.vendors[0]?.id ?? "v01");
  const items = store.state.questionnaires.filter((q) => q.vendorId === vendorId);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">TPRM Questionnaire Evaluator</h1>
      <div className="flex flex-wrap gap-2">
        <select className="select w-64" value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
          {store.state.vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <button
          className="btn btn-primary"
          type="button"
          onClick={async () => {
            const res = await fetch("/api/ai/questionnaire", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ vendorId }),
            });
            const data = await res.json();
            const evaluated = data.evaluatedItems ?? evaluateQuestionnaires(items, store.state.vendors.find((v) => v.id === vendorId));
            store.evaluateVendorQuestions(vendorId, evaluated);
            store.logAgent(data, vendorId);
          }}
        >
          Auto-Evaluate with AI + Policy KB
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => downloadCSV("tprm-questionnaire.csv", items as unknown as Record<string, unknown>[])}
        >
          Export CSV
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => downloadJSON("tprm-questionnaire.json", items)}>
          Export JSON
        </button>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">{item.question}</p>
              <span className="badge bg-[#13243d]">{item.riskFlag} · {item.status}</span>
            </div>
            <p className="mt-2 text-sm text-slate-300">{item.vendorResponse}</p>
            {item.aiAssessment && <p className="mt-2 text-sm text-teal-200">{item.aiAssessment}</p>}
            <p className="mt-1 text-xs text-slate-400">
              {item.citations.join(" · ") || "Citations appear after evaluation"} · confidence {(item.confidence * 100).toFixed(0)}%
            </p>
            <button
              className="btn btn-ghost mt-2"
              type="button"
              onClick={() => {
                const err = store.approveQuestion(item.id);
                if (err) alert(err);
              }}
            >
              Approve response
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Contracts() {
  const store = useStore();
  const [id, setId] = useState(store.state.contracts[0]?.id ?? "c01");
  const contract = store.state.contracts.find((c) => c.id === id) ?? store.state.contracts[0];
  if (!contract) return null;
  const md = `# ${contract.title}\n\nStatus: ${contract.status}\n\n${contract.flaggedClauses
    .map((f) => `- **${f.severity}** ${f.clause}: ${f.recommendation}`)
    .join("\n")}\n\n${contract.suggestedRedline ?? ""}\n\n${contract.content}`;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Contract & Clause Intelligence Studio</h1>
      <select className="select max-w-xl" value={id} onChange={(e) => setId(e.target.value)}>
        {store.state.contracts.map((c) => (
          <option key={c.id} value={c.id}>
            {c.vendorName} · {c.type} · {c.title}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2">
        <button
          className="btn btn-primary"
          type="button"
          onClick={async () => {
            await fetch("/api/ai/contract", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contractId: contract.id, content: contract.content }),
            });
            store.analyzeContract(contract.id);
          }}
        >
          Analyze Clauses with AI
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => {
            const err = store.approveRedline(contract.id);
            if (err) alert(err);
          }}
        >
          Approve Redline
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => downloadMarkdown(`${contract.id}.md`, md)}>
          Export Markdown
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => printMarkdown(contract.title, md)}>
          Print / PDF
        </button>
      </div>
      <div className="card p-4">
        <p className="text-sm text-slate-400">
          Notice {contract.autoRenewDays}d · Breach {contract.breachNoticeHours}h · AI opt-out {contract.aiTrainingOptOut ? "yes" : "no"} · {contract.status}
        </p>
        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{contract.content}</p>
      </div>
      <div className="space-y-2">
        {contract.flaggedClauses.map((f) => (
          <div key={f.clause} className="card p-3 text-sm">
            <span className="badge bg-amber-900">{f.severity}</span> {f.clause}
            <p className="mt-1 text-slate-300">{f.recommendation}</p>
          </div>
        ))}
      </div>
      {contract.suggestedRedline && <pre className="card overflow-x-auto p-4 text-sm">{contract.suggestedRedline}</pre>}
    </div>
  );
}

function Copilot() {
  const store = useStore();
  const [agent, setAgent] = useState<AgentId>("intake");
  const [prompt, setPrompt] = useState("Prioritize critical vendor blockers for Apex FinServe");
  const [result, setResult] = useState<AgentResult | null>(null);
  const agents: { id: AgentId; label: string }[] = [
    { id: "intake", label: "Vendor Intake" },
    { id: "contract", label: "Contract Analyst" },
    { id: "questionnaire", label: "TPRM Evaluator" },
    { id: "renewal", label: "Renewal & Spend" },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Multi-Agent Procurement Copilot</h1>
      <div className="flex flex-wrap gap-2">
        {agents.map((a) => (
          <button key={a.id} type="button" className={`btn ${agent === a.id ? "btn-primary" : "btn-ghost"}`} onClick={() => setAgent(a.id)}>
            {a.label}
          </button>
        ))}
      </div>
      <textarea className="textarea min-h-28" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
      <button
        className="btn btn-primary"
        type="button"
        onClick={async () => {
          const res = await fetch("/api/ai/copilot", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt, agent, state: store.state }),
          });
          const data = (await res.json()) as AgentResult;
          setResult(data);
          store.logAgent(data, agent);
        }}
      >
        Run quick prompt
      </button>
      {result && <AgentPanel result={result} />}
    </div>
  );
}

function AgentPanel({ result }: { result: AgentResult }) {
  return (
    <div className="card space-y-2 p-4">
      <div className="flex flex-wrap gap-2">
        <span className="badge bg-teal-900">{result.agent}</span>
        <span className="badge bg-[#13243d]">engine: {result.engine}</span>
        <span className="badge bg-[#13243d]">confidence {result.confidence}</span>
        {result.blocked && <span className="badge bg-rose-900">Critical Risk · blocked</span>}
      </div>
      <p>{result.content}</p>
      <ol className="list-decimal pl-5 text-sm text-slate-300">
        {result.reasoningSteps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="text-xs text-slate-400">{result.citations.join(" · ")}</p>
    </div>
  );
}

function Renewals() {
  const store = useStore();
  const savings = store.state.vendors
    .filter((v) => v.renegotiation)
    .reduce((s, v) => s + Math.round(v.annualSpendUSD * 0.12), 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Renewal Calendar & Spend Analytics</h1>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() =>
            downloadCSV(
              "renewal-register.csv",
              store.state.vendors.map((v) => ({
                name: v.name,
                renewalDate: v.renewalDate,
                noticeDeadlineDays: v.noticeDeadlineDays,
                alert: renewalAlert(v.noticeDeadlineDays),
                spend: v.annualSpendUSD,
                renegotiation: Boolean(v.renegotiation),
              })),
            )
          }
        >
          Export renewal register
        </button>
      </div>
      <Metric label="Projected savings from flagged renegotiations" value={`US$${savings.toLocaleString()}`} />
      <div className="space-y-2">
        {store.state.vendors
          .slice()
          .sort((a, b) => a.noticeDeadlineDays - b.noticeDeadlineDays)
          .map((v) => {
            const alert = renewalAlert(v.noticeDeadlineDays);
            const bench = CATEGORY_BENCHMARK[v.category] ?? 30000;
            return (
              <div key={v.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">
                    {v.name} · {alert}
                    {alert === "Urgent" && v.noticeDeadlineDays <= 30 ? " · Urgent renewal escalation playbook" : ""}
                  </p>
                  <p className="text-sm text-slate-400">
                    {v.renewalDate} · notice {v.noticeDeadlineDays}d · spend US${v.annualSpendUSD.toLocaleString()} vs benchmark US$
                    {bench.toLocaleString()}
                    {v.renegotiation ? " · flagged" : ""}
                  </p>
                </div>
                {alert === "Urgent" && (
                  <button className="btn btn-primary" type="button" onClick={() => store.flagRenegotiation(v.id)}>
                    Flag for Renegotiation
                  </button>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

function Workflows() {
  const store = useStore();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Automated Procurement Playbooks</h1>
      {store.state.playbooks.map((p) => (
        <div key={p.id} className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-slate-400">{p.description}</p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={p.enabled} onChange={() => store.togglePlaybook(p.id)} />
              Enabled
            </label>
          </div>
          <p className="mt-2 text-sm">
            Runs: {p.runCount} · Last: {p.lastRun || "never"} · {p.lastLog}
          </p>
          <button className="btn btn-primary mt-3" type="button" onClick={() => store.runPlaybook(p.id)} disabled={!p.enabled}>
            Run Playbook Now
          </button>
          <ul className="mt-2 text-xs text-slate-400">
            {p.logs.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ExportPack() {
  const { state, metrics } = useStore();
  const pack = useMemo(
    () => ({
      org: state.org,
      metrics,
      vendors: state.vendors,
      contracts: state.contracts.map((c) => ({ id: c.id, vendorName: c.vendorName, flags: c.flaggedClauses, status: c.status })),
      latestAuditHash: state.audit.at(-1)?.entryHash,
      generatedOn: "2026-12-26",
    }),
    [metrics, state],
  );
  const md = `# Executive Vendor Risk Pack\n\nOrg: ${state.org.name}\nPortfolio Risk Index: ${metrics.portfolioRiskIndex}\nSpend at risk: ${metrics.spendAtRiskUSD}\nLatest audit hash: ${pack.latestAuditHash}\n\n## Vendors\n${state.vendors
    .map((v) => `- ${v.name}: ${v.tier} ${v.riskScore} / US$${v.annualSpendUSD}`)
    .join("\n")}`;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Executive Vendor Risk Pack</h1>
      <pre className="card overflow-x-auto p-4 text-xs">{JSON.stringify(pack, null, 2)}</pre>
      <div className="flex gap-2">
        <button className="btn btn-primary" type="button" onClick={() => downloadJSON("vendorguard-risk-pack.json", pack)}>
          Download JSON Pack
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => downloadMarkdown("vendorguard-risk-pack.md", md)}>
          Download Markdown Report
        </button>
      </div>
    </div>
  );
}
