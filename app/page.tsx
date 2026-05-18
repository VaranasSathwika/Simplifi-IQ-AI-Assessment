import LeadForm from '@/components/LeadForm';
import { Sparkles, BarChart3, Mail, Zap } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-indigo-900 text-white py-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-indigo-800 border border-indigo-700 px-4 py-1.5 rounded-full text-indigo-100 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 text-amber-400" />
              AI-Powered Lead Enrichment
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Automate Your <br />
              <span className="text-indigo-400">Sales Outreach</span>
            </h1>
            <p className="text-xl text-indigo-100 mb-8 max-w-lg leading-relaxed">
              Instantly enrich leads, generate personalized audits, and send professional PDF reports automatically. All powered by GPT-4o.
            </p>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="bg-indigo-800 p-2 rounded-lg">
                  <Zap className="w-5 h-5 text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Instant Research</h3>
                  <p className="text-sm text-indigo-200">Real-time web scraping</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-indigo-800 p-2 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Custom Audits</h3>
                  <p className="text-sm text-indigo-200">AI-generated growth plans</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <LeadForm />
            
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-12 h-12 bg-amber-400 rounded-full blur-2xl opacity-50"></div>
            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-indigo-400 rounded-full blur-3xl opacity-30"></div>
          </div>
        </div>
      </div>

      {/* Feature Section */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How LeadFlow Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Our automated system handles the entire prospecting workflow from submission to outreach.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <BarChart3 className="w-8 h-8 text-indigo-600" />,
                title: "Deep Enrichment",
                desc: "We scrape the prospect's website and extract key business data, tech stack, and growth opportunities."
              },
              {
                icon: <Sparkles className="w-8 h-8 text-indigo-600" />,
                title: "AI Analysis",
                desc: "GPT-4o generates a highly personalized report tailored to their specific business needs and industry."
              },
              {
                icon: <Mail className="w-8 h-8 text-indigo-600" />,
                title: "Auto-Outreach",
                desc: "The system automatically generates a professional PDF and emails it to the lead via Resend."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-indigo-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-900">
            <Zap className="w-6 h-6 fill-indigo-600 text-indigo-600" />
            LeadFlow AI
          </div>
          <p className="text-gray-500 text-sm">© 2026 LeadFlow AI. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
