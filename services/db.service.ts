import mongoose, { Schema, Document } from 'mongoose';
import connectToDatabase from '@/lib/mongodb';

export interface ILead extends Document {
  name: string;
  email: string;
  company_name: string;
  company_website: string;
  notes?: string;
  status: string;
  company_description?: string;
  industry?: string;
  services?: string[];
  icp?: string;
  automation_opportunities?: string[];
  website_quality?: string;
  seo_observations?: string;
  ai_opportunities?: string[];
  report_json?: any;
  pdf_url?: string;
  error_message?: string;
  created_at: Date;
}

const LeadSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  company_name: { type: String, required: true },
  company_website: { type: String, required: true },
  notes: { type: String },
  status: { type: String, default: 'pending' },
  company_description: { type: String },
  industry: { type: String },
  services: { type: [String] },
  icp: { type: String },
  automation_opportunities: { type: [String] },
  website_quality: { type: String },
  seo_observations: { type: String },
  ai_opportunities: { type: [String] },
  report_json: { type: Schema.Types.Mixed },
  pdf_url: { type: String },
  error_message: { type: String },
  created_at: { type: Date, default: Date.now },
});

// Use existing model if it exists, otherwise create new one
const Lead = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);

export class DBService {
  static async createLead(leadData: any) {
    await connectToDatabase();
    const lead = new Lead(leadData);
    return await lead.save();
  }

  static async updateLeadStatus(id: string, status: string, extraData: any = {}) {
    await connectToDatabase();
    return await Lead.findByIdAndUpdate(id, { status, ...extraData }, { new: true });
  }

  static async getLeads() {
    await connectToDatabase();
    return await Lead.find().sort({ created_at: -1 });
  }

  static async getLeadById(id: string) {
    await connectToDatabase();
    return await Lead.findById(id);
  }
}
