import React from "react";
import { Sparkles } from "lucide-react";

export function Hero() {
  return (
    <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto pt-20 pb-12 mt-10">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-secondary shadow-sm text-sm text-primary font-medium tracking-wide">
        <Sparkles size={16} className="text-primary" />
        $100M generated for brands
      </div>
      
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground lead-tight">
        Scaling brands across
        <br />
        <span className="text-primary bg-clip-text">
          borders & platforms
        </span>
      </h1>
      
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mt-6 leading-relaxed">
        From building performance systems for brands to enabling cross-border growth across different continents. We help drive market entry, platform strategy and long-term scale.
      </p>
    </div>
  );
}
