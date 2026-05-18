'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, CheckCircle2, AlertCircle, Download, Brain, Search, Sparkles } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  company_name: z.string().min(2, 'Company name is required'),
  company_website: z.string().url('Invalid website URL'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

// Helper for case-insensitive and spacing-insensitive key lookup in report_json
const getReportField = (reportJson: any, ...keys: string[]) => {
  if (!reportJson) return null;
  // 1. Try exact matches first
  for (const k of keys) {
    if (reportJson[k]) return reportJson[k];
  }
  // 2. Try case-insensitive and spacing-insensitive matches
  const objKeys = Object.keys(reportJson);
  for (const targetKey of keys) {
    const targetNormalized = targetKey.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const objK of objKeys) {
      const objNormalized = objK.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (objNormalized === targetNormalized) {
        return reportJson[objK];
      }
    }
  }
  return null;
};

export default function LeadForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'polling' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [leadId, setLeadId] = useState<string | null>(null);
  const [leadStatus, setLeadStatus] = useState<string>('pending');
  const [leadData, setLeadData] = useState<any>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const pollStatus = (id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/leads?id=${id}`);
        if (!res.ok) return;
        const data = await res.json();
        
        setLeadStatus(data.status);
        setLeadData(data);
        
        if (data.status === 'completed' || data.status === 'email_failed') {
          clearInterval(interval);
          setStatus('success');
        } else if (data.status === 'failed') {
          clearInterval(interval);
          setStatus('error');
          setErrorMessage(data.error_message || 'The AI report generation failed. Please try again.');
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 2000);
  };

  const onSubmit = async (data: FormData) => {
    setStatus('submitting');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit form');
      }

      const resData = await res.json();
      setLeadId(resData.leadId);
      setLeadStatus('pending');
      setStatus('polling');
      
      // Start polling status
      pollStatus(resData.leadId);
      reset();
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  };

  const getStepState = (currentStatus: string, step: number) => {
    if (currentStatus === 'failed') return 'failed';
    
    switch (step) {
      case 1: // Researching
        if (['pending', 'enriching'].includes(currentStatus)) return 'active';
        return 'completed';
      case 2: // Reasoning
        if (['pending', 'enriching'].includes(currentStatus)) return 'waiting';
        if (['enriched', 'generating_report'].includes(currentStatus)) return 'active';
        return 'completed';
      case 3: // Rendering PDF
        if (['pending', 'enriching', 'enriched', 'generating_report'].includes(currentStatus)) return 'waiting';
        if (['report_generated', 'generating_pdf', 'sending_email'].includes(currentStatus)) return 'active';
        return 'completed';
      default:
        return 'waiting';
    }
  };

  if (status === 'polling') {
    const step1 = getStepState(leadStatus, 1);
    const step2 = getStepState(leadStatus, 2);
    const step3 = getStepState(leadStatus, 3);

    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-indigo-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center mb-6">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Analyzing Digital Footprint</h2>
        <p className="text-gray-500 mb-8 text-sm">
          Our AI agents are researching your company and generating your personalized audit in real-time.
        </p>
        
        <div className="space-y-6 text-left max-w-md mx-auto">
          {/* Step 1 */}
          <div className="flex items-start gap-4">
            <div className="mt-1 flex-shrink-0">
              {step1 === 'completed' && <CheckCircle2 className="w-6 h-6 text-green-500" />}
              {step1 === 'active' && <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />}
              {step1 === 'waiting' && <div className="w-6 h-6 rounded-full border-2 border-gray-200 bg-gray-50" />}
            </div>
            <div>
              <p className={`font-bold text-sm ${step1 === 'active' ? 'text-indigo-900' : step1 === 'completed' ? 'text-gray-700' : 'text-gray-400'}`}>
                1. Web Scraping & Domain Research
              </p>
              <p className="text-xs text-gray-500">Scanning domain structure and cataloging services.</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-4">
            <div className="mt-1 flex-shrink-0">
              {step2 === 'completed' && <CheckCircle2 className="w-6 h-6 text-green-500" />}
              {step2 === 'active' && <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />}
              {step2 === 'waiting' && <div className="w-6 h-6 rounded-full border-2 border-gray-200 bg-gray-50" />}
            </div>
            <div>
              <p className={`font-bold text-sm ${step2 === 'active' ? 'text-indigo-900' : step2 === 'completed' ? 'text-gray-700' : 'text-gray-400'}`}>
                2. AI Growth Strategy Formulating
              </p>
              <p className="text-xs text-gray-500">DeepSeek-R1 reasoning about custom automation opportunities.</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-4">
            <div className="mt-1 flex-shrink-0">
              {step3 === 'completed' && <CheckCircle2 className="w-6 h-6 text-green-500" />}
              {step3 === 'active' && <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />}
              {step3 === 'waiting' && <div className="w-6 h-6 rounded-full border-2 border-gray-200 bg-gray-50" />}
            </div>
            <div>
              <p className={`font-bold text-sm ${step3 === 'active' ? 'text-indigo-900' : step3 === 'completed' ? 'text-gray-700' : 'text-gray-400'}`}>
                3. Premium PDF Formatting & Generation
              </p>
              <p className="text-xs text-gray-500">Compiling professional consulting report PDF.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-indigo-100 max-w-3xl mx-auto animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-green-50 rounded-full border border-green-200">
              <CheckCircle2 className="w-16 h-16 text-green-500 animate-bounce" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">AI Audit Blueprint Complete!</h2>
          <p className="text-gray-600 max-w-lg mx-auto text-sm">
            We've completed the research report. Your personalized PDF is generated and ready for direct download.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
            <a
              href={`/reports/${leadId}.pdf`}
              download={`${leadData?.company_name || 'Company'}_AI_Audit.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-8 py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-violet-700 shadow-lg shadow-indigo-100 hover:shadow-xl transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Download className="w-5 h-5" />
              Download PDF Report
            </a>
            
            <button
              onClick={() => setStatus('idle')}
              className="w-full sm:w-auto bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-bold hover:bg-gray-200 transition-all flex justify-center items-center"
            >
              Submit Another
            </button>
          </div>
        </div>

        {/* Dashboard Preview */}
        {leadData && (
          <div className="mt-8 border-t border-gray-100 pt-8 text-left">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-600 animate-pulse" />
              Real-Time Report Insights
            </h3>
            
            <div className="grid grid-cols-1 gap-4">
              {/* Company Description */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">Company Overview</p>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {getReportField(leadData.report_json, 'company_overview', 'Company Overview') || leadData.company_description || 'A growing business looking to leverage AI capabilities for process scaling and efficiency.'}
                </p>
              </div>

              {/* Strategic Outlook */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">Strategic Executive Summary</p>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {getReportField(leadData.report_json, 'executive_summary', 'Executive Summary') || leadData.industry || 'Technology / Service Industry'}
                </p>
              </div>

              {/* Top AI Opportunities */}
              <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  Custom AI Opportunities
                </p>
                <ul className="text-xs text-gray-700 space-y-3 list-none pl-0 font-medium">
                  {(() => {
                    const aiOpps = getReportField(leadData.report_json, 'ai_automation_opportunities', 'AI Automation Opportunities');
                    if (aiOpps && Array.isArray(aiOpps) && aiOpps.length > 0) {
                      return aiOpps.map((opp: any, idx: number) => {
                        if (typeof opp === 'string') {
                          return (
                            <li key={idx} className="leading-relaxed border-b border-indigo-100/50 pb-2 last:border-0 last:pb-0 flex items-start gap-1.5 text-gray-700">
                              <span className="text-indigo-500">🤖</span>
                              <span>{opp}</span>
                            </li>
                          );
                        }
                        return (
                          <li key={idx} className="leading-relaxed border-b border-indigo-100/50 pb-2 last:border-0 last:pb-0">
                            <strong className="text-indigo-900 block text-xs mb-0.5">🤖 {opp.use_case || opp.opportunity_name || 'AI Use Case'}</strong>
                            <span className="text-gray-600 block text-[11px] mb-0.5"><strong>Impact:</strong> {opp.impact}</span>
                            {opp.implementation && <span className="text-gray-500 block text-[10px]"><strong>Strategy:</strong> {opp.implementation}</span>}
                          </li>
                        );
                      });
                    } else if (aiOpps && typeof aiOpps === 'string') {
                      return (
                        <li className="leading-relaxed flex items-start gap-1.5 text-gray-700">
                          <span className="text-indigo-500">🤖</span>
                          <span>{aiOpps}</span>
                        </li>
                      );
                    } else if (leadData.ai_opportunities && leadData.ai_opportunities.length > 0) {
                      return leadData.ai_opportunities.slice(0, 3).map((opp: string, idx: number) => (
                        <li key={idx} className="leading-relaxed flex items-start gap-1.5 text-gray-700">
                          <span className="text-indigo-500">🤖</span>
                          <span>{opp}</span>
                        </li>
                      ));
                    }
                    return (
                      <>
                        <li className="flex items-start gap-1.5 text-gray-700">
                          <span className="text-indigo-500">🤖</span>
                          <span>Automated lead enrichment pipelines using modern reasoning LLMs.</span>
                        </li>
                        <li className="flex items-start gap-1.5 text-gray-700">
                          <span className="text-indigo-500">🤖</span>
                          <span>Dynamic outreach personalization based on domain data scraping.</span>
                        </li>
                        <li className="flex items-start gap-1.5 text-gray-700">
                          <span className="text-indigo-500">🤖</span>
                          <span>Automated customer support chatbot integration using corporate knowledgebases.</span>
                        </li>
                      </>
                    );
                  })()}
                </ul>
              </div>
              
              {/* Digital Presence Observations */}
              <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-100">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">Digital Presence & UX Audit</p>
                <p className="text-xs text-gray-700 leading-relaxed font-medium">
                  {getReportField(leadData.report_json, 'website_analysis', 'Website Analysis', 'Digital Presence & UX Audit') || leadData.seo_observations || 'The website has a clean visual footprint but could optimize load speed, semantic structure, and add high-intent conversion forms for better customer acquisition.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-indigo-100">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Get Your Free AI Audit</h2>
        <p className="text-gray-600">Enter your details and our AI will generate a comprehensive growth report for your business.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              {...register('name')}
              className={`w-full p-3 rounded-lg border text-gray-900 ${errors.name ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
              placeholder="John Doe"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              {...register('email')}
              className={`w-full p-3 rounded-lg border text-gray-900 ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
              placeholder="john@company.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              {...register('company_name')}
              className={`w-full p-3 rounded-lg border text-gray-900 ${errors.company_name ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
              placeholder="Acme Corp"
            />
            {errors.company_name && <p className="text-red-500 text-xs mt-1">{errors.company_name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Website</label>
            <input
              {...register('company_website')}
              className={`w-full p-3 rounded-lg border text-gray-900 ${errors.company_website ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
              placeholder="https://acme.com"
            />
            {errors.company_website && <p className="text-red-500 text-xs mt-1">{errors.company_website.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
          <textarea
            {...register('notes')}
            rows={3}
            className="w-full p-3 rounded-lg border border-gray-300 text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            placeholder="Tell us about your current challenges..."
          />
        </div>

        {status === 'error' && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg border border-red-100">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm">{errorMessage}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full bg-indigo-600 text-white p-4 rounded-lg font-bold text-lg hover:bg-indigo-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Initializing Audit Agent...
            </>
          ) : (
            'Get My AI Audit'
          )}
        </button>
      </form>
    </div>
  );
}
