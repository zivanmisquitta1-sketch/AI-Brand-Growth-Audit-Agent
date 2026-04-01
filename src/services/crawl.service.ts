import FirecrawlApp from "@mendable/firecrawl-js";
import { CrawlData } from "@/types";
import { logger } from "@/lib/logger";

const app = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

export async function crawlBrandSite(url: string): Promise<CrawlData> {
  logger.info(`Starting crawl for ${url}`);

  try {
    const scrapeResponse = await app.scrape(url, {
      formats: ["markdown", "html"],
    }) as any;

    if (scrapeResponse && scrapeResponse.success === false) {
      throw new Error(`Failed to scrape homepage: ${scrapeResponse.error}`);
    }

    const metadata = scrapeResponse.metadata || {};

    // Extract brand name from page metadata first (much more accurate than URL parsing)
    const brandName = extractBrandName(url, metadata);

    let mapResponse;
    try {
      mapResponse = await app.map(url, { limit: 10 }) as any;
    } catch (mapErr) {
      logger.warn(`Map failed for ${url}, continuing with homepage only`, { error: mapErr });
    }

    const discoveredUrls = (mapResponse && mapResponse.links) ? mapResponse.links.slice(0, 10) : [url];

    const pagePromises = discoveredUrls
      .filter((link: string) => link !== url)
      .map((link: string) =>
        app.scrape(link, { formats: ["markdown"] })
          .catch((e: any) => {
            logger.warn(`Failed to scrape ${link}`, e);
            return null;
          })
      );

    const extraPagesData = await Promise.all(pagePromises) as any;

    const pages = [
      { url, content: scrapeResponse.markdown || "", title: metadata.title || "" },
      ...extraPagesData
        .filter((res: any) => res !== null && res.success !== false)
        .map((res: any) => ({
          url: res.metadata?.sourceURL || "",
          content: res.markdown || "",
          title: res.metadata?.title || "",
        }))
    ];

    logger.info(`Completed crawl for ${url}. Mapped ${pages.length} pages. Brand: ${brandName}`);

    return {
      brandName,
      baseUrl: url,
      metadata,
      pages,
    };
  } catch (error) {
    logger.error(`Crawl service error for ${url}`, error);
    throw error;
  }
}

/**
 * Extracts brand name using multiple signals:
 * 1. og:site_name meta tag (most reliable)
 * 2. Page title (before separator like | or - or :)
 * 3. URL hostname as last resort
 */
function extractBrandName(url: string, metadata: Record<string, any>): string {
  // Try og:site_name first — this is specifically the brand/site name
  if (metadata.ogSiteName) {
    return metadata.ogSiteName.trim();
  }
  if (metadata["og:site_name"]) {
    return metadata["og:site_name"].trim();
  }

  // Try the page title, taking the first segment before common separators
  const title = metadata.title || "";
  if (title) {
    // Split on common separators: | - – — :
    const segments = title.split(/\s*[|\-–—:]\s*/);
    const candidate = segments[0].trim();
    // Only use if it's a reasonable brand name (not too long, not a full sentence)
    if (candidate.length > 0 && candidate.length < 40 && !candidate.includes("  ")) {
      return candidate;
    }
  }

  // Try application-name meta
  if (metadata.applicationName || metadata["application-name"]) {
    return (metadata.applicationName || metadata["application-name"]).trim();
  }

  // Fallback: parse from URL hostname
  const parsedUrl = new URL(url);
  const hostName = parsedUrl.hostname.replace(/^www\./, '').split('.')[0];
  return hostName.charAt(0).toUpperCase() + hostName.slice(1);
}
