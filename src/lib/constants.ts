export const FRAMEWORK_WEIGHTS = {
  foundation: 0.20,
  paidMarketing: 0.18,
  contentEngine: 0.15,
  cro: 0.18,
  retention: 0.14,
  socialTrust: 0.15
};

export function getGrade(score: number): "A" | "B" | "C" | "D" | "F" {
  if (score >= 80) return "A";
  if (score >= 60) return "B";
  if (score >= 40) return "C";
  if (score >= 20) return "D";
  return "F";
}

export const API_TIMEOUTS = {
  crawl: 30000,
  search: 20000,
  groq: 30000,
};
