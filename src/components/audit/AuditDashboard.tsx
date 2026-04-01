import React, { useState } from "react";
import { AuditResult, EngagementPlan } from "@/types";
import { ScoreGauge } from "./ScoreGauge";
import { Download, ExternalLink, Activity, ArrowRight, ShieldCheck, Mail, Edit3, Target } from "lucide-react";

export function AuditDashboard({ data }: { data: AuditResult }) {
  const [activeTab, setActiveTab] = useState<keyof typeof icons>("foundation");

  const icons = {
    foundation: <ShieldCheck size={20} />,
    paidMarketing: <Target size={20} />,
    contentEngine: <Edit3 size={20} />,
    cro: <Activity size={20} />,
    retention: <Mail size={20} />,
    socialTrust: <ExternalLink size={20} />
  };

  const TAB_LABELS = {
    foundation: "Foundation",
    paidMarketing: "Paid Marketing",
    contentEngine: "Content Engine",
    cro: "Website Conversion",
    retention: "Retention & Loyalty",
    socialTrust: "Social Trust"
  };

  const currentSection = data.analysis?.[activeTab];
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const res = await fetch(`/api/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) throw new Error("PDF generation failed");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.crawl?.brandName || "Brand"}-Audit.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      console.error("Download error:", err);
      // Optional: add a toast notification layer here
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-12 animate-fade-in">
      {/* Header & Score Gauge Shell */}
      <section className="bg-white rounded-3xl p-8 border border-border shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold text-sm">
            Analysis Complete
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            {data.crawl?.brandName || "Brand"} Audit
          </h1>
          <p className="text-xl text-muted-foreground w-full max-w-lg leading-relaxed">
            Overall AI Assessment determined a grade of <strong>{data.grade}</strong> across our 6 fundamental D2C growth pillars.
          </p>
          <div className="flex items-center gap-4 mt-8 pt-4 justify-center md:justify-start">
            <button 
              onClick={handleDownloadPdf} 
              disabled={downloadingPdf}
              className="flex items-center gap-2 bg-primary text-white py-3 px-6 rounded-full font-medium hover:bg-primary/90 transition-colors shadow-md disabled:opacity-70"
            >
              <Download size={18} className={downloadingPdf ? "animate-bounce" : ""} /> 
              {downloadingPdf ? "Generating PDF..." : "Download Audit PDF"}
            </button>
          </div>
        </div>

        <div className="shrink-0 p-4 relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full blur-[80px]" />
            <ScoreGauge score={data.overallScore} />
        </div>
      </section>

      {/* 6-Step Framework Data Grid Tabs vs Output */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 flex flex-col gap-2">
            <h3 className="text-lg font-bold px-2 mb-4">Framework Evaluation</h3>
            {Object.entries(TAB_LABELS).map(([key, label]) => {
                const stepKey = key as keyof typeof icons;
                const score = data.analysis?.[stepKey]?.score || 0;
                const isSelected = activeTab === stepKey;
                
                return (
                    <button 
                       key={stepKey} 
                       onClick={() => setActiveTab(stepKey)}
                       className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${isSelected ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-border hover:bg-muted/50'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                                {icons[stepKey]}
                            </div>
                            <span className={`font-medium ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
                        </div>
                        <span className="font-bold">{score}</span>
                    </button>
                )
            })}
        </div>
        
        {/* Dynamic Display of Active Framework Category */}
        <div className="lg:col-span-8 bg-white border border-border/60 shadow-sm rounded-3xl p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-border pb-6 mb-8">
             <h2 className="text-3xl font-bold">{TAB_LABELS[activeTab]}</h2>
             <span className="text-2xl font-black text-primary px-4 py-1 rounded-full bg-primary/10">
                 {currentSection?.score}/100
             </span>
          </div>
          
          <p className="text-lg text-foreground/80 mb-8 leading-relaxed font-medium">
             {currentSection?.reasoning}
          </p>

          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Key Findings</h4>
            {currentSection?.findings.map((f, i) => (
                <div key={i} className={`p-5 rounded-2xl flex gap-4 ${
                    f.status === 'strength' ? 'bg-green-50/50 border border-green-100' :
                    f.status === 'critical' ? 'bg-red-50/50 border border-red-100' :
                    f.status === 'weakness' ? 'bg-amber-50/50 border border-amber-100' :
                    'bg-blue-50/50 border border-blue-100'
                }`}>
                    <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="font-bold text-foreground">{f.title}</h5>
                          <span className={`text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            f.impact === 'high' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
                          }`}>
                            {f.impact} Impact
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
                    </div>
                </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Real Plan Overview */}
      {data.plan && (
        <section className="bg-foreground text-background rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary rounded-full blur-[140px] opacity-30 pointer-events-none" />
          
          <div className="max-w-3xl relative z-10 mb-12 border-b border-border/20 pb-8">
             <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Growth Execution Plan</h2>
             <p className="text-xl text-border/80">{data.plan.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
             {data.plan.phases.map((phase, i) => (
                 <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                     <span className="text-primary font-bold tracking-wider text-sm uppercase mb-2 block">{phase.timeframe}</span>
                     <h3 className="text-xl font-bold mb-4">{phase.phase}</h3>
                     <p className="text-sm text-border/70 mb-6 min-h-[40px]">{phase.focus}</p>
                     
                     <ul className="space-y-3">
                         {phase.actionItems.map((item, j) => (
                             <li key={j} className="flex items-start text-sm">
                                 <ArrowRight size={16} className="shrink-0 text-primary mr-2 mt-0.5" />
                                 <span className="text-white/90">{item}</span>
                             </li>
                         ))}
                     </ul>
                 </div>
             ))}
          </div>
        </section>
      )}
    </div>
  );
}
