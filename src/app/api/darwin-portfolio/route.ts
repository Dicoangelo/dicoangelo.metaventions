import { NextRequest, NextResponse } from "next/server";
import {
  compileGrokFleetSwarm,
  getDarwinPortfolioAudit,
} from "@/lib/darwin-harness";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const goal = String(searchParams.get("goal") || "").trim();
  if (goal) {
    const maxBots = Number(searchParams.get("maxBots") || 6);
    const corrCap = Number(searchParams.get("corrCap") || 0.34);
    const source = String(searchParams.get("source") || "all");
    return NextResponse.json(compileGrokFleetSwarm({ goal, maxBots, corrCap, source }), {
      headers: { "Cache-Control": "public, max-age=120" },
    });
  }
  const capitalUsd = Number(searchParams.get("capital") || 50000);
  return NextResponse.json(getDarwinPortfolioAudit({ capitalUsd }), {
    headers: { "Cache-Control": "public, max-age=120" },
  });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const mode = String(body.mode || "orchestrate");
  if (mode === "portfolio") {
    return NextResponse.json(
      getDarwinPortfolioAudit({ capitalUsd: Number(body.capitalUsd || 50000) })
    );
  }

  const goal = String(body.goal || "").trim();
  if (!goal) {
    return NextResponse.json({ error: "Missing goal" }, { status: 400 });
  }

  return NextResponse.json(
    compileGrokFleetSwarm({
      goal,
      maxBots: Number(body.maxBots || 6),
      corrCap: Number(body.corrCap || 0.34),
      source: String(body.source || "all"),
    })
  );
}
