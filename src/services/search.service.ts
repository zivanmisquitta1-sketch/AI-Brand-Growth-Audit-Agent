import FirecrawlApp from "@mendable/firecrawl-js";
import { SearchData, SearchResultItem } from "@/types";
import { logger } from "@/lib/logger";

const app = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

async function runSearch(query: string, limit = 5): Promise<SearchResultItem[]> {
  try {
    const result = await app.search(query, {
      limit,
      scrapeOptions: { formats: ["markdown"] as any },
    }) as any;

    if (result && result.success !== false && Array.isArray(result.data)) {
      return result.data
        .filter((r: any) => r.markdown || r.title)
        .map((r: any) => ({
          url: r.url || r.metadata?.sourceURL || "",
          title: r.title || r.metadata?.title || "",
          content: (r.markdown || "").substring(0, 3000), // cap per-result to avoid bloated context
        }));
    }

    return [];
  } catch (err: any) {
    logger.warn(`Search query failed: "${query}"`, err);
    return [];
  }
}

export async function searchBrandContext(brandName: string, niche: string): Promise<SearchData> {
  logger.info(`Starting brand search for "${brandName}" within "${niche}"`);

  try {
    // Use targeted, specific queries that Firecrawl search can actually resolve
    const [social, ads, reviews, competitors] = await Promise.allSettled([
      // Social presence — search for the brand's actual social profiles and coverage
      runSearch(`"${brandName}" Instagram followers engagement ${niche}`, 5),
      // Ads / paid marketing — look for ad library presence and marketing coverage
      runSearch(`"${brandName}" advertising campaigns marketing strategy ${niche}`, 5),
      // Reviews — search for actual customer reviews and sentiment
      runSearch(`"${brandName}" customer reviews ratings ${niche}`, 5),
      // Competitors — market positioning and alternatives
      runSearch(`${brandName} vs competitors alternatives ${niche} brand comparison`, 5),
    ]);

    const result: SearchData = {
      social: extractResults(social),
      ads: extractResults(ads),
      reviews: extractResults(reviews),
      competitors: extractResults(competitors),
    };

    logger.info(`Search complete for "${brandName}": social=${result.social.length}, ads=${result.ads.length}, reviews=${result.reviews.length}, competitors=${result.competitors.length}`);

    return result;
  } catch (error) {
    logger.error(`Search service error for ${brandName}`, error);
    return { social: [], ads: [], reviews: [], competitors: [] };
  }
}

function extractResults(settled: PromiseSettledResult<SearchResultItem[]>): SearchResultItem[] {
  if (settled.status === "fulfilled") return settled.value;
  return [];
}
