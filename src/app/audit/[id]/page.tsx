"use client";

import { use } from "react";
import { useAuditPipeline } from "@/hooks/useAuditPipeline";
import { Header } from "@/components/layout/Header";
import { AuditProgress } from "@/components/audit/AuditProgress";
import { AuditDashboard } from "@/components/audit/AuditDashboard";

export default function AuditPage({ params }: { params: Promise<{ id: string }> }) {
  // Extract id from async params in Next.js 15+ App router correctly
  const { id } = use(params);
  
  const { data, error } = useAuditPipeline(id);

  const isCompleted = data?.status === "completed";

  return (
    <>
      <Header />
      
      <main className="flex flex-col items-center justify-center min-h-[90vh] px-4 w-full relative pt-24 pb-12 bg-background">
        
        {/* Soft background glow accents */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10" />
        
        {!data && !error && (
          <div className="text-muted-foreground animate-pulse text-lg">Connecting to audit engine...</div>
        )}

        {error && (
            <div className="p-4 bg-error/10 text-error rounded-xl max-w-lg border border-error/20">
            {error}
            </div>
        )}

        {data && !isCompleted && <AuditProgress status={data.status} />}
        
        {data && isCompleted && (
          <AuditDashboard data={data} />
        )}

      </main>
    </>
  );
}
