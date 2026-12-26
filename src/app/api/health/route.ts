import { NextResponse } from "next/server";
import { SEED_DATE } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "VendorGuard AI",
    date: SEED_DATE,
    engine: process.env.OPENAI_API_KEY ? "openai-optional" : "deterministic",
    loginWall: false,
  });
}
