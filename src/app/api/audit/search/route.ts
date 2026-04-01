import { NextRequest, NextResponse } from "next/server";
import { searchBrandContext } from "@/services/search.service";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { brandName, niche } = await req.json();
    if (!brandName || !niche) {
      return NextResponse.json({ error: "brandName and niche are required" }, { status: 400 });
    }

    const searchData = await searchBrandContext(brandName, niche);
    return NextResponse.json({ searchData });
  } catch (err: any) {
    console.error("Search route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to search brand context" },
      { status: 500 }
    );
  }
}
