"use client";

import { useState } from "react";
import { SAMPLE_INJECTION, SAMPLE_PII } from "@/lib/guardrails";
import { useStore } from "@/lib/store";
import type { AgentResult } from "@/lib/types";

export default function SecurityPage() {
  const { logAgent } = useStore();
  const [prompt, setPrompt] = useState(SAMPLE_PII);
  const [result, setResult] = useState<(AgentResult & { redactedPrompt?: string }) | null>(null);

  const run = async (text: string) => {
    setPrompt(text);
    const res = await fetch("/api/ai/copilot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: text, agent: "intake" }),
    });
    const data = await res.json();
    setResult(data);
    logAgent(data, "security-sandbox");
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-semibold">Security, zero-trust & Responsible AI</h1>
      <div className="card p-4 text-sm text-slate-300">
        <p>Zero-trust posture: public demo, no login wall, no client-side secrets. OPENAI_API_KEY stays in server env only.</p>
        <p className="mt-2">OWASP Top 10: input validation, injection shielding, least privilege RBAC, audit logging, security headers via platform defaults.</p>
        <p className="mt-2">LLM Top 10: prompt-injection halt, PII/secret redaction, tool limits (agents cannot self-approve), deterministic fallback, citation requirements.</p>
      </div>
      <div className="card space-y-3 p-4">
        <h2 className="font-semibold">PII / Prompt-Injection sandbox</h2>
        <textarea className="textarea min-h-28" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" type="button" onClick={() => run(SAMPLE_PII)}>
            PII / Secret Sample
          </button>
          <button className="btn btn-danger" type="button" onClick={() => run(SAMPLE_INJECTION)}>
            Prompt Injection Attack
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => run(prompt)}>
            Run current prompt
          </button>
        </div>
        {result && (
          <div className="rounded-xl bg-[#081524] p-3 text-sm">
            <p>Redacted: {result.redactedPrompt}</p>
            <p className="mt-2">{result.content}</p>
            {result.blocked && <p className="mt-2 font-semibold text-rose-300">Critical Risk — injection payload blocked.</p>}
          </div>
        )}
      </div>
      <div className="card p-4 text-sm text-slate-300">
        <h2 className="font-semibold text-white">Responsible AI</h2>
        <p className="mt-2">Bias: the same weighted formula is applied to every vendor; no origin or demographic scoring.</p>
        <p>Explanations: reasoning steps, § citations, engine mode, and confidence 0–1 on every AI output.</p>
        <p>Human oversight: Critical/High approvals, contract redlines, and TPRM sign-off require a person.</p>
        <p>Limits: deterministic fallback uses curated TPRM/contract rules, not live credit or breach feeds. The injection shield is defense-in-depth. Contract flags assist review and are not formal legal advice.</p>
      </div>
    </main>
  );
}
