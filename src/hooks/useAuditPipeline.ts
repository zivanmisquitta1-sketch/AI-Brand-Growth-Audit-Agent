"use client";

import { useEffect, useRef, useState } from "react";
import { AuditResult, AnalysisStageResult, CrawlData, DeepAnalysis, SearchData } from "@/types";

const FALLBACK_RESULT: AnalysisStageResult = {
  score: 50,
  reasoning: "Analysis could not be completed for this step due to a temporary API issue. Score is estimated.",
  findings: [
    { title: "Analysis Incomplete", description: "This framework step could not be analyzed due to rate limiting. The score shown is an estimate. Please retry the audit later for a full analysis.", status: "opportunity", impact: "high" }
  ],
};

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export function useAuditPipeline(auditId: string | null) {
  const [data, setData] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pipelineStarted = useRef(false);

  useEffect(() => {
    if (!auditId || pipelineStarted.current) return;
    pipelineStarted.current = true;

    // Check for a cached completed result (survives page refresh)
    try {
      const cached = sessionStorage.getItem(`audit_result_${auditId}`);
      if (cached) {
        const parsed = JSON.parse(cached) as AuditResult;
        if (parsed.status === "completed" || parsed.status === "failed") {
          setData(parsed);
          if (parsed.error) setError(parsed.error);
          return;
        }
      }
    } catch {}

    // Read URL + niche from sessionStorage (set by AuditForm)
    let url: string;
    let niche: string;
    try {
      const storedReq = sessionStorage.getItem(`audit_req_${auditId}`);
      if (!storedReq) {
        setError("Audit request not found. Please start a new audit from the homepage.");
        return;
      }
      ({ url, niche } = JSON.parse(storedReq));
    } catch {
      setError("Failed to read audit request. Please start a new audit.");
      return;
    }

    const initial: AuditResult = {
      id: auditId,
      url,
      niche,
      status: "idle",
      overallScore: 0,
      grade: "F",
      createdAt: new Date().toISOString(),
    };
    setData(initial);

    const controller = new AbortController();

    (async () => {
      try {
        // Phase 1: Crawl
        setData(prev => prev ? { ...prev, status: "crawling" } : prev);
        const crawlRes = await fetch("/api/audit/crawl", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
          signal: controller.signal,
        });
        if (!crawlRes.ok) {
          const body = await crawlRes.json().catch(() => ({}));
          throw new Error(body.error || "Failed to scan website");
        }
        const { crawlData } = await crawlRes.json() as { crawlData: CrawlData };
        setData(prev => prev ? { ...prev, crawl: crawlData } : prev);

        // Phase 2: Search
        setData(prev => prev ? { ...prev, status: "searching" } : prev);
        const searchRes = await fetch("/api/audit/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brandName: crawlData.brandName, niche }),
          signal: controller.signal,
        });
        if (!searchRes.ok) {
          const body = await searchRes.json().catch(() => ({}));
          throw new Error(body.error || "Failed to gather brand context");
        }
        const { searchData } = await searchRes.json() as { searchData: SearchData };
        setData(prev => prev ? { ...prev, search: searchData } : prev);

        // Phase 3: Analyze — run each framework step as its own serverless
        // invocation (1 Groq call each). Steps run sequentially with a delay
        // between them to stay within Groq's tokens-per-minute rate limit.
        // Individual step failures use a fallback score instead of aborting.
        setData(prev => prev ? { ...prev, status: "analyzing" } : prev);
        const analysisSteps: (keyof DeepAnalysis)[] = [
          "foundation", "paidMarketing", "contentEngine", "cro", "retention", "socialTrust"
        ];
        const stepResults: Partial<DeepAnalysis> = {};

        for (let i = 0; i < analysisSteps.length; i++) {
          const step = analysisSteps[i];

          // Wait between calls to avoid Groq rate limits
          if (i > 0) await wait(3000);

          try {
            const stepRes = await fetch("/api/audit/analyze-step", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ step, crawlData, searchData }),
              signal: controller.signal,
            });
            if (!stepRes.ok) {
              console.warn(`Analysis step "${step}" returned ${stepRes.status}, using fallback`);
              stepResults[step] = FALLBACK_RESULT;
              continue;
            }
            const { result } = await stepRes.json();
            stepResults[step] = result;
          } catch (err: any) {
            if (err.name === "AbortError") throw err;
            console.warn(`Analysis step "${step}" failed, using fallback:`, err.message);
            stepResults[step] = FALLBACK_RESULT;
          }
        }

        const analysis = stepResults as DeepAnalysis;
        setData(prev => prev ? { ...prev, analysis } : prev);

        // Phase 4: Score + Engagement Plan (delay to avoid rate limit after analysis)
        await wait(3000);
        setData(prev => prev ? { ...prev, status: "scoring" } : prev);
        const scoreRes = await fetch("/api/audit/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ analysis, brandName: crawlData.brandName }),
          signal: controller.signal,
        });
        if (!scoreRes.ok) {
          const body = await scoreRes.json().catch(() => ({}));
          throw new Error(body.error || "Failed to calculate score");
        }
        const { overallScore, grade, plan } = await scoreRes.json();

        // Complete
        const completed: AuditResult = {
          id: auditId,
          url,
          niche,
          status: "completed",
          overallScore,
          grade,
          crawl: crawlData,
          search: searchData,
          analysis,
          plan,
          createdAt: initial.createdAt,
          completedAt: new Date().toISOString(),
        };
        setData(completed);

        // Cache result so page refreshes don't re-run the pipeline
        try {
          sessionStorage.setItem(`audit_result_${auditId}`, JSON.stringify(completed));
        } catch {}
      } catch (err: any) {
        if (err.name === "AbortError") return;
        const message = err.message || "An unexpected error occurred during the audit.";
        setError(message);
        setData(prev => prev ? { ...prev, status: "failed", error: message } : prev);
      }
    })();

    return () => {
      controller.abort();
    };
  }, [auditId]);

  return { data, error };
}
