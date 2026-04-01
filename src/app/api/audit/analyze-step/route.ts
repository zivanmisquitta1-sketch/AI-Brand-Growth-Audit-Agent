import { NextRequest, NextResponse } from "next/server";
import { runSingleAnalysisStep, AnalysisStepKey } from "@/services/analysis.service";

export const maxDuration = 60;

const VALID_STEPS: AnalysisStepKey[] = [
  "foundation", "paidMarketing", "contentEngine", "cro", "retention", "socialTrust"
];

export async function POST(req: NextRequest) {
  try {
    const { step, crawlData, searchData } = await req.json();

    if (!step || !VALID_STEPS.includes(step)) {
      return NextResponse.json({ error: `Invalid step. Must be one of: ${VALID_STEPS.join(", ")}` }, { status: 400 });
    }
    if (!crawlData || !searchData) {
      return NextResponse.json({ error: "crawlData and searchData are required" }, { status: 400 });
    }

    const result = await runSingleAnalysisStep(step, crawlData, searchData);
    return NextResponse.json({ result });
  } catch (err: any) {
    console.error("Analyze-step route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to run analysis step" },
      { status: 500 }
    );
  }
}
