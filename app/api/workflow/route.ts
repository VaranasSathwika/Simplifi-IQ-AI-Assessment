import { NextResponse } from 'next/server';
import { DBService } from '@/services/db.service';
import { EnrichmentService } from '@/services/enrichment.service';
import { AIService } from '@/services/ai.service';
import { PDFService } from '@/services/pdf.service';
import { EmailService } from '@/services/email.service';
import { GoogleService } from '@/services/google.service';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  const { leadId } = await req.json();

  if (!leadId) {
    return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 });
  }

  try {
    // 1. Fetch lead details
    const lead = await DBService.getLeadById(leadId);

    if (!lead) throw new Error('Lead not found');

    // 2. Enrichment
    await DBService.updateLeadStatus(leadId, 'enriching');
    const enrichedData = await EnrichmentService.enrichCompany(lead.company_website);
    await DBService.updateLeadStatus(leadId, 'enriched', enrichedData);

    // 3. AI Report Generation
    await DBService.updateLeadStatus(leadId, 'generating_report');
    const reportData = await AIService.generateReport(lead.company_name, enrichedData);
    await DBService.updateLeadStatus(leadId, 'report_generated', { report_json: reportData });

    // 4. PDF Generation
    const pdfBuffer = await PDFService.generatePDF(lead.company_name, reportData);
    
    // Save PDF locally for instant download
    try {
      const reportsDir = path.join(process.cwd(), 'public', 'reports');
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }
      fs.writeFileSync(path.join(reportsDir, `${leadId}.pdf`), pdfBuffer);
      console.log(`Saved PDF report locally for lead ${leadId}`);
    } catch (saveError) {
      console.error('Failed to save PDF locally:', saveError);
    }
    
    // 5. Google Drive Upload (Bonus)
    const driveFile = await GoogleService.uploadToDrive(`${lead.company_name}_AI_Audit.pdf`, pdfBuffer);
    const pdfUrl = driveFile?.webViewLink || '';

    // 6. Email Outreach
    let emailStatus = 'sent';
    try {
      await DBService.updateLeadStatus(leadId, 'sending_email');
      const emailResult = await EmailService.sendReportEmail(lead.email, lead.name, lead.company_name, pdfBuffer);
      if (emailResult && (emailResult as any).mocked) {
        emailStatus = 'mocked';
      }
    } catch (emailError: any) {
      console.error('Email outreach failed:', emailError);
      emailStatus = 'failed';
      // Record the email error in the DB but let the rest of the workflow proceed
      await DBService.updateLeadStatus(leadId, 'email_failed', { 
        error_message: `Email sending failed: ${emailError.message}` 
      });
    }

    // 7. Google Sheets Logging (Bonus)
    try {
      await GoogleService.appendToSheet({ 
        ...lead, 
        status: emailStatus === 'failed' ? 'completed_with_email_error' : 'completed' 
      });
    } catch (sheetsError: any) {
      console.error('Google Sheets logging failed:', sheetsError);
    }

    // 8. Complete
    await DBService.updateLeadStatus(leadId, 'completed', { 
      pdf_url: pdfUrl,
      ...(emailStatus === 'failed' ? { error_message: 'Email failed to send, but report was successfully generated.' } : {})
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Workflow error:', error);
    await DBService.updateLeadStatus(leadId, 'failed', { error_message: error.message });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
