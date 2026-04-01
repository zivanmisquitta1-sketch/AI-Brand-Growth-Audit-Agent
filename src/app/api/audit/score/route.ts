import { NextRequest, NextResponse } from "next/server";
import { calculateAuditScore } from "@/services/scoring.service";
import { generateEngagementPlan } from "@/services/analysis.service";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { analysis, brandName } = await req.json();
    if (!analysis || !brandName) {
      return NextResponse.json({ error: "analysis and brandName are required" }, { status: 400 });
    }

    const { overallScore, grade } = calculateAuditScore(analysis);
    const plan = await generateEngagementPlan(analysis, brandName);

    return NextResponse.json({ overallScore, grade, plan });
  } catch (err: any) {
    console.error("Score route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to calculate score" },
      { status: 500 }
    );
  }
}
