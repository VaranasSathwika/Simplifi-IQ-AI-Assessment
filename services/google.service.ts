import { google } from 'googleapis';

export class GoogleService {
  private static async getAuth() {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive'
      ],
    });
    return auth;
  }

  static async appendToSheet(leadData: any) {
    try {
      const auth = await this.getAuth();
      const sheets = google.sheets({ version: 'v4', auth });
      const spreadsheetId = process.env.GOOGLE_SHEET_ID;

      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Sheet1!A1',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [
            [
              new Date().toISOString(),
              leadData.name,
              leadData.email,
              leadData.company_name,
              leadData.company_website,
              leadData.status,
            ],
          ],
        },
      });
    } catch (error) {
      console.error('Google Sheets error:', error);
    }
  }

  static async uploadToDrive(fileName: string, pdfBuffer: Buffer) {
    try {
      const auth = await this.getAuth();
      const drive = google.drive({ version: 'v3', auth });
      const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

      const fileMetadata = {
        name: fileName,
        parents: folderId ? [folderId] : [],
      };

      const media = {
        mimeType: 'application/pdf',
        body: require('stream').Readable.from(pdfBuffer),
      };

      const response = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink',
      });

      return response.data;
    } catch (error) {
      console.error('Google Drive error:', error);
    }
  }
}
