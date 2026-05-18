import FirecrawlApp from '@mendable/firecrawl-js';
import { openai, AI_MODEL } from '@/lib/openai';

const firecrawl = new FirecrawlApp({
  apiKey: process.env.FIRECRAWL_API_KEY || '',
});

export interface EnrichmentData {
  company_description: string;
  industry: string;
  services: string[];
  icp: string;
  automation_opportunities: string[];
  website_quality: string;
  seo_observations: string;
  ai_opportunities: string[];
}

function cleanAndRepairJSON(raw: string): any {
  let jsonText = raw.trim();

  // 1. Remove <think>...</think> block if present
  if (jsonText.includes('</think>')) {
    jsonText = jsonText.split('</think>').pop()!.trim();
  }

  // 2. Remove markdown code blocks
  if (jsonText.startsWith('```')) {
    const lines = jsonText.split('\n');
    if (lines[0].startsWith('```')) {
      lines.shift();
    }
    if (lines[lines.length - 1].startsWith('```')) {
      lines.pop();
    }
    jsonText = lines.join('\n').trim();
  }

  // 3. Remove trailing commas
  jsonText = jsonText.replace(/,\s*([\]}])/g, '$1');

  try {
    return JSON.parse(jsonText);
  } catch (initialError) {
    console.warn('Enrichment JSON.parse failed, attempting self-healing repair:', initialError);
    
    // 4. Self-Healing Truncation closer: close all open brackets/braces
    let repaired = jsonText;
    const openBraces = [];
    
    for (let i = 0; i < repaired.length; i++) {
      const char = repaired[i];
      if (char === '{') {
        openBraces.push('}');
      } else if (char === '[') {
        openBraces.push(']');
      } else if (char === '}') {
        if (openBraces[openBraces.length - 1] === '}') {
          openBraces.pop();
        }
      } else if (char === ']') {
        if (openBraces[openBraces.length - 1] === ']') {
          openBraces.pop();
        }
      }
    }
    
    repaired += openBraces.reverse().join('');
    
    try {
      return JSON.parse(repaired);
    } catch (repairError) {
      console.error('Enrichment JSON repair failed:', repairError);
      return {};
    }
  }
}

export class EnrichmentService {
  static async enrichCompany(url: string): Promise<EnrichmentData> {
    try {
      let content = '';

      // Check if API key is a placeholder or not provided
      const apiKey = process.env.FIRECRAWL_API_KEY || '';
      if (!apiKey || apiKey === 'your_firecrawl_api_key' || apiKey.startsWith('your_')) {
        console.warn('Firecrawl API key is not configured or is a placeholder. Using fallback scraper content.');
        content = `This is a fallback placeholder description for the website at ${url}. Since no Firecrawl API key was provided, we are analyzing the domain and company name directly.`;
      } else {
        try {
          // 1. Scrape the website using the correct SDK method
          const scrapeResult = await firecrawl.scrape(url, {
            formats: ['markdown'],
          });

          if (scrapeResult.success) {
            content = scrapeResult.markdown || '';
          } else {
            console.warn(`Firecrawl scrape succeeded but returned unsuccessful status: ${scrapeResult.error}`);
            content = `Failed to scrape website content from ${url}. Error: ${scrapeResult.error}`;
          }
        } catch (scrapeError: any) {
          console.warn('Firecrawl scrape error occurred, using fallback content:', scrapeError.message);
          content = `Could not load website content from ${url}. Error: ${scrapeError.message}`;
        }
      }

      // 2. Use AI to extract structured data
      const response = await openai.chat.completions.create({
        model: AI_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are a business analyst expert. Extract structured information from the following website content.',
          },
          {
            role: 'user',
            content: `Extract the following details from this website content:
            - Company Description (brief)
            - Industry
            - Services Offered (list)
            - Ideal Customer Profile (ICP)
            - Potential Automation Opportunities (list)
            - Website Quality Observations
            - SEO Observations
            - AI Opportunities (how they could use AI)

            Content:
            ${content.substring(0, 15000)}

            Return only a valid JSON object matching the requested fields.`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 2000,
      });

      const extracted = cleanAndRepairJSON(response.choices[0].message.content || '{}');

      return {
        company_description: extracted.company_description || '',
        industry: extracted.industry || '',
        services: extracted.services || [],
        icp: extracted.icp || '',
        automation_opportunities: extracted.automation_opportunities || [],
        website_quality: extracted.website_quality || '',
        seo_observations: extracted.seo_observations || '',
        ai_opportunities: extracted.ai_opportunities || [],
      };
    } catch (error) {
      console.error('Enrichment error:', error);
      throw error;
    }
  }
}
