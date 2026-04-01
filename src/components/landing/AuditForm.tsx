"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight } from "lucide-react";

export function AuditForm() {
  const [url, setUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const formattedUrl = url.startsWith("http") ? url : `https://${url}`;

      // Generate audit ID client-side — no server call needed.
      // The pipeline runs via stateless API calls from the audit page.
      const auditId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

      sessionStorage.setItem(`audit_req_${auditId}`, JSON.stringify({ url: formattedUrl, niche }));

      router.push(`/audit/${auditId}`);
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto flex flex-col sm:flex-row gap-4 px-4">
      <div className="flex-1 min-w-0 sm:min-w-[220px]">
        <input
          type="text"
          placeholder="Brand Website URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="w-full h-14 px-6 rounded-full border border-border bg-white text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
      </div>
      <div className="w-full sm:w-2/5">
        <input
          type="text"
          placeholder="Brand Niche"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          required
          className="w-full h-14 px-6 rounded-full border border-border bg-white text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !url || !niche}
        className="h-14 px-8 rounded-full bg-primary text-primary-foreground font-medium text-base shadow-md hover:bg-primary/90 hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
      >
        {isLoading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Initializing...
          </>
        ) : (
          <>
            Generate Brand Audit <ArrowRight size={18} />
          </> // Kept arrow right close to context matching style
        )}
      </button>
      {error && <p className="text-error text-sm text-center w-full mt-2 absolute -bottom-8">{error}</p>}
    </form>
  );
}
