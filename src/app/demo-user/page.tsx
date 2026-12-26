"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

const STEPS = [
  "Open Overview and note the Portfolio Risk Index.",
  "Go to Vendors, filter Critical, and open Nimbus Cloud BD.",
  "Evaluate the TPRM questionnaire for one vendor.",
  "Run the Copilot Vendor Intake agent.",
  "Export the Executive Vendor Risk Pack.",
];

export default function DemoUserPage() {
  const { setRole, state, dismissTour } = useStore();
  useEffect(() => {
    setRole("Vendor Manager", "Nadia Rahman", "user");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-8">
      <h1 className="text-3xl font-semibold">Nadia Rahman · Procurement & Vendor Ops Lead</h1>
      <p className="text-slate-300">Sample Apex FinServe data is loaded. You can review vendors, questionnaires, and renewals. Critical/High approval stays with the vCISO.</p>
      {!state.tourDismissed && (
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">3-minute guided tour</h2>
            <button className="btn btn-ghost" type="button" onClick={dismissTour}>
              Dismiss
            </button>
          </div>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-300">
            {STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      )}
      <Link className="btn btn-primary" href="/app?tab=overview">
        Enter Control Tower
      </Link>
    </main>
  );
}
