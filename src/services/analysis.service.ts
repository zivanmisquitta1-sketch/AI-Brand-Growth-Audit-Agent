import Groq from "groq-sdk";
import { CrawlData, SearchData, DeepAnalysis, AnalysisStageResult, SearchResultItem } from "@/types";
import { logger } from "@/lib/logger";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = "llama-3.1-8b-instant";

const systemPrompt = `You are a Senior D2C Brand Growth Strategist at Kreative & Co., a leading D2C marketing agency.
You analyze brand data honestly and produce structured JSON assessments.

IMPORTANT RULES:
- If the provided data is sparse, use your knowledge of the brand (if it's a well-known brand) to supplement your analysis. State when you're relying on general knowledge.
- Be specific — reference actual data points, URLs, or content from the context when available.
- Score fairly: a large established brand with strong presence should score high even if the crawled data is limited.
- Do NOT default to negative assessments just because the crawl data is incomplete.

Output ONLY valid JSON (no markdown, no backticks, no explanation outside JSON):
{
  "score": <number 0-100>,
  "reasoning": "<2-3 sentence compelling summary>",
  "findings": [
    {
      "title": "<Concise finding title>",
      "description": "<Actionable insight with evidence>",
      "status": "<strength|weakness|opportunity|critical>",
      "impact": "<high|medium|low>"
    }
  ]
}`;

/** Delay helper for retry backoff */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Summarize search results into a compact string the LLM can digest */
function summarizeSearchResults(items: SearchResultItem[]): string {
  if (!items || items.length === 0) return "No search data available for this category.";
  return items.map((item, i) =>
    `[Result ${i + 1}] URL: ${item.url}\nTitle: ${item.title}\n${item.content.substring(0, 1500)}`
  ).join("\n\n---\n\n");
}

async function runAnalysisStep(
  brandName: string,
  stepName: string,
  prompt: string,
  contextData: any,
  retries = 2
): Promise<AnalysisStageResult> {
  const context = JSON.stringify(contextData).substring(0, 60000);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await groq.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Brand: ${brandName}\nFramework Step: ${stepName}\n\n--- DATA CONTEXT ---\n${context}\n--- END CONTEXT ---\n\nAnalysis Request:\n${prompt}\n\nIMPORTANT: If the provided data seems sparse for a brand you know to be large/established, supplement with your knowledge and note it. Score the brand fairly based on reality, not just the data provided.`
          },
        ],
        model: MODEL,
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const body = response.choices[0]?.message?.content || "";

      if (!body.trim()) {
        throw new Error("Empty response from Groq");
      }

      try {
        return JSON.parse(body) as AnalysisStageResult;
      } catch {
        const jsonMatch = body.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]) as AnalysisStageResult;
        }
        throw new Error(`Invalid JSON in response: ${body.substring(0, 200)}`);
      }
    } catch (error: any) {
      const isRateLimit = error?.status === 429 || error?.message?.includes("429");
      const isLastAttempt = attempt === retries;

      logger.warn(`Groq analysis attempt ${attempt + 1}/${retries + 1} failed for "${stepName}": ${error.message}`);

      if (isLastAttempt) {
        logger.error(`Groq analysis FINAL failure for "${stepName}"`, error);
        return {
          score: 50,
          reasoning: `Analysis could not be completed for ${stepName} after ${retries + 1} attempts. This score is a placeholder.`,
          findings: [
            { title: "Analysis Incomplete", description: `The ${stepName} analysis could not be completed due to: ${error.message}. Please retry the audit.`, status: "opportunity", impact: "high" }
          ]
        };
      }

      const backoff = isRateLimit ? (attempt + 1) * 5000 : (attempt + 1) * 3000;
      logger.info(`Retrying "${stepName}" in ${backoff}ms...`);
      await delay(backoff);
    }
  }

  return { score: 50, reasoning: "Analysis unavailable.", findings: [] };
}

// ── Per-step configuration ──────────────────────────────────────────────

export type AnalysisStepKey = keyof DeepAnalysis;

const STEP_PROMPTS: Record<AnalysisStepKey, { name: string; prompt: string }> = {
  foundation: {
    name: "Fix the Foundation",
    prompt: `Analyze this D2C brand's digital foundation. Look for:
- Analytics/tracking presence (Google Analytics, Meta Pixel, GTM script references)
- Proper meta tags, Open Graph tags, structured data
- Site speed signals, mobile optimization hints
- Cookie consent / privacy compliance
- UTM parameter usage on links
- Clean URL structure and navigation
- Any broken links or redirect issues visible in the crawled data`,
  },
  paidMarketing: {
    name: "Make Paid Marketing Predictable",
    prompt: `Analyze this brand's paid marketing readiness and presence. Look for:
- Evidence of running paid ads (Meta/Facebook ads, Google ads) from the search results
- Quality and clarity of landing pages for ad traffic
- Value proposition strength — is it clear within 5 seconds?
- Offer structure and pricing clarity on product pages
- Dedicated landing pages vs generic homepage for campaigns
- Retargeting/pixel setup signals from the website code`,
  },
  contentEngine: {
    name: "Build a Content Engine",
    prompt: `Analyze this brand's content ecosystem. Look for:
- Blog/content section — frequency, quality, variety of topics
- Social media presence and activity from the search data
- Content diversity: educational, lifestyle, product, user-generated content (UGC)
- Video content presence (YouTube, Reels, TikTok mentions)
- Brand storytelling vs purely transactional content
- Email/newsletter content capture mechanisms
- SEO content strategy signals`,
  },
  cro: {
    name: "Strengthen Website to Convert Traffic",
    prompt: `Analyze this website's conversion optimization. Look for:
- Clear above-the-fold value proposition
- Trust signals: reviews on site, certifications, press mentions, security badges
- CTA (Call-to-Action) clarity, prominence, and frequency
- Product page quality: descriptions, imagery mentions, pricing, variants
- Mobile-first design signals
- Navigation simplicity and user journey clarity
- FAQ section, shipping/returns policy visibility
- Cart/checkout flow accessibility`,
  },
  retention: {
    name: "Retain Customers to Improve Profitability",
    prompt: `Analyze this brand's customer retention infrastructure. Look for:
- Email/SMS capture forms (popups, footer signups, exit intent)
- Loyalty or rewards program presence
- Referral/refer-a-friend program
- Subscription or auto-replenishment options
- Customer review sentiment and patterns from search data
- Post-purchase engagement signals
- Community building efforts
- Repeat purchase incentives or bundling`,
  },
  socialTrust: {
    name: "Build Brand Demand & Trust through Social Media",
    prompt: `Analyze this brand's social media presence and trust signals. Look for:
- Presence across platforms (Instagram, Facebook, YouTube, Twitter/X, LinkedIn)
- Follower counts, engagement quality, posting frequency from search data
- User-generated content and community engagement
- Influencer/creator collaborations
- Customer review volume and sentiment from review search data
- Brand reputation signals and media coverage
- Social proof integration on the website
- Competitive positioning vs alternatives found in search data`,
  },
};

function buildStepContext(
  step: AnalysisStepKey,
  crawl: CrawlData,
  search: SearchData
): any {
  const brand = crawl.brandName;
  const homepage = crawl.pages.find(p => p.url === crawl.baseUrl);

  switch (step) {
    case "foundation":
      return {
        brandName: brand,
        homepage: homepage ? { url: homepage.url, title: homepage.title, content: homepage.content.substring(0, 8000) } : null,
        pages: crawl.pages.map(p => ({ url: p.url, title: p.title, contentPreview: p.content.substring(0, 2000) })),
        metadata: crawl.metadata,
      };
    case "paidMarketing":
      return {
        brandName: brand,
        adsSearchResults: summarizeSearchResults(search.ads),
        homepage: homepage ? { url: homepage.url, content: homepage.content.substring(0, 5000) } : null,
        productPages: crawl.pages.filter(p =>
          /product|shop|collection|buy/i.test(p.url) || /product|shop|collection|buy/i.test(p.title || "")
        ).map(p => ({ url: p.url, title: p.title, contentPreview: p.content.substring(0, 2000) })),
      };
    case "contentEngine":
      return {
        brandName: brand,
        socialSearchResults: summarizeSearchResults(search.social),
        blogPages: crawl.pages.filter(p =>
          /blog|article|story|news|journal/i.test(p.url) || /blog|article|story|news/i.test(p.title || "")
        ).map(p => ({ url: p.url, title: p.title, contentPreview: p.content.substring(0, 2000) })),
        allPageTitles: crawl.pages.map(p => p.title),
      };
    case "cro":
      return {
        brandName: brand,
        homepage: homepage ? { url: homepage.url, content: homepage.content.substring(0, 8000) } : null,
        productPages: crawl.pages.filter(p =>
          /product|shop|collection|buy/i.test(p.url) || /product|shop|collection|buy/i.test(p.title || "")
        ).map(p => ({ url: p.url, title: p.title, contentPreview: p.content.substring(0, 3000) })),
        metadata: crawl.metadata,
      };
    case "retention":
      return {
        brandName: brand,
        reviewsSearchResults: summarizeSearchResults(search.reviews),
        allPages: crawl.pages.map(p => ({ url: p.url, title: p.title, contentPreview: p.content.substring(0, 1500) })),
      };
    case "socialTrust":
      return {
        brandName: brand,
        socialSearchResults: summarizeSearchResults(search.social),
        reviewsSearchResults: summarizeSearchResults(search.reviews),
        competitorSearchResults: summarizeSearchResults(search.competitors),
      };
  }
}

/**
 * Run a single framework analysis step. Used by the /api/audit/analyze-step
 * route so each step is its own serverless invocation (1 Groq call each).
 */
export async function runSingleAnalysisStep(
  step: AnalysisStepKey,
  crawl: CrawlData,
  search: SearchData
): Promise<AnalysisStageResult> {
  const config = STEP_PROMPTS[step];
  const context = buildStepContext(step, crawl, search);
  return runAnalysisStep(crawl.brandName, config.name, config.prompt, context);
}

export async function generateEngagementPlan(analysis: DeepAnalysis, brandName: string): Promise<any> {
  const prompt = `Based on this growth audit for "${brandName}", generate a 3-phase execution plan.
Prioritize the LOWEST scoring areas first. Be specific to this brand.

Output strict JSON:
{
  "summary": "1-2 sentence executive summary of the recommended engagement.",
  "phases": [
    {
      "phase": "Phase 1: Quick Wins",
      "timeframe": "Days 1-30",
      "focus": "Brief focus statement",
      "actionItems": ["Specific action 1", "Specific action 2", "Specific action 3"]
    },
    {
      "phase": "Phase 2: Growth Infrastructure",
      "timeframe": "Days 31-60",
      "focus": "Brief focus statement",
      "actionItems": ["Specific action 1", "Specific action 2", "Specific action 3"]
    },
    {
      "phase": "Phase 3: Scale & Optimize",
      "timeframe": "Days 61-90",
      "focus": "Brief focus statement",
      "actionItems": ["Specific action 1", "Specific action 2", "Specific action 3"]
    }
  ]
}`;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a D2C growth strategist at Kreative & Co. Output ONLY valid JSON, no markdown." },
        { role: "user", content: `Audit Data:\n${JSON.stringify(analysis).substring(0, 40000)}\n\n${prompt}` },
      ],
      model: MODEL,
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const body = response.choices[0]?.message?.content || "{}";
    try {
      return JSON.parse(body);
    } catch {
      const jsonMatch = body.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
      return { summary: "Plan generation failed", phases: [] };
    }
  } catch (error) {
    logger.error("Engagement plan generation failed", error);
    return { summary: "Plan generation failed. Please retry.", phases: [] };
  }
}
