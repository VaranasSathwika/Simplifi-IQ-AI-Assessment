import puppeteer from 'puppeteer';
import { ReportData } from './ai.service';
import fs from 'fs';
import path from 'path';

export class PDFService {
  private static getBrowserExecutablePath(): string | undefined {
    const possiblePaths = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ];

    for (const p of possiblePaths) {
      if (p && fs.existsSync(p)) {
        return p;
      }
    }
    return undefined;
  }

  static async generatePDF(companyName: string, report: ReportData): Promise<Buffer> {
    const executablePath = this.getBrowserExecutablePath();
    if (executablePath) {
      console.log(`Launching Puppeteer with local browser: ${executablePath}`);
    } else {
      console.warn('Could not locate standard Chrome or Edge. Relying on Puppeteer default.');
    }

    const browser = await puppeteer.launch({
      headless: true,
      executablePath,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();

      const getField = (snakeKey: string, camelKey: string): string => {
        const val = report[snakeKey] || report[camelKey] || report[snakeKey.replace(/_/g, '')] || '';
        const strVal = typeof val === 'string' ? val : JSON.stringify(val);
        return strVal.replace(/\n/g, '<br>');
      };

      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>AI Automation Audit - ${companyName}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            body { font-family: 'Inter', sans-serif; color: #1f2937; }
            .page-break { page-break-after: always; }
          </style>
        </head>
        <body class="bg-white p-12">
          <div class="max-w-4xl mx-auto">
            <!-- Header -->
            <div class="flex justify-between items-center border-b-2 border-indigo-600 pb-6 mb-12">
              <div>
                <h1 class="text-4xl font-bold text-indigo-900">AI Automation Audit</h1>
                <p class="text-xl text-indigo-600 mt-2">Prepared for ${companyName}</p>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-500">${new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <!-- Executive Summary -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">1. Executive Summary</h2>
              <div class="prose max-w-none text-gray-700 leading-relaxed">
                ${getField('executive_summary', 'executiveSummary')}
              </div>
            </section>

            <!-- Company Overview -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">2. Company Overview</h2>
              <div class="prose max-w-none text-gray-700 leading-relaxed">
                ${getField('company_overview', 'companyOverview')}
              </div>
            </section>

            <div class="page-break"></div>

            <!-- Website Analysis -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">3. Website & Digital Presence</h2>
              <div class="prose max-w-none text-gray-700 leading-relaxed">
                ${getField('website_analysis', 'websiteAnalysis')}
              </div>
            </section>

            <!-- AI Automation -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">4. AI Automation Opportunities</h2>
              <div class="bg-indigo-50 p-6 rounded-lg border border-indigo-100">
                <div class="prose max-w-none text-gray-700 leading-relaxed">
                  ${getField('ai_automation_opportunities', 'aiAutomationOpportunities')}
                </div>
              </div>
            </section>

            <div class="page-break"></div>

            <!-- Growth Recommendations -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">5. Strategic Growth Recommendations</h2>
              <div class="prose max-w-none text-gray-700 leading-relaxed">
                ${getField('growth_recommendations', 'growthRecommendations')}
              </div>
            </section>

            <!-- Personalized Insights -->
            <section class="mb-12">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">6. Personalized Insights</h2>
              <div class="bg-amber-50 p-6 rounded-lg border border-amber-100 italic text-amber-900">
                ${getField('personalized_insights', 'personalizedInsights')}
              </div>
            </section>

            <!-- Next Steps -->
            <section class="mt-16 pt-8 border-t border-gray-200">
              <h2 class="text-2xl font-bold text-indigo-800 mb-4">Suggested Next Steps</h2>
              <div class="prose max-w-none text-gray-700 leading-relaxed font-semibold">
                ${getField('suggested_next_steps', 'suggestedNextSteps')}
              </div>
            </section>
          </div>
        </body>
        </html>
      `;

      await page.setContent(htmlContent, { waitUntil: 'load' });
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' },
      });

      return Buffer.from(pdfBuffer);
    } catch (error) {
      console.error('PDF Generation error:', error);
      throw error;
    } finally {
      await browser.close();
    }
  }
}
