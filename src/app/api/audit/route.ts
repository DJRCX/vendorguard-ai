import { NextResponse } from "next/server";
import { verifyChain } from "@/lib/hash";
import { createSeedState } from "@/lib/seed-data";
import type { AuditEntry } from "@/lib/types";

export async function GET() {
  const seed = createSeedState();
  const integrity = verifyChain(seed.audit);
  return NextResponse.json({
    ok: integrity.valid,
    count: seed.audit.length,
    latestHash: seed.audit.at(-1)?.entryHash ?? null,
    integrity,
    entries: seed.audit,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { entries?: AuditEntry[]; action?: string };
    const entries = Array.isArray(body.entries) ? body.entries : createSeedState().audit;
    const integrity = verifyChain(entries);
    if (body.action === "tamper" && entries.length) {
      const tampered = entries.map((e, i) => (i === 0 ? { ...e, summary: `${e.summary} [TAMPERED]` } : e));
      return NextResponse.json({
        ok: true,
        simulated: true,
        integrity: verifyChain(tampered),
      });
    }
    return NextResponse.json({ ok: integrity.valid, integrity, count: entries.length });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid audit payload" }, { status: 400 });
  }
}
