import { DeepAnalysis } from "@/types";
import { FRAMEWORK_WEIGHTS, getGrade } from "@/lib/constants";

export function calculateAuditScore(analysis: DeepAnalysis) {
  const foundationScore = analysis.foundation.score * FRAMEWORK_WEIGHTS.foundation;
  const paidScore = analysis.paidMarketing.score * FRAMEWORK_WEIGHTS.paidMarketing;
  const contentScore = analysis.contentEngine.score * FRAMEWORK_WEIGHTS.contentEngine;
  const croScore = analysis.cro.score * FRAMEWORK_WEIGHTS.cro;
  const retentionScore = analysis.retention.score * FRAMEWORK_WEIGHTS.retention;
  const socialScore = analysis.socialTrust.score * FRAMEWORK_WEIGHTS.socialTrust;

  const totalWeighted = (foundationScore + paidScore + contentScore + croScore + retentionScore + socialScore);
  const finalScore = Math.min(Math.max(Math.round(totalWeighted), 0), 100);

  return {
    overallScore: finalScore,
    grade: getGrade(finalScore)
  };
}
