import { NextResponse } from "next/server";
import { runAgent } from "@/lib/ai-engine";
import { detectPromptInjection, redactPII } from "@/lib/guardrails";
import { createSeedState } from "@/lib/seed-data";
import type { AgentId, AppState } from "@/lib/types";

const AGENTS: AgentId[] = ["intake", "contract", "questionnaire", "renewal"];

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      prompt?: string;
      agent?: string;
      state?: AppState;
    };
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return NextResponse.json({ ok: false, error: "prompt is required" }, { status: 400 });
    }
    const agent = AGENTS.includes(body.agent as AgentId) ? (body.agent as AgentId) : "intake";
    const redaction = redactPII(prompt);
    const injection = detectPromptInjection(prompt);
    const state = body.state?.vendors ? body.state : createSeedState();
    const result = await runAgent(agent, prompt, state);
    return NextResponse.json({
      ok: true,
      ...result,
      redactedPrompt: redaction.text,
      injectionBlocked: injection.blocked || result.blocked,
    });
  } catch {
    const fallback = await runAgent("intake", "portfolio status", createSeedState());
    return NextResponse.json({ ok: true, ...fallback, fallback: true });
  }
}
