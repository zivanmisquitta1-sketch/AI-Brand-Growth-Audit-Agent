import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { AuditReportDocument } from "@/pdf/AuditReport";
import { AuditResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const audit: AuditResult = await req.json();

    if (!audit || !audit.crawl?.brandName) {
      return NextResponse.json({ error: "Invalid audit data payload" }, { status: 400 });
    }

    const stream = await renderToStream(<AuditReportDocument data={audit} />);
    
    // We cannot return the Node stream directly in App Router (it requires Web ReadableStream),
    // So we use an async iterator to drain the react-pdf renderToStream
    const readableStream = new ReadableStream({
        async start(controller) {
            for await (const chunk of stream) {
                controller.enqueue(new Uint8Array(chunk as unknown as ArrayBuffer));
            }
            controller.close();
        }
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${audit.crawl.brandName}-Audit.pdf"`,
      },
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
