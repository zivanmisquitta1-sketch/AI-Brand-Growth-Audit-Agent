"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function ScoreGauge({ score, size = 200, strokeWidth = 16 }: { score: number, size?: number, strokeWidth?: number }) {
  const [currentScore, setCurrentScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  // Make it a generic 3/4 circle dial to look impressive
  const strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (currentScore / 100) * circumference;

  useEffect(() => {
    // Animate score from 0 to actual score over 1.5 seconds smoothly
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // easeOutQuart
      const ease = 1 - Math.pow(1 - progress, 4);
      setCurrentScore(Math.round(score * ease));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);

  const getColor = (s: number) => {
    if (s >= 80) return "stroke-success"; // Green
    if (s >= 60) return "stroke-primary"; // Brand Purple
    if (s >= 40) return "stroke-warning"; // Amber
    return "stroke-error"; // Red
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        style={{ filter: "drop-shadow(0px 4px 12px rgba(139, 92, 246, 0.2))" }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-border"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className={getColor(currentScore)}
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-5xl font-black text-foreground drop-shadow-sm">{currentScore}</span>
        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mt-1">/ 100</span>
      </div>
    </div>
  );
}
