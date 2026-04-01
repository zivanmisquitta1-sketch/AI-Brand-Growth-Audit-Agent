export type AuditStatus = "idle" | "crawling" | "searching" | "analyzing" | "scoring" | "completed" | "failed";

export interface SystemMetrics {
  stage: AuditStatus;
  progress: number;
  message: string;
}

export interface CrawlData {
  brandName: string;
  baseUrl: string;
  metadata: Record<string, any>;
  pages: { url: string; content: string; title?: string }[];
}

export interface SearchResultItem {
  url: string;
  title: string;
  content: string;
}

export interface SearchData {
  social: SearchResultItem[];
  ads: SearchResultItem[];
  reviews: SearchResultItem[];
  competitors: SearchResultItem[];
}

export interface FrameworkElement {
  title: string;
  description: string;
  status: "strength" | "weakness" | "opportunity" | "critical";
  impact: "high" | "medium" | "low";
}

export interface AnalysisStageResult {
  score: number; // 0-100
  reasoning: string;
  findings: FrameworkElement[];
}

export interface DeepAnalysis {
  foundation: AnalysisStageResult;
  paidMarketing: AnalysisStageResult;
  contentEngine: AnalysisStageResult;
  cro: AnalysisStageResult;
  retention: AnalysisStageResult;
  socialTrust: AnalysisStageResult;
}

export interface EngagementPhase {
  phase: string;
  timeframe: string;
  focus: string;
  actionItems: string[];
}

export interface EngagementPlan {
  summary: string;
  phases: EngagementPhase[];
}

export interface AuditResult {
  id: string;
  url: string;
  niche: string;
  status: AuditStatus;
  overallScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  crawl?: CrawlData;
  search?: SearchData;
  analysis?: DeepAnalysis;
  plan?: EngagementPlan;
  createdAt: string;
  completedAt?: string;
  error?: string;
}

export interface AuditStore {
  getAudit: (id: string) => AuditResult | undefined;
  createAudit: (url: string, niche: string) => string;
  updateAudit: (id: string, updates: Partial<AuditResult>) => void;
  subscribe: (id: string, callback: (audit: AuditResult) => void) => () => void;
}
