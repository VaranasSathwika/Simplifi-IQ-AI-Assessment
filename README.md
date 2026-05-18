# LeadFlow AI - End-to-End Lead Enrichment & Outreach

LeadFlow AI is a production-grade prototype that automates the entire prospecting workflow: from lead intake to deep company enrichment, AI-powered audit generation, PDF creation, and automated email delivery.

## 🚀 Key Features

- **Smart Lead Intake**: Professional, validated form for capturing prospect data.
- **Deep Enrichment**: Automatically scrapes company websites using Firecrawl to extract business details, tech stacks, and opportunities.
- **AI-Powered Audits**: Uses GPT-4o to generate high-quality, personalized growth reports.
- **Premium PDFs**: Generates visually appealing PDF reports using Puppeteer.
- **Automated Outreach**: Sends personalized emails with PDF attachments via Resend.
- **Workflow Logging**: Tracks every step of the process in Supabase for full visibility.
- **Bonus Integrations**: Appends leads to Google Sheets and uploads PDFs to Google Drive.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, Tailwind CSS, Lucide React
- **Backend**: Next.js API Routes (Route Handlers)
- **AI**: OpenAI GPT-4o
- **Scraping**: Firecrawl
- **Database**: Supabase (PostgreSQL)
- **PDF**: Puppeteer
- **Email**: Resend
- **Google Integration**: Google Sheets API & Google Drive API

## 📋 Prerequisites

Before running the project, you'll need the following:

- **Node.js** (v18+)
- **Supabase Account**: Create a table using the provided `schema.sql`.
- **OpenAI API Key**
- **Resend API Key**
- **Firecrawl API Key**
- **Google Service Account**: For Sheets and Drive (Optional).

## ⚙️ Setup Instructions

1. **Clone the repository** (or download the source).
2. **Install dependencies**:
   ```bash
   pnpm install
   ```
3. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local` and fill in your keys.
   ```bash
   cp .env.example .env.local
   ```
4. **Database Setup**:
   Run the SQL commands in `schema.sql` in your Supabase SQL Editor.
5. **Run the development server**:
   ```bash
   pnpm dev
   ```
6. **Access the app**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

- `/app`: Next.js pages and API routes.
- `/components`: Reusable UI components (Form, UI kit).
- `/services`: Core business logic (AI, Scraping, PDF, Email, DB).
- `/lib`: External client initializations (OpenAI, Supabase).
- `/prompts`: AI prompt engineering.
- `/templates`: HTML templates for PDF generation.
- `/utils`: Helper functions and validation.
- `/types`: TypeScript definitions.

## 🔄 Workflow Logic

1. **Intake**: User submits the form on the landing page.
2. **Logging**: Lead is saved to Supabase with status `pending`.
3. **Enrichment**: System scrapes the website and extracts business intelligence.
4. **AI Generation**: GPT-4o processes the data into a structured report.
5. **PDF Creation**: The report is rendered into a professional PDF.
6. **Delivery**: Resend sends the PDF to the lead's email.
7. **Bonus**: Data is logged to Google Sheets and PDF is saved to Google Drive.

## 🛡️ Error Handling

- **Invalid URLs**: Validated on frontend and backend.
- **Scraping Failures**: Graceful fallbacks and error logging.
- **API Timeouts**: Handled via async workflow processing.
- **Status Tracking**: Every failure is logged with an error message in the DB for manual follow-up.

---

Built with ❤️ by Antigravity.
