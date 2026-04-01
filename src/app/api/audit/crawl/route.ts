import { NextRequest, NextResponse } from "next/server";
import { crawlBrandSite } from "@/services/crawl.service";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const crawlData = await crawlBrandSite(url);
    return NextResponse.json({ crawlData });
  } catch (err: any) {
    console.error("Crawl route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to crawl website" },
      { status: 500 }
    );
  }
}
