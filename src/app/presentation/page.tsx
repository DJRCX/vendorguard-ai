"use client";

import { SlideDeck } from "@/components/SlideDeck";

const SLIDES = [
  { title: "VendorGuard AI", bullets: ["Vendor risk and procurement intelligence for mid-market B2B teams.", "Synthetic tenant: Apex FinServe Ltd., Dhaka."], notes: "Open with the 18-day onboarding pain." },
  { title: "The operating gap", bullets: ["20–50 new vendors a year.", "SOC 2 chased over email.", "40-page MSAs hide auto-renewal traps."], notes: "Missed notice windows waste 12–18% of software spend." },
  { title: "Target user", bullets: ["Procurement managers", "IT/Security ops leads", "Fractional vCISOs"], notes: "50–500 employee firms, starting in Dhaka fintech and export SaaS." },
  { title: "Workflow", bullets: ["Intake → TPRM → Contract intelligence", "Deterministic risk score and tier", "HITL approval for Critical/High"], notes: "Walk the 7-step domain workflow." },
  { title: "Control Tower", bullets: ["Portfolio Risk Index", "Spend at risk", "18 live vendors"], notes: "Demo F1 mitigation." },
  { title: "AI with guardrails", bullets: ["Four specialist agents", "PII redaction before inference", "Prompt injection halted pre-LLM"], notes: "Show engine badge and citations." },
  { title: "Contracts and renewals", bullets: ["72-hour breach SLA checks", "AI-training opt-out", "Urgent ≤30 day notice alerts"], notes: "Contract flags are not legal advice." },
  { title: "Trust layer", bullets: ["SHA-256 hash-chained audit", "Tamper test", "10-case AI self-eval"], notes: "Open /audit live." },
  { title: "Outcomes", bullets: ["Onboarding from 18 days to under 2", "Missed renewals to 0%", "100% live risk visibility"], notes: "These are product success targets." },
  { title: "Live demo", bullets: ["Zero login wall", "12 public routes", "Open /features and /app"], notes: "Invite judges to click F1–F10." },
];

export default function PresentationPage() {
  return <SlideDeck title="Executive briefing" slides={SLIDES} />;
}
