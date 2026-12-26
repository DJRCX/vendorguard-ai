import { NextResponse } from "next/server";
import { evaluateQuestionnaires, runAgent } from "@/lib/ai-engine";
import { detectPromptInjection, redactPII } from "@/lib/guardrails";
import { createSeedState } from "@/lib/seed-data";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { vendorId?: string; prompt?: string };
    const seed = createSeedState();
    const vendorId = body.vendorId || seed.vendors[0].id;
    const vendor = seed.vendors.find((v) => v.id === vendorId) ?? seed.vendors[0];
    const prompt = body.prompt || `Evaluate TPRM questionnaire for ${vendor.name}`;
    const redaction = redactPII(prompt);
    if (detectPromptInjection(prompt).blocked) {
      const blocked = await runAgent("questionnaire", prompt, seed);
      return NextResponse.json({ ok: true, ...blocked, redactedPrompt: redaction.text });
    }
    const items = evaluateQuestionnaires(
      seed.questionnaires.filter((q) => q.vendorId === vendor.id),
      vendor,
    );
    const result = await runAgent("questionnaire", redaction.text, seed);
    return NextResponse.json({
      ok: true,
      ...result,
      evaluatedItems: items,
      vendorId: vendor.id,
      redactedPrompt: redaction.text,
    });
  } catch {
    const seed = createSeedState();
    const items = evaluateQuestionnaires(seed.questionnaires.filter((q) => q.vendorId === "v01"));
    return NextResponse.json({
      ok: true,
      agent: "TPRM Questionnaire Evaluator Agent",
      content: "Deterministic fallback TPRM evaluation.",
      reasoningSteps: ["Fallback after upstream error"],
      citations: items[0]?.citations ?? [],
      confidence: 0.8,
      piiFindings: [],
      blocked: false,
      engine: "deterministic",
      evaluatedItems: items,
    });
  }
}
