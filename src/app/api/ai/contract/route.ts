import { NextResponse } from "next/server";
import { runAgent, scanContract } from "@/lib/ai-engine";
import { detectPromptInjection, redactPII } from "@/lib/guardrails";
import { createSeedState } from "@/lib/seed-data";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { contractId?: string; content?: string; prompt?: string };
    const seed = createSeedState();
    const contract =
      seed.contracts.find((c) => c.id === body.contractId) ??
      seed.contracts.find((c) => c.content === body.content) ??
      seed.contracts[0];
    const text = body.content || body.prompt || contract.content;
    const redaction = redactPII(text);
    if (detectPromptInjection(text).blocked) {
      const blocked = await runAgent("contract", text, seed);
      return NextResponse.json({ ok: true, ...blocked, redactedPrompt: redaction.text });
    }
    const working = { ...contract, content: redaction.text };
    const scan = scanContract(working);
    const result = await runAgent("contract", `${contract.vendorName} ${redaction.text}`, {
      ...seed,
      contracts: seed.contracts.map((c) => (c.id === contract.id ? working : c)),
    });
    return NextResponse.json({
      ok: true,
      ...result,
      clauseFlags: scan.flags,
      suggestedRedline: scan.redline,
      redactedPrompt: redaction.text,
      contractId: contract.id,
    });
  } catch {
    const seed = createSeedState();
    const scan = scanContract(seed.contracts[0]);
    return NextResponse.json({
      ok: true,
      agent: "Contract & Clause Analyst Agent",
      content: "Deterministic fallback clause scan.",
      reasoningSteps: ["Fallback after upstream error"],
      citations: ["§GDPR-33"],
      confidence: 0.8,
      piiFindings: [],
      blocked: false,
      engine: "deterministic",
      clauseFlags: scan.flags,
      suggestedRedline: scan.redline,
    });
  }
}
