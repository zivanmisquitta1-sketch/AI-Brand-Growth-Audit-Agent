"use client";

import React from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, CircleDashed } from "lucide-react";
import { AuditStatus } from "@/types";

const STAGES: { id: AuditStatus; label: string; desc: string }[] = [
  { id: "idle", label: "Initializing", desc: "Setting up secure connection" },
  { id: "crawling", label: "Scanning Assets", desc: "Discovering funnels & pages" },
  { id: "searching", label: "Gathering Context", desc: "Analyzing socials and ads" },
  { id: "analyzing", label: "Deep AI Analysis", desc: "Applying 6-step framework" },
  { id: "scoring", label: "Calculating Score", desc: "Generating engagement plan" },
  { id: "completed", label: "Complete", desc: "Visualizing results" }
];

export function AuditProgress({ status }: { status: string }) {
  const currentIndex = STAGES.findIndex(s => s.id === status);
  // Default to first index if unknown mapping, though should be 0-5
  const normalizedIndex = currentIndex >= 0 ? currentIndex : 0;
  // If failed
  const isFailed = status === "failed";

  return (
    <div className="w-full max-w-lg mx-auto bg-white border border-border rounded-2xl shadow-sm p-8 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Analyzing Brand Setup</h2>
        <p className="text-muted-foreground text-sm">
          Please wait while our AI agents simulate a 3-day manual audit.
        </p>
      </div>

      <div className="space-y-6 relative">
        {/* Verification Line styling (absolute background line connecting dots) */}
        <div className="absolute left-4 top-2 bottom-6 w-0.5 bg-border -z-10" />
        
        {STAGES.map((stage, i) => {
          const isPast = i < normalizedIndex && !isFailed;
          const isCurrent = i === normalizedIndex && !isFailed;
          const isFuture = i > normalizedIndex || isFailed;
          
          return (
             <div key={stage.id} className="flex gap-4 relative">
                <div className="mt-0.5 shrink-0 z-10 bg-white">
                  {isPast ? (
                    <CheckCircle2 className="text-primary w-8 h-8 drop-shadow-sm" fill="#f3e8ff" />
                  ) : isCurrent ? (
                    <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary">
                      <Loader2 className="animate-spin w-5 h-5 absolute" />
                    </div>
                  ) : (
                    <CircleDashed className="text-muted w-8 h-8" />
                  )}
                </div>
                <div className={isFuture ? "opacity-40" : "opacity-100"}>
                  <p className={`font-semibold ${isCurrent ? 'text-primary' : 'text-foreground'}`}>
                    {stage.label}
                  </p>
                  <p className="text-sm text-muted-foreground">{stage.desc}</p>
                </div>
             </div>
          );
        })}
      </div>
      
      {isFailed && (
        <div className="p-4 bg-error/10 text-error rounded-xl text-center border border-error/20">
          The audit process encountered an error and was aborted.
        </div>
      )}
    </div>
  );
}
