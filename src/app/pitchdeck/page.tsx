"use client";

import { SlideDeck } from "@/components/SlideDeck";

const SLIDES = [
  { title: "VendorGuard AI — Projection deck", bullets: ["Who pays: Procurement, Legal Ops, IT/Security, MSPs and vCISOs.", "Every financial figure on this deck is a Projection."], notes: "No actual revenue or real customers are claimed." },
  { title: "Pricing (Projection)", bullets: ["Starter US$2,400/yr — up to 30 vendors (Projection)", "Growth US$6,000/yr — up to 150 vendors + Contract & TPRM AI (Projection)", "Enterprise/MSP US$20,000/yr — unlimited, residency, multi-tenant (Projection)"], notes: "Projection only." },
  { title: "Cost to serve (Projection)", bullets: ["~US$384/customer/yr (~US$32/mo infra/LLM/support) (Projection)", "Year 5 blended ACV US$5,556/yr (Projection)", "82–86% target fully loaded gross margin (Projection)"], notes: "Projection only." },
  { title: "Y1–Y2 revenue (Projection)", bullets: ["Y1: 165 customers · US$0.628M (Projection)", "Y2: 1,095 customers · US$4.50M (Projection)", "Mix: Starter / Growth / Ent. as modeled"], notes: "Projection only." },
  { title: "Y3–Y4 revenue (Projection)", bullets: ["Y3: 3,550 customers · US$16.88M (Projection)", "Y4: 9,400 customers · US$49.20M (Projection)"], notes: "Projection only." },
  { title: "Y5 US$100M arithmetic (Projection)", bullets: ["Starter 10,000 × US$2,400 = US$24.00M (Projection)", "Growth 6,000 × US$6,000 = US$36.00M (Projection)", "Ent./MSP 2,000 × US$20,000 = US$40.00M (Projection)", "Y5 total US$100.00M (Projection)"], notes: "24+36+40=100. Projection only." },
  { title: "Local — Dhaka (Projection)", bullets: ["50 fintech, export SaaS, and RMG/enterprise procurement teams (Projection)", "Bangla + English UI readiness", "BDT billing via bKash/SSLCommerz", "Bangladesh Bank ICT outsourcing alignment"], notes: "Projection of launch beachhead." },
  { title: "National — 8 divisions (Projection)", bullets: ["Chattogram port/logistics suppliers", "Sylhet, Rajshahi, Khulna, Barishal, Rangpur, Mymensingh", "Banking and enterprise supply chains"], notes: "Projection of national expansion." },
  { title: "Global — first 3 countries (Projection)", bullets: ["United States — SOC 2 / HIPAA BAA / NIST SP 800-161, AWS us-east-1", "Germany — GDPR Art. 28 / DORA, AWS eu-central-1", "United Kingdom — UK GDPR / FCA, AWS eu-west-2"], notes: "Projection of first international markets." },
  { title: "Ask", bullets: ["Design-partner pilots in Dhaka (Projection)", "Public demo with zero login wall", "All figures remain Projections"], notes: "Close on the live URL." },
];

export default function PitchdeckPage() {
  return <SlideDeck title="Business & expansion · every figure is a Projection" slides={SLIDES} />;
}
