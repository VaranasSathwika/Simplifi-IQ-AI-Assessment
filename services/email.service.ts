import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export class EmailService {
  static async sendReportEmail(
    email: string,
    name: string,
    companyName: string,
    pdfBuffer: Buffer
  ) {
    try {
      const apiKey = process.env.RESEND_API_KEY || '';
      if (!apiKey || apiKey === 'your_resend_api_key' || apiKey.startsWith('your_')) {
        console.warn('Resend API key is not configured or is a placeholder. Skipping email send (mocking success).');
        return { id: 'mock-resend-id', mocked: true };
      }

      const data = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        to: email,
        subject: `Your Personalized AI Automation Report - ${companyName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #4f46e5;">Hi ${name},</h2>
            <p>Thank you for your interest in AI automation for <strong>${companyName}</strong>.</p>
            <p>We've completed our initial research and generated a comprehensive audit of your digital presence and AI opportunities.</p>
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #374151;"><strong>What's inside your report:</strong></p>
              <ul style="color: #4b5563;">
                <li>Executive Summary & Vision</li>
                <li>Website Quality & SEO Analysis</li>
                <li>Actionable AI Automation Use Cases</li>
                <li>Strategic Growth Recommendations</li>
              </ul>
            </div>
            <p>You can find the full report attached to this email as a PDF.</p>
            <p>I'd love to jump on a quick call to discuss how we can implement these recommendations for you. Are you free later this week?</p>
            <p>Best regards,<br/>The LeadFlow Team</p>
          </div>
        `,
        attachments: [
          {
            filename: `${companyName}_AI_Audit.pdf`,
            content: pdfBuffer.toString('base64'),
          },
        ],
      });

      return data;
    } catch (error) {
      console.error('Email service error:', error);
      throw error;
    }
  }
}
