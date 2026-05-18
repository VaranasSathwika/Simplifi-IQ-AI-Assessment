import { NextRequest, NextResponse } from 'next/server';
import { DBService } from '@/services/db.service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, company_name, company_website, notes } = body;

    // 0. Check if MongoDB is configured
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({ 
        error: 'MongoDB is not configured. Please add MONGODB_URI to your .env.local file.' 
      }, { status: 500 });
    }

    // Basic validation
    if (!name || !email || !company_name || !company_website) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Log lead to DB
    const lead = await DBService.createLead({
      name,
      email,
      company_name,
      company_website,
      notes,
      status: 'pending'
    });

    // 2. Trigger the background workflow (non-blocking)
    // Triggering workflow asynchronously
    fetch(`${new URL(req.url).origin}/api/workflow`, {
      method: 'POST',
      body: JSON.stringify({ leadId: lead.id }),
      headers: { 'Content-Type': 'application/json' },
    }).catch(err => console.error('Workflow trigger error:', err));

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error: any) {
    console.error('Lead intake error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const lead = await DBService.getLeadById(id);
      if (!lead) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      }
      return NextResponse.json(lead);
    }

    const leads = await DBService.getLeads();
    return NextResponse.json(leads);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
