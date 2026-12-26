import Link from "next/link";
import { ALL_ROUTES } from "@/lib/routes";
import { createSeedState } from "@/lib/seed-data";
import { portfolioMetrics } from "@/lib/risk";

export default function HomePage() {
  const seed = createSeedState();
  const metrics = portfolioMetrics(seed.vendors);
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10">
      <section className="card p-8">
        <p className="text-sm text-teal-300">Apex FinServe Ltd. · Dhaka / Global B2B FinTech · synthetic tenant</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold">
          Onboard vendors 10× faster, catch auto-renewal and contract traps before signing, and keep third-party risk audit-ready in one AI workspace.
        </h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          VendorGuard AI is the procurement control tower for mid-market teams managing SaaS, cloud, and AI vendors. Zero login wall. Synthetic data pre-loaded.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="btn btn-primary" href="/app?tab=overview">
            Launch Control Tower
          </Link>
          <Link className="btn btn-ghost" href="/demo-user">
            Demo as Nadia Rahman
          </Link>
          <Link className="btn btn-ghost" href="/demo-admin">
            Demo as Tariq Hasan
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <Stat label="Portfolio Risk Index" value={String(metrics.portfolioRiskIndex)} />
        <Stat label="Active vendors" value={String(metrics.vendorCount)} />
        <Stat label="Spend at risk" value={`US$${metrics.spendAtRiskUSD.toLocaleString()}`} />
        <Stat label="Urgent renewals" value={String(metrics.urgentRenewals)} />
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-semibold">30-second interactive walkthrough</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-300">
          <li>Open Overview and click Simulate Mitigate Critical Vendors.</li>
          <li>Onboard a vendor and inspect the live risk score.</li>
          <li>Auto-evaluate the TPRM questionnaire and export CSV.</li>
          <li>Analyze an MSA/DPA, then visit /security and /audit.</li>
        </ol>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Launch & Marketing Kit</h2>
        <p>
          <strong>One-line message:</strong> Onboard vendors 10× faster, catch auto-renewal and contract traps before signing, and keep third-party risk audit-ready in one AI workspace.
        </p>
        <div>
          <h3 className="font-semibold">Launch post</h3>
          <p className="mt-2 text-sm text-slate-300">
            VendorGuard AI is live as a zero-login demo for procurement, IT/security, and fractional vCISOs. It scores third-party risk, evaluates a 10-question TPRM questionnaire, flags MSA/DPA auto-renewal, breach-SLA, and AI-training gaps, redacts PII before any model call, and exports an executive vendor risk pack. Try the Apex FinServe Ltd. synthetic tenant — no account required.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Channel plan</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-300">
            <li>Free interactive MSA/DPA Clause & Renewal Risk Checker.</li>
            <li>Co-sell partnerships with fractional vCISOs, MSPs, and procurement advisory firms.</li>
            <li>Dhaka fintech / BASIS / supply-chain communities plus global LinkedIn and GitHub B2B SaaS channels.</li>
          </ol>
        </div>
        <div>
          <h3 className="font-semibold">First-100-customers plan</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
            <li>Customers 1–25: founder-led design-partner pilots with Dhaka fintech and export SaaS teams.</li>
            <li>Customers 26–60: 5 MSP/vCISO partner bundles managing 7 mid-market clients each.</li>
            <li>Customers 61–100: inbound conversions from the free contract/renewal risk checker.</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Full 12-route directory</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {ALL_ROUTES.map((r) => (
            <Link key={r.href} href={r.href} className="card p-4 hover:border-teal-500">
              <p className="font-semibold">{r.label}</p>
              <p className="text-sm text-slate-400">{r.href}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
