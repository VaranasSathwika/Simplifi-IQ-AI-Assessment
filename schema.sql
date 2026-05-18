-- Create Leads Table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT NOT NULL,
  company_website TEXT NOT NULL,
  notes TEXT,
  
  -- Workflow Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'enriching', 'enriched', 'generating_report', 'report_generated', 'sending_email', 'completed', 'failed')),
  
  -- Enriched Data
  company_description TEXT,
  industry TEXT,
  services TEXT[],
  icp TEXT,
  automation_opportunities TEXT[],
  website_quality TEXT,
  seo_observations TEXT,
  ai_opportunities TEXT[],
  
  -- Report Data
  report_json JSONB,
  pdf_url TEXT,
  
  -- Error Handling
  error_message TEXT,
  retry_count INTEGER DEFAULT 0
);

-- Enable RLS
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Simple policy: Allow all for now (for prototype)
CREATE POLICY "Public access" ON leads FOR ALL USING (true) WITH CHECK (true);
